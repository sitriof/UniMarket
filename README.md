<div align="center">
  <img src="frontend/public/brand/unimarket-logo.png" alt="UniMarket" width="144" />
  <h1>UniMarket</h1>
  <p>Marketplace universitario de productos, recursos académicos y tutorías.</p>
  <p>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
    <img alt="React" src="https://img.shields.io/badge/React-19.3-20232A?logo=react" />
    <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white" />
    <img alt="Prisma" src="https://img.shields.io/badge/Prisma-7.10.1-2D3748?logo=prisma" />
    <img alt="Docker" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" />
  </p>
  <p><a href="https://unimarket-udc.duckdns.org/">Aplicación web</a> · <a href="https://unimarket-udc.duckdns.org/api-docs">Documentación de la API</a></p>
</div>

## Descripción

UniMarket es una plataforma de comercio electrónico orientada a la comunidad estudiantil de la Universidad de Cartagena. Su modelo de negocio es un marketplace C2C (_consumer to consumer_), en el que los usuarios pueden participar como compradores, vendedores y prestadores de servicios de tutoría.

El proyecto facilita la circulación de materiales académicos, la comercialización de productos físicos y digitales y el acceso a apoyo académico entre estudiantes. Su alcance inicial se concentra en la sede Piedra de Bolívar, en Cartagena de Indias, Colombia.

La aplicación fue desarrollada en el marco de la asignatura Comercio Electrónico del programa de Ingeniería de Sistemas. Es un proyecto académico independiente, no un servicio oficial de la universidad. El despliegue público utiliza pagos simulados mediante Wompi Sandbox; no procesa dinero real.

## Objetivos

- Centralizar la oferta de recursos académicos y tutorías en una plataforma de comercio electrónico.
- Facilitar la publicación, búsqueda, compra y gestión de productos físicos y digitales.
- Promover la reutilización de materiales y el intercambio comercial entre estudiantes.
- Implementar mecanismos de autenticación, autorización, reputación y seguimiento de transacciones.
- Evaluar el alcance de las estrategias de captación mediante analítica web y posicionamiento orgánico.
- Integrar y desplegar una solución web funcional con infraestructura propia y persistencia de datos.

## Funcionalidades

| Módulo                    | Alcance implementado                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Autenticación y cuentas   | Registro, inicio y cierre de sesión, gestión de cuenta y perfiles de usuario.                                      |
| Marketplace               | Catálogo, categorías, búsqueda, filtros, ordenamiento y detalle de productos.                                      |
| Publicaciones             | Creación y edición de productos, administración de imágenes, archivos digitales, precios, disponibilidad y estado. |
| Compras                   | Favoritos, carrito, cupones, checkout, generación de pedidos e historial de compras.                               |
| Pagos                     | Integración con Wompi Sandbox, seguimiento del estado del pago y endpoint para eventos de la pasarela.             |
| Entregas                  | Descarga autorizada de productos digitales y confirmación de entregas físicas mediante PIN.                        |
| Tutorías                  | Catálogo de tutores y servicios, gestión de horarios, reservas y confirmación de sesiones mediante PIN.            |
| Ventas y finanzas         | Seguimiento de ventas, ingresos y solicitudes de retiro simuladas.                                                 |
| Comunicación y reputación | Mensajería asociada a transacciones, valoraciones y reseñas.                                                       |
| Comunidad                 | Casos de soporte, referidos y mecanismos de reconocimiento.                                                        |
| Administración y CMS      | Panel administrativo, moderación, gestión de casos, cupones, promociones y edición de contenido informativo.       |
| Analítica                 | Panel interno de indicadores, seguimiento UTM y Google Analytics 4 con consentimiento.                             |
| SEO                       | Metadatos, URLs canónicas, sitemap XML, robots.txt, Open Graph y datos estructurados.                              |

## Arquitectura

