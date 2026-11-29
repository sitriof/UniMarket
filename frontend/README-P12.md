# UniMarket P12 — Swagger y OpenAPI

Compatible con P11.3 y las correcciones de Navbar y Tutorías. No sustituye esos archivos ni modifica Prisma, Wompi, ni los permisos de la API.

## Instalar

1. Detener Next.js. Copiar los archivos del ZIP a la raíz frontend.
2. `npm install swagger-ui-dist@5 --save-exact` (necesita acceso al registro npm; el lockfile se actualiza en tu equipo).
3. `node scripts/prepare-swagger.mjs` (copia localmente JS, CSS y licencia de Swagger; no usa CDN).
4. `npm run typecheck` y `npm run dev`.
5. Abrir http://localhost:3000/api-docs. JSON: http://localhost:3000/api-docs/openapi.json. También hay un acceso en /admin.

## Demostración

- GET /categories y GET /products: públicas. Abrir operación, Try it out, Execute.
- Iniciar sesión en la tienda con una cuenta de prueba. GET /users/me, GET /cart y GET /orders usan la cookie HttpOnly del navegador. No uses Authorize para copiar una cookie ni introduzcas credenciales reales.
- Para añadir un favorito, copia un ID de producto devuelto por GET /products. POST /favorites recibe productId. DELETE /favorites/{productId} lo retira. Usa solo datos de prueba.
- Para registro usa la página /registro, que obtiene las versiones y huellas legales vigentes. El contrato también está documentado en Swagger. Para pagos usa el checkout normal (Sandbox). Las pruebas de mutaciones pueden modificar registros reales del entorno local.
- Los eventos Wompi y vistas analíticas están documentados, pero bloqueados por el explorador para evitar envíos ficticios. En producción el explorador no ejecuta solicitudes; esto no cambia la autorización real de las rutas API.

## Despliegue

Ejecuta el paso de preparación de recursos después de instalar dependencias y antes de `npm run build`. Incluye public/swagger-assets en el artefacto de despliegue. Los archivos Swagger no vienen dentro del ZIP porque se obtienen de la dependencia npm. No se requiere conexión al CDN durante el uso. APP_ORIGIN debe coincidir con el origen de navegación para las mutaciones.

## Alcance y verificación

OpenAPI 3.0.3 contiene 50 rutas y 71 métodos explícitos verificados contra los route.ts de P11.3. Los cuerpos describen los campos de entrada; las respuestas de muchos endpoints son envoltorios abiertos (data/message), no esquemas exhaustivos de entidades. Los permisos, restricciones transaccionales y errores dependen del servidor; la documentación no reemplaza la validación Zod ni las pruebas. No se exponen secretos. Noindex en ambas rutas. Se mantuvo cacheComponents. No se pudo instalar ni probar Swagger UI ni ejecutar el build completo en el entorno de preparación; verificar localmente. Si npm no puede acceder al registro, el JSON seguirá siendo legible tras extraer el ZIP.
