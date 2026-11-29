'use client';

import { hardNavigate } from '@/lib/hard-navigation.client';
export async function shoppingRequest<T>(path:string,method='GET',body?:unknown):Promise<T>{
 const response=await fetch('/api/v1/'+path,{method,credentials:'same-origin',cache:'no-store',...(body===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
 if(response.status===401){hardNavigate('/iniciar-sesion');throw new Error('Debes iniciar sesión.');}
 const result=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(result.message || 'No se pudo completar la operación.');
 return result.data as T;
}
export function shoppingChanged(){window.dispatchEvent(new Event('unimarket:shopping'));}
export function errorMessage(e:unknown){return e instanceof Error?e.message:'No se pudo completar la operación.';}
