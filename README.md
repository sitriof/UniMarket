<div align="center">
  <img src="frontend/public/brand/unimarket-logo.png" alt="UniMarket" width="144" />
  <h1>UniMarket</h1>
  <p>Marketplace universitario de productos, recursos académicos y tutorías.</p>
  <p>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs" />
    <img alt="React" src="https://img.shields.io/badge/React-19.3-20232A?logo=react" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
    <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?logo=tailwindcss&logoColor=white" />
    <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white" />
    <img alt="Prisma ORM" src="https://img.shields.io/badge/Prisma-7.10.1-2D3748?logo=prisma" />
    <img alt="Docker Compose" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" />
  </p>
  <p>
    <a href="https://unimarket-udc.duckdns.org/">Aplicación web</a> ·
    <a href="https://unimarket-udc.duckdns.org/api-docs">API REST</a> ·
    <a href="frontend/docs/README.md">Documentación técnica</a>
  </p>
</div>

## Descripción del proyecto

UniMarket es una plataforma de comercio electrónico que conecta a estudiantes de la Universidad de Cartagena para la compraventa de materiales académicos y la contratación de servicios de tutoría. El modelo de negocio es C2C (*consumer to consumer*): cada usuario puede participar como comprador, vendedor o tutor a través de una misma cuenta.

El catálogo reúne productos físicos, recursos digitales, apuntes, guías de estudio y otros materiales de uso universitario. Los servicios de tutoría permiten consultar materias, tarifas y disponibilidad, y reservar sesiones de apoyo académico. La plataforma centraliza el proceso comercial desde la búsqueda hasta la compra, el pago, la entrega y la valoración de la experiencia.

El proyecto se orienta inicialmente a la comunidad estudiantil de la sede Piedra de Bolívar, en Cartagena de Indias. Su propósito es facilitar el acceso a recursos académicos, fomentar su reutilización y generar oportunidades de intercambio económico entre estudiantes.

UniMarket es un proyecto académico independiente desarrollado en la asignatura Comercio Electrónico del programa de Ingeniería de Sistemas. Está desplegado en Internet como entorno de demostración y utiliza Wompi Sandbox para simular transacciones en pesos colombianos (COP).

## Objetivos

- Facilitar la publicación, búsqueda y adquisición de productos físicos y digitales.
- Conectar estudiantes con tutores y organizar la disponibilidad de los servicios académicos.
- Integrar el proceso de compra, pago, entrega y seguimiento de transacciones.
- Incorporar mecanismos de autenticación, reputación, moderación y atención al usuario.
- Desarrollar estrategias de captación y fidelización, con indicadores de actividad y posicionamiento web.
- Implementar una arquitectura full-stack modular con persistencia de datos e infraestructura de despliegue propia.

## Funcionalidades

| Módulo | Funcionalidades |
| --- | --- |
| Autenticación y cuenta | Registro, inicio y cierre de sesión, administración de perfil, cambio de contraseña y gestión de cuenta. |
| Catálogo | Búsqueda, filtros por categorías y atributos académicos, ordenamiento, fichas de producto e información del vendedor. |
| Publicaciones | Creación, edición y gestión de productos, carga de imágenes y archivos digitales, control de precio, disponibilidad y estado. |
| Compras | Favoritos, carrito, cupones, checkout, pedidos e historial de compras. |
| Pagos | Checkout alojado de Wompi Sandbox, referencias de transacción, consulta de estado y endpoint de notificaciones. |
| Entregas | Descarga autorizada de recursos digitales y confirmación de entregas presenciales mediante PIN. |
| Tutorías | Publicación de servicios, tarifas, horarios, búsqueda, reservas, pagos y confirmación de sesiones mediante PIN. |
| Ventas e ingresos | Consulta de ventas, seguimiento de ingresos y solicitudes de retiro simuladas. |
| Comunicación | Mensajería vinculada a transacciones y coordinación entre compradores, vendedores y tutores. |
| Reputación | Perfiles públicos, valoraciones, reseñas y reconocimientos. |
| Comunidad y soporte | Registro de casos, reportes, atención al usuario y programa de referidos. |
| Promociones | Administración de promociones y cupones, condiciones de uso y aplicación en la compra. |
| Administración | Gestión de usuarios, publicaciones, reportes, contenido informativo y operaciones administrativas. |
| Analítica | Indicadores internos, parámetros UTM y seguimiento de eventos mediante Google Analytics 4. |
| SEO | Metadatos, canonical, sitemap XML, robots.txt, Open Graph, Twitter Cards y datos estructurados JSON-LD. |

