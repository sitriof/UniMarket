import { getCurrentUser } from '@/features/auth/services/session.service';
import { isSameOrigin } from '@/features/auth/services/request.service';
import { download } from '@/features/delivery/service';
import { ShoppingError } from '@/features/shopping/service';
import { idSchema,json } from '@/features/shopping/request';
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}){
 if(!isSameOrigin(request))return json({message:'Origen no autorizado.'},403);
 const user=await getCurrentUser();if(!user)return json({message:'Debes iniciar sesión.'},401);
 const parsed=idSchema.safeParse((await params).id);if(!parsed.success)return json({message:'Identificador inválido.'},400);
 try{
 const {data,name}=await download(user.id,parsed.data);
 const safe=encodeURIComponent(name.replace(/[\r\n]/g,'_')).replace(/['()*]/g,c=>'%'+c.charCodeAt(0).toString(16));
 return new Response(new Uint8Array(data),{headers:{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename*=UTF-8''${safe}`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch(e){if(e instanceof ShoppingError)return json({message:e.message},e.status);console.error('Download:',e);return json({message:'No se pudo descargar el recurso.'},500);}
}
