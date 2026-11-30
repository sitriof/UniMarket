# UniMarket — Aplicación full-stack

Aplicación Next.js de UniMarket, marketplace universitario C2C para materiales académicos y tutorías. La interfaz y los Route Handlers de la API residen en el mismo proyecto, con servicios de dominio y persistencia PostgreSQL mediante Prisma.

**Proyecto académico:** las operaciones monetarias se ejecutan exclusivamente en Wompi Sandbox; no representan ventas ni desembolsos reales.

## Inicio local

Requisitos: Node.js 24, npm, PostgreSQL 18 y una base local autorizada. Configurar `frontend/.env` sin versionar secretos; consultar la [guía de persistencia](docs/database-prisma.md) y el [README principal](../README.md).

Desde este directorio:

```bash
npm ci
npx prisma validate --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
node scripts/prepare-swagger.mjs
npm run dev
```

Abrir `http://localhost:3000`. Si la base aún no tiene esquema, revisar las instrucciones de la guía de persistencia antes de sincronizar. No utilizar una base de producción para desarrollo.

## Estructura

| Directorio | Responsabilidad |
|---|---|
| `src/app/` | Páginas, layouts, Route Handlers y metadatos |
| `src/features/` | Componentes, servicios y reglas por dominio |
| `src/components/` | UI compartida, layout y componentes SEO |
| `src/config/` | Configuración centralizada |
| `src/lib/` | Utilidades, persistencia y almacenamiento |
| `prisma/` | Esquema y datos de inicialización |
| `public/` | Recursos estáticos y marca |
| `scripts/` | Pruebas, tareas locales y preparación de despliegue |
| [`docs/`](docs/README.md) | Documentación técnica por fase |

## Comprobaciones

`npm run lint`, `npm run typecheck`, `npm run build` y `npm run format:check`. Los scripts específicos de cada módulo se documentan en su fase. Ejecutar `npm run start` tras una compilación exitosa. Los scripts de demostración con escritura o borrado son exclusivamente locales y requieren revisión previa.

## Enlaces

- [Índice de documentación técnica](docs/README.md)
- [API REST y OpenAPI](docs/P12-openapi-and-swagger.md)
- [Despliegue académico](docs/P13-production-deployment.md)
- [Aplicación pública](https://unimarket-udc.duckdns.org/)

`AGENTS.md` conserva las instrucciones específicas del framework y no se traslada.
