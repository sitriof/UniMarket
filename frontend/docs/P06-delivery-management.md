# P06 — Entregas de productos

## Objetivo y alcance

Completar entregas físicas y digitales después de pago verificado.

## Implementación y reglas de negocio

- Descarga digital mediante POST autenticado, comprador autorizado y pago aprobado; archivo privado. Se registra inicio de descarga, no recepción completa de bytes. Primera descarga iniciada marca entrega y libera saldo simulado.
- En esta fase el vendedor coordinaba por correo, marcaba listo y el comprador confirmaba recepción. No se compartían correos antes de pagar.
- El pedido se completa al entregar todas sus líneas.

## Criterios de aceptación

- Denegar descarga a otra cuenta o pedido impago; probar descargas repetidas, pedido mixto y que el vendedor no confirme recepción por el comprador.

## Decisiones y limitaciones

Carga de archivo en memoria hasta 100 MiB. No contempla disputas ni entrega parcial por unidad. La confirmación física anterior fue sustituida por PIN en P06.01; el chat también se añade allí. No modifica Wompi.
