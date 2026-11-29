import {createRequire} from 'node:module';
import {access, lstat, realpath} from 'node:fs/promises';
import {constants} from 'node:fs';
import path from 'node:path';
import {environmentChecks,inside} from './preflight-policy.mjs';
const root=process.cwd(), args=process.argv.slice(2);
if(args.some(v=>v!=='--https')){console.error('Uso: node scripts/deploy/preflight.mjs [--https]');process.exit(2);}
let failures=0;
function report(level,label){console.log(`[${level}] ${label}`);if(level==='ERROR')failures++;}
async function required(file){try{await access(path.join(root,file),constants.R_OK);report('OK',file);}catch{report('ERROR',`Falta ${file}`);}}
async function main(){
  // Use Next's own production dotenv precedence. Never print values or raw exception text.
  await required('package.json');await required('package-lock.json');await required('prisma/schema.prisma');await required('prisma7.config.ts');
  const require=createRequire(path.join(root,'package.json'));
  let loadEnvConfig;
  try{const nextRequire=createRequire(require.resolve('next/package.json'));({loadEnvConfig}=nextRequire('@next/env'));}catch{report('ERROR','No se puede cargar Next.js. Ejecuta desde frontend con dependencias instaladas.');return;}
  let envError=false;
  loadEnvConfig(root,false,{info:()=>{},error:()=>{envError=true;}},true);
  if(envError)report('ERROR','Error leyendo archivos de entorno de producción. Revisa localmente sin compartir secretos.');
  console.log('Node.js:',process.version,'| Comprobación de configuración de producción (sin modificar registros)');
  const result=environmentChecks(process.env,root,args.includes('--https'));
  for(const row of result.rows)report(row.level,row.label);
  // prisma7.config.ts loads .env via dotenv; explicit shell variables may override it.
  try{const {parse}=require('dotenv');const {readFile}=await import('node:fs/promises');const raw=parse(await readFile(path.join(root,'.env')));if(raw.DATABASE_URL!==process.env.DATABASE_URL)report('AVISO','DATABASE_URL de .env difiere del entorno efectivo de Next. Comprueba el destino antes de ejecutar Prisma o respaldar.');}catch{report('AVISO','No se pudo comparar .env; comprueba que Prisma y Next usen la misma base.');}
  for(const file of ['src/generated/prisma/client.ts','scripts/prepare-swagger.mjs','public/unimarket-docs/init.js','public/unimarket-docs/theme.css','public/swagger-assets/swagger-ui-bundle.js','public/swagger-assets/swagger-ui.css'])await required(file);
  try{const base=await realpath(result.storage);const actualRoot=await realpath(root);const publicDir=await realpath(path.join(root,'public'));if(inside(publicDir,base)||inside(base,actualRoot)||['.next','node_modules','src','prisma'].some(dir=>inside(path.join(actualRoot,dir),base)))throw Error();await access(base,constants.R_OK|constants.W_OK);if(!(await lstat(result.storage)).isDirectory())throw Error();for(const area of ['images','digital','avatars']){const dir=path.join(base,area);if(!(await lstat(dir)).isDirectory())throw Error();await access(dir,constants.R_OK|constants.W_OK);}report('OK','Almacenamiento y sus tres áreas son directorios accesibles');}catch{report('ERROR','Revisa ubicación, existencia y permisos de STORAGE_DIR/images, digital y avatars.');}
  if(!result.database)return;
  let client;
  try{const {Client}=require('pg');client=new Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:5000,statement_timeout:5000});await client.connect();await client.query('BEGIN READ ONLY');const role=(await client.query('SELECT rolsuper, rolcreatedb, rolcreaterole FROM pg_roles WHERE rolname=current_user')).rows[0];report(role&&!role.rolsuper&&!role.rolcreatedb&&!role.rolcreaterole?'OK':'ERROR','Rol PostgreSQL sin SUPERUSER, CREATEDB ni CREATEROLE');const cols=(await client.query(`SELECT count(*)::int AS n FROM information_schema.columns WHERE table_schema='public' AND table_name IN ('Product','TutoringService') AND column_name='deletedAt'`)).rows[0].n;report(cols===2?'OK':'ERROR','Columnas de eliminación lógica P12.11.1 presentes');const summary=(await client.query(`SELECT count(*) FILTER (WHERE role='ADMIN' AND status='ACTIVE')::int AS admins, count(*) FILTER (WHERE email LIKE '%@prueba.com' AND status='ACTIVE')::int AS demos FROM "User"`)).rows[0];report(summary.admins>0?'OK':'ERROR',`Administradores activos: ${summary.admins}`);if(summary.demos)report('AVISO',`Hay ${summary.demos} cuentas de prueba activas. Cambiar contraseñas y restringir el acceso antes de exponer el servidor.`);await client.query('ROLLBACK');report('OK','Conexión PostgreSQL y consultas de solo lectura');}catch{report('ERROR','No se pudo completar la comprobación PostgreSQL. Revisa conexión, esquema y permisos (no se muestran credenciales).');}finally{if(client)await client.end().catch(()=>{});}
}
try{await main();}catch{report('ERROR','No se pudo completar la comprobación. Revisa dependencias y directorio de trabajo.');}
console.log(`\nResultado: ${failures} error(es). No se modificaron datos. Un resultado correcto no certifica seguridad, HTTPS ni compilación.`);process.exitCode=failures?1:0;
