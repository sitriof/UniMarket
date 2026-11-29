# UniMarket — Paquete 12.9: Mi cuenta

Compatible con la versión confirmada del paquete 12.8. Reemplaza únicamente `src/app/mi-cuenta/page.tsx` y añade `src/features/account/dashboard.ts`.

## Instalación

Detener el servidor, guardar una copia de seguridad y extraer el ZIP en la raíz de `frontend`. Ejecutar `npm run typecheck` y `npm run dev`. No requiere cambios de Prisma, variables de entorno ni nuevas dependencias.

## Cambios

- Encabezado con fotografía o iniciales, nombre, información académica pública, correo privado y antigüedad.
- Indicadores de pedidos registrados (todos los estados), artículos pagados pendientes de entrega/descarga, favoritos guardados y mensajes sin leer.
- Módulos agrupados por compras, ventas, actividad académica, comunidad y seguridad. Accesos al carrito, catálogo, publicación y perfil público.
- Contadores de publicaciones registradas y sesiones confirmadas por completar. Las consultas son de solo lectura, limitadas al usuario autenticado; no recalculan saldos ni modifican pedidos.
- Se conserva la protección de las rutas, el acceso administrativo condicionado al rol ADMIN y la función anterior de cierre de sesión.
- Tarjetas con enlaces Next.js, diseño adaptable y estados de carga. Los enlaces a otras páginas conservan la navegación normal; no se desactiva el scroll global.

## Validación

Verificar `/mi-cuenta` con un usuario normal y uno administrador. Comprobar foto, indicadores, enlaces, ausencia del panel administrativo para usuarios normales, cierre de sesión y anchuras móviles.

Los indicadores reflejan los registros al cargar la página, no actualizaciones en tiempo real. Las entregas pendientes incluyen líneas digitales aún no descargadas; las sesiones confirmadas incluyen sesiones que siguen sin completar. Se revisó sintaxis TypeScript, destinos de enlaces, conservación de módulos y comportamiento de las consultas con datos simulados. La compilación completa y las pruebas contra PostgreSQL quedan pendientes en el entorno del proyecto.
