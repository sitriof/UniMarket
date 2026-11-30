# P12 — Documentación OpenAPI y Swagger

## Objetivo y alcance

Documentar la API REST `/api/v1` en OpenAPI 3.0.3 y Swagger UI. La especificación inicial de P12 registraba 50 rutas y 71 operaciones; P12.11.01 amplió a 51 rutas y 73 operaciones. Estas cifras corresponden a esas fases, no son un inventario verificado del estado actual.

## Implementación

- `/api-docs` y `/api-docs/openapi.json`, noindex, con acceso desde administración. Recursos locales de `swagger-ui-dist`, sin CDN.
- Los contratos describen entradas; muchas respuestas son envoltorios abiertos `data/message`, no esquemas exhaustivos. Zod, controles de autorización y reglas transaccionales del servidor siguen siendo obligatorios.
- Producción: explorador no interactivo; las rutas de eventos Wompi y vistas analíticas están bloqueadas en el explorador incluso para evitar envíos ficticios. Esto no sustituye los permisos reales de API.

## Preparación y verificación local

```bash
npm ci
node scripts/prepare-swagger.mjs
npm run typecheck
npm run dev
```

Consultar `http://localhost:3000/api-docs`. En desarrollo, probar GET categories/products, GET users/me, cart y orders con cookie HttpOnly de sesión; no copiar cookies a Swagger. POST favorites recibe productId, DELETE favorites/{productId} lo retira. Utilizar registro y checkout normales para consentimiento y pagos Sandbox. Las mutaciones modifican datos locales: usar exclusivamente registros de prueba.

Antes de compilar, preparar `public/swagger-assets`; respetar `APP_ORIGIN`. No publicar secretos. Las pruebas de la especificación no sustituyen pruebas de integración.
