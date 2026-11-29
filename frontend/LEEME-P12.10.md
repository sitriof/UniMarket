# UniMarket — P12.10 Mis publicaciones
Compatible con P12.9 y la exportación P12.7. Contiene cuatro archivos de aplicación y una prueba.

## Instalación
Extraer en `C:\Proyectos\UniMarket\frontend` sobrescribiendo los archivos. Ejecutar `npx tsx scripts/test-publication-display.ts`, `npm run typecheck` y `npm run dev`.

## Cambios
- Panel de publicaciones con indicadores, visibilidad real según catálogo, inventario físico registrado, fotos y archivos.
- Búsqueda sin tildes, filtros por estado, visibilidad, tipo y categoría; ordenamiento, lista/cuadrícula y paginación local de 12.
- Actualización con router.refresh y estado local de React; conserva los filtros durante la actualización del panel. Los filtros se pueden reiniciar al salir de la página y volver.
- Edición, archivos, pausa y reactivación siguen usando rutas y controles existentes. Se anticipa el bloqueo existente de edición/pausa/reactivación física cuando hay pedidos pendientes; no se modifican las reglas de archivos. La moderación no puede levantarse desde el panel.
- Consulta privada por sellerId autenticado; no modifica API, esquema, comisiones ni configuración. Reutiliza expireOrders para liberar reservas vencidas sin intentos de pago.

## Validar
Comparar indicadores y stock, probar filtros, vista, imágenes, pausa/reactivación, borradores digitales, edición y archivos, productos reservados/vendidos, moderación, otro usuario y móvil. Los datos son instantáneas al cargar o actualizar, no en tiempo real. El número de vendidas refleja productos en estado SOLD, no el volumen de ventas ni los recursos digitales vendidos. La página de edición y gestor de archivos conservan su diseño y lógica anteriores. Prueba automatizada de modelo y comprobación de sintaxis realizadas; typecheck completo, compilación y pruebas en navegador pendientes en la instalación real.
