# P13 — Despliegue académico y operación

## Alcance

Publicación de la aplicación full-stack en Ubuntu Server virtualizado mediante Oracle VirtualBox. Se mantiene Wompi Sandbox y datos de demostración; no se opera con dinero real. La máquina virtual se inicia manualmente y los contenedores están configurados para recuperarse al iniciar el entorno.

## Arquitectura de despliegue

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS| C[Caddy]
    C --> A[Next.js en Node.js 24]
    A --> D[(PostgreSQL 18)]
    A --> S[Almacenamiento persistente]
    A --> W[Wompi Sandbox]
    W -->|Webhook| C
```

- DuckDNS proporciona el nombre público; Caddy termina TLS y actúa como proxy inverso hacia `app:3000`.
- Docker Compose orquesta la aplicación, PostgreSQL, Caddy y un contenedor Nginx auxiliar. La aplicación no publica directamente su puerto a Internet y PostgreSQL no publica el suyo.
- El servicio de aplicación monta código, entorno y almacenamiento persistentes. Las credenciales se conservan fuera de Git. La base de datos y archivos son independientes del código.
- Desarrollo en Windows/Visual Studio Code; repositorio GitHub como origen de versiones. No se copia `node_modules`, `.next` ni cliente Prisma de Windows a Linux.

## Actualización de aplicación

Antes de desplegar: verificar árbol limpio, cambios de dependencias/esquema, respaldo y referencia del commit anterior. Detener únicamente la aplicación antes de modificar el código montado. Aplicar un avance rápido (`git pull --ff-only origin main`) desde el repositorio del servidor y reconstruir en el entorno Linux. En el directorio de despliegue, la secuencia de compilación y arranque utilizada el 29/11/2026 fue:

```bash
sudo docker compose -f compose.yaml -f compose.app.yaml -f compose.next.yaml run --rm --no-deps app npm run build
sudo docker compose -f compose.yaml -f compose.app.yaml -f compose.next.yaml up -d --no-deps --force-recreate app
```

Si cambian las dependencias o el esquema, planificar sus pasos por separado; no ejecutar migraciones, seed o reset por defecto. Si falla la compilación, no arrancar sobre artefactos incompletos: recuperar código y configuración anterior y reconstruir. Verificar `docker ps`, registros de aplicación y acceso HTTPS. Los cambios exclusivamente documentales no requieren reconstrucción.

## Respaldos y recuperación

Se configuró un temporizador systemd diario a las 03:00 hora Colombia, con retención de siete días. El respaldo incluye volcado PostgreSQL en formato custom, almacenamiento, archivos Compose y configuración de proxy/entorno; los archivos se protegen con permisos restrictivos y sumas SHA-256. Se observó ejecución exitosa el 29/11/2026. Validar restauración en entorno aislado y mantener copia externa privada: la lectura del índice del dump no prueba restauración, y un respaldo local no protege contra pérdida del host. No publicar archivos de respaldo o secretos.

## Estado verificado y riesgos

El 29/11/2026, los registros compartidos mostraron cuatro contenedores activos, PostgreSQL healthy, compilación Next.js correcta (70/70 páginas) y respuesta HTTPS 200. Se observó una compra Sandbox aprobada; falta aislar la recepción del webhook de la consulta de estado. Se habilitaron SEO y GA4 (ver [P13.10.13](P13.10.13-seo-and-ga4.md)) y se vinculó Search Console. No se verificó disponibilidad externa permanente, auditoría de seguridad, restauración integral ni pagos reales. Debe mantenerse la separación de datos de prueba, rotar credenciales conocidas y revisar controles antiabuso antes de cualquier operación comercial real.
