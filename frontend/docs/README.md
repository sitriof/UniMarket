# Documentación técnica de UniMarket

La documentación sigue las fases originales del proyecto. Los nombres utilizan prefijo P, dos dígitos por nivel numérico y un sufijo descriptivo en inglés. Las letras de P07A/P07B/P07C se conservan. Las correcciones sin número propio mantienen el identificador de la fase a la que pertenecen; no se les atribuye una numeración histórica inexistente.

Los documentos describen la evolución: las reglas de una fase pueden haber sido sustituidas por fases posteriores. Las pruebas y limitaciones históricas no constituyen certificación del estado actual. El despliegue público es académico y los pagos son Sandbox. No hay datos de credenciales en esta documentación.

## Fases del desarrollo

| Fase | Documento |
|---|---|
| `P02` | [Favoritos y carrito](P02-favorites-and-cart.md) |
| `P03` | [Checkout y pedidos](P03-checkout-and-orders.md) |
| `P04` | [Tarifas, comisiones e ingresos](P04-pricing-and-settlements.md) |
| `P05` | [Integración de Wompi Sandbox](P05-wompi-sandbox.md) |
| `P06` | [Entregas de productos](P06-delivery-management.md) |
| `P06.01` | [Mensajería y PIN de entrega](P06.01-messaging-and-delivery-pin.md) |
| `P07A` | [Catálogo y disponibilidad de tutorías](P07A-tutoring-catalog-and-availability.md) |
| `P07A.01` | [Clasificación flexible de tutorías](P07A.01-flexible-tutoring-classification.md) |
| `P07B` | [Reservas y pagos de tutorías](P07B-tutoring-bookings-and-payments.md) |
| `P07C` | [Checkout y actualización de pagos](P07C-checkout-payment-refresh.md) |
| `P08` | [Calificaciones y reputación](P08-ratings-and-reviews.md) |
| `P08.01` | [Perfiles públicos y reputación personal](P08.01-public-profiles-and-reputation.md) |
| `P08.02` | [Diseño de perfiles y reputación](P08.02-profile-and-review-design.md) |
| `P09` | [Administración y CMS](P09-administration-and-cms.md) |
| `P09.01` | [Configuración y seguridad de cuenta](P09.01-account-security.md) |
| `P10` | [Documentación legal y consentimiento](P10-legal-content-and-consent.md) |
| `P11` | [Estrategia de captación y medición de impacto](P11-marketing-strategy.md) |
| `P11` | [SEO, SEM y analítica interna](P11-seo-and-internal-analytics.md) |
| `P11.01` | [Confianza, soporte y filtros académicos](P11.01-trust-support-and-academic-filters.md) |
| `P11.02` | [Fidelización y crecimiento](P11.02-referrals-and-promotions.md) |
| `P11.03` | [Cupones e insignias](P11.03-coupons-and-recognition.md) |
| `P11.03` | [Corrección de prerenderizado de navegación](P11.03-navbar-prerender-fix.md) |
| `P11.03` | [Corrección de prerenderizado de tutorías](P11.03-tutoring-prerender-fix.md) |
| `P12` | [Documentación OpenAPI y Swagger](P12-openapi-and-swagger.md) |
| `P12.01` | [Mensajería comercial](P12.01-commercial-messaging.md) |
| `P12.02` | [Navegación de mensajes](P12.02-message-navigation.md) |
| `P12.03` | [Panel de ingresos](P12.03-seller-earnings.md) |
| `P12.04` | [Historial de compras](P12.04-purchase-history.md) |
| `P12.05` | [Panel de ventas](P12.05-sales-dashboard.md) |
| `P12.06` | [Panel de favoritos](P12.06-favorites-dashboard.md) |
| `P12.07` | [Panel de tutorías](P12.07-tutoring-dashboard.md) |
| `P12.08` | [Diseño de carrito y checkout](P12.08-cart-and-checkout-design.md) |
| `P12.09` | [Panel de cuenta](P12.09-account-dashboard.md) |
| `P12.10` | [Panel de publicaciones](P12.10-publications-dashboard.md) |
| `P12.10.01` | [Catálogo público de tutorías](P12.10.01-public-tutoring-catalog.md) |
| `P12.10.02` | [Catálogo público de productos](P12.10.02-public-product-catalog.md) |
| `P12.10.03` | [Directorio de categorías](P12.10.03-category-directory.md) |
| `P12.10.04` | [Detalle del producto](P12.10.04-product-details.md) |
| `P12.10.05` | [Página de inicio](P12.10.05-homepage.md) |
| `P12.10.06` | [Publicación de productos](P12.10.06-product-publication.md) |
| `P12.10.07` | [Editor de perfil](P12.10.07-profile-editor.md) |
| `P12.10.08` | [Interfaz de configuración y seguridad](P12.10.08-account-security-interface.md) |
| `P12.11` | [Optimización general de navegación](P12.11-navigation-optimization.md) |
| `P12.11.01` | [Retiro de publicaciones y tutorías](P12.11.01-publication-and-tutoring-retirement.md) |
| `P12.12.01` | [Respaldo y limpieza local](P12.12.01-local-demo-backup-and-reset.md) |
| `P12.12.02` | [Generación de usuarios de demostración](P12.12.02-demo-user-seeding.md) |
| `P12.12.03` | [Generación de actividad comercial ficticia](P12.12.03-demo-activity-seeding.md) |
| `P12.13` | [Revisión previa a producción](P12.13-production-preflight.md) |
| `P12.13.01` | [Corrección de compilación](P12.13.01-production-build-fix.md) |
| `P13` | [Despliegue académico y operación](P13-production-deployment.md) |
| `P13.10.13` | [SEO, identidad de marca y Google Analytics 4](P13.10.13-seo-and-ga4.md) |
| `P13.10.14` | [Vinculación de Google Analytics y Search Console](P13.10.14-search-console-integration.md) |

## Guías transversales

- [Persistencia y Prisma ORM](database-prisma.md)
- [README de la aplicación](../README.md)
- [README principal](../../README.md)

La colección recibida comienza en P02; no se crea una fase P01 a partir de suposiciones. P13 reúne la información de despliegue efectivamente compartida y la fase SEO conserva P13.10.13. P13.10.14 documenta la vinculación confirmada. La estrategia complementaria de P11 y las correcciones de P11.03 llevan sufijos distintos para conservar su trazabilidad.

## Convenciones de mantenimiento

1. Mantener el número de fase y usar nombres descriptivos `kebab-case`.
2. Distinguir objetivos, implementación, criterios de aceptación y limitaciones; evitar afirmar pruebas no ejecutadas.
3. Registrar decisiones nuevas en su fase correspondiente y enlazarlas desde este índice.
4. No documentar secretos, credenciales, cookies, datos personales ni importes de prueba como resultados reales.
