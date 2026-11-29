# UniMarket · Paquete 12.10.2 — Catálogo público de productos

Base: exportación exacta UniMarket-Codigo-Actualizado-P12.7.txt, con paquetes 12.8, 12.9, 12.10 y 12.10.1 superpuestos. Solo reemplaza los archivos incluidos; no modifica el resto de las secciones. Compatible con la instalación confirmada del paquete 12.10.1.

## Instalación

Detener Next.js (Ctrl+C). Respaldar el código antes de extraer. Desde PowerShell:

```powershell
cd C:\Proyectos\UniMarket\frontend
Expand-Archive -LiteralPath "D:\Descargas - HDD\UniMarket-Paquete-12.10.2-Catalogo-Productos.zip" -DestinationPath "C:\Proyectos\UniMarket\frontend" -Force
npx tsx scripts/test-catalog-display.ts
npm run typecheck
npm run dev
```

Abrir http://localhost:3000/productos. No requiere migraciones, regeneración de Prisma, cambios de .env ni dependencias nuevas.

## Cambios
- Encabezado comercial en colores del design system (amarillo, negro, crema y fondo neutro), barra de búsqueda, accesos rápidos por categoría y botón de publicar.
- Filtros por tipo, categoría, precio, facultad, carrera, asignatura, semestre, condición y tipo de recurso. Se conserva el analizador de filtros original y su validación en servidor. El formulario limpia características incompatibles cuando se cambia el tipo.
- Filtros plegables, desplegables en móvil; etiquetas eliminables; orden por fecha o precio. Se preservan parámetros existentes; `vista=list` y `pagina=N` son nuevos parámetros de presentación. Aplicar búsqueda, filtros, categoría u orden vuelve a la primera página. La navegación usa Next Link/router con scroll:false; el scroll puede ajustarse si el contenido se acorta. Al aplicar filtros, el formulario se reinicia con los filtros confirmados (y puede cerrarse en móvil).
- Cuadrícula o lista; 12 productos por página; contadores reales del resultado completo. Se conserva la búsqueda normalizada (incluidas tildes), validación de visibilidad, disponibilidad y expiración de reservas del catálogo anterior. **La consulta existente todavía carga los candidatos completos y filtra algunos campos en memoria del servidor antes de paginar**; no es una paginación SQL. No se cambia esta semántica para no perder coincidencias. Para catálogos grandes, conviene optimizar búsqueda e índices en otra fase.
- Tarjetas exclusivas de /productos, con foto real, tipo, precio, condición o formato, materia, valoración del producto, nombre/foto/reputación del vendedor, enlace a perfil y acceso al detalle. Las valoraciones se calculan mediante las funciones existentes (operaciones verificadas, no moderadas); los vendedores se deduplican y solo se enriquecen los productos de la página visible. Se revalida la visibilidad antes de mostrar cada tarjeta; si hay un cambio concurrente se omite la tarjeta y se avisa. El botón de favoritos y el flujo de compra existentes no cambian. Las tarjetas de inicio, relacionados y perfil permanecen intactas.
- No hay cambios en API, inventario, pagos, cupones, políticas, Prisma o SEO existente.

## Validación
23 pruebas de funciones puras (URL, chips, parámetros, paginación) ejecutadas con éxito tras transpilación. Comprobación sintáctica de 9 archivos TypeScript/TSX y comprobación estricta de tipos de catalog-display.ts con sus tipos y constantes. No se ejecutó la compilación integral ni Next.js/PostgreSQL en este entorno (no dispone de las dependencias y cliente Prisma generado de la instalación). Verificar en el equipo:
1. Carga, fotografías, estados y precio. Comparar valoraciones con el detalle y perfil.
2. Búsqueda con tildes, múltiples términos, filtros académicos y categorías. Probar precio mínimo > máximo y limpiar filtros.
3. Alternar físico/digital y comprobar limpieza de característica incompatible. Ordenar por precio y alternar lista/cuadrícula.
4. Si hay más de 12 resultados, recorrer páginas y usar atrás/adelante; comprobar que se conservan filtros y que no hay recarga completa.
5. Favoritos, perfil del vendedor y detalle del producto. Probar móvil y teclado; comprobar ausencia de scroll horizontal.
6. Realizar una compra Sandbox de prueba desde el detalle para confirmar que el flujo anterior permanece operativo.

Para revertir, restaurar los archivos reemplazados desde la copia previa y retirar los nuevos archivos de este paquete. No hay modificaciones de base de datos que revertir.
