# UniMarket 12.12.3 — Actividad comercial de demostración

Requiere los paquetes 12.11.1, 12.12.1 y 12.12.2 instalados; `scripts/demo/reset-policy.mjs` del 12.12.1. No cambia el esquema, las APIs, el código de aplicación ni la configuración. Usa `pg`, `dotenv` y `sharp` que ya están instalados en UniMarket. Ejecutar con Next.js detenido y PostgreSQL iniciado.

```powershell
cd C:\Proyectos\UniMarket\frontend
node --test scripts/demo/activity.test.mjs
node scripts/demo/seed-activity.mjs
node scripts/demo/seed-activity.mjs --apply --confirm=CREAR-ACTIVIDAD-unimarket
node scripts/demo/seed-activity.mjs --verify
npm run dev
```

La vista previa no escribe. Solo PostgreSQL local `unimarket` o `unimarket_demo`; para esta última adaptar confirmación. Exige exactamente las seis cuentas activas esperadas, las categorías activas requeridas y las tablas de actividad vacías (excepto usuarios, sesiones y consentimientos, que se conservan). No elimina ni sobrescribe registros. Si algo falla antes del COMMIT, revierte SQL e intenta retirar exclusivamente archivos nuevos. Si COMMIT resulta incierto, no repetir: revisar. Mantener respaldo previo. No ejecutar concurrentemente con otros procesos de la aplicación. Verificar antes de iniciar Next.js y realizar operaciones nuevas: la verificación exige cantidades y estados del escenario recién creado, no es un auditor general de cambios posteriores.

## Escenario

45 publicaciones (20 físicas, 25 digitales PDF), 45 ilustraciones WebP, 25 documentos breves originales de una página (cinco asignaturas, cinco tipos de recurso por asignatura; ejercicios de muestra compartidos dentro de cada asignatura), 10 servicios de tutoría, 60 horarios (30 reservados/históricos o cancelados y 30 libres futuros), 50 pedidos de productos y 30 pedidos de tutoría. 35 reseñas de producto, 20 de tutoría, 40 de perfiles; 25 conversaciones y 150 mensajes; 30 favoritos, 5 carritos y 10 líneas; 8 liquidaciones históricas en el escenario de prueba, sujetas al mínimo de desembolso; 4 cupones, 3 promociones, 8 casos, 540 agregados diarios ficticios y 7 auditorías de creación de promociones/cupones. No se simulan consentimientos, verificaciones de correo ni referidos. Existencias físicas representan las cantidades restantes; los productos agotados no aparecen en el catálogo. Dos pedidos pendientes (comodines) duran 30 minutos según la regla real; expiran normalmente y liberan inventario. Los horarios se calculan respecto a la ejecución. El comprador principal no tiene un pedido pendiente inicialmente, para permitir una compra nueva durante la presentación.

**Todos los datos son ficticios.** Los pagos históricos se almacenan como aprobados con `provider=WOMPI_SANDBOX` porque el código actual usa ese valor para habilitar entregas, opiniones y finanzas, pero con `reference=DEMO-...`, `paymentMethod=DEMO` y `providerTransactionId=NULL`. No se realiza ninguna petición a Wompi, ni existe una transacción externa que conciliar para estos registros. La interfaz actual puede mostrar esos pagos como Sandbox aprobado; explicar esta distinción durante la presentación. Para demostrar la integración, realizar una compra nueva con Wompi Sandbox. No mezclar con operaciones reales ni exponer cuentas beta con contraseñas conocidas a Internet. Los contadores de analítica son sintéticos, no tráfico observado. No se modifican reglas de reconocimiento, de modo que la aparición de insignias depende de la configuración conservada.

Pruebas locales realizadas en el entorno de preparación: 12 casos de Node, comprobación sintáctica, campos contra esquema Prisma, PDF de muestra abierto y renderizado. No hay PostgreSQL local de la instalación del usuario ni Sharp disponible en este entorno; la inserción real, generación WebP y verificación de la base quedan a cargo de los comandos de arriba.
