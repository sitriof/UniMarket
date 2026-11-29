# UniMarket — P12.10.8 Configuración y seguridad

Requiere la instalación previa del paquete 12.10.7. Contiene tres archivos de aplicación y una prueba. Extraer sobre la raíz de frontend con Next.js detenido, previa copia de seguridad.

```powershell
npx tsx scripts/test-security-display.ts
npm run typecheck
npm run dev
```

Abrir http://localhost:3000/mi-cuenta/configuracion.

- Nuevo encabezado, indicadores reales, navegación por anclas y formularios diferenciados. Identidad visual mediante tokens existentes.
- Se mantiene PATCH /api/v1/users/me/account y sus cuatro acciones, confirmaciones, validación de contraseña actual, revocación de sesiones y redirección de reautenticación.
- No se cambia el servicio de seguridad, la API, Prisma, dependencias ni .env. No se incluyen productos/categorías ni otros archivos anteriores.
- La modificación del correo permanece limitada al desarrollo y a cuentas sin correo verificado. No se agrega envío de correos ni verificación.
- Los indicadores de contraseña son comprobaciones básicas de longitud, diferencia y coincidencia, no una medición de fortaleza ni sustituyen al servidor.
- Las sesiones son registros vigentes, no dispositivos identificados. Actualizar conteo consulta de nuevo el servidor. Las credenciales solo viven en el estado temporal del formulario y se limpian al terminar la acción.
- Las secciones de privacidad enlazan a los documentos y soporte existentes. No se agregan mecanismos nuevos de eliminación o exportación de datos.

Pruebas manuales: nombre y descarte; correo local (usar cuenta de prueba), contraseña incorrecta, discrepancia, contraseña nueva válida y reautenticación; abrir dos sesiones, cerrar otras y verificar la revocación; verificar restricciones del correo en producción; enlaces, teclado y móvil. Compilación completa y pruebas con PostgreSQL pendientes en el equipo del usuario.
