import { Client, types } from 'pg';
import { parse } from 'dotenv';
import sharp from 'sharp';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { readFile, mkdir, lstat, writeFile, unlink } from 'node:fs/promises';
import { remove, preserve, target, table, validateTables } from './reset-policy.mjs';
import { emails, buildPlan, validatePlan } from './activity-plan.mjs';
import { pdfBytes, imageSvg } from './activity-media.mjs';
// Prisma DateTime stores UTC in PostgreSQL timestamp without time zone.
types.setTypeParser(1114, value=>new Date(value.replace(' ','T')+'Z'));
const args=process.argv.slice(2), apply=args.includes('--apply'), verify=args.includes('--verify'), confirmation=args.find(a=>a.startsWith('--confirm='))?.slice(10);
const root=process.cwd(), ignored=['User','Session','UserConsent'];
const activity=remove.filter(x=>!ignored.includes(x));
const order=['Product','ProductImage','DigitalFile','TutoringService','TutoringSlot','Coupon','Promotion','Order','Payment','SimulatedPayout','OrderItem','TutoringBooking','DownloadEvent','DeliveryVerification','TutoringVerification','Review','TutoringReview','ProfileReview','Conversation','Message','Favorite','Cart','CartItem','CommunityCase','AnalyticsDaily','AdminAudit'];
let db,transaction=false,commitAttempted=false,committed=false;const written=[];
async function config(){
 if(process.env.NODE_ENV==='production')throw Error('No ejecutar en producción.');
 if(!existsSync(path.join(root,'prisma','schema.prisma'))||!existsSync(path.join(root,'.env')))throw Error('Ejecuta desde frontend con .env y prisma/schema.prisma.');
 const env=parse(await readFile(path.join(root,'.env')));
 for(const file of ['.env.local','.env.development','.env.development.local','.env.production','.env.production.local']){
  if(!existsSync(path.join(root,file)))continue;const other=parse(await readFile(path.join(root,file)));
  for(const k of ['DATABASE_URL','STORAGE_DIR'])if(other[k]!==undefined&&other[k]!==env[k])throw Error(`${file} tiene otro ${k}. Revisa la configuración.`);
 }
 for(const k of ['DATABASE_URL','STORAGE_DIR'])if(process.env[k]!==undefined&&process.env[k]!==env[k])throw Error(`La variable ${k} del proceso difiere de .env.`);
 return {connection:target(env.DATABASE_URL),storage:path.resolve(env.STORAGE_DIR||path.join(root,'storage'))};
}
async function schema(name){
 if((await db.query('SELECT current_database() AS name')).rows[0].name!==name)throw Error('Identidad de base incorrecta.');
 validateTables((await db.query("SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname='public'")).rows.map(x=>x.tablename));
 if((await db.query("SELECT 1 FROM pg_catalog.pg_tables WHERE schemaname NOT IN ('public','pg_catalog','information_schema') AND schemaname NOT LIKE 'pg_%' LIMIT 1")).rowCount)throw Error('Hay tablas ajenas en otros esquemas.');
}
async function counts(names){const out={};for(const t of names)out[t]=Number((await db.query(`SELECT count(*)::text AS n FROM ${table(t)}`)).rows[0].n);return out;}
async function accounts(){const users=(await db.query(`SELECT id,email,role,status FROM ${table('User')}`)).rows;if(users.length!==6||emails.some((e,i)=>!users.some(u=>u.email===e&&u.role===(i===5?'ADMIN':'USER')&&u.status==='ACTIVE')))throw Error('Se requieren exactamente las seis cuentas beta activas del P12.12.2.');return users;}
async function empty(){const old=await counts(activity);if(Object.values(old).some(n=>n!==0))throw Error('Hay actividad previa: '+Object.entries(old).filter(([,n])=>n).map(([t,n])=>`${t} (${n})`).join(', ')+'. No se sobrescribirá. Usa --verify si ya creaste los datos.');}
async function safeDir(dir,create){if(!existsSync(dir)&&create)await mkdir(dir,{recursive:true});const s=await lstat(dir);if(!s.isDirectory()||s.isSymbolicLink())throw Error('Directorio no seguro: '+dir);}
async function categories(){return (await db.query(`SELECT id,slug,"isActive" FROM ${table('Category')}`)).rows;}
async function makePlan(){const now=new Date(),p=buildPlan(await accounts(),await categories(),now);validatePlan(p,now);return p;}
async function verifyRows(storage){
 await accounts();const rows={};for(const t of activity)rows[t]=(await db.query(`SELECT * FROM ${table(t)}`)).rows;
 const media=[...rows.ProductImage.map(x=>({area:'images',key:x.id+'.webp'})),...rows.DigitalFile.map(x=>({area:'digital',key:x.storageKey,size:x.sizeBytes}))];
 // Validate all relationships and accounting; pending orders can expire naturally after seed.
 const pending=rows.Order.filter(o=>o.status==='PENDING_PAYMENT');const before=pending.length?new Date(Math.min(...pending.map(o=>+o.expiresAt))-1):new Date();validatePlan({rows,media},before);
 await safeDir(storage,false);for(const area of ['images','digital'])await safeDir(path.join(storage,area),false);
 for(const m of media){if(!/^[a-f0-9-]{36}\.(webp|pdf)$/.test(m.key))throw Error('Clave no válida: '+m.key);const file=path.join(storage,m.area,m.key),stat=await lstat(file);if(!stat.isFile()||stat.isSymbolicLink())throw Error('Archivo no válido: '+m.key);
  if(m.area==='digital'){const b=await readFile(file);if(b.length!==m.size||!b.subarray(0,5).equals(Buffer.from('%PDF-'))||!b.toString('ascii').endsWith('%%EOF\n'))throw Error('PDF inválido: '+m.key);}
  else {const meta=await sharp(file).metadata();if(meta.format!=='webp'||meta.width!==800||meta.height!==800)throw Error('Imagen inválida: '+m.key);}
 }
 console.table(Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,{registros:v.length}])));console.log('70 archivos y escenario verificados. Los pagos DEMO no provienen de Wompi.');
}
async function insert(t,row){if(!order.includes(t))throw Error('Tabla fuera de lista: '+t);const keys=Object.keys(row);if(keys.some(k=>!/^[A-Za-z][A-Za-z0-9]*$/.test(k)))throw Error('Columna inválida');const values=keys.map(k=>row[k] instanceof Date?row[k].toISOString():row[k]);await db.query(`INSERT INTO ${table(t)} (${keys.map(k=>`"${k}"`).join(',')}) VALUES (${keys.map((_,i)=>'$'+(i+1)).join(',')})`,values);}
async function main(){
 if(args.some(a=>a!=='--apply'&&a!=='--verify'&&!a.startsWith('--confirm='))||(apply&&verify)||(!apply&&confirmation)||args.filter(a=>a.startsWith('--confirm=')).length>1)throw Error('Usa sin argumentos, --verify o --apply --confirm=CREAR-ACTIVIDAD-<base>.');
 const {connection,storage}=await config();if(apply&&confirmation!==`CREAR-ACTIVIDAD-${connection.database}`)throw Error('Confirmación requerida: CREAR-ACTIVIDAD-'+connection.database);
 db=new Client({...connection,connectionTimeoutMillis:5000});await db.connect();await schema(connection.database);console.log('Base:',connection.database,'| almacenamiento:',storage);
 if(verify){await verifyRows(storage);return;}
 await empty();const plan=await makePlan();console.table(Object.fromEntries(Object.entries(plan.rows).map(([k,v])=>[k,{registros:v.length}])));console.log('Archivos a generar:',plan.media.length);
 if(!apply){console.log('VISTA PREVIA: no se modificó la base ni el almacenamiento.');return;}
 await db.query('BEGIN');transaction=true;await db.query("SET LOCAL lock_timeout = '5s'");await db.query(`LOCK TABLE ${[...remove,...preserve].map(table).join(', ')} IN SHARE ROW EXCLUSIVE MODE`);await schema(connection.database);await empty();
 // Generate under lock from the actual accounts/catalog so a concurrent mutation cannot invalidate references.
 const p=await makePlan(),before=await counts(preserve);await safeDir(storage,true);for(const area of ['images','digital'])await safeDir(path.join(storage,area),true);
 for(const m of p.media){const bytes=m.area==='digital'?pdfBytes(m):await sharp(Buffer.from(imageSvg(m))).webp({quality:85}).toBuffer();if(m.file)m.file.sizeBytes=bytes.length;const dest=path.join(storage,m.area,m.key);await writeFile(dest,bytes,{flag:'wx',mode:0o600});written.push(dest);}
 for(const t of order)for(const row of p.rows[t]??[])await insert(t,row);
 const after=await counts(activity);for(const t of activity)if(after[t]!== (p.rows[t]?.length??0))throw Error('Conteo distinto de plan: '+t);
 const retained=await counts(preserve);if(preserve.some(t=>retained[t]!==before[t]))throw Error('Cambió configuración conservada.');
 // Verify before commit, so corrupt media or invalid generated rows roll back.
 await verifyRows(storage);commitAttempted=true;await db.query('COMMIT');committed=true;transaction=false;
 console.log('Actividad de demostración creada correctamente. No se contactó a Wompi.');
}
try{await main();}catch(e){if(transaction&&!commitAttempted)await db.query('ROLLBACK').catch(()=>{});if(!commitAttempted)for(const file of written)await unlink(file).catch(()=>console.error('No se pudo retirar archivo:',file));console.error('ERROR:',e instanceof Error?e.message:'Operación fallida.');if(commitAttempted)console.error(committed?'La inserción fue confirmada.':'Resultado de COMMIT incierto. No repitas automáticamente; revisa con --verify.');process.exitCode=1;}finally{if(db)await db.end().catch(()=>{});}