UniMarket se implementa como un **monolito modular full-stack** sobre Next.js. La interfaz y los servicios de aplicación comparten un mismo proyecto, con separación de responsabilidades por dominio. No se requiere un servicio Java o Spring Boot independiente.

La carpeta `frontend/` conserva su nombre original, pero contiene tanto la interfaz como el backend, los servicios de negocio, la API HTTP y el acceso a PostgreSQL. El App Router organiza las rutas de navegación y los Route Handlers exponen la API versionada bajo `/api/v1`.

```mermaid
flowchart TD
    U[Navegador del usuario] -->|HTTPS| C[Caddy - proxy inverso y TLS]
    C --> N[Next.js - aplicación full-stack]
    subgraph APP[Aplicación]
        N --> UI[App Router y componentes React]
        N --> API[Route Handlers - API REST]
        UI --> S[Servicios de dominio]
        API --> S
        S --> P[Prisma ORM]
        S --> F[Gestión de archivos]
    end
    P --> DB[(PostgreSQL)]
    F --> ST[(Almacenamiento persistente)]
    S -->|API de pagos| W[Wompi Sandbox]
    W -->|Webhook| C
    U -->|Eventos con consentimiento| G[Google Analytics 4]
```

Los componentes de servidor pueden consultar servicios de dominio directamente, sin realizar peticiones HTTP innecesarias a la propia aplicación. Los componentes de cliente gestionan las interacciones que requieren estado en el navegador. La lógica de negocio permanece en los módulos de servicios y la persistencia se gestiona mediante Prisma y PostgreSQL.

Se utilizan Cache Components, prerenderizado parcial y Partial Prefetching de Next.js, según las necesidades de las rutas públicas y privadas. Las operaciones sensibles y las consultas dependientes de la sesión se ejecutan en el servidor.

## Stack tecnológico

| Capa                 | Tecnología                                       | Uso                                                             |
| -------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Framework full-stack | Next.js 16.4.6                                   | App Router, renderizado, API y ejecución del servidor.          |
| Interfaz             | React 19.3.0                                     | Componentes y gestión de interacción.                           |
| Lenguaje             | TypeScript 5                                     | Tipado de interfaces, servicios y modelos.                      |
| Estilos              | Tailwind CSS 4.3.3                               | Sistema visual responsive y estilos utilitarios.                |
| Iconografía          | Lucide React                                     | Iconos de interfaz.                                             |
| Utilidades CSS       | clsx, tailwind-merge                             | Composición de clases.                                          |
| Runtime              | Node.js 24 LTS, npm                              | Ejecución y gestión de dependencias.                            |
| Compilación          | Turbopack                                        | Desarrollo y compilación de Next.js.                            |
| Base de datos        | PostgreSQL 18                                    | Persistencia relacional y transacciones.                        |
| ORM                  | Prisma 7.10.1, `@prisma/adapter-pg`, `pg`        | Acceso tipado a datos y gestión del esquema.                    |
| Validación           | Zod 4                                            | Validación de datos de entrada.                                 |
| Archivos             | Sharp, file-type, sistema de archivos de Node.js | Procesamiento de imágenes e identificación de tipos de archivo. |
| Seguridad            | Node.js Crypto (`scrypt`), cookies de sesión     | Hash de contraseñas y gestión de sesiones.                      |
| API                  | HTTP/JSON, OpenAPI, Swagger UI 5.36.0            | Contrato y documentación de endpoints.                          |
| Pasarela             | Wompi Sandbox                                    | Simulación de pagos en pesos colombianos.                       |
| Medición             | Analítica interna, GA4, Search Console           | Captación, actividad, eventos y rendimiento orgánico.           |
| Calidad              | ESLint 9, Prettier 3.10.1, tsx, `node:test`      | Análisis estático, formato y ejecución de pruebas.              |
| Versionado           | Git, GitHub                                      | Historial y control de cambios.                                 |
| Infraestructura      | Ubuntu Server 24.04 LTS, Oracle VirtualBox       | Servidor virtual autoadministrado.                              |
| Contenedores         | Docker Engine, Docker Compose                    | Ejecución y aislamiento de servicios.                           |
| Red y publicación    | Caddy, DuckDNS, HTTPS                            | Proxy inverso, TLS y DNS dinámico.                              |

