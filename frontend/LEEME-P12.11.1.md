# UniMarket · 12.11.1 — Eliminación de publicaciones y tutorías

Base: exportación P12.10.8 más paquete 12.11. No se sobrescriben las páginas públicas /productos ni /categorias.

## Instalación local
1. Detener Next.js y respaldar base de datos PostgreSQL (pg_dump) y código. No ejecutar reset, truncate, ni aceptar pérdida de datos.
2. Extraer el ZIP en la raíz frontend, manteniendo las rutas.
3. `npx prisma validate --config prisma7.config.ts`
4. `npx prisma db push --config prisma7.config.ts`
5. `npx prisma generate --config prisma7.config.ts`
6. `npx tsx scripts/test-retirement.ts`
7. `npm run typecheck`
8. `npm run dev`
Detener el proceso de instalación si cualquiera de las comprobaciones falla. Solo se añaden dos columnas opcionales `deletedAt` a Product y TutoringService; no se elimina ninguna tabla ni registro. No hay dependencias nuevas.

## Reglas
- El propietario puede retirar definitivamente un producto o una tutoría; el registro deja de aparecer en su gestión y en el catálogo. La API conserva el DELETE anterior de productos como pausa y añade DELETE /api/v1/users/me/products/{id}/eliminar. Tutorías: DELETE /api/v1/tutoring/{id}.
- Retiro lógico para todos los estados permitidos, incluso borradores. No se elimina físicamente ningún archivo ni historial. La fecha deletedAt identifica la retirada y no existe una acción de reactivación de retirados. El estado comercial del producto se establece en UNAVAILABLE y el servicio queda inactivo. Las franjas de ese servicio se desactivan. Administradores conservan visibilidad del historial y las acciones de moderación.
- Bloqueo para moderación, inventario reservado, pedidos pendientes de pago, pedidos confirmados/completados con entrega sin finalizar, o tutorías pendientes de pago/confirmadas. La comprobación de actividad se realiza en el servidor dentro de la transacción serializable, no se limita a los registros visibles en la UI.
- Carritos y favoritos anteriores muestran el producto como no disponible; no permiten comprarlo. Los propietarios y compradores autorizados conservan acceso a imágenes históricas conforme a la autorización existente. Descargas ya adquiridas, pedidos, pagos, conversaciones, valoraciones e ingresos mantienen sus referencias.
- Swagger actualizado: 73 operaciones, 51 rutas.

## Pruebas manuales (usar datos desechables de prueba)
- Crear un borrador y eliminarlo. Comprobar ausencia en Mis publicaciones y API propia; intentar consultar editar/archivos o reactivar por URL antigua: no accesible.
- Repetir con un producto sin pedidos, pausado y uno vendido con entrega finalizada. Comprobar catálogo, categorías, perfil público, inicio y administración. Un comprador autorizado debe seguir descargando el recurso digital ya entregado.
- Producto con pedido pendiente o entrega pendiente: botón bloqueado y DELETE directo debe devolver 409. Usuario no propietario: 404. Sin sesión: 401; otro origen: 403.
- Tutoría sin reservas abiertas: eliminar y verificar que los horarios desaparezcan del catálogo y no se puedan reservar. Tutoría con reserva confirmada o pendiente: 409. Las sesiones completadas se conservan.
- Comprobar que pausar/reactivar siguen operando como antes y que las páginas del paquete anterior permanecen intactas.

## Validación realizada fuera del entorno local
27 archivos TS/TSX sin errores sintácticos al transpilar, 10 comprobaciones de las reglas y 14 casos con servicio y transacciones simuladas. No se ejecutó Prisma CLI, typecheck completo, PostgreSQL ni navegador del usuario. Las pruebas de concurrencia real y de extremo a extremo están pendientes de verificación local. No se ha conectado a la base del usuario ni ejecutado el respaldo o la limpieza de registros. La eliminación física y regeneración de datos de demostración pertenecen al siguiente paquete.
