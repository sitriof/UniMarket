# P03 — Checkout y pedidos

## Objetivo y alcance

Crear pedidos con reserva temporal de inventario y controles de concurrencia, antes de integrar la pasarela.

## Implementación y reglas de negocio

- Reserva de 30 minutos. El stock representa unidades libres: se reduce al crear el pedido y se restaura al cancelar en transacción serializable. Al llegar a cero, el producto queda RESERVED.
- Se bloquea la edición de productos físicos con pedidos pendientes. Un pedido pendiente por comprador; el intento reutiliza la referencia UUID en reintentos de la pantalla. El checkout contrasta precios y cantidades con la base de datos y vacía el carrito al crear el pedido.
- Caducidad perezosa al consultar catálogo, carrito, pedidos y gestión, en lotes de hasta 100. Solo libera pedidos sin registros de pago. Cancelar no recupera el carrito.
- API: `GET/POST /api/v1/orders`, `GET/DELETE /api/v1/orders/[id]`, `GET /api/v1/sales`. POST recibe reference UUID, total e items con id de CartItem, quantity y price; sesión, mismo origen y aislamiento.

## Criterios de aceptación

- Dos compradores y un vendedor: competir por stock 1, cancelar dos veces y comprobar que no se duplica inventario.
- Probar recurso digital, historial de compras/ventas, expiración tras 30 minutos y aislamiento.

## Decisiones y limitaciones

P03 no ejecutaba pagos ni entregas. La expiración no es un trabajador programado; los intentos de pago requieren conciliación, no liberación automática. HTTPS es necesario fuera de localhost para `crypto.randomUUID`.

## Verificación técnica

`npm run typecheck` y `npm run dev`; sin dependencias ni migraciones nuevas en esta fase.
