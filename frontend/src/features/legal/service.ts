import 'server-only';
import { createHash } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';
import { requiredLegalSlugs, type LegalVersions } from '@/config/legal';

export async function legalDocuments(db: Prisma.TransactionClient = prisma){
  const rows=await db.contentPage.findMany({where:{slug:{in:[...requiredLegalSlugs]},isPublished:true},select:{slug:true,title:true,version:true,content:true}});
  const terms=rows.find(p=>p.slug==='terminos');
  const privacy=rows.find(p=>p.slug==='privacidad');
  if(!terms||!privacy)return null;
  return {terminos:terms,privacidad:privacy};
}
type LegalDocuments=NonNullable<Awaited<ReturnType<typeof legalDocuments>>>;
export function documentFingerprint(doc:LegalDocuments['terminos']){
  return createHash('sha256').update(JSON.stringify([doc.slug,doc.title,doc.version,doc.content])).digest('hex');
}
export function legalVersions(docs:LegalDocuments):LegalVersions{
  return {terminos:{version:docs.terminos.version,fingerprint:documentFingerprint(docs.terminos)},privacidad:{version:docs.privacidad.version,fingerprint:documentFingerprint(docs.privacidad)}};
}
