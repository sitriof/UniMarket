# UniMarket 07C — Checkout y actualización de pagos

Aplicar sobre 07B validado. No modifica Prisma, dependencias, secretos, comisiones ni el webhook existente.

- Abre Wompi en una pestaña independiente; si el navegador la bloquea, ofrece un enlace explícito.
- Consulta el estado local autenticado cada cinco segundos con la pestaña visible y al recuperar el foco. Si existe ID y el pago sigue pendiente, consulta Wompi como máximo una vez cada 20 segundos por panel abierto. No se trata de un límite global del servidor.
- El ID manual sigue disponible como respaldo. No se implementa búsqueda por referencia sin documentación verificada. Sin retorno público, webhook o ID conocido, un pago nuevo no se puede identificar automáticamente desde localhost.
- Conserva las reglas previas de reintentos y reservas. No reabrir el checkout si existe una transacción para la referencia. El enlace alternativo solo debe utilizarse si no se abrió Wompi.
- Durante el despliegue: configurar HTTPS público, verificar retorno y webhook con transacciones Sandbox y probar idempotencia y estados pendientes. No activar producción todavía.

Instalación: detener Next.js, respaldar el código, extraer ZIP en frontend, npm run typecheck, npm run dev.

Pruebas: compra de producto y tutoría, apertura en pestaña separada, bloqueo de ventanas emergentes, verificar manualmente un ID, comprobar que cambios locales se muestran sin recargar manualmente, probar pago pendiente con ID conocido y rechazo/reintento. Probar que otra cuenta no puede consultar el endpoint GET. No se ha ejecutado el proyecto completo en este entorno.
