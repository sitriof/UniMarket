import assert from 'node:assert/strict';
import { isNavigationActive } from '../src/lib/navigation';
const cases: [string | null, string, boolean][] = [
  [null, '/', false], [null, '/productos', false], ['/', '/', true],
  ['/productos', '/', false], ['/productos', '/productos', true],
  ['/productos/calculadora', '/productos', true], ['/productos-extra', '/productos', false],
  ['/categorias', '/categorias', true], ['/tutorias', '/tutorias', true],
  ['/mi-cuenta/tutorias', '/tutorias', false], ['/perfil/abc', '/mi-cuenta', false],
  ['/mi-cuenta/compras/abc', '/mi-cuenta', true],
];
for (const [pathname, href, expected] of cases) assert.equal(isNavigationActive(pathname, href), expected, `${pathname} / ${href}`);
console.log(`${cases.length} casos de navegación correctos.`);
