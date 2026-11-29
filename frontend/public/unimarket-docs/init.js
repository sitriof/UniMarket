/* global SwaggerUIBundle */
(function () {
  'use strict';
  if (typeof SwaggerUIBundle !== 'function') return;
  var interactive = document.body.dataset.interactive === 'true';
  SwaggerUIBundle({
    url: '/api-docs/openapi.json',
    dom_id: '#swagger-ui',
    presets: [SwaggerUIBundle.presets.apis],
    layout: 'BaseLayout',
    deepLinking: true,
    docExpansion: 'none',
    defaultModelsExpandDepth: 0,
    displayRequestDuration: true,
    filter: true,
    validatorUrl: null,
    withCredentials: true,
    persistAuthorization: false,
    supportedSubmitMethods: interactive ? ['get', 'post', 'patch', 'delete'] : [],
    requestInterceptor: function (request) {
      var url = new URL(request.url, location.origin);
      if (url.origin !== location.origin) throw new Error('Solo se permiten solicitudes al mismo origen.');
      if (url.pathname.startsWith('/api/v1/')) {
        if (!interactive) throw new Error('Las pruebas están deshabilitadas en producción.');
        if (['/api/v1/webhooks/wompi', '/api/v1/analytics/view'].includes(url.pathname)) {
          throw new Error('Ruta documentada, no ejecutable desde Swagger. Usa el flujo original de UniMarket.');
        }
      } else if (url.pathname !== '/api-docs/openapi.json') {
        throw new Error('Ruta no permitida en el explorador.');
      }
      return request;
    }
  });
})();
