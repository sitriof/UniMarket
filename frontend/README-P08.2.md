# UniMarket 08.2 — Diseño de perfiles y reputación
Requiere paquete 08.1 instalado. Sustituye únicamente los 9 componentes incluidos; no modifica Prisma, .env, endpoints, pagos ni reglas comerciales.
- Perfil público: portada, avatar destacado, tarjetas de reputación y pestañas reales con selección, navegación por teclado y paneles separados. Los contadores de pestaña indican registros mostrados (límites anteriores: 40 productos, 40 servicios, 50 opiniones).
- Valoraciones: promedio con un decimal en es-CO y cinco estrellas con relleno proporcional. Sin opiniones: 0,0/5, estrellas vacías y texto Sin valoraciones; no es una puntuación real de cero.
- Formulario de reseñas: estrellas interactivas, texto descriptivo, foco de teclado, contador. Conserva los endpoints y reglas existentes.
- Perfil editable: secciones, botones, foto. Producto: tarjeta del vendedor y botón de perfil. Tutorías: cabecera, filtros, tarjetas, botón de perfil y horarios.
## Instalación
Detener Next.js. Guardar copia de los archivos. Extraer en frontend con sobrescritura. npm run typecheck y npm run dev. No ejecutar db push ni generate: no hay cambios de schema.
## Pruebas
Comprobar perfil sin reseñas (0,0/5, cinco estrellas grises) y con reseñas (por ejemplo 4,5/5); pestañas productos/tutorías/opiniones, teclado flechas, móvil; enlaces de vendedor/tutor, edición de perfil y carga foto, publicar valoración, reservar tutoría. Verificar que no cambien datos anteriores.
Validación realizada: sintaxis TypeScript por transpileModule; pendiente typecheck completo, renderizado y pruebas funcionales en entorno del usuario.
