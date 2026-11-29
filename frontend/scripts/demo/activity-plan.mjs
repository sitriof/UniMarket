import { randomUUID as uuid } from 'node:crypto';
const day=86400000, hour=3600000;
export const emails=['comprador','vendedor','tutor','comodin1','comodin2','admin'].map(x=>x+'@prueba.com');
export const categorySlugs=['apuntes-y-guias','libros','tecnologia','calculadoras','materiales','electronica'];
export const physical=[
 ['Calculadora científica de práctica','calculadoras',65000],['Calculadora gráfica de práctica','calculadoras',125000],['Calculadora financiera de práctica','calculadoras',78000],['Juego de escuadras y regla','materiales',18000],['Compás de precisión','materiales',22000],['Cuaderno cuadriculado A4','materiales',16000],['Kit de dibujo técnico','materiales',38000],['Manual original de álgebra impreso','libros',32000],['Manual original de programación impreso','libros',42000],['Manual original de estadística impreso','libros',35000],['Teclado USB compacto','tecnologia',48000],['Ratón óptico USB','tecnologia',28000],['Base para portátil','tecnologia',55000],['Memoria USB de práctica','tecnologia',32000],['Cable de red Ethernet','tecnologia',15000],['Kit de protoboard y cables','electronica',43000],['Kit de resistencias y LED','electronica',24000],['Multímetro digital de práctica','electronica',62000],['Organizador de escritorio','materiales',23000],['Carpeta académica A4','materiales',14000]];
