import { createRequire } from 'node:module';
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('../', import.meta.url));
const dist = dirname(require.resolve('swagger-ui-dist/swagger-ui-bundle.js'));
const target = join(root, 'public', 'swagger-assets');
await mkdir(target, {recursive:true});
for (const file of ['swagger-ui-bundle.js', 'swagger-ui.css', 'LICENSE']) {
  await copyFile(join(dist, file), join(target, file));
}
console.log('Swagger UI: recursos locales preparados en public/swagger-assets.');