## Arquitectura del sistema

UniMarket utiliza una arquitectura de monolito modular full-stack sobre Next.js. La aplicación integra la interfaz de usuario, la API HTTP, los servicios de dominio y la capa de persistencia en un único proyecto TypeScript. La organización por dominios facilita el mantenimiento de cada módulo y permite reutilizar la lógica de negocio desde las páginas y los endpoints.

```mermaid
flowchart TD
    U[Navegador] -->|HTTPS| C[Caddy]
    C --> N[Next.js / Node.js]
    subgraph APP[Aplicación full-stack]
        N --> UI[App Router y React]
        N --> API[Route Handlers / API REST]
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

### Capas y responsabilidades

| Capa | Responsabilidad |
| --- | --- |
| Presentación | Páginas, layouts, componentes React, formularios y sistema visual responsive. |
| API | Route Handlers bajo `/api/v1`, validación de solicitudes y respuestas HTTP. |
| Dominio | Reglas de negocio de autenticación, marketplace, compras, pagos, tutorías y administración. |
| Persistencia | Modelos relacionales, consultas y transacciones mediante Prisma y PostgreSQL. |
| Almacenamiento | Gestión de imágenes, avatares y archivos digitales con controles de acceso. |
| Infraestructura | Ejecución de servicios en Docker, publicación HTTPS y respaldos. |

Los Server Components acceden a los servicios de dominio cuando requieren datos del servidor; los Client Components gestionan las interacciones y el estado local del navegador. Las operaciones sensibles se procesan en el servidor, donde se aplican las reglas de negocio y las validaciones de permisos.

Next.js utiliza Cache Components, prerenderizado parcial y Partial Prefetching para organizar el renderizado y la navegación. Las rutas públicas y las consultas dependientes de la sesión se gestionan de acuerdo con sus requisitos de actualización y acceso.

## Stack tecnológico

| Área | Tecnología | Aplicación |
| --- | --- | --- |
| Framework | Next.js 16.4.6 | App Router, renderizado, servicios HTTP y aplicación full-stack. |
| Interfaz | React 19.3.0 | Componentes y gestión de interacciones. |
| Lenguaje | TypeScript 5 | Tipado de modelos, componentes y servicios. |
| Estilos | Tailwind CSS 4.3.3 | Diseño responsive y clases utilitarias. |
| Iconografía | Lucide React | Iconos del sistema visual. |
| Utilidades CSS | clsx, tailwind-merge | Composición de clases y variantes. |
| Runtime | Node.js 24, npm | Ejecución del servidor y dependencias. |
| Compilación | Turbopack | Desarrollo y compilación optimizada. |
| Base de datos | PostgreSQL 18 | Persistencia relacional. |
| ORM | Prisma 7.10.1, `@prisma/adapter-pg`, `pg` | Acceso a datos y gestión del esquema. |
| Validación | Zod 4 | Esquemas y validación de entradas. |
| Multimedia | Sharp, file-type, Node.js File System | Procesamiento de imágenes y gestión de archivos. |
| Autenticación | Node.js Crypto (`scrypt`), cookies de sesión | Hash de contraseñas y sesiones de usuario. |
| API | HTTP/JSON, OpenAPI, Swagger UI 5.36.0 | Contrato y documentación de servicios. |
| Pagos | Wompi Sandbox | Procesamiento de transacciones simuladas. |
| Analítica | Google Analytics 4, analítica interna | Eventos, actividad y medición de campañas. |
| Posicionamiento | Google Search Console | Seguimiento del rendimiento orgánico. |
| Calidad | ESLint 9, Prettier 3.10.1, tsx, `node:test` | Análisis estático, formato y pruebas. |
| Versionamiento | Git, GitHub | Control de versiones y documentación. |
| Desarrollo | Windows, Visual Studio Code | Entorno local de programación. |
| Virtualización | Oracle VirtualBox, Ubuntu Server 24.04 LTS | Infraestructura del servidor. |
| Contenedores | Docker Engine, Docker Compose | Ejecución y orquestación de servicios. |
| Publicación | Caddy, DuckDNS, HTTPS | Proxy inverso, DNS dinámico y TLS. |
| Servicio auxiliar | Nginx | Servicio web auxiliar de la infraestructura. |

Las dependencias y sus versiones se administran mediante [`package.json`](frontend/package.json) y [`package-lock.json`](frontend/package-lock.json).

## Estructura del repositorio

```text
UniMarket/
├── .vscode/                      # Configuración del editor
├── .editorconfig
├── .gitattributes
├── .gitignore
├── README.md
└── frontend/                     # Aplicación full-stack
    ├── docs/                     # Documentación técnica por fases
    │   ├── README.md             # Índice de documentación
    │   ├── database-prisma.md
    │   └── P*.md                 # Especificaciones funcionales y técnicas
    ├── public/                   # Recursos públicos
    │   ├── brand/                # Identidad visual y recursos SEO
    │   └── unimarket-docs/       # Personalización de Swagger UI
    ├── prisma/
    │   ├── schema.prisma         # Esquema relacional
    │   └── seed.ts               # Datos iniciales
    ├── scripts/
    │   ├── demo/                 # Utilidades de demostración
    │   └── deploy/               # Comprobaciones de despliegue
    ├── src/
    │   ├── app/                  # Páginas, layouts y API
    │   │   └── api/v1/           # Route Handlers
    │   ├── components/           # Componentes reutilizables
    │   ├── config/               # Configuración y metadatos
    │   ├── features/             # Módulos de dominio
    │   ├── generated/            # Cliente Prisma generado
    │   └── lib/                  # Utilidades y acceso a infraestructura
    ├── README.md
    ├── AGENTS.md
    ├── next.config.ts
    ├── prisma7.config.ts
    ├── eslint.config.mjs
    ├── tsconfig.json
    ├── package.json
    └── package-lock.json
