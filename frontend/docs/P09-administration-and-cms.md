# P09 — Administración y CMS

## Objetivo y alcance

Administrar el marketplace, moderar contenido y mantener páginas institucionales mediante un CMS propio.

## Implementación y reglas de negocio

- Roles: ADMIN se asigna mediante `scripts/promote-admin.ts` a una cuenta autorizada; no existe registro público de administradores. `/admin` exige rol y sesión.
- Dashboard Sandbox, usuarios, productos, tutorías, tres tipos de reseñas, pedidos/pagos/liquidaciones en solo lectura, CMS y auditoría. Mutaciones revalidan rol/estado, origen y sesión en transacción, con motivo obligatorio.
- Suspensión revoca sesiones; no suspender admins ni cuentas con obligaciones abiertas o saldo pendiente. Moderación oculta sin borrar ni cancelar operaciones existentes; titulares no pueden levantar el bloqueo. Compras históricas y archivos adquiridos se preservan, aunque la cuenta suspendida no accede hasta reactivación.
- CMS de texto plano, slug único, versión manual y borrador/publicado. Guardar borrador retira publicación. `/informacion/[slug]` expone solo publicado; slugs iniciales nosotros, ayuda, contacto, terminos y privacidad. Sin historial integral ni aprobación dual. Administración pagina 25 registros; métricas acumuladas.

## Criterios de aceptación

- Probar acceso denegado a usuario normal, moderar/restaurar productos, tutorías y opiniones; verificar promedios, carrito, reservas y compras previas.
- Suspender/reactivar cuenta sin obligaciones; comprobar sesiones y publicación/borrador CMS en dos navegadores; auditoría.

## Decisiones y limitaciones

No editar montos ni estados de pagos y no ejecutar reembolsos. No incluir secretos en CMS o auditoría. Revisar carreras concurrentes; P10 amplía documentos y consentimiento.

## Verificación técnica

Para asignación autorizada en entorno local: `npx tsx scripts/promote-admin.ts "<correo-de-cuenta-autorizada>"`. Cerrar sesión y volver a ingresar.
