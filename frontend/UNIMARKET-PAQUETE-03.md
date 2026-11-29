# Paquete 03 — Checkout y pedidos
No requiere migraciones ni dependencias. Extraer en frontend y ejecutar npm run typecheck y npm run dev.

Reserva de 30 minutos: stock representa unidades libres; se decrementa al crear un pedido y se restaura al cancelar, en una transacción serializable. Si llega a cero, status RESERVED. Las modificaciones de productos físicos con pedidos pendientes se bloquean en el servicio de gestión. Un pedido pendiente por comprador. La referencia del intento se reutiliza en reintentos de la misma pantalla. Se vacía el carrito al crear el pedido. El checkout comprueba precios y cantidades del resumen contra la base de datos.

Caducidad perezosa: se procesa al consultar catálogo, carrito, pedidos y al realizar ciertas acciones de gestión. Lotes de hasta 100 pedidos; no es una tarea programada. Solo se liberan pedidos sin registros de pago; no habilitar la pasarela sin conciliación de pagos tardíos y lógica de confirmación. No hay cobros ni entregas automáticas en este paquete. En producción se requiere HTTPS (crypto.randomUUID en checkout) y un trabajador de expiración.

Pruebas: dos compradores y un vendedor, producto físico con stock 1, recurso digital, carrito, crear pedido, comprobar stock y estado, intentar compra concurrente, cancelar, verificar restauración y que cancelar dos veces no incremente stock. Revisar Mis compras / Mis ventas, aislamiento entre cuentas y vencimiento tras 30 minutos y una nueva consulta. Los pedidos cancelados no restauran el carrito.

API: GET/POST /api/v1/orders, GET/DELETE /api/v1/orders/[id], GET /api/v1/sales. POST requiere reference UUID, total y items [{id (CartItem),quantity,price}]. Todas usan handle de shopping para sesión y origen. No se exponen datos de otros compradores.
