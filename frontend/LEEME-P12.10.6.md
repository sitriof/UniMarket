# UniMarket 12.10.6 — Publicar producto
Base: exportación P12.7 + paquetes 12.8 a 12.10.5. Solo se reemplazan los archivos del ZIP.

## Instalación
Detener Next.js, respaldar el proyecto y extraer en la raíz frontend. Ejecutar `npx tsx scripts/test-publish-display.ts`, `npm run typecheck`, `npm run dev`.

## Cambios
- Cabecera común para publicar, editar y administrar archivos; etapas Información / Archivos.
- Formulario de una página, navegación por anclas, progreso orientativo de cinco campos esenciales, vista previa textual local, etiquetas de temas y secciones con iconos.
- Paso de archivos: indicadores de fotos y recurso digital, estilo coherente; mismas acciones, límites, validaciones y carga.
- Se añade bloqueo local de envío mientras se guarda y se navega. Se conserva el payload, endpoints, validaciones del servidor, redirecciones y restricciones de edición.
- No hay nuevas dependencias, migraciones ni cambios en las API. Las fotografías y archivos se cargan en el segundo paso. Producto físico se publica al guardar; digital se crea como borrador hasta cargar su archivo. La vista previa no es una simulación exacta de la ficha pública. El progreso no sustituye validaciones de todos los campos.

## Pruebas locales recomendadas
Crear físico, agregar fotos y elegir principal; crear digital y cargar archivo correcto, comprobar rechazo de formato incorrecto; editar ambos tipos; comprobar que tipo/formato siguen bloqueados, que los errores se muestran, que no se generan duplicados al hacer doble clic, que los enlaces y navegación por anclas funcionan y que el diseño se adapta a móvil. Comprobar productos reservados/vendidos y que las acciones siguen restringidas.

La comprobación sintáctica y las pruebas puras no sustituyen el typecheck, build y pruebas reales contra PostgreSQL en tu equipo.
