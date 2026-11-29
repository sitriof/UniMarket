import 'server-only';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { orderTransaction } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';
import { finish } from './service';
const paid = { status: 'CONFIRMED' as const, payments: { some: { provider: 'WOMPI_SANDBOX', status: 'APPROVED' as const } } };
function code(id:string, nonce:string) {
  const secret=process.env.DELIVERY_PIN_SECRET;
  if(!secret || !/^[0-9a-f]{64}$/i.test(secret)) throw new ShoppingError('Falta configurar DELIVERY_PIN_SECRET.',503);
  return String(createHmac('sha256',Buffer.from(secret,'hex')).update(`${id}:${nonce}`).digest().readUInt32BE(0)%1000000).padStart(6,'0');
}
export async function buyerPin(userId:string,id:string) {
 return orderTransaction(async tx=>{
  const item=await tx.orderItem.findFirst({where:{id,productType:'PHYSICAL',deliveryStatus:'READY',order:{...paid,buyerId:userId}}});
  if(!item) throw new ShoppingError('Entrega no disponible.',404);
  const now=new Date();
  let row=await tx.deliveryVerification.findUnique({where:{orderItemId:id}});
  if(row?.verifiedAt) throw new ShoppingError('Entrega ya verificada.',409);
  if(row?.lockedUntil && row.lockedUntil>now) throw new ShoppingError('Código bloqueado temporalmente. Intenta en 15 minutos.',429);
  if(!row || row.expiresAt<=now){
   const nonce=randomBytes(32).toString('hex');
   const data={nonce,expiresAt:new Date(now.getTime()+86400000),failedAttempts:0,lockedUntil:null};
   row=await tx.deliveryVerification.upsert({where:{orderItemId:id},create:{orderItemId:id,...data},update:data});
  }
  return {pin:code(id,row.nonce),expiresAt:row.expiresAt};
 });
}
export async function verifyPin(userId:string,id:string,pin:string){
 const result=await orderTransaction(async tx=>{
  const item=await tx.orderItem.findFirst({where:{id,sellerId:userId,productType:'PHYSICAL',deliveryStatus:'READY',order:paid}});
  if(!item) throw new ShoppingError('Entrega no disponible.',404);
  const row=await tx.deliveryVerification.findUnique({where:{orderItemId:id}});
  const now=new Date();
  if(!row || row.verifiedAt || row.expiresAt<=now) throw new ShoppingError('El comprador debe generar un código vigente.',409);
  if(row.lockedUntil && row.lockedUntil>now) throw new ShoppingError('Demasiados intentos. Espera 15 minutos.',429);
  if(!timingSafeEqual(Buffer.from(pin),Buffer.from(code(id,row.nonce)))){
   const attempts=(row.lockedUntil?0:row.failedAttempts)+1;
   await tx.deliveryVerification.update({where:{orderItemId:id},data:{failedAttempts:attempts,lockedUntil:attempts>=5?new Date(now.getTime()+900000):null}});
   return {ok:false,locked:attempts>=5};
  }
  await tx.deliveryVerification.update({where:{orderItemId:id},data:{verifiedAt:now,verifiedById:userId}});
  const changed=await tx.orderItem.updateMany({where:{id,deliveryStatus:'READY'},data:{deliveryStatus:'DELIVERED'}});
  if(changed.count!==1) throw new ShoppingError('La entrega cambió.',409);
  await finish(tx,item.orderId);
  return {ok:true,locked:false};
 });
 if(!result.ok) throw new ShoppingError(result.locked?'Código incorrecto. Bloqueado durante 15 minutos.':'Código incorrecto.',result.locked?429:400);
 return {status:'DELIVERED'};
}
