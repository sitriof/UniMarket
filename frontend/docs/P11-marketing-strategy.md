# P11 — Estrategia de captación y medición de impacto

## Objetivo y canales

Objetivo académico: conectar estudiantes universitarios en Cartagena con vendedores de recursos y tutores. El sitio es el punto de conversión; Instagram/Facebook generan descubrimiento, WhatsApp facilita difusión voluntaria y QR en campus lleva al catálogo. No publicar datos privados ni publicidad engañosa. No afirmar afiliación institucional.

| Canal | Acción | Enlace relativo (añadir dominio final) | Indicador |
|---|---|---|---|
| Instagram | Reels y posts 4:5 sobre guías y tutorías | /productos?utm_source=instagram&utm_medium=social&utm_campaign=unimarket_lanzamiento | Vistas consentidas del canal |
| Facebook | Publicación de recursos y servicios | /productos?utm_source=facebook&utm_medium=social&utm_campaign=unimarket_lanzamiento | Vistas consentidas |
| WhatsApp | Compartir enlaces en grupos con permiso | /tutorias?utm_source=whatsapp&utm_medium=referral&utm_campaign=unimarket_lanzamiento | Vistas consentidas |
| Campus | QR en material aprobado | /?utm_source=campus&utm_medium=qr&utm_campaign=unimarket_lanzamiento | Vistas consentidas |
| SEM (propuesta) | Campaña de búsqueda Google Ads | /tutorias?utm_source=google&utm_medium=cpc&utm_campaign=tutorias_cartagena | Vistas etiquetadas como pago; no demuestra gasto |

## Enlaces generales para perfiles y biografías

Dominio de publicación: `https://unimarket-udc.duckdns.org`. Se conservan los parámetros UTM de lanzamiento; los enlaces de la tabla anterior dirigen a secciones específicas. Los perfiles oficiales y las campañas generales apuntan al inicio:

| Canal | Enlace relativo |
|---|---|
| Instagram | `/?utm_source=instagram&utm_medium=social&utm_campaign=unimarket_lanzamiento` |
| Facebook | `/?utm_source=facebook&utm_medium=social&utm_campaign=unimarket_lanzamiento` |
| WhatsApp | `/?utm_source=whatsapp&utm_medium=referral&utm_campaign=unimarket_lanzamiento` |
| Campus | `/?utm_source=campus&utm_medium=qr&utm_campaign=unimarket_lanzamiento` |

Para comparar sesiones por fuente/medio y campaña, utilizar Adquisición de tráfico en GA4. La medición depende del consentimiento. La pauta de Google Ads sigue siendo una propuesta, no una campaña contratada.

## SEO técnico

Términos objetivo «tutorías universitarias Cartagena», «guías de estudio universitarias», «apuntes de ingeniería», «calculadoras científicas estudiantes». Usar títulos específicos, descripciones naturales, imágenes con alt, enlaces internos, diseño móvil. Verificar sitemap y canonical al desplegar; Search Console ya está verificada para la demostración pública y la lectura del sitemap permanece pendiente de confirmación. La aparición de /productos en Google fue observada por el responsable el 29/11/2026. Se incorporaron títulos con marca, WebSite/Organization, BreadcrumbList de detalle e imágenes sociales; Google decide la presentación final. No generar contenido artificial ni prometer primeras posiciones.

## SEM (propuesta, sin inversión)

Campaña propuesta de búsqueda con segmentación Cartagena, palabras de frase/exactas relacionadas con tutorías y materiales, negativas para búsquedas irrelevantes. Ejemplo de anuncio: «Tutorías universitarias en UniMarket | Encuentra apoyo académico | Explora tutorías y recursos de estudio». Destino /tutorias. Presupuesto de demostración $0 COP: no lanzar ni pagar publicidad. Si se aprueba campaña futura, medir impresiones, clics, CTR= clics/impresiones, CPC=gasto/clics con datos reales de Ads. El panel interno no calcula estos indicadores ni ROAS. Una visita UTM de pago de prueba no es un anuncio real.

## Evaluación de impacto

 tomar captura inicial, publicar enlaces reales, anotar fechas, capturar panel a 7/30 días, comparar vistas por canal, páginas visitadas, nuevos usuarios, pedidos y pagos sandbox en el mismo periodo. No dividir pagos por vistas para afirmar conversión individual. Registrar hallazgos, limitaciones (consentimiento, tráfico de pruebas, sin visitantes únicos) y mejoras. Metas de negocio del backlog deben contrastarse con resultados reales sin inventar cifras.

## Evolución del alcance

 la analítica propia agregada y etiquetas UTM, inicialmente alternativa a GA4, se conservan. En el commit ba06621 se integró GA4 con consentimiento explícito adicional; el 29/11/2026 se desplegó en producción, se observaron eventos en tiempo real y se completó la vinculación con Search Console tras actualizar la política de privacidad. SEO con indexación voluntaria; SEM documentado sin pauta real. Registrar estos cambios y demás ampliaciones 08.1/08.2/09.1 en el sistema de seguimiento, o enviar justificación al profesor conforme a sus instrucciones.

## Google Analytics 4

El código registra vistas y eventos de interacción (catálogo, detalle, búsqueda sin términos libres, carrito, favoritos, reserva, registro/inicio de sesión, checkout y compra). El evento purchase se emite tras un pago Sandbox aprobado iniciado con consentimiento, con identificador de transacción, moneda COP, importes de prueba, artículos y um_environment=sandbox; no importa ventas históricas. El valor incluye el procesamiento como una línea separada y el descuento se distribuye entre artículos. La deduplicación del cliente y por transaction_id no garantiza recepción; si no se vuelve al detalle o se bloquea la etiqueta, puede no medirse. Los importes son simulados, no ingresos reales. El panel interno continúa siendo agregado y no se debe usar para inferir conversiones individuales. No presentar las vistas sintéticas del seed como tráfico observado. La atribución estándar de GA4 no equivale al parámetro personalizado um_channel. La política CMS debe informar el tratamiento antes de activar GA4 en producción.

## Evidencia y seguimiento (29/11/2026)

Pruebas del responsable: favicon 256×256 con HTTP 200 y referencia HTML; robots permite las rutas públicas e imágenes; sitemap XML con 45 URLs, todas HTTP 200 desde su equipo usando un User-Agent simulado. Search Console aún indicaba «No se ha podido obtener» y cero páginas descubiertas, con informes pendientes. Esto no demuestra acceso de Googlebot real ni indexación de 45 páginas. Mantener el dominio disponible, inspeccionar la portada y monitorizar Search Console tras publicar las mejoras. El favicon no se sustituye; los datos estructurados no representan las ofertas ni valoraciones ficticias como reales.

Ver [SEO y analítica interna](P11-seo-and-internal-analytics.md) y [SEO, GA4 y Search Console](P13.10.13-seo-and-ga4.md).
