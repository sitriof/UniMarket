# UniMarket 12.10.7 — Mi perfil

Aplicar sobre 12.10.6. Extraer en la raíz de frontend, con Next.js detenido y copia de seguridad.

- `src/app/mi-cuenta/perfil/page.tsx`: encabezado, carga y layout adaptativo.
- `src/features/profiles/ProfileEditor.tsx`: edición de campos públicos, vista previa local de imagen y texto, guardado separado, confirmación al eliminar fotografía, descarte de cambios de texto y progreso orientativo.
- `src/features/profiles/profile-display.ts`: modelo de presentación y validación preliminar de imagen.
- `scripts/test-profile-display.ts`: 19 comprobaciones puras.

```powershell
npx tsx scripts/test-profile-display.ts
npm run typecheck
npm run dev
```

Visitar /mi-cuenta/perfil. Probar cuenta sin fotografía, seleccionar JPG/PNG/WebP hasta 5 MiB, descartar selección, guardar foto, actualizar texto, descartar texto, eliminar foto con confirmación, verificar perfil público y navegación móvil. Comprobar que una actualización de fotografía no borra el texto aún sin guardar. El indicador cuenta cuatro elementos opcionales guardados; no representa verificación ni autorización. El servidor conserva todas las validaciones anteriores. La vista previa de imagen seleccionada es local, el perfil público solo muestra datos guardados. El recorte final de la foto depende del procesamiento del servidor. No hay cambios de API, dependencias, Prisma, credenciales, catálogo ni categorías. Las modificaciones manuales de breadcrumbs quedan intactas. Sin persistencia de borradores al salir de la página. Se verificó sintaxis y lógica pura en el entorno de preparación; compilación completa y funcionamiento con PostgreSQL y navegador quedan por comprobar localmente.
