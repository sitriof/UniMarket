export const caseKinds = ['PRODUCT','TUTORING','USER','SUPPORT'] as const;
export type CaseKind = typeof caseKinds[number];
export const reportReasons = ['Información engañosa','Posible fraude','Contenido sin autorización','Comportamiento inapropiado','Otro motivo'] as const;
export const supportReasons = ['Problema con una compra o pago','Entrega o descarga','Reserva de tutoría','Cuenta y acceso','Otro motivo'] as const;
export const kindLabels:Record<CaseKind,string>={PRODUCT:'Producto',TUTORING:'Tutoría',USER:'Usuario',SUPPORT:'Soporte'};
export const caseStatusLabels={OPEN:'Pendiente',IN_REVIEW:'En revisión',RESOLVED:'Resuelto',DISMISSED:'Descartado'} as const;
export type CaseStatus=keyof typeof caseStatusLabels;
