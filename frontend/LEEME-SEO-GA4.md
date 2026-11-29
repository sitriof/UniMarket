# UniMarket — Actualización SEO e identidad de marca

Fecha: 29/11/2026. Base: `ba06621549b2bc5ea370f65eadf5e06c968f2f7f`, rama `main`, exportación de 367 archivos `UniMarket-Codigo-Actualizado-SEO-20261129-104952.txt`. Este paquete se extrae en **C:\Proyectos\UniMarket**, no en frontend, porque el ZIP ya contiene esa carpeta.

## Alcance

- Títulos SEO absolutos, coherentes en HTML, Open Graph y Twitter. Inicio: `UniMarket | Marketplace universitario en Cartagena`. Las otras páginas públicas y detalles de producto usan `Título | UniMarket`.
- Descripciones específicas de inicio, catálogo, categorías, tutorías y promociones; las fichas de producto conservan la descripción del vendedor y añaden un aviso de pagos simulados. No cambia el contenido almacenado en PostgreSQL.
- JSON-LD `WebSite` y `Organization` exclusivamente en la portada, con nombre preferido UniMarket, alternativo UniMarket UDC, URL canónica, idioma, identidad independiente y logo. No se declara afiliación institucional ni datos de una entidad legal inexistente.
- `BreadcrumbList` en fichas públicas existentes de productos, después de revalidar su visibilidad. Ruta Inicio → Productos → publicación; no se añade navegación visual ni se marcan filtros como páginas canónicas. Se conserva la ruta visible por categoría.
- Recursos PNG públicos: `brand/unimarket-logo.png` (512×512; derivado del icono de gorra y bolsa doradas ya aportado) y `brand/unimarket-social.png` (1200×630, tarjeta de marca con aviso de demostración). Los detalles emplean la foto pública del producto si su URL coincide con el endpoint de imágenes de UUID; si no, usan la tarjeta de marca. Twitter usa formato summary para foto de producto y summary_large_image para tarjeta. Las imágenes de producto mantienen los permisos existentes; no se garantiza que todas las plataformas sociales las muestren.
- El favicon ICO, las reglas robots, el sitemap, el layout, rutas de verificación Google, rutas privadas, analítica, consentimiento, Wompi, Prisma, almacenamiento, dependencias y CMS no se modifican. `SEO_INDEXING` y `SITE_URL` conservan el control existente; JSON-LD solo se emite si se habilita indexación y existe un origen HTTPS válido. Los scripts JSON-LD escapan caracteres `<` de los datos variables.
- `ESTRATEGIA-P11.md` actualizado para reflejar el GA4 ya integrado localmente, el estado de Search Console y las limitaciones de métricas simuladas.
- Se omiten `Product`, `Offer`, `AggregateRating` y reseñas enriquecidas porque la actividad y las transacciones son académicas/simuladas. No se agregan Merchant Center, Google Ads ni datos ficticios de afiliación. No se garantiza la indexación, el nombre, la imagen o el favicon mostrado en Google.

## Instalación local (Windows)

1. Detener Next.js local con Ctrl+C en su terminal, si está ejecutándose. No detener Ubuntu. En `C:\Proyectos\UniMarket` ejecutar `git status --short` y `git rev-parse --short HEAD`. La base esperada es `ba06621` con árbol limpio; si no coincide, revisar antes de sobrescribir archivos. Conservar el ZIP y una copia del código previo; Git conserva los archivos rastreados de la base.
2. Descargar `UniMarket-Actualizacion-SEO.zip` y extraer desde la raíz. Ajustar la ruta del ZIP a su ubicación real (ejemplo):

```powershell
Expand-Archive -LiteralPath 'D:\Descargas - HDD\UniMarket-Actualizacion-SEO.zip' -DestinationPath 'C:\Proyectos\UniMarket' -Force
```

3. Ejecutar `git status --short`, `git diff --stat`, `git diff --check` y revisar los archivos nuevos. No hacer commit aún.
4. Cambiar a `frontend` y ejecutar de manera individual:

```powershell
npx tsx scripts/test-seo.ts
npm run lint
npm run typecheck
npm run build
```

Detenerse ante un error. No se necesita npm install, migración, seed, cambio de .env ni reiniciar PostgreSQL por este paquete.

## Comprobación local de metadatos

Con la configuración local habitual, si SEO_INDEXING=0 o SITE_URL no es válido, la ausencia de JSON-LD es intencional. Para verificar el caso habilitado, abrir una terminal PowerShell dedicada en frontend, sin modificar .env, con Next local detenido. Configurar solo en ese proceso:

