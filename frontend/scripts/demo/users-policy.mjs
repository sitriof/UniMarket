import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const derive = promisify(scrypt);
export const users = Object.freeze([
  { name:'Comprador Beta', email:'comprador@prueba.com', role:'USER', program:'Ingeniería de Sistemas', faculty:'Facultad de Ingeniería', bio:'Perfil ficticio de demostración. Busco guías, materiales y tutorías para reforzar mis estudios.', initials:'CB', color:'#F4C400', ink:'#1A1A1A' },
  { name:'Vendedor Beta', email:'vendedor@prueba.com', role:'USER', program:'Ingeniería Industrial', faculty:'Facultad de Ingeniería', bio:'Perfil ficticio de demostración. Comparto materiales universitarios, apuntes y ejercicios originales.', initials:'VB', color:'#1A1A1A', ink:'#F4C400' },
  { name:'Tutor Beta', email:'tutor@prueba.com', role:'USER', program:'Ingeniería de Sistemas', faculty:'Facultad de Ingeniería', bio:'Perfil ficticio de demostración. Ofrezco tutorías de programación, matemáticas y tecnología.', initials:'TB', color:'#FFF5CC', ink:'#1A1A1A' },
  { name:'Comodín 1 Beta', email:'comodin1@prueba.com', role:'USER', program:'Ingeniería Civil', faculty:'Facultad de Ingeniería', bio:'Perfil ficticio de demostración. Compro, vendo y comparto conocimientos con la comunidad.', initials:'C1', color:'#F4C400', ink:'#1A1A1A' },
  { name:'Comodín 2 Beta', email:'comodin2@prueba.com', role:'USER', program:'Administración de Empresas', faculty:'Facultad de Ciencias Económicas', bio:'Perfil ficticio de demostración. Exploro recursos académicos, ventas y tutorías.', initials:'C2', color:'#FFF5CC', ink:'#1A1A1A' },
  { name:'Administrador UniMarket', email:'admin@prueba.com', role:'ADMIN', program:null, faculty:null, bio:'Cuenta administrativa ficticia de demostración académica.', initials:'AD', color:'#1A1A1A', ink:'#F4C400' },
]);
export function credentials(common,admin){
  for(const [label,v] of [['UNIMARKET_DEMO_PASSWORD',common],['UNIMARKET_DEMO_ADMIN_PASSWORD',admin]]) {
    if(typeof v!=='string'||v.length<12||v.length>128||v.trim()!==v)throw new Error(`${label}: requiere 12 a 128 caracteres, sin espacios en los extremos.`);
  }
  if(common===admin)throw new Error('La contraseña del administrador debe ser diferente.');
  return {common,admin};
}
export async function hashPassword(password){
  const salt=randomBytes(16).toString('hex');
  const key=await derive(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});
  return `${salt}:${key.toString('hex')}`;
}
export async function verifyPassword(password,stored){
  if(!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored))return false;
  const [salt,hash]=stored.split(':');
  const key=await derive(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});
  return timingSafeEqual(key,Buffer.from(hash,'hex'));
}
export function assertEmpty(counts){
  const nonempty=Object.entries(counts).filter(([,n])=>n!==0);
  if(nonempty.length)throw new Error('Hay actividad previa: '+nonempty.map(([name,n])=>`${name} (${n})`).join(', ')+'. No se sobrescribirán datos. Revisa P12.12.1.');
}
export function confirmUsers(database){return `CREAR-USUARIOS-${database}`;}
export function avatarSvg(user){
  // Values are fixed, never supplied by users or interpolated from the database.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="64" fill="${user.color}"/><circle cx="256" cy="256" r="204" fill="none" stroke="${user.ink}" opacity=".18" stroke-width="12"/><text x="256" y="295" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="148" fill="${user.ink}">${user.initials}</text><text x="256" y="391" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="26" letter-spacing="5" fill="${user.ink}">UNIMARKET</text></svg>`;
}