Las versiones exactas de las dependencias de JavaScript se encuentran en [`frontend/package.json`](frontend/package.json) y [`frontend/package-lock.json`](frontend/package-lock.json).

## Estructura del repositorio

```text
UniMarket/
├── .vscode/                    # Configuración del entorno de desarrollo
├── .editorconfig
├── .gitattributes
├── .gitignore
├── README.md                   # Documentación principal
└── frontend/
    ├── public/                 # Recursos públicos y recursos de documentación
    │   ├── brand/              # Logotipo e imagen social
    │   └── unimarket-docs/     # Personalización de Swagger UI
    ├── prisma/
    │   ├── schema.prisma       # Modelo de datos relacional
    │   └── seed.ts             # Carga inicial de datos
    ├── scripts/                # Pruebas, utilidades y mantenimiento
    │   ├── demo/              # Gestión de datos de demostración
    │   └── deploy/            # Comprobaciones de despliegue
    ├── src/
    │   ├── app/                # Rutas, páginas, layouts y API
    │   │   └── api/v1/         # Route Handlers de la API
    │   ├── components/         # Componentes compartidos y sistema visual
    │   ├── config/             # Configuración general y SEO
    │   ├── features/           # Módulos funcionales por dominio
    │   ├── generated/          # Cliente Prisma generado (no versionado)
    │   └── lib/                # Utilidades, Prisma y almacenamiento
    ├── next.config.ts
    ├── prisma7.config.ts
    ├── eslint.config.mjs
    ├── tsconfig.json
    ├── package.json
    └── package-lock.json
```

El árbol muestra los directorios principales, no todos los archivos del proyecto. Los módulos de `src/features/` agrupan componentes, esquemas, tipos, servicios y utilidades relacionados con cada dominio, entre ellos `auth`, `marketplace`, `shopping`, `orders`, `payments`, `tutoring`, `profiles`, `reviews`, `messages`, `sales` y `analytics`.

## Persistencia y almacenamiento

PostgreSQL conserva la información de usuarios, sesiones, perfiles, categorías, productos, pedidos, pagos, entregas, tutorías, reservas, mensajes, reseñas, promociones y actividad analítica. El contrato del modelo relacional está definido en [`schema.prisma`](frontend/prisma/schema.prisma).

Prisma proporciona el cliente de acceso a datos y el adaptador de PostgreSQL. Los procesos de compra y gestión de disponibilidad utilizan la lógica de dominio para mantener la consistencia de los registros.

Los archivos multimedia y digitales se almacenan fuera del código fuente. Las imágenes y avatares se sirven a través de endpoints de la aplicación; las descargas de productos digitales están sujetas a autorización. La ruta de almacenamiento se configura mediante `STORAGE_DIR` y se monta como almacenamiento persistente en producción.

## API y documentación

La API utiliza rutas versionadas bajo `/api/v1`, intercambio de datos en JSON y métodos HTTP según la operación. Los endpoints protegidos verifican la sesión y los permisos correspondientes.

| Recurso             | Ruta de referencia                              |
| ------------------- | ----------------------------------------------- |
| Autenticación       | `/api/v1/auth/login`, `/api/v1/auth/register`   |
| Catálogo            | `/api/v1/products`, `/api/v1/categories`        |
| Carrito             | `/api/v1/cart`, `/api/v1/cart/items`            |
| Favoritos           | `/api/v1/favorites`                             |
| Pedidos             | `/api/v1/orders`                                |
| Pagos               | `/api/v1/orders/[id]/payment`                   |
| Webhook Wompi       | `/api/v1/webhooks/wompi`                        |
| Entregas            | `/api/v1/deliveries/[id]`                       |
| Tutorías y reservas | `/api/v1/tutoring`, `/api/v1/tutoring/bookings` |
| Mensajería          | `/api/v1/messages`                              |
| Administración      | `/api/v1/admin/*`                               |
| Analítica interna   | `/api/v1/analytics/view`                        |

