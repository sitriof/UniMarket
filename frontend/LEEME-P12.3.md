# UniMarket · Paquete 12.3 — Mis ingresos

Base: exportación P12.2 del usuario. Cuatro archivos TypeScript, sin dependencias nuevas ni cambios de esquema.

## Instalación
Detén Next.js, guarda una copia de los archivos afectados y extrae el ZIP en el directorio frontend. Ejecuta `npm run typecheck` y `npm run dev`.

## Alcance
- Saldo pendiente y disponible con los mismos criterios de pago aprobado Sandbox, versión comercial y estados que antes. La función de liquidación conserva su lógica exacta.
- Lectura coherente en una transacción RepeatableRead. Los importes históricos proceden de operaciones elegibles actuales, incluyendo las liquidadas; no son un libro contable ni dinero real. Las operaciones anteriores a la política comercial quedan fuera.
- Evolución del neto previsto por mes de confirmación (fecha de creación como respaldo); incluye pendientes, disponibles y liquidadas. Meses en zona Colombia. Distribución histórica y tarjetas sin filtros temporales.
- Historial de liquidaciones: neto después de tarifa, con saldo disponible, estimación y fecha de habilitación tras siete días. El botón usa el endpoint existente y router.refresh(). La fecha de disponibilidad se calcula al cargar/actualizar la página, no mediante un temporizador.
- Búsqueda y filtros locales sobre los últimos 100 movimientos pagados; paginación de 8 por página. Los totales abarcan todas las operaciones elegibles.

## Verificación
Probar cuenta sin ingresos, ventas físicas/digitales y tutorías pagadas; verificar que entregar/completar mueve saldo pendiente a disponible; comprobar descuentos y comisiones guardadas, filtros sin salto de scroll y liquidación simulada cuando corresponda. Comparar el balance anterior. Probar ancho móvil y escritorio.

Verificadas sintaxis TypeScript, pruebas puras de agregación y conservación de simulatePayout. La compilación completa y prueba de base de datos deben ejecutarse en el entorno del proyecto.
