# UniMarket — Paquete 11: SEO, SEM y analítica propia
Base: exportación Perfiles-Reputacion + paquetes 08.1, 08.2, 09, 09.1 y 10 confirmados. No instala dependencias ni cambia pagos.

## Instalación local (PowerShell)
Detener Next.js y respaldar proyecto y PostgreSQL. Extraer en frontend. Ejecutar individualmente:
```
npx prisma validate --config prisma7.config.ts
npx prisma db push --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npx tsx scripts/update-analytics-privacy.ts
npm run typecheck
npm run dev
```
No aceptar pérdida de datos; si falla algún paso detenerse. El script añade información sobre analítica a la política publicada y conserva los consentimientos anteriores. Revisa el texto desde CMS. No se necesita Google Analytics: el profesor permite otra herramienta.

## Prueba de impacto
En otra ventana de navegador (sin cookies previas), entrar por `http://localhost:3000/productos?utm_source=instagram&utm_medium=social&utm_campaign=unimarket_lanzamiento`. Permitir analítica y navegar por Inicio, Productos y Tutorías. Abrir `/admin?section=analytics` como ADMIN. Consultar 7, 30 o 90 días. Probar otra ventana privada con `utm_source=campus&utm_medium=qr&utm_campaign=unimarket_lanzamiento`. Rechazar en una tercera ventana y confirmar que no suma vistas. Preferencias en el footer permiten cambiar elección. Los contadores agregados no identifican usuarios, no son visitas únicas, no permiten atribuir ventas por canal; no se debe presentar como conversión. Los datos de pagos son Wompi Sandbox. No hay retención automática, exclusión de administradores ni filtrado sofisticado de bots. Los enlaces UTM pueden ser manipulados; no prueban por sí solos campaña real. Límite global en memoria 600 solicitudes/minuto, no distribuido. Para una campaña pública real revisar privacidad, controles antiabuso y registros del proxy.

## SEO
Por defecto noindex, robots.txt Disallow / y sitemap vacío. Al desplegar, solo si se autoriza indexar públicamente, añadir a .env `SITE_URL=https://<dominio-publico>` y `SEO_INDEXING=1`, reconstruir y verificar robots, sitemap, canonical y metadatos OG. Mantener `SEO_INDEXING=0` durante demostración pública si contiene datos de prueba. Las rutas públicas de inicio, catálogo, categorías, tutorías y productos disponibles se preparan para indexar; perfiles, admin, cuenta y documentos quedan noindex. Sitemap limitado a 5000 productos y cacheado temporalmente; no incluye perfiles. No se garantiza indexación ni posicionamiento. Robots no sustituye permisos de acceso. Probar en el servidor final.

## Estrategia multicanal y SEM
Ver ESTRATEGIA-P11.md. No se han ejecutado anuncios ni gastado dinero. Capturas de publicaciones, enlaces reales, métricas del panel y resultados se deben adjuntar a la sustentación. Documentar cambios posteriores al backlog en el sistema de seguimiento o correo del docente.
