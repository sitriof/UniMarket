# P02 — Favoritos y carrito

## Objetivo y alcance

Gestionar listas de favoritos y carritos asociados a cada usuario autenticado. La fase precede a la reserva de inventario y al pago.

## Implementación y reglas de negocio

- Favoritos y carrito requieren sesión y persisten entre sesiones.
- Comprar ahora conserva la cantidad existente si es mayor y abre el carrito. Los recursos digitales admiten una unidad.
- Los artículos no disponibles permanecen visibles para retirarlos. Los contadores se actualizan mediante un evento local y al recuperar el foco.

## Criterios de aceptación

- Agregar y retirar favoritos desde catálogo y detalle; comprobar persistencia con dos cuentas.
- Validar cantidades, stock insuficiente, compra propia rechazada, producto pausado y vaciado con confirmación.
- Comprobar aislamiento entre cuentas.

## Decisiones y limitaciones

En P02 no se reservaba inventario ni se habilitaba el pago; estas capacidades se incorporaron en P03 y P05. No hay sincronización instantánea entre pestañas. No exigió cambios de Prisma ni dependencias.

## Verificación técnica

Desde `frontend`, ejecutar `npm run typecheck` y `npm run dev`.
