# UniMarket P12.13.1 — Corrección de compilación

Aplicar sobre P12.13. Detener Next.js. Copiar los archivos del ZIP a la raíz frontend, conservando rutas. No cambia Prisma, dependencias ni datos. Ejecutar `npm run typecheck` y `npm run build`. Comprobar que desaparezcan HANGING_PROMISE_REJECTION y avisos de rastreo. No se ha ejecutado Next.js en el entorno de generación del paquete.

23 rutas GET de API de datos esperan `connection()` antes de acceder a datos o capturar excepciones. Se mantienen los métodos de escritura, autenticación y contratos HTTP. Cache Components permanece activo. El almacenamiento se provisiona por separado: las anotaciones turbopackIgnore excluyen rutas dinámicas del rastreo de archivos, no desactivan las validaciones de claves ni cambian permisos. Copiar y respaldar STORAGE_DIR de forma independiente al desplegar. No exponer cuentas beta con contraseñas conocidas ni credenciales de prueba públicamente.
