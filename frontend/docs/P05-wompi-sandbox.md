# P05 — Integración de Wompi Sandbox

## Objetivo y alcance

Integrar checkout hospedado de Wompi en ambiente de pruebas, preservando las reservas y las reglas de P04.

## Implementación y reglas de negocio

- Firma de integridad en servidor; persistencia del intento antes de abrir checkout. Con ID de retorno se consulta Sandbox desde el servidor; el webhook valida firma y consulta independientemente. No se confía en el navegador.
- Los intentos iniciados conservan la reserva aunque venza. Reintento solo tras estado terminal verificado; no se cancela tras iniciar un intento. Si falta ID de transacción, conciliar manualmente con el Dashboard.
- Webhook: `/api/v1/webhooks/wompi`, URL HTTPS pública. Localhost no recibe eventos externos. Con ID conocido, la verificación manual permite comprobar el estado.
- Finanzas reconoce `WOMPI_SANDBOX` y `APPROVED`. Utilizar únicamente claves y tarjetas de prueba.

## Criterios de aceptación

- Probar transacciones aprobadas, rechazadas y pendientes; recarga, retorno e ID manual.
- Comprobar que el navegador no puede aprobar el pago y que no se libera reserva de intento pendiente.

## Decisiones y limitaciones

Sin cambios de esquema ni dependencias. P07C amplía la actualización de pagos; P06 incorpora entregas. No habilitar pagos reales: requieren conciliación de abandonos, pagos tardíos, caducidad, reembolsos y autorización comercial. La recepción efectiva del webhook requiere prueba independiente.
