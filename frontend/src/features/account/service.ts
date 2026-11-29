import 'server-only';
import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { SESSION_COOKIE } from '@/features/auth/services/session.service';
import { hashPassword, verifyPassword } from '@/features/auth/services/password.service';
import { ShoppingError } from '@/features/shopping/service';

const current = z.string().min(1).max(128);
const schema = z.discriminatedUnion('action', [
  z.object({action:z.literal('name'),name:z.string().trim().min(3).max(120)}).strict(),
  z.object({action:z.literal('email'),email:z.email().trim().toLowerCase().max(254),currentPassword:current}).strict(),
  z.object({action:z.literal('password'),currentPassword:current,newPassword:z.string().min(12).max(128),confirmPassword:z.string().min(12).max(128)}).strict(),
  z.object({action:z.literal('closeOthers'),currentPassword:current}).strict(),
]);
// Local MVP: no mail delivery/verification configured. Never replace a verified address here.
export const localEmailChanges = process.env.NODE_ENV === 'development';
const attempts = new Map<string,{count:number;until:number}>();
function limit(id:string){
  const now=Date.now();
  for(const [key,value] of attempts) if(value.until<=now) attempts.delete(key);
  const old=attempts.get(id);
  if(old && old.count>=5) throw new ShoppingError('Demasiados intentos. Espera unos minutos.',429);
  if(!old && attempts.size>=10000) throw new ShoppingError('Intenta nuevamente en unos minutos.',429);
  attempts.set(id,{count:(old?.count??0)+1,until:old?.until??now+300000});
}
async function tokenHash(){
  const token=(await cookies()).get(SESSION_COOKIE)?.value;
  if(!token) throw new ShoppingError('Sesión no disponible.',401);
  return createHash('sha256').update(token).digest('hex');
}
export async function accountInfo(userId:string){
  const [user,activeSessions]=await Promise.all([
    prisma.user.findFirst({where:{id:userId,status:'ACTIVE'},select:{name:true,email:true,emailVerifiedAt:true}}),
    prisma.session.count({where:{userId,expiresAt:{gt:new Date()}}}),
  ]);
  if(!user) throw new ShoppingError('Cuenta no disponible.',401);
  return {name:user.name,email:user.email,emailVerified:!!user.emailVerifiedAt,activeSessions,canChangeEmail:localEmailChanges&&!user.emailVerifiedAt};
}
export async function updateAccount(userId:string,raw:unknown){
  const input=schema.parse(raw);
  const sessionHash=await tokenHash();
  const user=await prisma.user.findFirst({where:{id:userId,status:'ACTIVE'},select:{id:true,name:true,email:true,emailVerifiedAt:true,passwordHash:true}});
  if(!user) throw new ShoppingError('Cuenta no disponible.',401);
  if(input.action==='email' && (!localEmailChanges || user.emailVerifiedAt)) throw new ShoppingError('El cambio de correo requiere verificación por email, aún no disponible.',403);
  if(input.action!=='name'){
    limit(userId);
    if(!await verifyPassword(input.currentPassword,user.passwordHash)) throw new ShoppingError('La contraseña actual es incorrecta.',400);
    attempts.delete(userId);
  }
  let nextHash:string|undefined;
  if(input.action==='password'){
    if(input.newPassword!==input.confirmPassword) throw new ShoppingError('Las contraseñas nuevas no coinciden.',400);
    if(input.currentPassword===input.newPassword) throw new ShoppingError('La nueva contraseña debe ser diferente.',400);
    if(/^([a-zA-Z0-9])\1+$/.test(input.newPassword)||/^(?:1234567890)+1234567890?$/.test(input.newPassword)||['123456789012','1234567890123','password1234','contraseña123'].includes(input.newPassword.toLowerCase())) throw new ShoppingError('Elige una contraseña menos predecible.',400);
    nextHash=await hashPassword(input.newPassword);
  }
  if(input.action==='email' && input.email===user.email) throw new ShoppingError('El correo nuevo debe ser diferente.',400);
  try{
    const result=await prisma.$transaction(async tx=>{
      const session=await tx.session.findFirst({where:{tokenHash:sessionHash,userId,expiresAt:{gt:new Date()}},select:{id:true}});
      if(!session) throw new ShoppingError('Tu sesión ha expirado.',401);
      // Compare the original credentials; an intervening security update invalidates this operation.
      const where={id:userId,status:'ACTIVE' as const,passwordHash:user.passwordHash,email:user.email,emailVerifiedAt:user.emailVerifiedAt};
      if(input.action==='closeOthers'){
        const check=await tx.user.updateMany({where,data:{updatedAt:new Date()}});
        if(check.count!==1) throw new ShoppingError('La cuenta cambió. Inicia sesión nuevamente.',409);
        const deleted=await tx.session.deleteMany({where:{userId,id:{not:session.id}}});
        return {reauth:false,closed:deleted.count};
      }
      const data=input.action==='name'?{name:input.name}:input.action==='email'?{email:input.email,emailVerifiedAt:null}:{passwordHash:nextHash!};
      const changed=await tx.user.updateMany({where,data});
      if(changed.count!==1) throw new ShoppingError('La cuenta cambió. Inicia sesión nuevamente.',409);
      const reauth=input.action!=='name';
      if(reauth) await tx.session.deleteMany({where:{userId}});
      return {reauth,closed:0};
    });
    if(result.reauth) (await cookies()).delete(SESSION_COOKIE);
    return result;
  }catch(e){
    if(typeof e==='object'&&e!==null&&'code' in e&&e.code==='P2002') throw new ShoppingError('No se puede utilizar ese correo electrónico.',409);
    throw e;
  }
}
