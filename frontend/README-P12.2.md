# UniMarket — Navegación fluida de mensajes

Aplicar sobre el paquete 12.1. No requiere dependencias, cambios de Prisma ni variables de entorno.

- El layout compartido conserva la bandeja, búsqueda y filtros al navegar entre chats.
- Los enlaces internos usan scroll={false}. El chat y sus detalles se reinician por identificador, sin arrastrar mensajes de otro pedido.
- La URL se conserva: enlaces directos y navegación atrás/adelante siguen funcionando. El API mantiene sus controles de acceso.
- Altura estable de la interfaz; scroll independiente en bandeja, historial y detalles. En móvil se conserva la bandeja al regresar.
- En el filtro Sin leer se conserva la conversación seleccionada aunque se marque como leída. Los borradores no enviados se reinician al cambiar de conversación, como antes.

## Pruebas
1. Instalar sobre la versión 12.1, ejecutar npm run typecheck y npm run dev.
2. Abrir una conversación y desplazarse hasta la zona de chat. Cambiar varias veces entre conversaciones; el scroll exterior debe mantenerse.
3. Buscar por nombre y cambiar de conversación; comprobar que se conserva el término de búsqueda y el filtro.
4. Comprobar que los detalles, mensajes y permisos corresponden al pedido seleccionado. Cambiar rápidamente entre conversaciones mientras llegan mensajes.
5. Abrir una URL directa y recargar; usar Atrás/Adelante. Comprobar que no se pierde el acceso directo a pedidos.
6. En móvil, abrir una conversación, volver a la bandeja y consultar Información. Verificar que no hay desplazamiento horizontal.
7. Ejecutar npm run build antes de publicar.

El cambio no modifica las demás páginas. La navegación de filtros, formularios y enlaces en el resto de UniMarket requiere revisar cada caso.
