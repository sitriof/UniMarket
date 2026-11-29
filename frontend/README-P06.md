# UniMarket P06 — Entregas
Aplicar sobre P05 con correcciones 01 y 02. Copia de seguridad de código y PostgreSQL.

- Prisma: validate, db push sin flags destructivos, generate; usar --config prisma7.config.ts.
- npm run typecheck; npm run dev.
- Digital: POST autenticado, comprador y pago aprobado, archivo privado. Se registra inicio de descarga, no recepción completa de bytes. Primera descarga iniciada marca entrega y libera saldo simulado.
- Físico: vendedor coordina por correo, marca listo; comprador confirma recepción. No se comparten correos antes del pago.
- Pedido completado cuando todas las líneas están entregadas.
- Pruebas: comprador autorizado, otra cuenta denegada, pedido impago denegado, descarga repetida, pedido mixto, vendedor no puede confirmar recepción.
- Límites: archivo en memoria (hasta 100 MiB), sin disputas, sin chat, sin entrega parcial por unidad, sin pagos reales. No se modifican los módulos de Wompi.