La especificación OpenAPI está disponible en [`/api-docs/openapi.json`](https://unimarket-udc.duckdns.org/api-docs/openapi.json) y su representación mediante Swagger UI en [`/api-docs`](https://unimarket-udc.duckdns.org/api-docs). En el despliegue público, la documentación se utiliza como referencia y no como consola interactiva para ejecutar operaciones.

## Flujo comercial y pagos

1. El comprador selecciona productos o una tutoría e inicia el proceso de compra correspondiente.
2. La aplicación valida la información y genera el pedido con su referencia de pago.
3. El usuario realiza el pago simulado en el checkout alojado de Wompi Sandbox.
4. El servidor consulta y verifica el estado del pago; la aplicación también dispone de un endpoint de eventos de Wompi.
5. Al confirmarse el pago, se habilitan las acciones asociadas a la transacción: descarga de archivos, entrega física o sesión de tutoría, según corresponda.
6. Los participantes pueden consultar el historial, comunicarse y realizar valoraciones conforme a las reglas del sistema.

No se almacenan números completos de tarjeta ni códigos de seguridad en UniMarket. Los pagos, ingresos y retiros corresponden al alcance de demostración académica.

## Seguridad y protección de datos

- Hash de contraseñas mediante `scrypt` y sal aleatoria.
- Cookies de sesión HTTP-only y atributo Secure cuando corresponde al entorno HTTPS.
- Validación de entradas con Zod, comprobaciones de origen y autorización de operaciones sensibles.
- Separación de roles de usuario y administrador, con controles de acceso en el servidor.
- Validación de archivos, almacenamiento fuera del directorio público y descargas autorizadas.
- Verificación del estado de los pagos desde el servidor y gestión de eventos de la pasarela.
- Configuración sensible mediante variables de entorno excluidas del control de versiones.
- Conexiones HTTPS y base de datos sin exposición directa a Internet en el despliegue actual.
- Política de privacidad, contenido informativo y consentimiento para las herramientas de analítica.

La implementación contempla el marco colombiano de comercio electrónico y protección de datos, en particular la Ley 527 de 1999, la Ley 1480 de 2011 y la Ley 1581 de 2012. Estas medidas corresponden al alcance académico; no constituyen certificación de seguridad, auditoría de cumplimiento normativo ni habilitación para procesar pagos reales.

## CMS y gestión de contenido

El proyecto incorpora un módulo de gestión de contenido propio, integrado al panel administrativo. Permite administrar las páginas informativas y políticas de la plataforma junto con otras funciones de administración del marketplace, sin requerir un CMS externo como WordPress.

La información gestionada desde el panel se almacena en PostgreSQL y se presenta en las rutas informativas de la aplicación. Los cambios de contenido no requieren modificar directamente los componentes de interfaz.

## SEO, captación y analítica

Las rutas públicas disponen de títulos y descripciones específicos, enlaces canónicos, metadatos Open Graph y Twitter Cards. La aplicación genera `robots.txt` y `sitemap.xml`, e incorpora datos estructurados JSON-LD de tipo `WebSite`, `Organization` y `BreadcrumbList` según la página. Las rutas privadas se excluyen de la estrategia de indexación.

La captación se plantea mediante Instagram, Facebook, WhatsApp y códigos QR en el campus, con parámetros UTM para distinguir fuentes, medios y campañas. La estrategia SEM contempla Google Ads como propuesta de publicidad de búsqueda, sin afirmar que se haya contratado pauta real.

El seguimiento combina dos mecanismos:

- **Analítica interna:** vistas agregadas por páginas y canales e indicadores operativos del marketplace.
- **Google Analytics 4:** eventos de navegación y comercio electrónico, entre ellos `page_view`, `view_item_list`, `view_item`, `add_to_cart`, `remove_from_cart`, `add_to_wishlist`, `begin_checkout`, `generate_lead`, `login`, `sign_up` y `purchase`.

La integración con Google Analytics requiere consentimiento. Los eventos de compra de Wompi Sandbox se identifican como simulados y no representan ingresos reales. Google Search Console está verificado, vinculado al flujo web de GA4 y dispone de su colección de informes publicada. El rastreo, la indexación y la aparición del nombre y el favicon en Google dependen del procesamiento del buscador.

La estrategia y las consideraciones técnicas se encuentran en [`ESTRATEGIA-P11.md`](frontend/ESTRATEGIA-P11.md) y [`LEEME-SEO-GA4.md`](frontend/LEEME-SEO-GA4.md).

## Entorno de desarrollo

El desarrollo se realiza localmente con Visual Studio Code. Se requiere acceso al repositorio, Git, Node.js 24 con npm y una instancia PostgreSQL 18 disponible. Para reproducir el flujo de pagos también se requieren credenciales de prueba de Wompi.

### Instalación

```bash
git clone https://github.com/sitriof/UniMarket.git
cd UniMarket/frontend
npm ci
```

### Configuración del entorno

Crear un archivo `frontend/.env` antes de ejecutar los comandos de Prisma. Los siguientes valores son ejemplos para una instalación local; deben sustituirse por los correspondientes a cada entorno.

```dotenv
DATABASE_URL=postgresql://USUARIO:CONTRASENA@localhost:5432/unimarket?schema=public
APP_ORIGIN=http://localhost:3000
SITE_URL=http://localhost:3000
SEO_INDEXING=0
STORAGE_DIR=storage
DELIVERY_PIN_SECRET=
WOMPI_ENVIRONMENT=sandbox
WOMPI_PUBLIC_KEY=
WOMPI_PRIVATE_KEY=
WOMPI_INTEGRITY_SECRET=
WOMPI_EVENTS_SECRET=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
```

`DELIVERY_PIN_SECRET` debe ser un secreto aleatorio de 64 caracteres hexadecimales. Puede generarse localmente con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Las variables de Wompi se completan con credenciales Sandbox propias. El ID de GA4 es opcional en desarrollo; dejarlo vacío evita enviar tráfico local a la propiedad de medición.

No publicar archivos `.env`, contraseñas, claves privadas, secretos de integridad ni archivos de respaldo. En producción, `APP_ORIGIN` y `SITE_URL` deben corresponder al origen HTTPS del sitio, sin barra final. La indexación se habilita explícitamente mediante `SEO_INDEXING=1`.

### Preparar una base de datos local nueva

Crear previamente una base de datos PostgreSQL vacía y un usuario con los permisos necesarios. Desde `frontend/`:

```bash
npx prisma generate --config prisma7.config.ts
npx prisma db push --config prisma7.config.ts
node scripts/prepare-swagger.mjs
```

La carga inicial, cuando se necesiten los datos del proyecto, se ejecuta mediante `npm run db:seed`. Revisar el contenido del script antes de utilizarlo. Los comandos de inicialización y las utilidades de datos de demostración no deben ejecutarse sobre una base de datos de producción existente.

### Ejecutar la aplicación

```bash
npm run dev
```

Abrir <http://localhost:3000>. La documentación local de la API se encuentra en <http://localhost:3000/api-docs>.

### Comandos de trabajo

| Comando                | Descripción                                   |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo.                       |
| `npm run build`        | Compilación optimizada para producción.       |
| `npm run start`        | Ejecución de la compilación de producción.    |
| `npm run lint`         | Análisis estático con ESLint.                 |
| `npm run typecheck`    | Comprobación de tipos TypeScript.             |
| `npm run format`       | Aplicación del formato Prettier.              |
| `npm run format:check` | Verificación del formato.                     |
| `npm run db:seed`      | Carga de datos iniciales, cuando corresponda. |

## Pruebas y calidad

El repositorio incorpora pruebas específicas de navegación, catálogo, publicaciones, perfiles, carrito, cupones, tutorías, seguridad de interfaz, retiros y SEO, además de pruebas para las utilidades de datos de demostración y comprobaciones previas al despliegue. Se ejecutan individualmente desde `frontend/`, por ejemplo:

```bash
npm run lint
npm run typecheck
npx tsx scripts/test-seo.ts
npx tsx scripts/test-coupon-calculation.ts
node --test scripts/demo/reset-policy.test.mjs
npm run build
```

Se complementan con pruebas funcionales de registro, autenticación, publicación, compra, pago Sandbox y entrega, tanto en desarrollo como en el sitio desplegado. No se declara una cobertura porcentual global ni una auditoría de seguridad integral.

## Despliegue

La aplicación está desplegada en un servidor Ubuntu Server 24.04 LTS virtualizado mediante Oracle VirtualBox. El servidor utiliza Docker Compose y un dominio DuckDNS para publicar la aplicación mediante HTTPS.

| Servicio          | Función                                                                              |
| ----------------- | ------------------------------------------------------------------------------------ |
| `unimarket-app`   | Node.js 24; ejecución de la aplicación Next.js compilada.                            |
| `unimarket-db`    | PostgreSQL 18; persistencia de datos y comprobación de disponibilidad.               |
| `unimarket-caddy` | Proxy inverso de la aplicación y gestión de certificados TLS.                        |
| `unimarket-web`   | Nginx, servicio auxiliar de la infraestructura. No es el proxy principal de Next.js. |

Caddy recibe las peticiones HTTPS y las redirige al servicio de aplicación. PostgreSQL se comunica con Next.js mediante la red interna de Docker, sin publicar el puerto de la base de datos a Internet. El código, los datos y el almacenamiento se mantienen separados de la configuración sensible del servidor.

El despliegue se gestiona mediante Git y Docker Compose: respaldo preventivo, actualización del código, instalación de dependencias si procede, compilación, recreación del servicio y comprobaciones de disponibilidad. La configuración Compose y los secretos de la instancia están administrados en el servidor, fuera del repositorio.

Los respaldos automatizados incluyen la base de datos y los archivos persistentes, con verificación de integridad y retención local de siete días mediante un temporizador de systemd. La infraestructura depende de la disponibilidad del servidor virtual, la red y el servicio de DNS dinámico; no ofrece un SLA ni alta disponibilidad.

## Metodología y alcance

El desarrollo se organizó mediante un Product Backlog, con implementación incremental y seguimiento de funcionalidades. Git permite conservar el historial de cambios y la documentación técnica registra decisiones y ampliaciones del alcance.

Se adoptaron convenciones de código, componentes reutilizables, separación de responsabilidades, diseño responsive y validaciones en el servidor. Las decisiones de diseño se orientan a mantener una solución modular y adecuada a los recursos de la infraestructura académica.

La versión desplegada corresponde a un MVP académico funcional. La verificación institucional por correo, la recuperación de contraseñas por correo y la operación con pagos reales quedan fuera del alcance actual. La validación completa de los eventos comerciales de GA4 en producción y una prueba integral de restauración de respaldos son actividades pendientes de verificación.

## Información académica

| Campo       | Información                   |
| ----------- | ----------------------------- |
| Proyecto    | UniMarket                     |
| Universidad | Universidad de Cartagena      |
| Facultad    | Ingeniería                    |
| Programa    | Ingeniería de Sistemas        |
| Asignatura  | Comercio Electrónico          |
| Docente     | Heybertt Moreno Díaz          |
| Año         | 2026                          |
| Ubicación   | Cartagena de Indias, Colombia |

Repositorio: [sitriof/UniMarket](https://github.com/sitriof/UniMarket).

Aplicación: [unimarket-udc.duckdns.org](https://unimarket-udc.duckdns.org/).
