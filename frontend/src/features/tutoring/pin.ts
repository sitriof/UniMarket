import 'server-only';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { orderTransaction } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';

const paid = { status: 'CONFIRMED' as const, payments: { some: { provider: 'WOMPI_SANDBOX', status: 'APPROVED' as const } } };
function code(id:string, nonce:string) {
  const secret=process.env.DELIVERY_PIN_SECRET;
  if(!secret || !/^[0-9a-f]{64}$/i.test(secret)) throw new ShoppingError('Falta configurar DELIVERY_PIN_SECRET.',503);
  return String(createHmac('sha256',Buffer.from(secret,'hex')).update(`tutoring:${id}:${nonce}`).digest().readUInt32BE(0)%1000000).padStart(6,'0');
}
export async function studentPin(userId:string,id:string) {
 return orderTransaction(async tx=>{
  const item=await tx.tutoringBooking.findFirst({where:{id,studentId:userId,status:'CONFIRMED',endsAt:{lte:new Date()},order:{...paid,buyerId:userId}}});
  if(!item) throw new ShoppingError('Sesión no disponible o aún no ha finalizado.',404);
  const now=new Date();
  let row=await tx.tutoringVerification.findUnique({where:{bookingId:id}});
  if(row?.verifiedAt) throw new ShoppingError('Entrega ya verificada.',409);
  if(row?.lockedUntil && row.lockedUntil>now) throw new ShoppingError('Código bloqueado temporalmente. Intenta en 15 minutos.',429);
  if(!row || row.expiresAt<=now){
   const nonce=randomBytes(32).toString('hex');
   const data={nonce,expiresAt:new Date(now.getTime()+86400000),failedAttempts:0,lockedUntil:null};
   row=await tx.tutoringVerification.upsert({where:{bookingId:id},create:{bookingId:id,...data},update:data});
  }
  return {pin:code(id,row.nonce),expiresAt:row.expiresAt};
 });
}
export async function verifySessionPin(userId:string,id:string,pin:string){
 const result=await orderTransaction(async tx=>{
  const item=await tx.tutoringBooking.findFirst({where:{id,service:{tutorId:userId},status:'CONFIRMED',endsAt:{lte:new Date()},order:paid}});
  if(!item) throw new ShoppingError('Sesión no disponible o aún no ha finalizado.',404);
  const row=await tx.tutoringVerification.findUnique({where:{bookingId:id}});
  const now=new Date();
  if(!row || row.verifiedAt || row.expiresAt<=now) throw new ShoppingError('El comprador debe generar un código vigente.',409);
  if(row.lockedUntil && row.lockedUntil>now) throw new ShoppingError('Demasiados intentos. Espera 15 minutos.',429);
  if(!timingSafeEqual(Buffer.from(pin),Buffer.from(code(id,row.nonce)))){
   const attempts=(row.lockedUntil?0:row.failedAttempts)+1;
   await tx.tutoringVerification.update({where:{bookingId:id},data:{failedAttempts:attempts,lockedUntil:attempts>=5?new Date(now.getTime()+900000):null}});
   return {ok:false,locked:attempts>=5};
  }
  await tx.tutoringVerification.update({where:{bookingId:id},data:{verifiedAt:now,verifiedById:userId}});
  const changed=await tx.tutoringBooking.updateMany({where:{id,status:'CONFIRMED'},data:{status:'COMPLETED'}});
  if(changed.count!==1) throw new ShoppingError('La entrega cambió.',409);
  if(!item.orderId)throw new ShoppingError('Pedido no disponible.',409);
  await tx.order.update({where:{id:item.orderId},data:{status:'COMPLETED'}});
  return {ok:true,locked:false};
 });
 if(!result.ok) throw new ShoppingError(result.locked?'Código incorrecto. Bloqueado durante 15 minutos.':'Código incorrecto.',result.locked?429:400);
 return {status:'COMPLETED'};
}
