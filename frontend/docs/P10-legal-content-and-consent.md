# P10 — Documentación legal y consentimiento

## Objetivo y alcance

Mantener documentos académicos publicados y registrar aceptación explícita de condiciones y privacidad en nuevas cuentas.

## Implementación y reglas de negocio

- `scripts/seed-information.ts` crea siete slugs publicados con versión 1.0-academica solo cuando no existen; no sobrescribe borradores ni ediciones.
- Slugs: nosotros, ayuda, contacto, terminos, privacidad, pagos-entregas, uso-aceptable. CMS interpreta encabezados ## y párrafos, no HTML.
- Registro bloqueado si términos o privacidad no están publicados. Dos casillas sin preselección; servidor valida SHA-256 y versión, crea usuario y dos UserConsent con título, contenido y huella. Si el documento cambia durante el registro, se rechaza la solicitud y debe recargarse.
- Cuentas anteriores no reciben consentimiento ficticio ni quedan bloqueadas. Usar versión distinta al modificar texto. Enlaces abren nueva pestaña y formulario conserva datos.

## Criterios de aceptación

- Verificar footer, borrador CMS, registro sin/con casillas, registros de consentimiento, login previo y conflicto 409 ante cambio de documento; móvil.

## Decisiones y limitaciones

Textos académicos no certifican cumplimiento legal. Definir responsable y canal de atención antes de operación real. Sin reaceptación de cuentas anteriores, recuperación o verificación de correo. Solo Sandbox, sin reembolsos reales.
