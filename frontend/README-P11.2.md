# UniMarket — 11.2: Fidelización y crecimiento

Requiere paquete 11.1 instalado. No instala dependencias ni modifica .env. No cambia Wompi ni totales. Hace respaldo del código y PostgreSQL antes de aplicar. Detén Next.js, extrae en frontend y ejecuta en ese directorio:

```powershell
npx prisma validate --config prisma7.config.ts
npx prisma db push --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npx tsx scripts/update-growth-privacy.ts
npm run typecheck
npm run dev
```
Detente ante cualquier advertencia de pérdida de datos, error o fallo en el script. Campos añadidos: User.referredById (opcional, FK a User, relación UserReferrals), Promotion (tabla nueva).

Pruebas:
1. Mi cuenta → Mis referidos: copia enlace, abre incógnito, crea nueva cuenta con correo distinto y código precargado, acepta documentos. El contador de la cuenta que invita debe subir en uno. Si el nuevo usuario compra con Wompi Sandbox y obtiene aprobación, sube el segundo contador. Registrarse sin código sigue permitido; código inexistente se rechaza y puede retirarse.
2. Admin → Promociones y referidos: crea campaña, fechas que incluyan hoy, marcar publicar y guardar; se muestra en /promociones y en inicio. Desmarcar publicación, fechas futuras o vencidas no aparecen. Comprueba auditoría; usuario normal no puede guardar campañas. Los precios no cambian; promoción informativa (no cupón). Las últimas 100 campañas aparecen en administración; hasta 100 vigentes en página pública y 3 en inicio.
3. Insignias: mínimo 5 valoraciones personales visibles, promedio real >=4.5. Una calificación de servicio/producto no cuenta como personal. Si no hay suficientes operaciones, no aparece. Ocultar una reseña recalcula elegibilidad. No fabricar datos para la presentación.
4. SEO y analítica: /promociones forma parte de sitemap cuando se habilita indexación y las vistas consentidas se contabilizan.

Limitaciones: referencias solo al registro, no retroactivas; no se verifica identidad institucional ni se garantiza unicidad de persona; no hay premios monetarios. Referidos válidos = usuarios activos con relación de invitación, compradores = subconjunto con pedido confirmado/completado y pago aprobado. Solo se exponen totales. No cambia las cuentas previas, no envía correos. Publicación de campañas manual, las fechas son Colombia, fin inclusivo. No hay descuentos automáticos ni premios. Las insignias son dinámicas, no persistentes. Privacidad: actualizar con script antes de abrir registro; consentimientos antiguos conservados. Prototipo académico.