// Original concise exercises: five subjects x five distinct types of resources.
export const subjects=[
 {name:'Cálculo diferencial',area:'Ciencias exactas y naturales',program:'Ingeniería de Sistemas',topics:['Derivadas','Límites'],exercise:'Deriva f(x)=3x^2+2x-5. Luego evalua en x=2.',solution:'f\u0027(x)=6x+2. Al sustituir x=2: 6(2)+2=14.',extra:'Practica: deriva g(x)=x^3-4x. Respuesta: 3x^2-4.'},
 {name:'Programación Java',area:'Ingeniería y tecnología',program:'Ingeniería de Sistemas',topics:['Java','POO'],exercise:'Define un metodo que sume dos enteros a y b.',solution:'static int sumar(int a, int b) { return a + b; }',extra:'Practica: sumar(7,5) devuelve 12. Prueba con sumar(-3,1).'},
 {name:'Bases de datos',area:'Ingeniería y tecnología',program:'Ingeniería de Sistemas',topics:['SQL','Modelado'],exercise:'Selecciona nombres de estudiantes con nota mayor a 3.',solution:'SELECT nombre FROM estudiantes WHERE nota > 3;',extra:'Practica: agrega ORDER BY nombre para ordenar el resultado.'},
 {name:'Teoría de autómatas',area:'Ingeniería y tecnología',program:'Ingeniería de Sistemas',topics:['AFD','Lenguajes'],exercise:'Construye un AFD que acepte cadenas binarias que terminan en 1.',solution:'q0 inicial, q1 final. Desde ambos: 0 -> q0, 1 -> q1.',extra:'Prueba: 101 se acepta; 110 y la cadena vacia se rechazan.'},
 {name:'Estadística descriptiva',area:'Ciencias exactas y naturales',program:'Ingeniería Industrial',topics:['Media','Mediana'],exercise:'Calcula media y mediana de 2, 4, 6, 8, 10.',solution:'Media=30/5=6. Mediana=6 (valor central de los cinco).',extra:'Practica: agrega 12. Media=7 y mediana=(6+8)/2=7.'}
];
const kinds=[['Guía de estudio','STUDY_GUIDE'],['Ejercicios resueltos','SOLVED_EXERCISES'],['Taller de práctica','PRACTICE_WORKSHOP'],['Apuntes de clase','CLASS_NOTES'],['Resumen académico','SUMMARY']];
export function fees(amount,commissionBps,discount=0){const subtotal=amount-discount,rate=.0265*1.19,fixed=700*1.19,buyerProcessingFee=Math.ceil((rate*subtotal+fixed)*.5/(1-rate*.5)),totalAmount=subtotal+buyerProcessingFee,processingFee=Math.round(rate*totalAmount+fixed),sellerProcessingFee=processingFee-buyerProcessingFee,commissionAmount=Math.round(amount*commissionBps/10000);return {order:{totalAmount,merchandiseSubtotal:amount,discountAmount:discount,buyerProcessingFee,processingFee,commercialVersion:'sandbox-v1'},line:{commissionAmount,sellerProcessingFee,sellerNetAmount:amount-commissionAmount-sellerProcessingFee}};}
export function payout(grossAmount){const netAmount=Math.floor((grossAmount-1849*1.19)/(1+.004*1.19));return {grossAmount,netAmount,fee:grossAmount-netAmount};}
export function buildPlan(users,categories,now=new Date()){
 const u=emails.map(email=>{const row=users.find(x=>x.email===email);if(!row)throw Error('Falta '+email);return row.id;});
 const cat=slug=>{const c=categories.find(x=>x.slug===slug&&x.isActive);if(!c)throw Error('Falta categoría activa: '+slug);return c.id;};
 const at=(days,offset=0)=>new Date(+now+days*day+offset*hour), rows={},media=[];
 const add=(t,obj)=>{(rows[t]??=[]).push(obj);return obj;}, stamp=(d)=>({createdAt:d,updatedAt:d});
 const productOwner=i=>u[i%5<3?1:i%5===3?3:4];
 const products=[];
 for(let i=0;i<45;i++){
  const digital=i>=20,s=subjects[Math.floor((i-20)/5)],k=kinds[(i-20)%5],p=physical[i],id=uuid(),created=at(-185+i%7),title=digital?`${k[0]} de ${s.name}`:p[0];
  const product=add('Product',{id,title,slug:`demo-${i+1}-${id.slice(0,8)}`,description:digital?`Material original de ejemplo para ${s.name}. Incluye un ejercicio guiado y una práctica breve. Recurso ficticio de demostración UniMarket.`:`${title}. Artículo ficticio de demostración, con ilustración de referencia; entrega en el campus Piedra de Bolívar.`,price:digital?12000+(i%5)*3500+(Math.floor((i-20)/5))*2000:p[2],type:digital?'DIGITAL':'PHYSICAL',status:'AVAILABLE',sellerId:productOwner(i),categoryId:cat(digital?'apuntes-y-guias':p[1]),...(digital?{resourceType:k[1],fileFormat:'PDF',difficulty:'BEGINNER',language:'Español',pageCount:1,exerciseCount:2,academicProgramName:s.program,academicFacultyName:'Facultad de Ingeniería',academicSubjectName:s.name,topics:s.topics}:{condition:['NEW','LIKE_NEW','GOOD'][i%3],stock:1+(i%4),campusId:'udec-piedra-de-bolivar',location:'Sede Piedra de Bolívar',topics:[]}),...stamp(created)});
  products.push(product);
  const imageId=uuid();add('ProductImage',{id:imageId,productId:id,url:`/api/v1/images/${imageId}`,alt:`Ilustración de demostración: ${title}`,position:0});media.push({area:'images',key:imageId+'.webp',title,kind:digital?'digital':p[1],index:i});
  if(digital){const key=uuid()+'.pdf',file=add('DigitalFile',{id:uuid(),productId:id,storageKey:key,originalName:`unimarket-demo-${i+1}.pdf`,mimeType:'application/pdf',sizeBytes:0,createdAt:created});media.push({area:'digital',key,title,subject:s,file,index:i});}
 }
 const services=[];for(let i=0;i<10;i++){const s=subjects[i%5],tutorId=u[i<6?2:i<8?3:4];services.push(add('TutoringService',{id:uuid(),tutorId,title:`${i<5?'Refuerzo':'Práctica guiada'} de ${s.name}`,description:`Sesión ficticia de una hora con ejercicios originales sobre ${s.topics.join(' y ')}.`,knowledgeArea:s.area,academicProgram:s.program,subjectName:s.name,topics:s.topics,hourlyPrice:28000+3500*i,modality:['MIXTA','VIRTUAL','PRESENCIAL'][i%3],isActive:true,...stamp(at(-188+i%5))}));}
 const coupons=[];for(const [code,title,scope,value] of [['DEMO5','Descuento de bienvenida','ALL',5],['DEMO10','Materiales académicos','PRODUCTS',10],['TUTORIA15','Refuerzo académico','TUTORING',15],['CAMPUS5','Comunidad universitaria','PRODUCTS',5]])coupons.push(add('Coupon',{id:uuid(),code,title,kind:'PERCENT',value,scope,minSubtotal:10000,maxUses:100,startsAt:at(-190),endsAt:at(90),isActive:true,...stamp(at(-190))}));
 function order(buyer,amount,status,created,bps,coupon){const discount=coupon?Math.floor(amount*coupon.value/100):0,f=fees(amount,bps,discount),paid=['CONFIRMED','COMPLETED'].includes(status);const o=add('Order',{id:uuid(),reference:uuid(),buyerId:buyer,status,...f.order,...(coupon?{couponCode:coupon.code,couponId:coupon.id}:{}),expiresAt:status==='PENDING_PAYMENT'?new Date(+created+30*60000):null,confirmedAt:paid?new Date(+created+60000):null,...stamp(status==='PENDING_PAYMENT'?created:paid?new Date(+created+60000):created),createdAt:created});if(paid)add('Payment',{id:uuid(),orderId:o.id,provider:'WOMPI_SANDBOX',providerTransactionId:null,reference:'DEMO-'+uuid(),amount:o.totalAmount,status:'APPROVED',paymentMethod:'DEMO',paidAt:o.confirmedAt,...stamp(o.confirmedAt)});return [o,f.line];}
 const settled=[],chat=[];const reviews=['Material útil y bien organizado.','La explicación fue clara y fácil de seguir.','Buen recurso para repasar antes del parcial.','Coincidió con la descripción.','Me ayudó a practicar los temas.'];
 function profile(o,target,role,when,i){add('ProfileReview',{id:uuid(),authorId:o.buyerId,targetUserId:target,orderId:o.id,role,rating:i%5===0?4:5,comment:'Demostración: '+(role==='SELLER'?'Buena atención y comunicación.':'Explicaciones claras y buen acompañamiento.'),createdAt:when});}
 const availableForSale=products.filter((p,i)=>i!==18&&i!==19);
 for(let i=0;i<50;i++){
  const status=i<35?'COMPLETED':i<45?'CONFIRMED':i<48?'CANCELLED':'PENDING_PAYMENT';
  const candidates=availableForSale.filter(p=>p.type==='DIGITAL'||p.stock>0);
  // Ensure vendor is well represented; distribute purchases among all owners, favor buyer.
  const p=candidates[(i*7+3)%candidates.length];let buyer=i<25?u[0]:u[[0,2,3,4,1][i%5]];if(buyer===p.sellerId)buyer=u[0];if(i>=48)buyer=u[i===48?3:4]===p.sellerId?u[i===48?1:2]:u[i===48?3:4];
  // Pending buyers always distinct: fixed buyer and choose an eligible seller if necessary.
  const pp=i>=48?candidates.find(x=>x.sellerId!==u[i===48?3:4]):p;if(i>=48)buyer=u[i===48?3:4];
  const created=i<35?at(-179+i*5):i<48?at(-12+(i-35)*.7):now;
  const coupon=i===0?coupons[0]:i===1&&buyer!==u[0]?coupons[1]:undefined;
  const [o,f]=order(buyer,pp.price,status,created,1000,coupon);
  const deliveryStatus=status==='COMPLETED'?'DELIVERED':status==='CANCELLED'?'CANCELLED':status==='CONFIRMED'?(pp.type==='DIGITAL'?'PENDING':['PENDING','COORDINATING','READY'][i%3]):'PENDING';
  const end=status==='COMPLETED'?new Date(+created+day):created;
  const item=add('OrderItem',{id:uuid(),orderId:o.id,productId:pp.id,sellerId:pp.sellerId,productTitle:pp.title,productType:pp.type,quantity:1,unitPrice:pp.price,subtotal:pp.price,commissionBps:1000,...f,deliveryStatus,...stamp(end)});item.createdAt=created;
  if(pp.type==='PHYSICAL'&&status!=='CANCELLED'){pp.stock--;if(pp.stock===0)pp.status=status==='PENDING_PAYMENT'?'RESERVED':'SOLD';}
  if(status==='COMPLETED'){
   o.updatedAt=end;
   if(pp.type==='DIGITAL')add('DownloadEvent',{id:uuid(),orderItemId:item.id,createdAt:end});else add('DeliveryVerification',{orderItemId:item.id,nonce:uuid(),expiresAt:new Date(+end+day),verifiedAt:end,verifiedById:pp.sellerId,createdAt:new Date(+end-60000)});
   add('Review',{id:uuid(),authorId:buyer,productId:pp.id,orderItemId:item.id,rating:i%6===0?4:5,comment:'Demostración: '+reviews[i%reviews.length],...stamp(new Date(+end+hour))});if(i<25)profile(o,pp.sellerId,'SELLER',new Date(+end+hour),i);settled.push({seller:pp.sellerId,line:item,end});
  }
  if(['COMPLETED','CONFIRMED'].includes(status))chat.push({o,seller:pp.sellerId,kind:'product',title:pp.title,closed:status==='COMPLETED'});
 }
 // 20 completed, 8 confirmed future, 2 cancelled; globally distinct slots avoid all participant overlaps.
 for(let i=0;i<60;i++){
  const s=services[i%10],startsAt=i<20?at(-177+i*8,2):i<28?at(2+i-20,2):i<30?at(-9+i-28,2):at(12+i-30,2);
  const endsAt=new Date(+startsAt+hour),slot=add('TutoringSlot',{id:uuid(),serviceId:s.id,startsAt,endsAt,isActive:true,createdAt:s.createdAt});if(i>=30)continue;
  const student=i<14?u[0]:u[[0,1,3,4,2][i%5]],buyer=student===s.tutorId?u[0]:student,status=i<20?'COMPLETED':i<28?'CONFIRMED':'CANCELLED';
  const created=i>=20&&i<28?at(-1, i%8):new Date(+startsAt-2*day);const [o,f]=order(buyer,s.hourlyPrice,status,created,1500,i===0?coupons[2]:undefined);
  const b=add('TutoringBooking',{id:uuid(),serviceId:s.id,studentId:buyer,orderId:o.id,slotId:slot.id,startsAt,endsAt,amount:s.hourlyPrice,titleSnapshot:s.title,modalitySnapshot:s.modality==='MIXTA'?(i%2?'VIRTUAL':'PRESENCIAL'):s.modality,...f,status,...stamp(status==='COMPLETED'?endsAt:created)});b.createdAt=created;
  if(status==='COMPLETED'){o.updatedAt=endsAt;add('TutoringVerification',{bookingId:b.id,nonce:uuid(),expiresAt:new Date(+endsAt+day),verifiedAt:endsAt,verifiedById:s.tutorId,createdAt:endsAt});add('TutoringReview',{id:uuid(),bookingId:b.id,authorId:buyer,rating:i%6===0?4:5,comment:'Demostración: '+reviews[(i+1)%reviews.length],createdAt:new Date(+endsAt+hour)});if(i<15)profile(o,s.tutorId,'TUTOR',new Date(+endsAt+hour),i);settled.push({seller:s.tutorId,line:b,end:endsAt});}
  if(status!=='CANCELLED')chat.push({o,seller:s.tutorId,kind:'tutoring',title:s.title,closed:status==='COMPLETED'});
 }
 // Historical payouts include all eligible lines at each cutoff; maintain current available balance.
 for(const seller of u.slice(1,5))for(const cutoff of [-90,-25]){const when=at(cutoff),eligible=settled.filter(x=>x.seller===seller&&x.end<when&&!x.line.simulatedPayoutId),gross=eligible.reduce((n,x)=>n+x.line.sellerNetAmount,0);if(gross<50000)continue;const p=add('SimulatedPayout',{id:uuid(),sellerId:seller,...payout(gross),createdAt:when});for(const x of eligible)x.line.simulatedPayoutId=p.id;}
 const chosen=[...chat.filter(x=>x.kind==='product').slice(0,15),...chat.filter(x=>x.kind==='tutoring').slice(0,8),...chat.filter(x=>!x.closed).slice(-2)];for(const [i,c] of chosen.entries()){
  const start=new Date(+c.o.confirmedAt+60000),conv=add('Conversation',{id:uuid(),orderId:c.o.id,buyerId:c.o.buyerId,sellerId:c.seller,createdAt:start});
  const text=c.kind==='tutoring'?['Hola, ¿cómo preparamos la sesión?','Hola, revisemos los temas de la guía.','Perfecto, llevaré mis dudas.','Podemos empezar con un ejemplo.','Gracias por la información.','Con gusto, quedamos atentos.']:['Hola, gracias por la publicación.','Hola, gracias por tu compra.','¿Podrías orientarme sobre el material?','Claro, revisa la información de la compra.','Perfecto, muchas gracias.','Con gusto, quedo atento.'];
  for(let j=0;j<6;j++){const date=new Date(+start+j*60000);add('Message',{id:uuid(),conversationId:conv.id,senderId:j%2?c.seller:c.o.buyerId,content:'[Demo] '+text[j],createdAt:date,readAt:j===5&&i%3===0?null:new Date(+date+60000)});}
 }
 for(const buyer of u.slice(0,5)){
  const options=products.filter(p=>p.sellerId!==buyer&&p.status==='AVAILABLE');for(let j=0;j<6;j++)add('Favorite',{userId:buyer,productId:options[(j*3+u.indexOf(buyer))%options.length].id,createdAt:at(-j-1)});
  const cart=add('Cart',{id:uuid(),userId:buyer,...stamp(now)});for(let j=0;j<2;j++)add('CartItem',{id:uuid(),cartId:cart.id,productId:options[j+8].id,quantity:1,...stamp(now)});
 }
 for(let i=0;i<3;i++)add('Promotion',{id:uuid(),title:['Semana de estudio','Recursos para el parcial','Aprende en comunidad'][i],description:'Campaña ficticia de demostración de UniMarket.',conditions:'Vigencia de demostración. No representa una promoción comercial real.',destination:i===2?'TUTORING':'PRODUCTS',startsAt:at(-10),endsAt:at(30),isPublished:true,...stamp(at(-10))});
 for(let i=0;i<8;i++)add('CommunityCase',{id:uuid(),authorId:i>=4?u[0]:u[i%5],kind:i<4?'SUPPORT':i%2?'TUTORING':'PRODUCT',...(i>=4?{targetId:i%2?services[i-4].id:products[i-4].id,targetLabel:i%2?services[i-4].title:products[i-4].title}:{}),reason:i<4?['Entrega o descarga','Reserva de tutoría','Cuenta y acceso','Otro motivo'][i%4]:'Otro motivo',description:'Caso ficticio de práctica para mostrar la atención de soporte.',status:['OPEN','IN_REVIEW','RESOLVED','DISMISSED'][i%4],response:i%4>=2?'Respuesta de demostración: solicitud revisada.':null,...stamp(at(-15+i))});
 // Explicitly synthetic analytics; not traffic actually observed.
 for(let i=1;i<=90;i++)for(const [j,channel] of ['direct','instagram','facebook','whatsapp','organic','campus'].entries())add('AnalyticsDaily',{day:new Date(+at(-i)-5*hour).toISOString().slice(0,10),channel,page:['home','catalog','product','categories','tutoring','promotions'][j],views:2+(i*3+j*7)%19});
 for(const [t,entity] of [['Promotion','promotion'],['Coupon','coupon']])for(const x of rows[t])add('AdminAudit',{id:uuid(),actorId:u[5],entity,targetId:x.id,action:t==='Coupon'?'ENABLE':'PUBLISH',reason:'Escenario ficticio de demostración.',createdAt:x.createdAt});
 return {rows,media};
}
export function validatePlan({rows:r,media},now){
 const ok=(v,msg)=>{if(!v)throw Error(msg);};const count=(t,n)=>ok(r[t]?.length===n,`${t}: cantidad inesperada`);
 count('Product',45);count('DigitalFile',25);count('ProductImage',45);count('Order',80);count('OrderItem',50);count('TutoringBooking',30);count('TutoringService',10);count('TutoringSlot',60);count('Review',35);count('TutoringReview',20);count('ProfileReview',40);count('Conversation',25);count('Message',150);count('Favorite',30);count('Coupon',4);count('Promotion',3);
 const orders=new Map(r.Order.map(o=>[o.id,o])),products=new Map(r.Product.map(p=>[p.id,p])),services=new Map(r.TutoringService.map(s=>[s.id,s])),slots=new Map(r.TutoringSlot.map(s=>[s.id,s]));
 ok(media.length===70,'Archivos incompletos');ok(new Set(media.map(m=>m.key)).size===media.length,'Claves duplicadas');
 for(const o of r.Order){const lines=r.OrderItem.filter(x=>x.orderId===o.id),bookings=r.TutoringBooking.filter(x=>x.orderId===o.id),all=[...lines,...bookings];ok(all.length===1,'Pedido sin línea única');const l=all[0],gross=l.subtotal??l.amount,seller=l.sellerId??services.get(l.serviceId).tutorId;ok(o.buyerId!==seller,'Autocompra');const f=fees(gross,lines.length?1000:1500,o.discountAmount);ok(Object.entries(f.order).every(([k,v])=>o[k]===v)&&Object.entries(f.line).every(([k,v])=>l[k]===v),'Importes no cuadran');const payments=r.Payment.filter(p=>p.orderId===o.id);ok(payments.length===(['CONFIRMED','COMPLETED'].includes(o.status)?1:0),'Pago incoherente');ok(payments.every(p=>p.amount===o.totalAmount&&p.reference.startsWith('DEMO-')&&p.providerTransactionId===null),'Pago no identificado como demo');if(o.status==='PENDING_PAYMENT')ok(o.expiresAt>now,'Reserva vencida');ok(o.status!=='COMPLETED'||(l.deliveryStatus==='DELIVERED'||l.status==='COMPLETED'),'Pedido completado sin entrega');}
 for(const p of r.Product)ok(p.type==='DIGITAL'||p.stock>=0&&((p.stock>0)===(p.status==='AVAILABLE')),'Stock inválido');
 for(const b of r.TutoringBooking){const s=slots.get(b.slotId);ok(s.serviceId===b.serviceId&&+s.startsAt===+b.startsAt&&+s.endsAt===+b.endsAt,'Horario incoherente');ok(b.status!=='COMPLETED'||b.endsAt<now,'Tutoría futura completada');}
 for(const [i,b] of r.TutoringSlot.entries())ok(r.TutoringSlot.every((a,j)=>i===j||a.endsAt<=b.startsAt||a.startsAt>=b.endsAt),'Solapamiento de horarios');
 for(const rev of r.Review){const l=r.OrderItem.find(x=>x.id===rev.orderItemId);ok(l.deliveryStatus==='DELIVERED'&&orders.get(l.orderId).buyerId===rev.authorId&&l.productId===rev.productId,'Reseña inválida');}
 for(const rev of r.TutoringReview){const b=r.TutoringBooking.find(x=>x.id===rev.bookingId);ok(b.status==='COMPLETED'&&b.studentId===rev.authorId,'Reseña tutoría inválida');}
 for(const p of r.SimulatedPayout??[]){const ls=[...r.OrderItem,...r.TutoringBooking].filter(x=>x.simulatedPayoutId===p.id);ok(ls.every(x=>(x.sellerId??services.get(x.serviceId).tutorId)===p.sellerId),'Liquidación de tercero');ok(ls.reduce((n,x)=>n+x.sellerNetAmount,0)===p.grossAmount&&p.grossAmount>=50000&&p.netAmount+p.fee===p.grossAmount,'Liquidación inválida');}
 for(const f of [...r.Favorite,...r.CartItem.map(x=>({...x,userId:r.Cart.find(c=>c.id===x.cartId).userId}))])ok(products.get(f.productId).sellerId!==f.userId&&products.get(f.productId).status==='AVAILABLE','Favorito/carrito inválido');
 for(const c of r.Conversation){ok(orders.get(c.orderId).buyerId===c.buyerId,'Chat sin comprador');ok(r.Message.filter(m=>m.conversationId===c.id).every(m=>[c.buyerId,c.sellerId].includes(m.senderId)),'Chat de tercero');}
 return true;
}
