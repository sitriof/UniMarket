# UniMarket · Paquete 11.1 — Confianza, soporte y filtros académicos

Base: P11 confirmado. Copiar archivos desde la raíz del ZIP sobre frontend, con Next detenido y copia de seguridad de código, base de datos y storage. No se añaden dependencias ni variables de entorno.

```powershell
npx prisma validate --config prisma7.config.ts
npx prisma db push --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npm run typecheck
npm run dev
```

Detenerse ante cualquier error o advertencia de pérdida de datos. No usar --accept-data-loss ni --force-reset.

## Pruebas
- Cuenta A: publicar un producto con facultad, carrera, asignatura y semestre; editar y filtrar cada campo en /productos. Probar búsquedas con/sin tildes. Los campos son libres y opcionales; se conservan relaciones académicas anteriores como respaldo. Los productos vendidos no se editan.
- Cuenta B: abrir un producto, servicio de tutoría y perfil ajenos, enviar reporte con motivo y descripción. Repetir reporte abierto: se rechaza. El sistema admite hasta 10 solicitudes en 24 h por cuenta.
- Mi cuenta > Soporte y reportes: crear consulta y ver únicamente las propias solicitudes. Consultar /api/v1/community/cases con otra cuenta y comprobar aislamiento.
- Administrador: /admin?section=cases, buscar el reporte, consultar el registro, moderar si procede (acción independiente y auditada), marcar en revisión o cerrar con respuesta. Un usuario normal no puede ejecutar PATCH /api/v1/admin/cases. No se cancela ni modifica un pago.
- Cuenta B: verificar estado y respuesta. Los casos cerrados no se reabren. El historial de usuario muestra las últimas 100 solicitudes; la respuesta más reciente se muestra, las acciones anteriores quedan en auditoría administrativa. No se envían correos ni se implementa WhatsApp ni chat de soporte en tiempo real. No adjuntar datos sensibles.
- Revisar que analítica, registro, pagos, PIN y reservas sigan funcionando.

## API
GET/POST /api/v1/community/cases (sesión; POST mismo origen; cuerpo kind PRODUCT|TUTORING|USER|SUPPORT, targetId UUID requerido salvo soporte, reason del catálogo y description 10–2000 caracteres).
PATCH /api/v1/admin/cases (ADMIN, mismo origen; id UUID, status IN_REVIEW|RESOLVED|DISMISSED, response 5–2000 caracteres).

## Alcance
Historias 1.3, 3.3, 3.4, 5.1. Los reportes de contenido se aceptan mientras el registro esté visible; para una publicación agotada o moderada se puede abrir una consulta de soporte. No se modifica el esquema de pagos. Los criterios de datos académicos son autodeclarados. No se añade verificación institucional por correo, conforme al alcance académico.

Validación del paquete: sintaxis TS/TSX revisada mediante TypeScript transpileModule; la compilación completa y la validación Prisma deben ejecutarse en el entorno real.
