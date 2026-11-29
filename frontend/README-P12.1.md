# UniMarket · Paquete 12.1 — Mensajería comercial

Compatible con el código exportado en UniMarket-Mensajeria-Rediseño.txt (paquete 12 y correcciones posteriores).

## Instalación
1. Detener Next.js y respaldar los seis archivos que se reemplazan (types.ts es nuevo).
2. Extraer este ZIP en C:\Proyectos\UniMarket\frontend, conservando las rutas y aceptando reemplazos.
3. Ejecutar `npm run typecheck`, luego `npm run dev`.
No se modifica el esquema de Prisma, ni se requieren dependencias adicionales o cambios de entorno.

## Cambios
- Bandeja con fotografías, búsqueda, filtro de no leídos y conversación activa.
- Chat con tres paneles a partir de 1280 px; información desplegable en tamaños menores. En móvil se vuelve a la bandeja mediante el botón de retroceso.
- Perfil lateral con datos públicos, calificaciones e insignias vigentes. Reporte y soporte mediante el módulo existente.
- Detalle de artículos y reservas, importes históricos de líneas, estado comercial y acceso al pedido/ventas/tutorías. Solo el comprador ve el total y cupón del pedido completo.
- La ruta de imágenes permite a un comprador autenticado consultar la foto actual de un artículo comprado con pago aprobado y no cancelado, salvo moderación. No se crea una copia histórica de la foto; si se retira, se muestra un icono.
- Se conservan rutas, mensajes, confirmación de lectura, límite de envío, validación de participantes y paginación. Consulta cada cinco segundos con pestaña visible; no hay WebSockets ni indicador de presencia.
- Se conservan los campos previos de respuesta de mensajería y se agregan metadatos; Swagger ya usa un esquema genérico de respuesta para estas rutas, por lo que no cambia el contrato de solicitud ni el número de operaciones.

## Pruebas
- Dos cuentas participantes de un pedido pagado: enviar mensajes, leerlos y comprobar los indicadores de no leídos, búsqueda y mensajes anteriores.
- Pedido con dos vendedores: cada vendedor ve solo sus líneas; no recibe el total global ni el cupón del comprador. El comprador ve sus totales globales claramente identificados.
- Producto físico vendido: su foto sigue accesible a los participantes autorizados; un tercero no puede abrir una imagen de una publicación no pública. Comprobar que una foto retirada muestra un icono.
- Recurso digital y tutoría: comprobar datos, estado y enlaces respectivos.
- Probar resolución de escritorio y móvil, reconocimiento configurado y formulario de reporte.
- Sin sesión o con un tercero: GET y POST de conversaciones ajenas no deben devolver datos ni permitir mensajes.
- Ejecutar `npm run build` antes del despliegue definitivo.

Validación realizada fuera del servidor del usuario: comprobación sintáctica TypeScript (transpileModule) e integridad ZIP. No se ejecutó compilación completa con Prisma ni pruebas reales de navegador/DB.
