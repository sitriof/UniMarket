# UniMarket — Paquete 12.7: Mis tutorías

Aplicar sobre el paquete 12.6. Copiar los archivos respetando las rutas.

## Instalación

Detener Next.js. Realizar una copia de seguridad del código. Extraer el ZIP en la raíz de frontend. Ejecutar:

```powershell
npx tsx scripts/test-tutoring-dashboard.ts
npm run typecheck
npm run dev
```

Abrir `/mi-cuenta/tutorias`.

## Cambios

- Centro académico con indicadores y pestañas locales persistentes: Mis servicios, Agenda, Reservas recibidas y Publicar tutoría.
- Calendario mensual en hora de Colombia, navegación por mes, selección de día, filtro por servicio y publicación de franjas de una hora. No duplica una reserva pagada asociada a una franja.
- Tarjetas de servicios con descripción, temas, modalidad, tarifa, estado de moderación, horarios y acciones de activación, pausa, retiro y creación.
- Reservas pagadas con foto y programa público del estudiante activo, acceso a perfil y conversación, importes históricos, estados y verificación de PIN al terminar el horario.
- Búsqueda, filtros, paginación local de reservas, actualización manual sin recarga completa y conservación de pestañas durante router.refresh.
- Acceso a Mis compras para tutorías contratadas y Mis ingresos para liquidaciones.

No modifica el esquema de Prisma, las rutas HTTP, reglas de pago, reservas, PIN ni liquidaciones. La función tutorBookings amplía su selección de datos para la pantalla; conserva su filtro de operaciones pagadas y el límite de 100 reservas por fecha de sesión. La disponibilidad consulta hasta 100 franjas futuras por servicio, como antes. Los indicadores de sesiones y neto corresponden a las reservas consultadas, no a todo el historial. Una franja publicada sin reserva no garantiza que el checkout permita reservarla; se mantienen las validaciones de anticipación, solapamiento y pago. El calendario muestra actividades por fecha de inicio, no recrea franjas históricas retiradas. Actualizar para obtener el estado actual y habilitar la verificación después de finalizar una sesión. El sistema no implementa videollamadas ni nueva edición de servicios. Los datos siguen siendo de Wompi Sandbox.

## Validación

1. Publicar un servicio; comprobar todos los campos y confirmar que se lista al guardar.
2. Agregar un horario desde una tarjeta y desde Agenda; probar un horario superpuesto y retirar una franja libre.
3. Cambiar mes, seleccionar día, filtrar por servicio; comprobar fecha y hora colombianas.
4. Pausar y activar un servicio; comprobar publicación y disponibilidad. Verificar que una restricción de moderación no desaparece.
5. Completar una compra de tutoría con otro usuario; verificar perfil, conversación y valores del vendedor. La agenda no debe duplicar la reserva y su franja.
6. Al finalizar una sesión pagada, actualizar el panel y verificar PIN vigente. Confirmar que aparece como completada y que conserva los efectos financieros.
7. Cambiar pestañas, filtros y páginas; comprobar diseño en móvil y escritorio.

Comprobaciones realizadas: sintaxis TypeScript de 5 archivos, comprobación estricta de tipos del modelo puro, 20 pruebas de fechas y clasificación de datos. No se ha realizado compilación completa de Next.js ni una prueba de base de datos en este entorno.
