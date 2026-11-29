# UniMarket P05 — Wompi Sandbox
Instalar sobre P04 validado. No modifica Prisma ni .env. Sin dependencias nuevas.
- Checkout hospedado, firma de integridad calculada en servidor, intento persistido antes de redirigir.
- Retorno con id: consulta servidor a Sandbox; webhook con firma y consulta independiente. No se confía en el navegador.
- Solo credenciales test. No usar tarjetas reales. Ver documentación oficial para datos de prueba.
- Los intentos iniciados mantienen la reserva incluso si vence; no cancelar automáticamente. Si se abandona checkout sin ID, requiere conciliación manual en Dashboard. Reintento únicamente después de estado terminal verificado. No se permite cancelar tras iniciar intento; se implementará conciliación de abandonos antes de producción. No habilitar producción: falta confirmar unicidad de referencias, caducidad del checkout y manejo de pagos tardíos, reembolsos y autorización marketplace.
- Para webhook, configurar URL HTTPS pública /api/v1/webhooks/wompi en Sandbox. Localhost no recibe eventos externos. Retorno y verificación manual funcionan sin webhook público si navegador puede acceder a localhost.
- No se cambia entrega digital/física: se hará en P06. Finanzas P04 reconoce WOMPI_SANDBOX APPROVED.
- Verificar npm run typecheck y npm run dev; prueba aprobada, rechazada, pendiente y recarga. Si retorno no trae id, copiar ID de transacción Sandbox (no secreto) desde Dashboard. No se ha probado API real ni compilación completa en el entorno local.
