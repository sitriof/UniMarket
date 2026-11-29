# UniMarket · 12.11 — Optimización general de navegación

Base: exportación UniMarket-Codigo-Actualizado-P12.10.8.txt (263 archivos).

## Instalar
Detener Next.js. Respaldar el proyecto. Extraer este ZIP en la raíz de frontend, reemplazando únicamente los archivos incluidos.

```powershell
npx tsx scripts/test-navigation.ts
npm run typecheck
npm run dev
```

Sin dependencias, migraciones, cambios de variables, API, reglas comerciales ni modificación de las páginas de Productos y Categorías (breadcrumbs eliminados por el usuario).

## Cambios
- Buscador global y formulario de búsqueda administrativa: next/form, navegación GET de Next.js; el buscador general conserva su comportamiento de iniciar una búsqueda nueva.
- Menú móvil: estado activo de ruta, cierre al navegar, pulsar fuera, salir del menú con el foco, Escape (regresa foco al botón), retroceder/avanzar y cambiar a escritorio.
- Admin: scroll=false en filtros por sección, paginación y pestañas de reseñas; analítica por periodo; formulario GET con campos sincronizados por sección, tipo y búsqueda; conexión dinámica explícita antes de consultar.
- Catálogo de productos: apertura de filtros móviles separada de los campos que se reinician según URL; se conservan las reglas de búsqueda y los enlaces existentes. Tutorías ya utiliza navegación cliente y no requiere modificación.
- Mensajes: contador de cabecera extraído de MessagesUI, utiliza el estado de autenticación del resumen de compras, sin consultar unread periódicamente para visitantes sin sesión; cada 15 s con pestaña visible, al recuperar foco/visibilidad y al cambiar mensajes. No se solapan solicitudes, se abortan al desmontar. El listado y los chats conservan su intervalo de 5 s.
- Bloqueos por referencia para evitar envíos simultáneos en registro, inicio y cierre de sesión y favoritos. Cancelar edición de producto usa router.push.
- Se conservan recargas completas de autenticación, expiración de sesión y guardado de publicaciones para renovar estado/datos y notificaciones flash existentes. No se desactiva globalmente el scroll: páginas nuevas conservan la navegación normal. No se garantiza conservar filtros locales al abandonar sus páginas.

## Validar en navegador
1. En móvil abrir menú, navegar, pulsar fuera y Escape; confirmar ruta activa y navegación atrás/adelante.
2. Buscar desde encabezado y comprobar URL /productos?q=...; filtrar y ordenar, confirmar apertura móvil y volver con navegador.
3. Admin: buscar, cambiar sección, página y periodo; confirmar permisos y posición razonable del scroll (se puede ajustar si el contenido es más corto).
4. Comprobar que invitados no solicitan /api/v1/messages/unread periódicamente en Network; iniciar sesión, verificar contador, abrir chat y enviar mensaje; cerrar sesión.
5. Probar doble clic en formularios de autenticación y favorito. Verificar cancelar edición sin recarga completa y guardar publicación con datos actualizados.
6. Revisar móvil y escritorio, productos, categorías, tutorías y flujo de compra completo.

Validación disponible en sandbox: transpilación sintáctica TypeScript y 12 casos de coincidencia de rutas. No equivale a typecheck, build ni pruebas de navegador/BD; estos quedan pendientes en la instalación local.
