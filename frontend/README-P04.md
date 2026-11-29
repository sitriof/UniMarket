# Paquete 04 — UniMarket
Detén Next.js, respalda la base PostgreSQL y los archivos que reemplazarás. Extrae el ZIP en frontend preservando rutas. No contiene .env. Ejecuta desde frontend:

```
npx prisma validate --config prisma7.config.ts
npx prisma db push --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npm run typecheck
npm run dev
```
No uses --accept-data-loss ni --force-reset. Si Prisma solicita pérdida de datos, detente.

Pruebas: crea carrito inferior a 5000 (bloqueado), de 10000 (subtotal 10000, cargo 584, total 10584, comisión 1000, costo vendedor 583, neto 8417); compra con varios vendedores, verifica suma de cargos; cancela y verifica inventario. Pedidos anteriores conservan sus importes y no tienen desglose; cancela los pendientes anteriores al paquete antes de probar. No se confirman pagos en este paquete. Mis ingresos solo reconoce pedidos confirmados/completados con pago aprobado del proveedor WOMPI_SANDBOX; disponible solo al entregar. Paquete 05 deberá usar ese identificador y paquete 06 marcar entrega. No se simula una aprobación falsa ni se solicita cuenta bancaria. Los desembolsos simulados consumen líneas una sola vez, cada siete días. No hay reversión de desembolsos ni conciliación real; no usar en producción. La tarifa estimada de desembolso se resta del saldo, calculando el monto neto transferido. Configuración centralizada en código; edición administrativa y tutorías se implementarán después. No se ha compilado con las dependencias reales ni probado contra PostgreSQL del usuario.
