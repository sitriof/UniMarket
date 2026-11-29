import { Client } from 'pg';
import { parse } from 'dotenv';
import { createReadStream, existsSync } from 'node:fs';
import { readFile, readdir, lstat, mkdir, mkdtemp, copyFile, stat, unlink, writeFile, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { areas, managedKey, preserve, remove, table, target, validateTables, confirmation } from './reset-policy.mjs';

const root=process.cwd();
const args=process.argv.slice(2);
const apply=args.includes('--apply');
const getArg=name=>args.find(v=>v.startsWith(name+'='))?.slice(name.length+1);
let db, backup, committed=false;
const report=(value)=>console.log(JSON.stringify(value,null,2));
const inside=(base,child)=>{const r=path.relative(base,child);return r===''||(!r.startsWith('..'+path.sep)&&r!=='..'&&!path.isAbsolute(r));};
const hash=async file=>{const h=createHash('sha256');for await(const chunk of createReadStream(file))h.update(chunk);return h.digest('hex');};
async function localConfig(){
  if(process.env.NODE_ENV==='production')throw new Error('Prohibido ejecutar con NODE_ENV=production.');
  if(!existsSync(path.join(root,'prisma','schema.prisma'))||!existsSync(path.join(root,'.env')))throw new Error('Ejecuta desde frontend, con prisma/schema.prisma y .env.');
  const values=parse(await readFile(path.join(root,'.env')));
  // Do not silently choose a different DB/storage than Next.js.
  for(const file of ['.env.local','.env.development','.env.development.local','.env.production','.env.production.local']){
    if(!existsSync(path.join(root,file)))continue;
    const other=parse(await readFile(path.join(root,file)));
    for(const k of ['DATABASE_URL','STORAGE_DIR'])if(other[k]!==undefined&&other[k]!==values[k])throw new Error(`${file} tiene otro ${k}. Revisa la configuración antes de limpiar.`);
  }
  for(const k of ['DATABASE_URL','STORAGE_DIR'])if(process.env[k]!==undefined&&process.env[k]!==values[k])throw new Error(`La variable del proceso ${k} difiere de .env.`);
  return {config:target(values.DATABASE_URL),storage:path.resolve(values.STORAGE_DIR||path.join(root,'storage'))};
}
async function scan(storage){
  const files=[],ignored=[];
  if(!existsSync(storage))return {files,ignored};
  const base=await lstat(storage);if(!base.isDirectory()||base.isSymbolicLink())throw new Error('STORAGE_DIR debe ser un directorio real.');
  for(const area of areas){
    const dir=path.join(storage,area);if(!existsSync(dir))continue;
    const info=await lstat(dir);if(!info.isDirectory()||info.isSymbolicLink())throw new Error(`Área de almacenamiento no segura: ${area}`);
    for(const name of (await readdir(dir)).sort()){
      const info=await lstat(path.join(dir,name));
      if(!managedKey.test(name)||!info.isFile()||info.isSymbolicLink()){ignored.push(`${area}/${name}`);continue;}
      files.push({area,name,bytes:info.size});
    }
  }
  return {files,ignored};
}
async function counts(){
  const result={};for(const name of [...remove,...preserve])result[name]=Number((await db.query(`SELECT count(*)::text AS n FROM ${table(name)}`)).rows[0].n);return result;
}
async function checkSchema(){
  const rows=(await db.query("SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname='public'")).rows;
  validateTables(rows.map(r=>r.tablename));
  const other=(await db.query("SELECT schemaname,tablename FROM pg_catalog.pg_tables WHERE schemaname NOT IN ('public','pg_catalog','information_schema') AND schemaname NOT LIKE 'pg_%'")).rows;
  if(other.length)throw new Error('Hay tablas en otros esquemas de la base. Se requiere una instalación exclusiva de UniMarket.');
  const identity=(await db.query('SELECT current_database() AS name')).rows[0].name;
  return identity;
}
function pgTool(name,config,argv){
  const dir=process.env.UNIMARKET_PG_BIN||(process.platform==='win32'?'C:\\Program Files\\PostgreSQL\\18\\bin':'');
  const executable=dir?path.join(dir,name+(process.platform==='win32'?'.exe':'')):name;
  const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.toUpperCase().startsWith('PG')));
  Object.assign(env,{PGHOST:config.host,PGPORT:String(config.port),PGDATABASE:config.database,PGUSER:config.user,PGPASSWORD:config.password,PGSSLMODE:'disable'});
  const child=spawnSync(executable,argv,{env,stdio:'ignore',windowsHide:true});
  if(child.error||child.status!==0)throw new Error(`${name} falló (código ${child.status??'no disponible'}). Verifica UNIMARKET_PG_BIN, versión, permisos y conexión. No se muestran credenciales.`);
}
async function main(){
  if(args.some(v=>v!=='--apply'&&!v.startsWith('--confirm=')&&!v.startsWith('--backup-dir=')))throw new Error('Argumento desconocido.');
  const {config,storage}=await localConfig();
  db=new Client({...config,connectionTimeoutMillis:5000});await db.connect();
  const name=await checkSchema();if(name!==config.database)throw new Error('La identidad de la base de datos no coincide.');
  if(apply){
    if(getArg('--confirm')!==confirmation(name)||!getArg('--backup-dir'))throw new Error(`Se requiere --confirm=${confirmation(name)} y --backup-dir=RUTA_ABSOLUTA.`);
    await db.query('BEGIN');
    await db.query("SET LOCAL lock_timeout = '5s'");
    await db.query(`LOCK TABLE ${[...remove,...preserve].map(table).join(', ')} IN SHARE ROW EXCLUSIVE MODE`);
    await checkSchema();
  }
  const nonSandbox=Number((await db.query(`SELECT count(*)::text AS n FROM ${table('Payment')} WHERE provider <> $1`,['WOMPI_SANDBOX'])).rows[0].n);
  if(nonSandbox)throw new Error(`Existen ${nonSandbox} pagos con proveedor distinto de WOMPI_SANDBOX. No se autoriza el borrado.`);
  const before=await counts(), inventory=await scan(storage);
  console.log(apply?'PLAN BLOQUEADO PARA ESCRITURAS':'VISTA PREVIA: NO SE BORRA NADA');
  report({database:name,host:config.host,port:config.port,storage,eliminar:Object.fromEntries(remove.map(n=>[n,before[n]])),conservar:Object.fromEntries(preserve.map(n=>[n,before[n]])),archivos:inventory.files.length,bytes:inventory.files.reduce((a,b)=>a+b.bytes,0),entradasNoGestionadas:inventory.ignored});
  if(!apply)return;
  const requested=getArg('--backup-dir');if(!path.isAbsolute(requested))throw new Error('La ruta de respaldo debe ser absoluta.');
  const candidate=path.resolve(requested);if(inside(storage,candidate)||inside(root,candidate))throw new Error('El respaldo debe quedar fuera del proyecto y de STORAGE_DIR.');
  await mkdir(candidate,{recursive:true});const actual=await realpath(candidate);
  const storageActual=existsSync(storage)?await realpath(storage):storage;
  if(inside(storageActual,actual)||inside(await realpath(root),actual))throw new Error('Destino real de respaldo inseguro.');
  backup=await mkdtemp(path.join(actual,`UniMarket-${name}-${new Date().toISOString().replace(/[:.]/g,'-')}-`));
  console.log('Respaldo:',backup);
  const dump=path.join(backup,'database.dump');
  pgTool('pg_dump',config,['--no-password','--format=custom','--file',dump]);
  if((await stat(dump)).size===0)throw new Error('Respaldo vacío.');
  pgTool('pg_restore',config,['--list',dump]);
  const media=[];
  for(const f of inventory.files){
    const src=path.join(storage,f.area,f.name),dest=path.join(backup,'storage',f.area,f.name);
    await mkdir(path.dirname(dest),{recursive:true});await copyFile(src,dest);
    const sha256=await hash(src);if((await hash(dest))!==sha256)throw new Error(`Copia no íntegra: ${f.area}/${f.name}`);
    media.push({...f,sha256});
  }
  const manifest={database:name,createdAt:new Date().toISOString(),storage,counts:before,media,ignored:inventory.ignored,dumpSha256:await hash(dump)};
  await writeFile(path.join(backup,'manifest.json'),JSON.stringify(manifest,null,2),{flag:'wx'});
  console.log('Respaldo verificado. Eliminando registros en una transacción…');
  for(const n of remove)await db.query(`DELETE FROM ${table(n)}`);
  const after=await counts();
  for(const n of remove)if(after[n]!==0)throw new Error(`Quedaron registros en ${n}.`);
  for(const n of preserve)if(after[n]!==before[n])throw new Error(`Cambió la cantidad de ${n}.`);
  await db.query('COMMIT');committed=true;
  console.log('Base de datos limpiada. Limpiando únicamente archivos respaldados…');
  const failures=[];let deleted=0;
  for(const f of media){
    const src=path.join(storage,f.area,f.name);
    try{const info=await lstat(src);if(!info.isFile()||info.isSymbolicLink()||(await hash(src))!==f.sha256)throw new Error('Archivo modificado');await unlink(src);deleted++;}catch(e){failures.push({file:`${f.area}/${f.name}`,reason:e.code||e.message});}
  }
  const result={database:name,backup,eliminados:Object.fromEntries(remove.map(n=>[n,before[n]])),conservados:Object.fromEntries(preserve.map(n=>[n,after[n]])),archivosEliminados:deleted,archivosNoEliminados:failures,entradasNoGestionadas:inventory.ignored};
  await writeFile(path.join(backup,'resultado.json'),JSON.stringify(result,null,2),{flag:'wx'});report(result);
  if(failures.length){console.error('La base de datos ya está limpia, pero quedan archivos. Revisa resultado.json; no borres archivos nuevos.');process.exitCode=2;}
  else console.log('LIMPIEZA COMPLETADA. Conserva el respaldo en privado.');
}
try{await main();}catch(e){if(db&&apply&&!committed)await db.query('ROLLBACK').catch(()=>{});console.error(committed?'La base de datos ya fue limpiada; revisa el respaldo y los archivos.':'Limpieza interrumpida. No se ejecutará la eliminación de archivos. Comprueba la base si hubo un fallo de conexión al confirmar.');console.error(e.message);if(backup)console.error('Respaldo (puede estar incompleto):',backup);process.exitCode=1;}finally{if(db)await db.end().catch(()=>{});}
