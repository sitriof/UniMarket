import 'server-only';
import {z} from 'zod';
import {prisma} from '@/lib/prisma';
import type {Prisma} from '@/generated/prisma/client';
import {commercial} from '@/config/commercial';
import {ShoppingError} from '@/features/shopping/service';
import {orderTransaction,expireOrders} from '@/features/orders/reservations';
import {codePattern,discountedQuote} from './coupon-constants';
export const couponCode=z.string().trim().toUpperCase().regex(codePattern);
export const couponInput=z.object({id:z.string().uuid().optional(),code:couponCode,title:z.string().trim().min(3).max(120),kind:z.enum(['PERCENT','FIXED']),value:z.number().int().min(1).max(10000000),scope:z.enum(['PRODUCTS','TUTORING','ALL']),minSubtotal:z.number().int().min(5000).max(100000000),maxUses:z.number().int().min(1).max(100000),start:z.iso.date(),end:z.iso.date(),isActive:z.boolean(),reason:z.string().trim().min(5).max(500)}).refine(x=>x.start<=x.end && (x.kind==='PERCENT'?x.value<=(x.scope==='TUTORING'?15:10):x.value<=Math.floor(x.minSubtotal*(x.scope==='TUTORING'?15:10)/100)&&x.minSubtotal-x.value>=commercial.minimumPurchase), 'Fechas, descuento o subtotal mínimo fuera de límites.');
const reserved={status:{in:['PENDING_PAYMENT','CONFIRMED','COMPLETED'] as ('PENDING_PAYMENT'|'CONFIRMED'|'COMPLETED')[]}};
export async function saveCoupon(actorId:string,input:z.infer<typeof couponInput>){
 const {id,start,end,reason,...rest}=input;const startsAt=new Date(start+'T05:00:00Z'),endsAt=new Date(end+'T05:00:00Z');endsAt.setUTCDate(endsAt.getUTCDate()+1);
 return orderTransaction(async tx=>{
 if(!await tx.user.findFirst({where:{id:actorId,role:'ADMIN',status:'ACTIVE'},select:{id:true}}))throw new ShoppingError('Acceso administrativo requerido.',403);
 const old=id?await tx.coupon.findUnique({where:{id}}):null;if(id&&!old)throw new ShoppingError('Cupón no encontrado.',404);
 if(old&&old.code!==rest.code)throw new ShoppingError('El código de un cupón existente no puede cambiarse.',409);
 if(!id&&await tx.coupon.findUnique({where:{code:rest.code}}))throw new ShoppingError('El código ya existe.',409);
 const data={...rest,startsAt,endsAt};const c=id?await tx.coupon.update({where:{id},data}):await tx.coupon.create({data});
 await tx.adminAudit.create({data:{actorId,entity:'coupon',targetId:c.id,action:rest.isActive?'ENABLE':'DISABLE',reason}});return {id:c.id};
 }).catch(e=>{if(typeof e==='object'&&e!==null&&'code' in e&&e.code==='P2002')throw new ShoppingError('El código ya existe.',409);throw e;});
}
export async function priceCoupon(tx:Prisma.TransactionClient,userId:string,scope:'PRODUCTS'|'TUTORING',subtotal:number,grossCommission:number,code?:string){
 if(!code)return {q:discountedQuote(subtotal),couponId:null};
 const c=await tx.coupon.findUnique({where:{code}});const now=new Date();
 if(!c||!c.isActive||c.startsAt>now||c.endsAt<=now||(c.scope!=='ALL'&&c.scope!==scope))throw new ShoppingError('Cupón no disponible para esta compra.',409);
 if(subtotal<c.minSubtotal)throw new ShoppingError('No alcanzas el subtotal mínimo del cupón.',409);
 const discount=c.kind==='PERCENT'?Math.floor(subtotal*c.value/100):c.value;
 if(discount<1||discount>grossCommission||subtotal-discount<commercial.minimumPurchase)throw new ShoppingError('El descuento supera la comisión disponible o deja el pedido bajo el mínimo de compra.',409);
 const where={couponId:c.id,...reserved};
 if(await tx.order.count({where})>=c.maxUses)throw new ShoppingError('El cupón alcanzó su límite de usos.',409);
 if(await tx.order.count({where:{...where,buyerId:userId}}))throw new ShoppingError('Ya utilizaste o reservaste este cupón.',409);
 return {q:discountedQuote(subtotal,discount,c.code),couponId:c.id};
}
export const previewInput=z.discriminatedUnion('scope',[z.object({scope:z.literal('PRODUCTS'),code:couponCode}),z.object({scope:z.literal('TUTORING'),slotId:z.string().uuid(),code:couponCode})]);
export async function previewCoupon(userId:string,input:z.infer<typeof previewInput>){await expireOrders();return orderTransaction(async tx=>{
 if(input.scope==='PRODUCTS'){
 const rows=await tx.cartItem.findMany({where:{cart:{userId}},include:{product:true}});const subtotal=rows.reduce((s,r)=>s+r.quantity*r.product.price,0),commission=rows.reduce((s,r)=>s+Math.round(r.quantity*r.product.price*commercial.productCommissionBps/10000),0);
 if(!rows.length||subtotal>commercial.maxAmount)throw new ShoppingError('Carrito no válido.');return (await priceCoupon(tx,userId,input.scope,subtotal,commission,input.code)).q;
 }
 const slot=await tx.tutoringSlot.findFirst({where:{id:input.slotId,isActive:true,startsAt:{gt:new Date(Date.now()+30*60000)},service:{isActive:true,moderatedAt:null,deletedAt:null,tutor:{status:'ACTIVE'}}},include:{service:true}});if(!slot||slot.service.tutorId===userId)throw new ShoppingError('Horario no disponible.');const subtotal=slot.service.hourlyPrice;
 return (await priceCoupon(tx,userId,input.scope,subtotal,Math.round(subtotal*commercial.tutoringCommissionBps/10000),input.code)).q;
 });}
export async function publicCoupons(){const now=new Date();const rows=await prisma.coupon.findMany({where:{isActive:true,startsAt:{lte:now},endsAt:{gt:now}},orderBy:{startsAt:'desc'},take:100,include:{_count:{select:{orders:{where:reserved}}}}});return rows.filter(c=>c._count.orders<c.maxUses);}
