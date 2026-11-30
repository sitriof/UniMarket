# P07C — Checkout y actualización de pagos

## Objetivo y alcance

Conservar la tienda abierta al pagar y actualizar el estado sin recarga manual.

## Implementación y reglas de negocio

- Checkout Wompi en pestaña independiente; enlace alternativo si el navegador bloquea la apertura.
- Consultar estado local autenticado cada 5 s con pestaña visible y al recuperar foco. Con ID conocido y pendiente, consultar Wompi como máximo cada 20 s por panel abierto; no es límite global.
- ID manual como respaldo. No buscar por referencia sin contrato verificado; sin retorno público, webhook o ID conocido no se identifica automáticamente un pago nuevo desde localhost.
- No reabrir checkout si existe una transacción para la referencia. El enlace alternativo solo si no abrió la pestaña.

## Criterios de aceptación

- Producto y tutoría, bloqueo de ventana, ID manual, cambio de estado, pendiente, rechazo y reintento; denegar consulta de otra cuenta.

## Decisiones y limitaciones

No modifica esquema, secretos, comisiones ni webhook. HTTPS, idempotencia y recepción del webhook deben verificarse en el entorno público. Solo Sandbox.
