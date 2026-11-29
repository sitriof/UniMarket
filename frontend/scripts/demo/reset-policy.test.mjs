import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preserve,remove,areas,managedKey,table,target,validateTables,confirmation } from './reset-policy.mjs';
const url='postgresql://unimarket_user:p%40ss@localhost:5432/unimarket?schema=public';
test('conexión local explícita, contraseña decodificada',()=>assert.deepEqual(target(url),{host:'localhost',port:5432,database:'unimarket',user:'unimarket_user',password:'p@ss',ssl:false}));
test('permite base de demostración local',()=>assert.equal(target(url.replace('/unimarket?','/unimarket_demo?')).database,'unimarket_demo'));
for(const [name,value] of [['host remoto',url.replace('localhost','example.com')],['base ajena',url.replace('/unimarket?','/postgres?')],['esquema ajeno',url.replace('public','other')],['parámetros ambiguos',url+'&host=example.com'],['sin contraseña','postgresql://u@localhost/unimarket'],['URL vacía','']])test('rechaza '+name,()=>assert.throws(()=>target(value)));
test('modelos explícitos sin duplicados',()=>{assert.equal(remove.length,29);assert.equal(preserve.length,5);assert.equal(new Set([...remove,...preserve]).size,34);});
test('admite esquema exacto y migraciones',()=>{validateTables([...remove,...preserve]);validateTables([...remove,...preserve,'_prisma_migrations']);});
test('rechaza esquema incompleto',()=>assert.throws(()=>validateTables(remove)));
test('rechaza tabla desconocida',()=>assert.throws(()=>validateTables([...remove,...preserve,'Other'])));
test('rutas de archivos gestionados',()=>{assert.deepEqual(areas,['images','digital','avatars']);assert.ok(managedKey.test('11111111-2222-3333-4444-555555555555.webp'));assert.ok(managedKey.test('11111111-2222-3333-4444-555555555555.pdf'));for(const p of ['../foo.pdf','document.pdf','../../11111111-2222-3333-4444-555555555555.webp','11111111-2222-3333-4444-555555555555.pdf/evil'])assert.equal(managedKey.test(p),false);});
test('identificadores y confirmación',()=>{assert.equal(table('Order'),'"public"."Order"');assert.equal(confirmation('unimarket'),'BORRAR-REGISTROS-unimarket');});
test('coincide con todos los modelos y relaciones del esquema instalado',()=>{
  const schema=readFileSync(new URL('../../prisma/schema.prisma',import.meta.url),'utf8');
  const models=[...schema.matchAll(/^model\s+(\w+)\s*\{([\s\S]*?)^\}/gm)];
  assert.equal(models.length,34);validateTables(models.map(m=>m[1]));
  for(const [,child,body] of models){
    for(const line of body.split('\n')){const match=line.match(/^\s*\w+\s+(\w+)\??\s+@relation\([^\n]*fields\s*:/);if(!match)continue;const parent=match[1];if(parent===child)continue;
      if(preserve.includes(child))assert.ok(preserve.includes(parent),`${child} depende de ${parent}`);
      if(remove.includes(child)&&remove.includes(parent))assert.ok(remove.indexOf(child)<remove.indexOf(parent),`${child} debe eliminarse antes de ${parent}`);
    }
  }
});
