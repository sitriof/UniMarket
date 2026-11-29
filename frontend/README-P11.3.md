# UniMarket — P11.3 Cupones e insignias

Instalar sobre P11.2 confirmado. Copia de seguridad de código, almacenamiento y base de datos. Detén Next.js y extrae en la raíz de frontend. No se agregan dependencias ni variables de entorno.

```powershell
npx prisma validate --config prisma7.config.ts
npx prisma db push --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npx tsx scripts/update-coupon-policy.ts
npx tsx scripts/test-coupon-calculation.ts
npm run typecheck
npm run dev
```
Detener si Prisma advierte pérdida de datos. Comprobar cada comando antes de pasar al siguiente.

- /admin?section=coupons: crear, editar y activar cupones. Ejemplo SEMESTRE5, 5%, todos, mínimo 10000, 100 usos, fechas vigentes. El código de un registro no se cambia; sí pueden editarse las condiciones futuras. Las campañas informativas de P11.2 continúan separadas.
- /promociones y portada: cupones vigentes y opción de copiar código. El código se ingresa manualmente en checkout o al elegir una franja de tutoría.
- /checkout y /tutorias: validar código, ver descuento y total. El servidor vuelve a calcular al crear el pedido. Un cupón por pedido; un uso por cuenta por código; los pedidos pendientes reservan cupo, cancelados lo liberan. El máximo de usos incluye los pendientes y los confirmados/completados. Si se desactiva o cambia el código después de reservar, el pedido existente mantiene su importe. No hay recompensas ni fondos reales.
- Descuento pagado por UniMarket con cargo a su comisión bruta. Límite 10% en productos y códigos generales, 15% en tutorías exclusivas; los importes fijos deben cubrirse con comisión y dejar el subtotal neto >= 5000. El costo de procesamiento se recalcula; el precio bruto y comisión de cada vendedor se mantienen. El neto puede variar ligeramente por el reparto/redondeo de la tarifa. El panel muestra descuentos de pedidos aprobados; el dashboard general mantiene la comisión bruta, no la ganancia neta.
- /admin?section=recognition: mínimos de valoración y cantidad de opiniones, interruptores independientes; búsqueda por nombre y hasta 100 grupos de perfil/rol con opiniones verificadas; ocultar/restaurar elegibilidad individual con motivo. No se pueden otorgar insignias sin méritos. Se conserva la calificación real.
- Auditar cambios desde Historial. Probar usuario normal y admin. Probar cupón inválido, vencido, agotado, compra mínima, doble uso, cancelación y reintento, pago Wompi Sandbox y total de vendedor. Probar reglas y ocultación con valoraciones verificadas reales.
- El entorno de desarrollo aislado no tiene PostgreSQL, Prisma generado ni las dependencias de Next.js. Se requiere validación local y prueba completa del checkout, concurrencia y Wompi antes de desplegar.
