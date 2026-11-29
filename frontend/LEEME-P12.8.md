# UniMarket · Paquete 12.8 — Carrito y checkout

Base: exportación del código P12.7 aportada por el usuario. Los archivos completos se extraen en frontend. No hay cambios de esquema, dependencias ni variables de entorno.

## Instalación (PowerShell)
Detener Next.js con Ctrl+C. Hacer copia de seguridad antes de reemplazar.

```powershell
cd C:\Proyectos\UniMarket\frontend
Expand-Archive -LiteralPath "D:\Descargas - HDD\UniMarket-Paquete-12.8-Carrito-Checkout.zip" -DestinationPath "C:\Proyectos\UniMarket\frontend" -Force
npx tsx scripts/test-cart-display.ts
npm run typecheck
npm run dev
```

## Comportamiento
- Carrito agrupado por vendedor (ID, no nombre); vendedores de publicaciones no disponibles no se muestran.
- Cambios de cantidad, eliminación, actualización, vaciado confirmado y favoritos mediante la API existente. Guardar en favoritos no retira del carrito. No hay selección parcial de pedidos.
- Resumen en COP; subtotal de líneas válidas y procesamiento mediante la función quote existente. Si una línea es inválida, no se permite confirmar. El checkout verifica nuevamente cantidades, precios, inventario y cupón en el servidor.
- Checkout agrupado, fotos, tipos de entrega, cupón y total. La actualización local vuelve a consultar el carrito y retira el cupón previo para que se valide otra vez. Se bloquea crear pedido mientras el cupón se valida. La reserva de 30 minutos y el pago Wompi Sandbox mantienen su comportamiento anterior.
- Las acciones de carrito y actualización del checkout no navegan a otra ruta. Entrar al checkout o al detalle del pedido sigue siendo una navegación normal.
- El campo seller se agrega a las líneas del carrito en la API. No se modifica el contrato de entrada ni la especificación general de respuestas de Swagger.

## Validación manual
Probar carrito vacío, productos físicos y digitales de distintos vendedores, cantidades dentro y fuera de stock, guardar favorito, retirar y vaciar, subtotal mínimo, aplicar/quitar cupón, actualizar resumen y crear pedido, pago Sandbox y vista móvil. Comprobar que las acciones no reinician el scroll. Comprobar también el campo de cupón en tutorías.

## Verificación realizada
10 archivos TS/TSX sin errores de sintaxis en transpileModule, 20 comprobaciones unitarias de presentación y cálculos. No se ejecutó compilación completa ni pruebas de navegador o PostgreSQL en este entorno.
