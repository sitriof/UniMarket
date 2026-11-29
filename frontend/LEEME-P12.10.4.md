# UniMarket — P12.10.4 · Detalle del producto

Requiere P12.10.2 (tarjetas del catálogo) y es compatible con P12.10.3. Copia los archivos del ZIP sobre la raíz `C:\Proyectos\UniMarket\frontend`, con el servidor detenido y después de respaldar el proyecto.

## Instalación

```powershell
cd C:\Proyectos\UniMarket\frontend
Expand-Archive -LiteralPath "D:\Descargas - HDD\UniMarket-Paquete-12.10.4-Detalle-Producto.zip" -DestinationPath "C:\Proyectos\UniMarket\frontend" -Force
npx tsx scripts/test-detail-display.ts
npm run typecheck
npm run dev
```

No requiere cambios de Prisma, dependencias, variables de entorno ni datos.

## Cambios
- Galería de fotos con miniaturas, anterior/siguiente, contador y diálogo ampliado (flechas de teclado y Escape), estado alternativo para fotos faltantes.
- Ficha de compra con precio unitario COP, reseñas, condición, inventario o formato digital, entrega, cantidad y subtotal de las unidades seleccionadas. El costo de procesamiento y cupones se calculan en el flujo existente.
- Comprar ahora conserva POST cart/items con ensure:true y navega al carrito; agregar conserva ensure:false. La validación real se mantiene en el servidor. No se crea un pedido ni se cobra desde el detalle.
- FavoriteButton no cambia. Se mantiene la restricción de compras propias y la prevención de envíos simultáneos en la ficha.
- Ficha académica, perfil y reputación del vendedor, insignias, descripción, especificaciones, opiniones verificadas y reportes. No se muestran datos privados.
- Hasta cuatro productos relacionados de la misma categoría, con tarjetas del catálogo P12.10.2 y revalidación de visibilidad pública.
- Paleta y componentes de UniMarket. No se modifican las reglas financieras, APIs, Wompi ni SEO.

## Validación
18 comprobaciones de funciones de presentación ejecutadas; 8 archivos TypeScript/TSX comprobados con transpileModule. No equivale a una compilación completa; probar localmente.
- Físico con varias imágenes, stock de 1 y más de 1; galería con flechas, cierre y Escape; imagen ausente; digital sin fotos y con fotos.
- Comprar ahora / agregar / favoritos; cuenta propia y sesión cerrada; stock modificado; cantidades máximas.
- Ver perfil, insignia, reseñas (con y sin), reporte, productos relacionados y enlaces de categoría.
- Pantallas móvil y escritorio; comprobar navegación por teclado.