```

La aplicación se organiza en `frontend/src/`. Los módulos de `features/` encapsulan los componentes, tipos, esquemas, servicios y utilidades de cada dominio. Entre ellos se encuentran `auth`, `marketplace`, `shopping`, `orders`, `payments`, `tutoring`, `profiles`, `reviews`, `messages`, `sales` y `analytics`. El directorio `lib/` centraliza el acceso a Prisma, almacenamiento y utilidades compartidas.

## Persistencia y almacenamiento

PostgreSQL almacena usuarios, sesiones, perfiles, categorías, productos, pedidos, pagos, entregas, servicios de tutoría, reservas, mensajes, reseñas, promociones y registros de actividad. El modelo relacional se define en [`prisma/schema.prisma`](frontend/prisma/schema.prisma), con sus relaciones, restricciones y enumeraciones. [`prisma7.config.ts`](frontend/prisma7.config.ts) configura el acceso de las herramientas de Prisma a la base de datos.

Los servicios de dominio gestionan las operaciones comerciales y la disponibilidad de los recursos, utilizando el cliente de Prisma para acceder a la persistencia. Las imágenes, avatares y archivos descargables se administran mediante el sistema de archivos del servidor. `STORAGE_DIR` define su ubicación; las descargas digitales requieren autorización y se habilitan conforme al estado de la compra.

En producción, PostgreSQL y los archivos disponen de almacenamiento persistente independiente del código de la aplicación.

Referencia: [Persistencia y Prisma ORM](frontend/docs/database-prisma.md).

## API REST

La API se organiza bajo el prefijo `/api/v1`. Los Route Handlers reciben las solicitudes HTTP, validan los datos y delegan las operaciones en los servicios de dominio. Los recursos protegidos requieren una sesión válida y los permisos correspondientes.

| Recurso | Endpoints de referencia |
| --- | --- |
| Autenticación | `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/auth/logout` |
| Catálogo | `/api/v1/products`, `/api/v1/products/[slug]`, `/api/v1/categories` |
| Cuenta y publicaciones | `/api/v1/users/me`, `/api/v1/users/me/products` |
| Favoritos | `/api/v1/favorites` |
| Carrito | `/api/v1/cart`, `/api/v1/cart/items` |
| Cupones | `/api/v1/coupons/preview` |
| Pedidos y pagos | `/api/v1/orders`, `/api/v1/orders/[id]/payment` |
| Notificaciones de pago | `/api/v1/webhooks/wompi` |
| Entregas | `/api/v1/deliveries/[id]` |
| Tutorías y reservas | `/api/v1/tutoring`, `/api/v1/tutoring/bookings` |
| Mensajería | `/api/v1/messages` |
| Valoraciones | `/api/v1/reviews`, `/api/v1/profile-reviews` |
| Ventas y finanzas | `/api/v1/sales`, `/api/v1/finance/payouts` |
| Administración | `/api/v1/admin/*` |
| Analítica | `/api/v1/analytics/view` |

El contrato de la API se publica en formato OpenAPI y se visualiza mediante Swagger UI. La instancia pública de Swagger funciona como referencia de consulta, sin ejecución interactiva de operaciones.

- [Documentación Swagger UI](https://unimarket-udc.duckdns.org/api-docs)
- [Especificación OpenAPI](https://unimarket-udc.duckdns.org/api-docs/openapi.json)
- [Documentación técnica de la API](frontend/docs/P12-openapi-and-swagger.md)

## Operación comercial

### Compras y pagos

1. El usuario consulta el catálogo y selecciona los productos que desea adquirir o la sesión de tutoría que desea reservar.
2. El servidor valida la disponibilidad, los precios y las condiciones aplicables, y registra el pedido con su referencia de pago.
3. El comprador realiza el pago en el checkout alojado de Wompi Sandbox.
4. La aplicación verifica el estado de la transacción mediante los servicios de pago. El endpoint de webhook permite recibir notificaciones de la pasarela.
5. Una vez confirmado el pago, se habilita el mecanismo de entrega correspondiente al tipo de recurso.
6. El pedido puede consultarse desde el historial de compras y ventas. Las funciones de comunicación y valoración se habilitan según las reglas de la transacción.

### Entregas y tutorías

| Modalidad | Mecanismo |
| --- | --- |
| Producto físico | Coordinación presencial mediante mensajería y confirmación de la entrega con PIN. |
| Producto digital | Acceso autorizado a la descarga tras la confirmación del pago. |
| Tutoría | Reserva de disponibilidad, seguimiento de la sesión y confirmación mediante PIN. |

El módulo financiero registra la actividad de venta, los ingresos y las solicitudes de retiro. Toda la operación monetaria corresponde a la simulación académica; UniMarket no recibe ni liquida dinero real. Los datos completos de tarjeta se introducen en el checkout de Wompi y no se almacenan en UniMarket.

Referencias: [Wompi Sandbox](frontend/docs/P05-wompi-sandbox.md), [entregas](frontend/docs/P06-delivery-management.md) y [reservas de tutorías](frontend/docs/P07B-tutoring-bookings-and-payments.md).

## Administración y CMS

UniMarket integra un CMS propio en su panel de administración. Las políticas, condiciones y páginas informativas se gestionan desde la aplicación y se almacenan en PostgreSQL. El contenido se presenta dinámicamente a través de las rutas informativas, sin necesidad de editar los componentes de la interfaz.

El panel también centraliza la gestión de usuarios, publicaciones, reportes, casos de soporte, promociones, cupones y reconocimientos. Los indicadores internos permiten consultar la actividad del marketplace y apoyar las decisiones de administración.

Referencia: [Administración y CMS](frontend/docs/P09-administration-and-cms.md).

## Seguridad y protección de datos

- Hash de contraseñas mediante `scrypt` y sal aleatoria.
- Sesiones administradas mediante cookies HTTP-only y atributo Secure en el entorno HTTPS.
- Validación de entradas mediante Zod, comprobaciones de origen y autorización en el servidor.
- Separación de roles y controles de acceso para las funciones de administración.
- Validación de archivos, almacenamiento separado del directorio público y descargas sujetas a permisos.
- Verificación del estado de pagos desde el servidor y gestión de notificaciones de Wompi.
- Variables de entorno para credenciales y secretos, excluidas del control de versiones.
- Cifrado TLS durante la comunicación con el sitio y acceso privado a PostgreSQL en la red de Docker.
- Política de privacidad, condiciones de uso y consentimiento para la medición analítica.

El contenido legal del sitio toma como referencia la Ley 527 de 1999, la Ley 1480 de 2011 y la Ley 1581 de 2012 de Colombia, dentro del alcance académico del proyecto.

Referencias: [Seguridad de cuenta](frontend/docs/P09.01-account-security.md) y [documentación legal y consentimiento](frontend/docs/P10-legal-content-and-consent.md).

## Marketing digital y posicionamiento

### Captación y fidelización

La estrategia de captación utiliza Instagram, Facebook, WhatsApp y códigos QR como canales de acceso a UniMarket. Los enlaces de campaña incorporan parámetros UTM para identificar su origen, medio y campaña. Las campañas generales dirigen al inicio y las publicaciones específicas enlazan al catálogo, tutorías o promociones.

| Canal | Fuente UTM | Medio UTM | Campaña |
| --- | --- | --- | --- |
| Instagram | `instagram` | `social` | `unimarket_lanzamiento` |
| Facebook | `facebook` | `social` | `unimarket_lanzamiento` |
| WhatsApp | `whatsapp` | `referral` | `unimarket_lanzamiento` |
| Campus (QR) | `campus` | `qr` | `unimarket_lanzamiento` |

Las estrategias de fidelización se apoyan en referidos, cupones, promociones y reconocimientos. El plan SEM contempla campañas de búsqueda en Google Ads orientadas a recursos académicos y tutorías en Cartagena; no se ha contratado pauta pagada.

### SEO técnico

Las páginas públicas utilizan títulos y descripciones específicos, URLs canónicas, enlaces internos, metadatos Open Graph y Twitter Cards. La aplicación genera `robots.txt` y `sitemap.xml`. La portada incorpora datos estructurados `WebSite` y `Organization`; las fichas públicas de producto incorporan `BreadcrumbList` cuando corresponde.

La variable `SEO_INDEXING` controla la habilitación de la indexación en el entorno configurado. Las rutas privadas se excluyen de la estrategia de posicionamiento. Google Search Console permite consultar la cobertura de indexación y el rendimiento de las búsquedas orgánicas.

### Analítica e indicadores

La medición del proyecto combina analítica interna y Google Analytics 4. El panel interno presenta vistas agregadas por páginas y canales e indicadores de actividad comercial. GA4 registra eventos de navegación e interacción cuando el usuario autoriza la medición correspondiente.

| Área | Eventos de GA4 |
| --- | --- |
| Navegación | `page_view`, `view_item_list`, `view_item`, `catalog_search` |
| Interés y carrito | `add_to_wishlist`, `add_to_cart`, `remove_from_cart` |
| Cuenta | `login`, `sign_up` |
| Tutorías | `generate_lead` |
| Compra | `begin_checkout`, `purchase` |

Los eventos de compra identifican el entorno Sandbox y utilizan COP como moneda. Las transacciones simuladas y los registros de demostración se interpretan por separado de cualquier actividad comercial real. El flujo web de GA4 está vinculado a Google Search Console y la colección de informes de búsqueda orgánica está publicada.

Referencias: [Estrategia de marketing](frontend/docs/P11-marketing-strategy.md), [SEO y GA4](frontend/docs/P13.10.13-seo-and-ga4.md) e [integración con Search Console](frontend/docs/P13.10.14-search-console-integration.md).

## Desarrollo local

### Requisitos

Git, Node.js 24 con npm, PostgreSQL 18 y acceso al repositorio. Para reproducir el flujo de pagos se requiere una cuenta Wompi con credenciales Sandbox. Visual Studio Code es el editor utilizado para el desarrollo.

### Instalación

```bash
git clone https://github.com/sitriof/UniMarket.git
cd UniMarket/frontend
npm ci
```

### Variables de entorno

Crear `frontend/.env` con la configuración de la instancia local. Los valores siguientes son ejemplos; completar las credenciales y utilizar un directorio de almacenamiento privado con permisos de escritura.

```dotenv
DATABASE_URL=postgresql://USUARIO:CONTRASENA@localhost:5432/unimarket?schema=public
APP_ORIGIN=http://localhost:3000
SITE_URL=http://localhost:3000
SEO_INDEXING=0
STORAGE_DIR=C:/UniMarket-Storage
DELIVERY_PIN_SECRET=
WOMPI_ENVIRONMENT=sandbox
WOMPI_PUBLIC_KEY=
WOMPI_PRIVATE_KEY=
WOMPI_INTEGRITY_SECRET=
WOMPI_EVENTS_SECRET=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
```

`DELIVERY_PIN_SECRET` requiere un valor aleatorio de 64 caracteres hexadecimales. Puede generarse con:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

El ID de GA4 debe estar disponible durante la compilación si se habilita esa integración. Dejarlo vacío en desarrollo evita enviar eventos a la propiedad de medición pública. Los archivos `.env`, claves privadas y respaldos se mantienen fuera del repositorio. En producción, `APP_ORIGIN` y `SITE_URL` corresponden al origen HTTPS, sin barra final.

### Inicialización de la base de datos

Crear previamente una base PostgreSQL local vacía y un usuario autorizado. Desde `frontend/`:

```bash
npx prisma validate --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npx prisma db push --config prisma7.config.ts
node scripts/prepare-swagger.mjs
```

Para cargar datos iniciales, revisar `prisma/seed.ts` y ejecutar `npm run db:seed` únicamente en la base de pruebas correspondiente. Los comandos de inicialización, sincronización de esquema y reinicio de datos requieren una revisión específica antes de aplicarse a bases existentes.

### Ejecución

```bash
npm run dev
```

Aplicación local: <http://localhost:3000>. Documentación API: <http://localhost:3000/api-docs>.

| Comando | Función |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Compilación para producción. |
| `npm run start` | Ejecución de la compilación. |
| `npm run lint` | Análisis estático mediante ESLint. |
| `npm run typecheck` | Verificación de tipos TypeScript. |
| `npm run format` | Formato del código con Prettier. |
| `npm run format:check` | Verificación de formato. |
| `npm run db:seed` | Carga de datos iniciales. |

## Pruebas y calidad del software

El repositorio incluye pruebas para navegación, catálogo, publicaciones, perfiles, carrito, cupones, tutorías, seguridad de interfaz, retiros, SEO y utilidades de preparación del entorno. Las comprobaciones se ejecutan desde `frontend/`, complementadas con pruebas funcionales de los principales flujos de usuario.

```bash
npm run lint
npm run typecheck
npx tsx scripts/test-seo.ts
npx tsx scripts/test-coupon-calculation.ts
node --test scripts/demo/reset-policy.test.mjs
npm run build
```

La revisión de calidad se apoya en el tipado estático, la reutilización de componentes, la separación de responsabilidades y las validaciones del servidor. Las pruebas funcionales incluyen autenticación, publicación, compra, pago Sandbox y entrega.

## Infraestructura y despliegue

La aplicación se ejecuta en un servidor Ubuntu Server 24.04 LTS virtualizado mediante Oracle VirtualBox. Docker Compose administra los servicios; DuckDNS proporciona el dominio público y Caddy actúa como proxy inverso con gestión de certificados TLS.

```mermaid
flowchart LR
    B[Internet / navegador] -->|HTTPS| C[Caddy]
    subgraph VM[Ubuntu Server / VirtualBox]
        subgraph DOCKER[Docker Compose]
            C --> A[Next.js / Node.js 24]
            A --> D[(PostgreSQL 18)]
            A --> S[(Archivos persistentes)]
            X[Nginx auxiliar]
        end
        T[systemd / respaldos] --> D
        T --> S
    end
```

| Servicio | Responsabilidad |
| --- | --- |
| `unimarket-app` | Ejecución de la aplicación Next.js compilada. |
| `unimarket-db` | PostgreSQL y comprobación de disponibilidad. |
| `unimarket-caddy` | Publicación HTTPS y proxy inverso hacia la aplicación. |
| `unimarket-web` | Servicio Nginx auxiliar. |

PostgreSQL se comunica con la aplicación mediante la red interna de Docker, sin exponer directamente su puerto a Internet. La configuración Compose y los secretos de la instancia se administran en el servidor. El código fuente, la base de datos y los archivos persistentes se mantienen separados.

Las actualizaciones se gestionan mediante Git y Docker Compose. El procedimiento incluye revisión de cambios, respaldo preventivo, actualización del código, preparación de dependencias cuando corresponde, compilación, recreación del servicio y comprobación de disponibilidad.

### Respaldos y operación

El servidor dispone de un temporizador systemd que genera respaldos diarios de la base de datos, archivos persistentes y configuración de despliegue. Los respaldos utilizan permisos restrictivos, verificación mediante SHA-256 y retención local de siete días. La disponibilidad del servicio depende de la máquina virtual, la conectividad de red y el DNS dinámico.

Referencia: [Despliegue y operación](frontend/docs/P13-production-deployment.md).

## Gestión del proyecto y documentación

El desarrollo se organiza a partir de un Product Backlog que agrupa los objetivos funcionales, las historias de usuario y sus criterios de aceptación. La documentación técnica registra la implementación de cada dominio, las decisiones de arquitectura, las reglas de negocio, las pruebas y los procedimientos de operación. Git y GitHub permiten identificar las versiones del proyecto y mantener la trazabilidad de los cambios.

| Documento | Contenido |
| --- | --- |
| [Índice técnico](frontend/docs/README.md) | Documentación completa por fases. |
| [Aplicación full-stack](frontend/README.md) | Configuración y referencias de desarrollo. |
| [Persistencia](frontend/docs/database-prisma.md) | Modelo de datos y Prisma ORM. |
| [Operación comercial](frontend/docs/P03-checkout-and-orders.md) | Checkout y gestión de pedidos. |
| [Tutorías](frontend/docs/P07A-tutoring-catalog-and-availability.md) | Catálogo y disponibilidad. |
| [Reputación](frontend/docs/P08-ratings-and-reviews.md) | Valoraciones y reseñas. |
| [Administración](frontend/docs/P09-administration-and-cms.md) | Moderación y contenido. |
| [Marketing](frontend/docs/P11-marketing-strategy.md) | Captación, SEM y medición. |
| [API REST](frontend/docs/P12-openapi-and-swagger.md) | OpenAPI y Swagger UI. |
| [Infraestructura](frontend/docs/P13-production-deployment.md) | Despliegue, respaldos y mantenimiento. |
| [SEO y analítica](frontend/docs/P13.10.13-seo-and-ga4.md) | Metadatos, identidad de marca y GA4. |

## Estado del proyecto

UniMarket dispone de un MVP académico funcional desplegado públicamente mediante HTTPS. El registro y la autenticación, el marketplace, las tutorías, la operación comercial simulada, el CMS y las herramientas de analítica forman parte del producto implementado.

La verificación del correo institucional (historia 3.1 del Product Backlog), la recuperación de contraseña por correo y la habilitación de pagos reales quedan pendientes. Para una operación comercial real se requiere, además, revisar el cumplimiento normativo y la seguridad de la plataforma, rotar las credenciales de demostración, validar la restauración de respaldos y completar las pruebas de integración de pagos y eventos comerciales en producción.

## Información académica

| Campo | Información |
| --- | --- |
| Autor | Aldo Engelhs Newton Rafael De La Barrera Ortega |
| Universidad | Universidad de Cartagena |
| Facultad | Ingeniería |
| Programa | Ingeniería de Sistemas |
| Asignatura | Comercio Electrónico |
| Docente | Heybertt Moreno Díaz |
| Año | 2026 |
| Ubicación | Cartagena de Indias, Colombia |

**Repositorio:** [sitriof/UniMarket](https://github.com/sitriof/UniMarket)  
**Aplicación:** [unimarket-udc.duckdns.org](https://unimarket-udc.duckdns.org/)
