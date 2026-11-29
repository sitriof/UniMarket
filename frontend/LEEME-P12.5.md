# UniMarket — Paquete 12.5 · Mis ventas

Base: P12.2 + P12.3 + P12.4. Extraer con reemplazo en la raíz frontend. No cambia Prisma, dependencias, variables de entorno ni API. Reutiliza PurchaseImage y statusStyles del paquete 12.4 instalado.

## Funcionalidades
- Tarjetas de indicadores: pedidos únicos, líneas pendientes de entrega, líneas entregadas, bruto pagado y neto registrado de ventas pagadas. Solo productos físicos/digitales; las tutorías siguen en Mis tutorías e ingresos.
- Una tarjeta por línea del pedido. Imagen actual con alternativa, cantidad, precio histórico, referencia y estado. Comprador y avatar únicamente en líneas pagadas no canceladas; sin correo ni datos privados. Los importes son exclusivamente de las líneas del vendedor.
- Filtros por estado/tipo, búsqueda, orden y paginación local (8 líneas por página). Los indicadores globales no cambian al filtrar.
- Acciones existentes de coordinación, listo para entrega, PIN, chat y consulta de descargas. El pago se considera aprobado solo si el pedido confirmado/completado tiene un pago Wompi Sandbox aprobado. El servidor conserva sus validaciones. No hay nuevos cambios en entregas, pagos ni liquidaciones.
- Neto histórico registrado (incluye pendientes y liquidados, excluye neto desconocido), no es saldo disponible; ver Mis ingresos para liquidaciones. No recalcula comisiones de pedidos previos.

## Instalación
Detener Next.js, respaldar el proyecto, extraer ZIP en C:\Proyectos\UniMarket\frontend y ejecutar npm run typecheck y npm run dev.

## Pruebas locales
1. Verificar estados vacíos y filtros combinados, orden, búsqueda y paginación sin recarga de página.
2. Probar pedido pendiente de pago: no muestra identidad de comprador ni permite entrega/chat. Confirmar que las métricas no suman ventas no pagadas o canceladas.
3. Probar entrega física pagada: contactar comprador, iniciar coordinación, marcar listo, verificar PIN y revisar estado tras router.refresh().
4. Probar recurso digital pagado y luego descarga por comprador: comprobar contador y estado.
5. Probar pedido con varios vendedores: cada cuenta ve únicamente sus líneas e importes. Comprobar imagen eliminada/moderada y comprador inactivo.
6. Comprobar ventas con importes antiguos sin neto; comparar con Mis ingresos teniendo en cuenta que este último también incluye tutorías.
7. Verificar móvil, sesión cerrada y conservación de filtros tras actualización de entrega.

Pruebas disponibles: sintaxis TS/TSX y lógica pura de estados e indicadores. Pendiente typecheck completo, ejecución con PostgreSQL y verificación visual en navegador.
