# UniMarket · 12.10.5 — Página de inicio

Requiere los paquetes 12.10.1 (catálogo de tutorías), 12.10.2 (catálogo de productos), 12.10.3 (categorías) y 12.10.4 (detalle), ya instalados. Basado en la exportación P12.7 y las actualizaciones confirmadas hasta 12.10.4.

## Instalación

Detener Next.js, realizar una copia de seguridad del código, extraer en la raíz `frontend` conservando las rutas y ejecutar `npm run typecheck` y `npm run dev`. No requiere dependencias nuevas, cambios de Prisma, migraciones ni modificaciones de `.env`.

## Cambios

- Portada: búsqueda directa hacia `/productos?q=...`, accesos por tipo y a tutorías; navegación con Next Form y Link.
- Categorías: hasta ocho tarjetas ordenadas por oferta disponible, con contadores de todas las categorías activas utilizando `categoryDirectory` y `publicProductWhere` existentes.
- Recientes: hasta ocho publicaciones y reutilización de `CatalogProductCard`; se comprueba nuevamente la visibilidad y se obtienen valoraciones verificadas mediante `catalogCardDetails`.
- Tutorías: hasta tres servicios recientes con horario disponible según el catálogo 12.10.1; fotografía, modalidad, tarifa base, próximo horario en Colombia y valoración del servicio. La reserva y los cupones se siguen gestionando en `/tutorias?servicio=...`.
- Cupones y promociones: se conservan ambos componentes y sus condiciones originales. No se muestran si no existen campañas vigentes.
- Llamadas a publicar productos y ofrecer tutorías, explicación del flujo de compra y aviso de Wompi Sandbox.
- Esqueletos de carga, paleta y tipografía existentes, diseño adaptable y enlaces a ayuda.

## Validación realizada

Seis archivos TSX transpilan sin errores de sintaxis con TypeScript. Se comprobó la existencia de las rutas de importación locales sobre la base y paquetes previos. Doce comprobaciones automatizadas en un entorno con datos simulados: destinos del banner, buscador, límites y orden de categorías, totales, estados vacíos, visibilidad de productos, detalles de tutorías, tarifas/valoraciones, enlaces de ayuda, conservación de SEO y promociones. No se ejecutó Next.js, la compilación completa ni PostgreSQL en este entorno.

## Comprobaciones en el equipo

1. Abrir http://localhost:3000/ sin sesión y con sesión, verificar en escritorio y móvil.
2. Buscar un producto y comprobar los filtros físicos/digitales y los enlaces de categorías.
3. Revisar que los contadores excluyan publicaciones no visibles y que los favoritos funcionen en las tarjetas recientes.
4. Abrir una tutoría de la portada y comprobar el horario y la reserva en el catálogo.
5. Verificar que los cupones y promociones vigentes aparezcan con sus condiciones, y que sus estados vacíos funcionen.
6. Comprobar publicar producto, ofrecer tutoría, enlaces de ayuda y metadatos.

Los datos se consultan al cargar; no son contadores en tiempo real. La disponibilidad puede cambiar antes de reservar o comprar, por lo que se conservan las validaciones del servidor. Las tarjetas de portada son selecciones limitadas, no rankings de popularidad. No se altera la lógica de pagos ni la configuración SEO de producción.
