# UniMarket — Paquete 12.4 · Mis compras

Base: exportación P12.2 y actualización P12.3. Solo reemplaza los archivos incluidos.

## Instalación
Detén Next.js y guarda una copia del proyecto. Extrae el ZIP en `C:\Proyectos\UniMarket\frontend` con reemplazo. Ejecuta `npm run typecheck` y `npm run dev`.
No requiere cambios de Prisma, datos, variables de entorno ni dependencias.

## Cambios
- Historial con indicadores, fotografías actuales (icono alternativo si no están disponibles), nombres, filtros locales, búsqueda, orden y paginación de ocho pedidos.
- Detalle con seguimiento basado en el estado registrado, artículos, horarios en Colombia, perfiles, resumen de pago y acciones existentes.
- Las consultas de presentación se limitan al comprador autenticado. Las respuestas REST conservan sus campos. Los importes, títulos históricos y reglas comerciales no cambian.
- Se conservan pago y reconciliación Wompi Sandbox, cancelación, mensajería, descargas, PIN y reseñas. Las imágenes se solicitan por la ruta autorizada existente.
- Las métricas usan todos los pedidos del comprador; el importe pagado incluye pedidos confirmados/completados (importe final con costos y descuentos). Los filtros son locales; no modifican los indicadores globales.
- Los filtros no navegan ni recargan la página; abrir un pedido nuevo conserva la navegación normal. Volver al historial puede reiniciar los filtros. No se modifica la política de entrega, ni se crea una factura fiscal.

## Pruebas locales
1. Abrir `/mi-cuenta/compras` con cuenta sin compras y con varios pedidos.
2. Buscar por título, persona y referencia; combinar estados, tipos y orden. Probar paginación y móvil.
3. Abrir pedido pendiente: comprobar importe, descuento, Wompi, cancelación solo si no existe intento. Probar retorno de Wompi.
4. Abrir pedido pagado físico, digital y tutoría: verificar botones, estados, descargas, PIN, reseñas y chat.
5. Abrir un pedido de otra cuenta: debe devolver no encontrado. Probar imágenes eliminadas o moderadas.
6. Confirmar que Mis ingresos y mensajería conservan los cambios previos.

Validación disponible: sintaxis TypeScript y comprobación estática de controles y consultas; falta compilación y prueba real en el entorno del proyecto.
