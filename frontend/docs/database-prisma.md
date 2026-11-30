# Persistencia y Prisma ORM

## Configuración vigente

UniMarket utiliza PostgreSQL 18 y Prisma ORM 7.10.1 (`prisma`, `@prisma/client` y `@prisma/adapter-pg`), conforme a `package.json` y la configuración del proyecto. El documento inicial de Prisma 8 describía una API de contratos distinta y no corresponde al código vigente. No utilizar `prisma contract emit`, `prisma db init` ni archivos de contrato de Prisma 8 para esta aplicación.

| Archivo | Responsabilidad |
|---|---|
| [`prisma/schema.prisma`](../prisma/schema.prisma) | Modelos, enums, relaciones y generador de cliente |
| [`prisma7.config.ts`](../prisma7.config.ts) | Configuración CLI y lectura de `DATABASE_URL` |
| [`src/lib/prisma.ts`](../src/lib/prisma.ts) | Acceso de la aplicación al cliente ORM y PostgreSQL |
| `src/generated/prisma/` | Cliente generado, no versionar |
| [`prisma/seed.ts`](../prisma/seed.ts) | Inicialización local según alcance del script |

## Desarrollo local

Provisionar una base PostgreSQL de prueba y configurar `DATABASE_URL` en `frontend/.env` sin versionar credenciales. Desde `frontend`:

```bash
npx prisma validate --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```

Solo en una base local autorizada, tras revisar esquema, diferencias y respaldo, utilizar `npx prisma db push --config prisma7.config.ts` si es necesario sincronizar el esquema. No aceptar pérdida de datos ni usar `--force-reset`. No ejecutar seed ni reset contra producción.

## Operación

Mantener respaldos PostgreSQL y del almacenamiento de archivos asociados. Generar el cliente para el sistema operativo de destino y no copiar binarios generados de Windows a Linux. Ver [revisión previa a producción](P12.13-production-preflight.md), [respaldo y limpieza local](P12.12.01-local-demo-backup-and-reset.md) y [despliegue académico](P13-production-deployment.md).
