import 'server-only';

import { prisma } from '@/lib/prisma';
import { legalDocuments, legalVersions } from '@/features/legal/service';
import { requiredLegalSlugs } from '@/config/legal';

import type { RegisterInput, LoginInput } from '../schemas/auth.schema';

import { hashPassword, verifyPassword } from './password.service';

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export async function registerUser(input: RegisterInput) {
  const passwordHash = await hashPassword(input.password);

  try {
    return await prisma.$transaction(async tx => {
      const docs = await legalDocuments(tx);
      if (!docs) throw new AuthError('El registro no está disponible hasta publicar los documentos de uso.', 503);
      const expected = legalVersions(docs);
      if (requiredLegalSlugs.some(slug=>input.legalVersions[slug].version!==expected[slug].version || input.legalVersions[slug].fingerprint!==expected[slug].fingerprint)) {
        throw new AuthError('Los documentos cambiaron. Recarga el formulario y revísalos nuevamente.', 409);
      }
      const referredById=input.referralCode?input.referralCode.slice(4).toLowerCase():null;
      if(referredById && !await tx.user.findFirst({where:{id:referredById,status:'ACTIVE'},select:{id:true}})) throw new AuthError('El código de referido no está disponible. Puedes quitarlo y continuar.',400);
      return tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        referredById,
        role: 'USER',
        status: 'ACTIVE',
        consents: {create: requiredLegalSlugs.map(slug=>({
          documentType:slug, version:docs[slug].version, accepted:true,
          documentSnapshot:JSON.stringify({title:docs[slug].title,content:docs[slug].content,fingerprint:expected[slug].fingerprint}),
        }))},
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      });
    });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      throw new AuthError('No se pudo registrar este correo electrónico.', 409);
    }

    throw error;
  }
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: {
      email: input.email,
    },
  });

  const dummyHash = '0'.repeat(32) + ':' + '0'.repeat(128);

  const validPassword = await verifyPassword(input.password, user?.passwordHash ?? dummyHash);

  if (!user || !validPassword || user.status !== 'ACTIVE') {
    throw new AuthError('Correo electrónico o contraseña incorrectos.', 401);
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
