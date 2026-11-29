# UniMarket 07A — Catálogo y disponibilidad de tutorías
Base: exportación Mensajeria-PIN y paquete 06.1. Sin nuevas dependencias.
1. Respaldar código y DB. Extraer en frontend. Ejecutar prisma validate, db push y generate con --config prisma7.config.ts; detener si hay pérdida de datos. npm run typecheck; npm run dev.
2. Mi cuenta > Mis tutorías: publicar servicio, seleccionar asignatura activa, tarifa >= 5000, modalidad, agregar horario de una hora (Colombia, UTC-5). Comprobar solapamientos entre servicios del mismo tutor, pausa, reactivación y retiro de horario.
3. /tutorias: catálogo, búsqueda y horarios. Probar otra cuenta y endpoints ajenos.
No permite reservas ni cobros aún. 07B integrará reservas, pagos, comisión 15%, mensajería y PIN; no usar este paquete como sistema de tutorías comercial. Sin edición de servicios ni paginación completa en esta etapa (catálogo máximo 100, diez próximos horarios por servicio).
