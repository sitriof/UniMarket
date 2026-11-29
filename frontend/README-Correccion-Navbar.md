# UniMarket — Corrección Navbar

Compatible con paquete 11.3. Solo reemplaza src/components/layout/Navbar.tsx.
El componente dependiente de usePathname se renderiza dentro de Suspense. El fallback conserva los enlaces sin resaltar una ruta. No modifica cacheComponents ni Prisma.

Detener Next.js, respaldar el archivo, extraer en frontend y ejecutar npm run typecheck y npm run dev. Comprobar inicio, producto y perfil público. Antes de desplegar, detener dev y ejecutar npm run build.
