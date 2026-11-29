export const orderLabels = { PENDING_PAYMENT:'Pendiente de pago', CONFIRMED:'Confirmado', COMPLETED:'Completado', CANCELLED:'Cancelado', REFUNDED:'Reembolsado' } as const;
export const deliveryLabels = {PENDING:'Pendiente',COORDINATING:'En coordinación',READY:'Listo',DELIVERED:'Entregado',CANCELLED:'Cancelado'} as const;
export function orderDate(date:Date){return new Intl.DateTimeFormat('es-CO',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Bogota'}).format(date);}
