import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brandAssets, brandedTitle, configuredOrigin, productBreadcrumb, productImageUrl, seoDescription, serializeStructuredData, websiteGraph } from '../src/config/seo-model';

const origin = 'https://unimarket-udc.duckdns.org';
const image = '/api/v1/images/12345678-1234-1234-1234-123456789abc';

test('accepts only the configured HTTPS origin', () => {
  assert.equal(configuredOrigin(origin + '/'), origin);
  for (const invalid of [undefined, '', 'http://example.org', 'https://localhost', 'https://127.0.0.1', 'https://[::1]', 'https://example.org/path', 'https://user:pass@example.org', 'https://example.org/?x=1', 'https://example.org/#a']) {
    assert.equal(configuredOrigin(invalid), null);
  }
});
test('home title prefixes brand; public inner pages suffix it', () => {
  assert.equal(brandedTitle('/', 'Marketplace universitario en Cartagena'), 'UniMarket | Marketplace universitario en Cartagena');
  assert.equal(brandedTitle('/productos', 'Productos y recursos académicos'), 'Productos y recursos académicos | UniMarket');
  assert.equal(brandedTitle('/tutorias', 'Tutorías | UniMarket'), 'Tutorías | UniMarket');
  assert.equal(brandedTitle('/', 'UniMarket | Inicio'), 'UniMarket | Inicio');
});
test('descriptions are normalized, bounded, and disclose demo purchases', () => {
  assert.equal(seoDescription('  Hola\n  mundo '), 'Hola mundo');
  const description = seoDescription('á'.repeat(200), true);
  assert.equal(Array.from(description).length, 160);
  assert.ok(description.endsWith('Proyecto académico; pagos simulados.'));
});
test('only intended public product-image URLs are exported', () => {
  assert.equal(productImageUrl(origin, image), origin + image);
  for (const invalid of [undefined, '', '//evil.example/a', 'https://evil.example/a', '/\\evil.example/a', '/api/v1/users/me', '/api/v1/images/../admin', image + '?private=1', '/api/v1/images/abc']) {
    assert.equal(productImageUrl(origin, invalid), undefined);
  }
});
test('home graph uses brand and linked organization, not institutional affiliation', () => {
  const data = websiteGraph(origin);
  const [site, organization] = data['@graph'];
  assert.equal(site['@type'], 'WebSite');
  assert.equal(site.name, 'UniMarket');
  assert.equal(site.url, origin + '/');
  assert.equal(site.publisher?.['@id'], organization['@id']);
  assert.equal(organization.logo?.url, origin + brandAssets.logo);
  assert.ok(organization.description.includes('independiente'));
  assert.ok(!JSON.stringify(data).includes('"@type":"Offer"'));
});
test('breadcrumbs point to real canonical paths', () => {
  const data = productBreadcrumb(origin, 'apuntes de cálculo', 'Apuntes de cálculo');
  assert.deepEqual(data.itemListElement.map(item => item.position), [1, 2, 3]);
  assert.deepEqual(data.itemListElement.map(item => item.item), [origin + '/', origin + '/productos', origin + '/productos/apuntes%20de%20c%C3%A1lculo']);
});
test('JSON-LD safely serializes user-controlled content', () => {
  const data = productBreadcrumb(origin, 'demo', '</script><script>alert(1)</script>');
  const serialized = serializeStructuredData(data);
  assert.ok(!serialized.includes('<'));
  assert.deepEqual(JSON.parse(serialized), data);
});
