# P07B — Reservas y pagos de tutorías

## Objetivo y alcance

Contratar una sesión académica, pagar mediante Wompi Sandbox y confirmar su finalización.

## Implementación y reglas de negocio

- Una sesión por pedido, separada del carrito. Reserva de 30 min sin intento de pago; expiración perezosa. Con intento iniciado, conservar hasta conciliación.
- No iniciar pago tras comienzo de sesión; revisar aprobaciones tardías con las partes. Tarifa validada en servidor; bloquear solapamientos de tutor y estudiante y retiro de franjas reservadas. Transacciones serializables.
- Mis compras muestra sesión; Mis tutorías, reservas recibidas. Chat privado por pedido/tutor. PIN desde final de franja, 24 h de vigencia, cinco intentos y bloqueo 15 min; confirma y libera saldo simulado. Reutiliza DELIVERY_PIN_SECRET.

## Criterios de aceptación

- Reservar franja futura, intentar doble reserva, cancelar sin pago, comprobar disponibilidad, pagar Sandbox, verificar ID y conversar.
- Probar PIN antes y después de finalizar una sesión de prueba, saldo y liquidación. Verificar productos físicos y digitales.

## Decisiones y limitaciones

Sin videollamada, cancelación de reservas pagadas, reembolsos automatizados ni disputas. No cambiar el reloj ni marcar pagos manualmente. Validar concurrencia en PostgreSQL.
