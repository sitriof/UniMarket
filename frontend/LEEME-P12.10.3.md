# UniMarket — 12.10.3 · Categorías

Compatible con el código P12.7 y los paquetes instalados hasta P12.10.2. Copiar los archivos a la raíz de frontend. No requiere migración ni nuevas dependencias.

- Página pública `/categorias`: encabezado de marca, indicadores, categorías con mayor oferta, tarjetas, búsqueda local sin tildes, filtro de disponibilidad, ordenamiento y estados vacíos.
- Los contadores se obtienen mediante `_count` filtrado por `publicProductWhere`, después de ejecutar la expiración de reservas existente. Cuentan publicaciones, no unidades de stock ni ventas. Se incluyen categorías activas vacías; se excluyen productos no disponibles conforme a la política de catálogo. Se actualizan al consultar la página, no en tiempo real.
- La sección destacada ordena por oferta disponible, no por ventas o visitas.
- Los enlaces utilizan el parámetro `categoria` del catálogo 12.10.2. No se modifica `CategoryCard` compartido con la página de inicio, ni la API, ni Prisma, ni el catálogo de productos.
- Los filtros del directorio son locales; pueden reiniciarse al salir de la página. Se conservan los saltos naturales de navegación entre páginas.

## Validar en Windows

```powershell
npx tsx scripts/test-category-display.ts
npm run typecheck
npm run dev
```

Abrir http://localhost:3000/categorias. Comparar los contadores con el catálogo filtrado sin otros filtros, buscar con y sin tildes, probar solo categorías con oferta, ordenar, abrir una categoría sin oferta y verificar diseño móvil. Confirmar que la página de inicio sigue funcionando. No se ha realizado la compilación completa ni prueba con la base de datos del usuario.
