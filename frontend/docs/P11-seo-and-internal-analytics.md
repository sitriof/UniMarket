# P11 — SEO, SEM y analítica interna

## Objetivo y alcance

Introducir captación multicanal y métricas agregadas propias sin depender de servicios externos. La integración GA4 se incorporó posteriormente y no reemplaza este panel.

## Implementación

- Panel `/admin?section=analytics` para periodos de 7, 30 y 90 días. Vistas agregadas por canal y página; etiquetas UTM y consentimiento de analítica. Preferencias modificables en el pie de página.
- `scripts/update-analytics-privacy.ts` actualiza la política publicada conservando consentimientos previos; revisar el CMS antes de ejecutarlo y no sobrescribir textos vigentes sin evaluación.
- SEO: por defecto `SEO_INDEXING=0`, noindex, robots restringido y sitemap vacío. Con autorización, `SITE_URL` HTTPS y `SEO_INDEXING=1` permiten indexación de rutas públicas y productos disponibles; sitemap limitado a 5.000 productos y cacheado temporalmente. Perfiles, cuenta y administración noindex. La fase P13.10.13 documenta el estado público actualizado.

## Criterios de aceptación

- Navegar en incógnito con `utm_source=instagram&utm_medium=social&utm_campaign=unimarket_lanzamiento`, aceptar analítica interna y comprobar el panel. Repetir con campus/qr; rechazar en otra sesión y comprobar que no registra vistas.
- Verificar robots, sitemap, canonical y OG al habilitar indexación en el entorno autorizado.

## Limitaciones

La analítica interna no mide usuarios únicos, atribución individual de compras ni conversión; no tiene retención automática, exclusión de administradores o filtrado sofisticado de bots. Límite global histórico de 600 solicitudes/minuto en memoria, no distribuido. UTM no acredita gasto publicitario. No hay pauta real ni garantía de posicionamiento. Ver [estrategia multicanal](P11-marketing-strategy.md) y [SEO y GA4](P13.10.13-seo-and-ga4.md).
