# P04 — Tarifas, comisiones e ingresos

## Objetivo y alcance

Centralizar las reglas financieras, importes y liquidaciones simuladas.

## Implementación y reglas de negocio

- Compra mínima de 5.000 COP. Ejemplo histórico: subtotal 10.000, procesamiento comprador 584, total 10.584, comisión 1.000, costo vendedor 583, neto 8.417 COP.
- Los pedidos anteriores conservan los importes y pueden carecer de desglose. Las compras de varios vendedores deben conservar la suma de cargos.
- Mis ingresos reconoce operaciones confirmadas/completadas con pago WOMPI_SANDBOX aprobado; saldo disponible al entregar. Los desembolsos simulados consumen líneas una sola vez, con intervalo de siete días; la tarifa estimada se resta del saldo.

## Criterios de aceptación

- Probar mínimo, cálculo del ejemplo, varios vendedores y cancelación con restauración de stock.
- Revisar importes históricos, saldo pendiente/disponible y ausencia de doble desembolso.

## Decisiones y limitaciones

P04 no confirmaba pagos: Wompi y entregas se incorporaron en P05 y P06. No se solicitan cuentas bancarias ni se ejecutan desembolsos reales, reversión o conciliación bancaria. Los cupones posteriores se documentan en P11.03.

## Verificación técnica

La fase incorporó cambios de esquema; usar `prisma7.config.ts`. Validar y generar cliente; cualquier sincronización de esquema requiere respaldo y no admite pérdida de datos.
