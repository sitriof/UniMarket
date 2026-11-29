# UniMarket — Paquete 12.6 · Mis favoritos

Compatible con P12.5. Extraer en la raíz `frontend`, conservando las rutas y reemplazando los archivos correspondientes. Guardar una copia previa del proyecto.

## Instalación

```powershell
cd C:\Proyectos\UniMarket\frontend
Expand-Archive -LiteralPath "D:\Descargas - HDD\UniMarket-Paquete-12.6-Mis-Favoritos.zip" -DestinationPath "C:\Proyectos\UniMarket\frontend" -Force
npx tsx scripts/test-favorite-display.ts
npm run typecheck
npm run dev
```

No requiere cambios de esquema, migraciones, variables de entorno ni dependencias. Abrir `/favoritos` con una sesión activa.

## Cambios

- Encabezado, indicadores, tarjetas con fotografías y estados vacíos, cuadrícula adaptable.
- Búsqueda sin distinción de acentos, filtros de disponibilidad, tipo y categoría, orden por precio/nombre/fecha de guardado y paginación local de 12 tarjetas.
- Retiro de favoritos y actualización de la colección por API, sin navegación. Añadir al carrito usa `ensure:true`: garantiza al menos una unidad sin incrementar la cantidad existente. La API conserva las comprobaciones de inventario, titularidad y sesión. No elimina el favorito al agregarlo al carrito.
- El endpoint existente de favoritos incluye tres campos adicionales: `own`, `category` y `sellerName`. Categoría y vendedor se muestran solo para publicaciones disponibles; no se exponen correos ni datos privados. Los productos no disponibles permanecen en la colección hasta que el usuario los retire.
- Las acciones se serializan en el cliente y se actualizan los indicadores globales de compra. Botón Actualizar consulta el estado actual registrado; no hay actualización en tiempo real ni historial de precios. Las imágenes son actuales y tienen alternativa si no cargan.
- La página del carrito conserva su implementación. No se modifica la lógica de pagos ni de inventario.

## Pruebas

1. Abrir una cuenta con favoritos físicos, digitales y no disponibles, y otra sin favoritos.
2. Filtrar por disponibilidad, tipo, categoría, texto y ordenar; comprobar paginación y ausencia de recarga.
3. Añadir al carrito dos veces: debe mantener la cantidad existente, no sumar otra unidad. Verificar contador del encabezado, favoritos conservados y carrito real.
4. Retirar un favorito y revisar contador, filtros, última página y estado vacío. Verificar una publicación propia y una no disponible: no se permite comprar desde la tarjeta.
5. Abrir la página en pantallas pequeñas y probar `Actualizar` tras cambiar disponibilidad desde otra sesión.

Validación en entorno de preparación: 7 archivos TS/TSX sin errores sintácticos; 16 comprobaciones de funciones puras superadas. Pendiente typecheck, build, base de datos y pruebas visuales en el entorno del proyecto.
