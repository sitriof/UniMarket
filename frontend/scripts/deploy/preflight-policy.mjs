import path from 'node:path';
export function origin(value, httpsOnly=false){
  try { const u=new URL(value); if(u.username||u.password||u.pathname!=='/'||u.search||u.hash||!['http:','https:'].includes(u.protocol)||value!==u.origin)return null;
    if(httpsOnly&&(u.protocol!=='https:'||['localhost','127.0.0.1','[::1]'].includes(u.hostname)))return null;
    return u.origin;
  } catch{return null;}
}
export function inside(base,child){const r=path.relative(base,child);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep));}
export function environmentChecks(env,root,httpsOnly=false){
  const rows=[];const add=(ok,label)=>rows.push({level:ok?'OK':'ERROR',label});
  let database=false;try{const u=new URL(env.DATABASE_URL);database=['postgresql:','postgres:'].includes(u.protocol)&&!!u.hostname&&u.pathname.length>1&&!!u.username;}catch{}
  add(database,'DATABASE_URL tiene formato PostgreSQL');
  add(!!origin(env.APP_ORIGIN,httpsOnly),'APP_ORIGIN es un origen válido, sin barra final');
  if(env.SITE_URL||httpsOnly)add(!!origin(env.SITE_URL,httpsOnly)&&env.SITE_URL===env.APP_ORIGIN,'SITE_URL coincide con APP_ORIGIN');
  add(!env.SEO_INDEXING||env.SEO_INDEXING==='0','Indexación SEO desactivada para demostración');
  add(/^[a-fA-F0-9]{64}$/.test(env.DELIVERY_PIN_SECRET??''),'DELIVERY_PIN_SECRET tiene 64 caracteres hexadecimales');
  add(env.WOMPI_ENVIRONMENT==='sandbox','WOMPI_ENVIRONMENT=sandbox');
  for(const [key,prefix] of Object.entries({WOMPI_PUBLIC_KEY:'pub_test_',WOMPI_PRIVATE_KEY:'prv_test_',WOMPI_INTEGRITY_SECRET:'test_integrity_',WOMPI_EVENTS_SECRET:'test_events_'}))add(typeof env[key]==='string'&&env[key].startsWith(prefix)&&env[key].length>prefix.length&&!/\s/.test(env[key]),key+' tiene formato Sandbox');
  const storage=path.resolve(root,env.STORAGE_DIR||'storage');
  add(!inside(storage,root)&&!['public','.next','node_modules','src','prisma'].some(dir=>inside(path.join(root,dir),storage)),'Almacenamiento separado de código y archivos públicos');
  if(!path.isAbsolute(env.STORAGE_DIR||''))rows.push({level:'AVISO',label:'Usar una ruta absoluta de STORAGE_DIR en Ubuntu; no copiar rutas Windows.'});
  return {rows,storage,database};
}