```powershell
$env:SITE_URL = 'https://unimarket-udc.duckdns.org'
$env:SEO_INDEXING = '1'
npm run dev
```

No abrir puertos ni publicar ese servidor de desarrollo. Desde otra terminal, inspeccionar `http://localhost:3000/` y el catálogo con navegador o `Invoke-WebRequest -UseBasicParsing`. Comprobar el título, canonical al dominio de producción, robots index/follow, imágenes sociales y JSON-LD en inicio. En un producto disponible, comprobar `BreadcrumbList`, foto y texto de demostración. En un producto inexistente y rutas privadas, verificar noindex o acceso denegado según reglas existentes. Inspeccionar los HTML completos (metadatos dinámicos pueden llegar en streaming). Abrir localmente `/brand/unimarket-logo.png` y `/brand/unimarket-social.png`; probar catálogo, tutorías, carrito y preferencias analíticas. Detener dev y cerrar la terminal dedicada para descartar las variables temporales. No usar esta prueba como evidencia de despliegue.

## Despliegue posterior

Solo después de las pruebas, actualizar GitHub. Antes de desplegar GA4 en producción, actualizar la política de privacidad publicada desde el CMS de producción (base distinta a local), incluyendo consentimiento, Google, identificadores técnicos e importes de pruebas. Verificar respaldo y variables del servidor sin imprimir secretos. No es necesario reconfigurar sitemap ni favicon. Mantener el control de indexación autorizado, reconstruir Next con el identificador público GA4 y recrear el contenedor según el procedimiento de despliegue. Validar la versión pública, las preferencias de analítica y una compra Sandbox. Vincular GA4 con Search Console. En Search Console, inspeccionar la portada después del despliegue, usar prueba en directo y solicitar indexación cuando haya cuota; revisar sitemap e informes después de que se procesen. No repetir solicitudes constantemente. Si persiste «No se ha podido obtener», revisar alcance externo, DNS y registros reales del proxy; una respuesta 200 local con User-Agent simulado no prueba el acceso real de Google.

**Seguridad pendiente:** el proyecto es una demostración pública. Los documentos de la exportación contienen contraseñas de ejemplo de cuentas beta y administrador; si coinciden con cuentas activas, deben cambiarse y revocar sesiones antes de mantener la exposición pública. robots.txt/noindex no protege accesos. Este paquete no modifica esas cuentas ni realiza una auditoría de seguridad. No introducir datos personales reales o tarjetas reales.

## Validación de preparación

- 367 entradas de código del TXT analizadas por ruta; cambios limitados a los archivos incluidos.
- TypeScript 5.8.3: comprobación estricta de tipos del modelo puro, configuración site y script de pruebas; 7 pruebas Node superadas.
- Transpilación sintáctica de 10 archivos TS/TSX; resolución de importaciones locales sobre la exportación y los archivos nuevos.
- Pruebas de metadatos y componentes con módulos sustitutos mínimos: títulos absolutos, canonical, imágenes, fallback y guardas de indexación, serialización. No se trata de una prueba con el runtime real de Next/React.
- PNG verificados, incluida inspección visual de la tarjeta social. No se ejecutó ESLint ni el typecheck/build completo con Next 16.4.6, Prisma generado o PostgreSQL; faltan las dependencias y entorno reales. Las instrucciones del AGENTS.md remiten a las guías Next de node_modules, que no estaban incluidas en el TXT. Revisar el resultado local antes de desplegar. No hubo acceso a Google, Wompi, servidor remoto ni base del usuario durante la preparación.

## Reversión antes de commit

Si la base era limpia, restaurar solamente los archivos rastreados de este paquete desde HEAD y eliminar únicamente los archivos nuevos indicados en la lista siguiente. No ejecutar `git reset --hard`, `git clean -fd` ni scripts de base de datos.

Archivos modificados:
- `frontend/src/config/seo.ts`
- `frontend/src/app/page.tsx`
- `frontend/src/app/productos/page.tsx`
- `frontend/src/app/categorias/page.tsx`
- `frontend/src/app/tutorias/page.tsx`
- `frontend/src/app/promociones/page.tsx`
- `frontend/src/features/marketplace/components/ProductDetails.tsx`
- `frontend/ESTRATEGIA-P11.md`

Archivos nuevos:
- `frontend/src/config/seo-model.ts`
- `frontend/src/components/seo/StructuredData.tsx`
- `frontend/scripts/test-seo.ts`
- `frontend/public/brand/unimarket-logo.png`
- `frontend/public/brand/unimarket-social.png`
- `frontend/LEEME-SEO-GA4.md`
