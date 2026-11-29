# UniMarket — P12.10.1 · Catálogo público de tutorías

Base: exportación P12.7 más actualizaciones P12.8, P12.9 y P12.10. Sustituir únicamente estos archivos. No requiere migraciones de Prisma, cambios en .env ni nuevas dependencias.

## Instalación
1. Detener Next.js y respaldar los archivos existentes.
2. Extraer el ZIP directamente en C:\Proyectos\UniMarket\frontend, sobrescribiendo los archivos incluidos.
3. Ejecutar `npx tsx scripts/test-tutoring-catalogue.ts`, `npm run typecheck` y `npm run dev`.
4. Abrir http://localhost:3000/tutorias.

## Cambios
- Hero, filtros laterales en escritorio y desplegables en móvil; tarjetas con perfil, reputación, área, modalidad, descripción, temas, tarifa y próximo horario. Los detalles, reseñas y horarios se expanden a demanda.
- Filtros URL, búsqueda por nombre del tutor, título, descripción, área, carrera, materia y coincidencia exacta de temas; rango de tarifa y disponibilidad; ordenamiento y paginación de 12 servicios. Seleccionar virtual/presencial incluye servicios mixtos; solo mixta exige ese tipo.
- Se preserva el enlace `?servicio=<UUID>` desde el perfil público. El catálogo aplica filtros y ordenamiento en la base de datos antes de paginar. Se muestran hasta 10 próximas franjas sin reserva por servicio. Se conserva la verificación de disponibilidad, solapamientos, precios y descuentos al reservar.
- El botón de reserva muestra el total con procesamiento y se bloquea mientras se valida el cupón. No se cambian la fórmula, el endpoint de reservas, las comisiones, el flujo de pagos, el esquema de datos ni la gestión de tutorías privadas.
- Los cambios de filtros y página usan `scroll:false`, aunque el navegador puede ajustar la posición si el contenido resultante es más corto. Se conservan los filtros en la URL para atrás/adelante. Las expansiones de las tarjetas pueden reiniciarse al cambiar los resultados.

## Validación
Comprobación sintáctica de seis archivos TS/TSX (incluido el script), comprobación estricta de tipos del modelo puro y 24 pruebas de filtros/URL/paginación. No se ejecutó una compilación completa de Next.js, Prisma ni el navegador en el entorno de preparación. Validar en el equipo local: búsqueda por materia y tutor; modalidad mixta; rangos y ausencia de resultados; filtros y navegación atrás/adelante; paginación; acceso a tutoría desde un perfil; reserva propia bloqueada; reserva de estudiante, cupón, pago Sandbox, reporte; versión móvil.
