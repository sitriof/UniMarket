// Explicit allowlists for UniMarket P12.11.1; no TRUNCATE, DROP or CASCADE.
export const preserve = ['AcademicProgram','Subject','Category','ContentPage','RecognitionRule'];
export const remove = ['Message','Conversation','DownloadEvent','DeliveryVerification','TutoringVerification','Review','TutoringReview','ProfileReview','CommunityCase','AdminAudit','Favorite','CartItem','Cart','Payment','TutoringBooking','TutoringSlot','OrderItem','Order','SimulatedPayout','ProductImage','DigitalFile','Product','TutoringService','Session','UserConsent','User','AnalyticsDaily','Promotion','Coupon'];
export const areas = ['images','digital','avatars'];
export const managedKey = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.[a-z0-9]+$/i;
export const table = name => `"public"."${name}"`;
export function target(raw) {
  if (!raw) throw new Error('DATABASE_URL no está configurada.');
  let u;
  try {u = new URL(raw);} catch {throw new Error('DATABASE_URL inválida.');}
  const database = decodeURIComponent(u.pathname.slice(1));
  if (!['postgresql:','postgres:'].includes(u.protocol) || !['localhost','127.0.0.1','[::1]'].includes(u.hostname) || !['unimarket','unimarket_demo'].includes(database) || u.hash || !u.username || !u.password) throw new Error('Solo PostgreSQL local: unimarket o unimarket_demo, con usuario y contraseña.');
  for (const [k,v] of u.searchParams) if (!((k==='schema'&&v==='public')||(k==='sslmode'&&v==='disable'))) throw new Error('Parámetro de conexión no admitido por la limpieza local.');
  return {host:u.hostname==='[::1]'?'::1':u.hostname,port:Number(u.port||5432),database,user:decodeURIComponent(u.username),password:decodeURIComponent(u.password),ssl:false};
}
export function validateTables(names) {
  const expected = [...remove,...preserve];
  const missing = expected.filter(n=>!names.includes(n));
  const extra = names.filter(n=>!expected.includes(n)&&n!=='_prisma_migrations');
  if (missing.length||extra.length) throw new Error(`Esquema distinto al esperado. Faltan: ${missing.join(', ')||'ninguna'}. Adicionales: ${extra.join(', ')||'ninguna'}.`);
}
export function confirmation(database) {return `BORRAR-REGISTROS-${database}`;}
