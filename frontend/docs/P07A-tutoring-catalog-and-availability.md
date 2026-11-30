# P07A — Catálogo y disponibilidad de tutorías

## Objetivo y alcance

Publicar servicios académicos y gestionar disponibilidad de tutores.

## Implementación y reglas de negocio

- Mi cuenta → Mis tutorías: publicar servicio, asignatura activa, modalidad y tarifa mínima 5.000 COP. Franjas de una hora en zona Colombia (UTC-5).
- Impedir solapamientos entre servicios del tutor; activar, pausar y retirar horario libre.
- `/tutorias` muestra catálogo, búsqueda y horarios; en esta fase máximo 100 servicios y diez próximas franjas por servicio.

## Criterios de aceptación

- Publicar y consultar con otra cuenta, probar solapamiento, pausa/reactivación y retirada; denegar gestión ajena.

## Decisiones y limitaciones

P07A no permite reservas ni cobros; P07A.01 flexibiliza clasificación y P07B integra reservas, pago y comisión del 15 %. En esta fase no hay edición de servicio ni paginación completa.
