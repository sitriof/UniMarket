import 'server-only';
import {prisma} from '@/lib/prisma';
import {z} from 'zod';
import {orderTransaction} from '@/features/orders/reservations';
import {ShoppingError} from '@/features/shopping/service';
export type RecognitionRole='SELLER'|'TUTOR';
export type Rule={role:RecognitionRole;enabled:boolean;minimumCount:number;minimumScoreBps:number};
export function defaultRule(role:RecognitionRole):Rule{return {role,enabled:true,minimumCount:5,minimumScoreBps:450};}
export async function recognitionRule(role:RecognitionRole){return await prisma.recognitionRule.findUnique({where:{role}})??defaultRule(role);}
export function eligible(rule:Rule,average:number|null,count:number){return rule.enabled&&count>=rule.minimumCount&&(average??0)*100>=rule.minimumScoreBps;}
const role=z.enum(['SELLER','TUTOR']);const reason=z.string().trim().min(5).max(500);
export const recognitionInput=z.discriminatedUnion('action',[z.object({action:z.literal('RULE'),role,enabled:z.boolean(),minimumCount:z.number().int().min(1).max(1000),minimumScoreBps:z.number().int().min(100).max(500),reason}),z.object({action:z.literal('HIDE'),role,userId:z.string().uuid(),hidden:z.boolean(),reason})]);
export async function saveRecognition(actorId:string,input:z.infer<typeof recognitionInput>){return orderTransaction(async tx=>{
 if(!await tx.user.findFirst({where:{id:actorId,status:'ACTIVE',role:'ADMIN'},select:{id:true}}))throw new ShoppingError('Acceso administrativo requerido.',403);
 if(input.action==='RULE'){const {role,enabled,minimumCount,minimumScoreBps}=input;await tx.recognitionRule.upsert({where:{role},create:{role,enabled,minimumCount,minimumScoreBps},update:{enabled,minimumCount,minimumScoreBps}});await tx.adminAudit.create({data:{actorId,entity:'recognition-rule',targetId:role,action:'UPDATE',reason:input.reason}});}
 else {const data=input.role==='SELLER'?{recognitionSellerHidden:input.hidden}:{recognitionTutorHidden:input.hidden};const result=await tx.user.updateMany({where:{id:input.userId},data});if(!result.count)throw new ShoppingError('Usuario no encontrado.',404);await tx.adminAudit.create({data:{actorId,entity:'recognition-'+input.role,targetId:input.userId,action:input.hidden?'HIDE':'RESTORE',reason:input.reason}});}
 return {ok:true};});}
