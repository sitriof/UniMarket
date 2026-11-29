# UniMarket 12.13 — Revisión previa a producción

No reemplaza archivos de la aplicación, no escribe en PostgreSQL, no crea transacciones Wompi y no copia ni cambia credenciales. No es una auditoría integral de seguridad.

## Windows, desde frontend, con Next detenido y PostgreSQL iniciado

1. `node --test scripts/deploy/preflight-policy.test.mjs`
2. `npx prisma validate --config prisma7.config.ts`
3. `npx prisma generate --config prisma7.config.ts`
4. `node scripts/prepare-swagger.mjs`
5. `node scripts/deploy/preflight.mjs`
6. `npm run typecheck`
7. `npm run build`

Detenerse si falla un paso. No ejecutar db push, db seed, reset ni aceptar pérdida de datos. Compartir únicamente mensajes de error depurados y el resultado final; nunca .env, claves, cookies ni cadenas de conexión. La comprobación usa la configuración efectiva de producción de Next, compara DATABASE_URL con .env de forma orientativa, verifica formato de claves Sandbox, PIN y origen, archivos Swagger/Prisma, directorios de almacenamiento y conexión PostgreSQL de solo lectura. No autentica las claves con Wompi, no revisa cada archivo ni valida el certificado público. `--https` exige orígenes HTTPS coincidentes cuando se conozca el dominio.

## Hallazgos del código

- `src/features/auth/services/session.service.ts`: cookie HttpOnly, SameSite=Lax, Secure en producción, token aleatorio almacenado como hash. Requiere HTTPS para desplegar fuera de localhost.
- `src/features/auth/services/request.service.ts`: comparación exacta con APP_ORIGIN, sin barra final.
- `src/features/auth/services/password.service.ts`: scrypt con sal. `src/features/auth/services/auth.service.ts` y rutas de login/registro no muestran un limitador específico de intentos; proteger con límites de frecuencia en proxy y controles de acceso antes de publicar. El registro aún admite contraseñas de 8 caracteres, mientras el cambio exige 12.
- `src/features/payments/wompi.ts`: únicamente claves Sandbox, checkout aún sin redirect-url. `PaymentPanel.tsx` admite ID de retorno y verificación manual. Preparar retorno con dominio HTTPS y webhook `/api/v1/webhooks/wompi`, validar una compra nueva en Sandbox; no tratar los pagos históricos DEMO como pagos del proveedor.
- `src/config/seo.ts`: mantener SEO_INDEXING=0 para escenario académico. Noindex no restringe acceso.
- `src/lib/storage.ts`: conservar STORAGE_DIR fuera de public y de directorios de compilación. Copiar images/digital/avatars junto al dump de PostgreSQL. Conservar DELIVERY_PIN_SECRET y las claves de prueba de forma privada; no transferir .env sin adaptar rutas y URL.
- `src/app/layout.tsx`: Inter vía next/font/google, la compilación puede necesitar acceso de red.
- `package.json`: no incluye preparación automática de Swagger; ejecutar el script antes de compilar. Conservar package-lock.json; instalar con npm ci en Ubuntu, generar Prisma para Linux. No copiar node_modules, .next ni src/generated/prisma de Windows.

## Siguiente fase: despliegue académico

Verificar VM/red/proxy reales, preparar usuario de servicio y PostgreSQL local sin exponer 5432, Node compatible con lockfile, respaldar BD y almacenamiento con aplicación detenida (sin script reset), restaurar en Ubuntu, configurar variables, iniciar con reinicio automático al arrancar VM, HTTPS y restricciones de acceso. Cambiar todas las contraseñas beta y admin, revocar sesiones, no compartir credenciales en repositorio. No abrir al público sin protección de acceso y autenticación; si hay protección frontal, exceptuar exclusivamente el webhook necesario y validar su firma/limitación. Mantener SEO apagado. Confirmar webhook y flujo Sandbox con dominio definitivo. No lanzamiento con dinero real.

Validación aquí: 14 pruebas unitarias de política y sintaxis de los tres módulos; no se dispone de PostgreSQL ni dependencias del usuario, por tanto falta ejecutar preflight, compilación y pruebas de despliegue en su entorno.
