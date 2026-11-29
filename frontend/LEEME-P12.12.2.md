# UniMarket · P12.12.2 — Usuarios beta

Requiere P12.12.1 instalado y ejecutado correctamente: `scripts/demo/reset-policy.mjs` debe existir. Se crean exclusivamente seis cuentas ficticias. No se cambia el esquema, package.json, API ni .env. Usa pg, dotenv y sharp ya presentes en frontend. No requiere `db:seed`. Detén Next.js y los procesos que escriban en PostgreSQL o STORAGE_DIR antes de empezar. El script únicamente admite PostgreSQL local `unimarket` o `unimarket_demo`, no producción. Rechaza cualquier actividad previa en las 29 tablas del reset; no sobrescribe ni elimina datos. Conserva los respaldos.

## PowerShell

```powershell
cd C:\Proyectos\UniMarket\frontend
node --test scripts/demo/users-policy.test.mjs
node scripts/demo/seed-users.mjs
```

La vista previa no crea filas ni archivos. Si la base está vacía, crea las cuentas (contraseñas de ejemplo solo para demostración local):

```powershell
$env:UNIMARKET_DEMO_PASSWORD = 'UniMarketBeta2026!'
$env:UNIMARKET_DEMO_ADMIN_PASSWORD = 'UniMarketAdmin2026!'
node scripts/demo/seed-users.mjs --apply --confirm=CREAR-USUARIOS-unimarket
Remove-Item Env:UNIMARKET_DEMO_PASSWORD, Env:UNIMARKET_DEMO_ADMIN_PASSWORD
node scripts/demo/seed-users.mjs --verify
```

Si el nombre de base es unimarket_demo, sustituye la confirmación por CREAR-USUARIOS-unimarket_demo. Puedes elegir contraseñas distintas de las de ejemplo (12–128 caracteres, sin espacios exteriores, una común para los cinco usuarios y otra para el administrador); conserva las contraseñas fuera del repositorio. No se escriben en archivos ni en el informe. Las contraseñas de ejemplo son públicas, no las uses en un servidor expuesto a Internet: antes del despliegue cambia las contraseñas y limita el acceso a la demostración.

| Email | Rol técnico | Contraseña de ejemplo |
|---|---|---|
| comprador@prueba.com | USER | UniMarketBeta2026! |
| vendedor@prueba.com | USER | UniMarketBeta2026! |
| tutor@prueba.com | USER | UniMarketBeta2026! |
| comodin1@prueba.com | USER | UniMarketBeta2026! |
| comodin2@prueba.com | USER | UniMarketBeta2026! |
| admin@prueba.com | ADMIN | UniMarketAdmin2026! |

Los hashes scrypt respetan exactamente los parámetros de password.service.ts, con una sal distinta por usuario. Los perfiles se identifican como ficticios y se crean con biografías, datos académicos públicos ilustrativos, y antigüedad simulada de 200 días. Si existe un programa activo cuyo nombre coincide, se vincula su ID; si no, se conserva solo el texto público. No se afirma que haya estudiantes reales ni se generan aceptaciones legales ficticias como si fueran consentimientos reales; emailVerifiedAt queda nulo. No se crean sesiones. Cada avatar WebP 512x512 se genera con iniciales en colores UniMarket y se almacena bajo una clave UUID con la URL que la API de avatares ya usa. La escritura SQL es parametrizada y transaccional. Si hay un fallo antes de intentar COMMIT, se revierte y se retiran los archivos nuevos; si COMMIT tiene resultado incierto, se conservan los archivos y se pide verificar. No reejecutes el reset a ciegas.

`--verify` comprueba las seis cuentas, sus roles, estado activo, correo sin verificar, URL y metadatos de cada WebP. No prueba el login; para hacerlo, inicia Next.js y usa las credenciales elegidas. Para pasar a P12.12.3 es preferible no registrar ni realizar compras manuales todavía. Si pruebas el inicio de sesión, cierra sesión después; la creación de actividad deberá tolerar sesiones de estas cuentas, sin resetearlas.

## Validación

14 pruebas automatizadas de la política de usuarios, roles, correos, contraseñas, guardas, SVG y compatibilidad scrypt. Sintaxis Node verificada. El entorno de preparación no tiene el PostgreSQL local ni las dependencias de frontend instaladas: la inserción SQL, renderizado sharp en Windows y el inicio de sesión deben comprobarse en el equipo del usuario.
