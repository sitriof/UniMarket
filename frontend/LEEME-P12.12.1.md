# UniMarket — 12.12.1 · Respaldo y limpieza local

Requiere P12.11.1 instalado, Node.js y las dependencias `pg` y `dotenv` ya instaladas, PostgreSQL local (base `unimarket` o `unimarket_demo`, esquema `public`) y las herramientas pg_dump/pg_restore de una versión compatible. No cambia el esquema, las APIs, package.json ni `.env`.

**Destructivo únicamente con `--apply` y la confirmación exacta.** Está destinado a una instalación exclusiva de pruebas; no ejecutarlo si hay datos reales, si otra base usa el mismo almacenamiento o si otro servidor sigue conectado. No ejecutar en producción. No cancela ni revierte pagos en Wompi. Las credenciales del administrador también se eliminan y se regenerarán en el siguiente paquete. Las sesiones del navegador dejarán de ser válidas.

## 1. Detener Next.js y consultar

Desde PowerShell en Windows, detén Next.js (Ctrl+C) y cualquier otro proceso que escriba en la base o almacenamiento. Mantén PostgreSQL iniciado.

```powershell
cd C:\Proyectos\UniMarket\frontend
node --test scripts/demo/reset-policy.test.mjs
node scripts/demo/reset.mjs
```

Lee las cantidades, el nombre de la base y la ubicación de STORAGE_DIR. Este modo no modifica filas ni archivos. Lee `.env` del proyecto y rechaza conflictos con otras configuraciones .env o variables del proceso. No compartas credenciales ni `.env`.

## 2. Ejecutar solo cuando la vista previa sea correcta

El script busca `pg_dump.exe` y `pg_restore.exe` en `C:\Program Files\PostgreSQL\18\bin` (Windows). Si PostgreSQL está en otro lugar, adapta esta variable de sesión de PowerShell:

```powershell
$env:UNIMARKET_PG_BIN = "C:\Program Files\PostgreSQL\18\bin"
```

La carpeta de respaldo debe ser absoluta, fuera del proyecto y STORAGE_DIR, con espacio suficiente y acceso privado. Para la base `unimarket`:

```powershell
node scripts/demo/reset.mjs --apply --confirm=BORRAR-REGISTROS-unimarket "--backup-dir=D:\Descargas - HDD\UniMarket-Respaldos"
```

Si la vista previa dice `unimarket_demo`, sustituye la confirmación por `BORRAR-REGISTROS-unimarket_demo`.

El script valida la lista exacta de tablas públicas, rechaza pagos cuyo proveedor no sea WOMPI_SANDBOX, bloquea temporalmente escrituras en las tablas conocidas y vuelve a consultar los registros. Genera `database.dump` en formato custom de PostgreSQL y comprueba que `pg_restore --list` pueda leerlo. Copia los archivos de images/digital/avatars cuyos nombres coincidan con las claves UUID del almacenamiento de la aplicación (incluidos huérfanos) y verifica SHA-256. `manifest.json` registra cantidades, claves y hashes. Solo después ejecuta DELETE en las 29 tablas de actividad, dentro de una transacción. Si falla el respaldo o el borrado SQL, no inicia el borrado de archivos. Tras COMMIT elimina exclusivamente archivos respaldados cuyo contenido no haya cambiado. No hay DROP, TRUNCATE, CASCADE ni migraciones. Los archivos no gestionados (nombres desconocidos, carpetas, enlaces) se dejan intactos y se informan. `resultado.json` informa los registros conservados y los archivos que no pudo eliminar. El respaldo incluye hashes de contraseñas y datos privados: no lo subas a redes, correo ni repositorios.

## 3. Verificar

```powershell
node scripts/demo/reset.mjs
```

Las 29 tablas de actividad deben tener cero filas, las cinco de configuración conservar sus cantidades, y los archivos gestionados deben ser cero. Si no es así, no vuelvas a ejecutar a ciegas: revisa el resultado y el respaldo. Si el proceso termina después del COMMIT pero antes de retirar los archivos, la base ya quedó limpia; conserva los respaldos y reporta los archivos pendientes. No inicies todavía Next.js ni el seed general; el próximo paquete creará los usuarios beta y administrador con datos ficticios.

## Recuperación

El respaldo contiene un dump de la base completa, no un volcado SQL plano. Para recuperar, restaura en una base nueva y vacía, con `pg_restore --exit-on-error --no-owner --no-privileges -d <base_recuperacion> <ruta_database.dump>` y copia los archivos respaldados a una ubicación de almacenamiento independiente. Requiere un usuario con permisos sobre esa base y herramientas compatibles. No uses `--clean` contra la base de trabajo. Compara hashes y conteos, y prueba la aplicación antes de apuntar `.env` a la copia. `pg_restore --list` comprueba la lectura del índice del dump, no prueba una restauración completa; ésta queda pendiente de validar en tu PostgreSQL.

## Pruebas realizadas

15 pruebas Node.js de las reglas y el orden de borrado, incluyendo todos los modelos del esquema de P12.11.1 y sus relaciones explícitas. Sintaxis JavaScript verificada. No se ha conectado al PostgreSQL del usuario ni ejecutado el proceso destructivo en una base real.
