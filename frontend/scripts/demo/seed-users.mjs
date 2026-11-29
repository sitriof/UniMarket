import { Client } from 'pg';
import { parse } from 'dotenv';
import sharp from 'sharp';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { readFile, mkdir, lstat, writeFile, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { remove, preserve, target, table, validateTables } from './reset-policy.mjs';
import { users, credentials, hashPassword, assertEmpty, confirmUsers, avatarSvg } from './users-policy.mjs';
const args=process.argv.slice(2),apply=args.includes('--apply'),verify=args.includes('--verify');
const confirmation=args.find(a=>a.startsWith('--confirm='))?.slice(10);
const root=process.cwd();
let db,transaction=false,commitAttempted=false,committed=false;
const written=[];
async function config(){
  if(process.env.NODE_ENV==='production')throw new Error('No ejecutar en producción.');
  if(!existsSync(path.join(root,'prisma','schema.prisma'))||!existsSync(path.join(root,'.env')))throw new Error('Ejecuta desde frontend, con prisma/schema.prisma y .env.');
  const values=parse(await readFile(path.join(root,'.env')));
  for(const file of ['.env.local','.env.development','.env.development.local','.env.production','.env.production.local']){
    if(!existsSync(path.join(root,file)))continue;
    const other=parse(await readFile(path.join(root,file)));
    for(const k of ['DATABASE_URL','STORAGE_DIR'])if(other[k]!==undefined&&other[k]!==values[k])throw new Error(`${file} tiene otro ${k}. Revisa la configuración.`);
  }
  for(const k of ['DATABASE_URL','STORAGE_DIR'])if(process.env[k]!==undefined&&process.env[k]!==values[k])throw new Error(`La variable ${k} del proceso difiere de .env.`);
  return {connection:target(values.DATABASE_URL),storage:path.resolve(values.STORAGE_DIR||path.join(root,'storage'))};
}
async function schema(name){
  const actual=(await db.query('SELECT current_database() AS name')).rows[0].name;
  if(actual!==name)throw new Error('La identidad de la base no coincide.');
  validateTables((await db.query("SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname='public'")).rows.map(r=>r.tablename));
  if((await db.query("SELECT 1 FROM pg_catalog.pg_tables WHERE schemaname NOT IN ('public','pg_catalog','information_schema') AND schemaname NOT LIKE 'pg_%' LIMIT 1")).rowCount)throw new Error('Hay tablas ajenas en otros esquemas.');
}
async function counts(names){const entries=[];for(const n of names)entries.push([n,Number((await db.query(`SELECT count(*)::text AS n FROM ${table(n)}`)).rows[0].n)]);return Object.fromEntries(entries);}
async function safeDir(dir,create){
  if(!existsSync(dir)&&create)await mkdir(dir,{recursive:true});
  const stat=await lstat(dir);if(!stat.isDirectory()||stat.isSymbolicLink())throw new Error('Directorio de almacenamiento no seguro: '+dir);
}
async function checkUsers(storage){
  const rows=(await db.query(`SELECT id,name,email,role,status,"avatarKey","avatarUrl","emailVerifiedAt" FROM ${table('User')} WHERE email=ANY($1::text[]) ORDER BY email`,[users.map(u=>u.email)])).rows;
  if(rows.length!==users.length)throw new Error('No están presentes las seis cuentas esperadas.');
  await safeDir(storage,false);await safeDir(path.join(storage,'avatars'),false);
  for(const row of rows){
    const expected=users.find(u=>u.email===row.email);
    if(row.role!==expected.role||row.status!=='ACTIVE'||row.emailVerifiedAt!==null)throw new Error('Estado de cuenta inesperado: '+row.email);
    if(!/^[a-f0-9-]{36}\.webp$/.test(row.avatarKey??'')||row.avatarUrl!==`/api/v1/profiles/${row.id}/avatar?v=${row.avatarKey}`)throw new Error('Clave de avatar inválida: '+row.email);
    const file=path.join(storage,'avatars',row.avatarKey);const stat=await lstat(file);
    if(!stat.isFile()||stat.isSymbolicLink())throw new Error('Avatar no válido: '+row.email);
    const meta=await sharp(file).metadata();if(meta.format!=='webp'||meta.width!==512||meta.height!==512)throw new Error('Formato de avatar incorrecto: '+row.email);
  }
  console.table(rows.map(({name,email,role,status})=>({name,email,role,status})));
  console.log('6 cuentas y 6 avatares verificados. No se verifican contraseñas en este modo.');
}
async function main(){
  if(args.some(a=>a!=='--apply'&&a!=='--verify'&&!a.startsWith('--confirm='))||(apply&&verify)||(!apply&&confirmation)||args.filter(a=>a.startsWith('--confirm=')).length>1)throw new Error('Usa sin argumentos, --verify, o --apply --confirm=CREAR-USUARIOS-<base>.');
  const {connection,storage}=await config();
  if(apply&&confirmation!==confirmUsers(connection.database))throw new Error('Confirmación requerida: '+confirmUsers(connection.database));
  const passwords=apply?credentials(process.env.UNIMARKET_DEMO_PASSWORD,process.env.UNIMARKET_DEMO_ADMIN_PASSWORD):null;
  db=new Client({...connection,connectionTimeoutMillis:5000});await db.connect();await schema(connection.database);
  if(verify){await checkUsers(storage);return;}
  console.log('Base:',connection.database,'| almacenamiento:',storage);
  const old=await counts(remove);console.log('Registros de actividad:',old);assertEmpty(old);
  console.log('Configuración conservada:',await counts(preserve));
  console.table(users.map(({name,email,role,program})=>({name,email,role,program})));
  if(!apply){console.log('VISTA PREVIA: no se crearon filas ni archivos.');return;}
  // Hash and render before acquiring DB locks; each account gets a unique salt.
  const prepared=[];const now=new Date();const since=new Date(now.getTime()-200*86400000);
  for(const u of users)prepared.push({...u,id:randomUUID(),key:randomUUID()+'.webp',hash:await hashPassword(u.role==='ADMIN'?passwords.admin:passwords.common),bytes:await sharp(Buffer.from(avatarSvg(u))).webp({quality:85}).toBuffer()});
  await db.query('BEGIN');transaction=true;
  await db.query("SET LOCAL lock_timeout = '5s'");
  await db.query(`LOCK TABLE ${[...remove,...preserve].map(table).join(', ')} IN SHARE ROW EXCLUSIVE MODE`);
  await schema(connection.database);assertEmpty(await counts(remove));
  const before=await counts(preserve);
  await safeDir(storage,true);await safeDir(path.join(storage,'avatars'),true);
  const programs=(await db.query(`SELECT id,name FROM ${table('AcademicProgram')} WHERE "isActive"=true`)).rows;
  for(const u of prepared){
    const avatar=path.join(storage,'avatars',u.key);
    await writeFile(avatar,u.bytes,{flag:'wx',mode:0o600});written.push(avatar);
    const program=programs.find(p=>p.name.toLocaleLowerCase('es-CO')===u.program?.toLocaleLowerCase('es-CO'));
    await db.query(`INSERT INTO ${table('User')} (id,name,email,"passwordHash",role,status,"avatarKey","avatarUrl",bio,"publicProgram","publicFaculty","academicProgramId","createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5,'ACTIVE',$6,$7,$8,$9,$10,$11,$12,$13)`,[u.id,u.name,u.email,u.hash,u.role,u.key,`/api/v1/profiles/${u.id}/avatar?v=${u.key}`,u.bio,u.program,u.faculty,program?.id??null,since,now]);
  }
  const after=await counts(remove);if(after.User!==6||Object.entries(after).some(([name,n])=>name!=='User'&&n!==0))throw new Error('Conteos inesperados antes de confirmar.');
  const retained=await counts(preserve);if(preserve.some(n=>before[n]!==retained[n]))throw new Error('Cambió la configuración conservada.');
  commitAttempted=true;await db.query('COMMIT');committed=true;transaction=false;
  console.log('Cuentas creadas. No se generaron sesiones, consentimientos reales ni pagos.');await checkUsers(storage);
}
try{await main();}catch(e){
  if(transaction&&!commitAttempted)await db.query('ROLLBACK').catch(()=>{});
  if(!commitAttempted)for(const file of written)await unlink(file).catch(()=>console.error('No se pudo retirar avatar generado:',file));
  console.error('ERROR:',e instanceof Error?e.message:'Operación fallida.');
  if(commitAttempted)console.error(committed?'La inserción se confirmó; comprueba --verify.':'Resultado de COMMIT incierto. No repitas ni limpies automáticamente; revisa con --verify.');
  process.exitCode=1;
}finally{if(db)await db.end().catch(()=>{});}
