import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {fileTypeFromBuffer} from 'file-type';
import {prisma} from '@/lib/prisma';
import {getUploadedFile,handleMediaError,mediaJson} from '@/features/marketplace/services/media-request.service';
import {ProductError} from '@/features/marketplace/services/product.service';
import {getCurrentUser} from '@/features/auth/services/session.service';
import {isSameOrigin} from '@/features/auth/services/request.service';
import {saveStorageFile,deleteStorageFile} from '@/lib/storage';
async function change(r:Request,remove:boolean){try{
 if(!isSameOrigin(r))return mediaJson({message:'Origen no autorizado.'},403);
 const user=await getCurrentUser();if(!user)return mediaJson({message:'Debes iniciar sesión.'},401);
 const old=await prisma.user.findUniqueOrThrow({where:{id:user.id},select:{avatarKey:true}});
 let key:string|null=null;
 if(!remove){const file=await getUploadedFile(r,5*1024*1024);const raw=Buffer.from(await file.arrayBuffer());let buffer:Buffer;
 try{const type=await fileTypeFromBuffer(raw);if(!type||!['image/jpeg','image/png','image/webp'].includes(type.mime))throw new Error('format');buffer=await sharp(raw,{limitInputPixels:25000000}).rotate().resize(512,512,{fit:'cover'}).webp({quality:85}).toBuffer();}catch{throw new ProductError('Imagen inválida. Usa JPG, PNG o WebP.',400);}
 key=`${randomUUID()}.webp`;await saveStorageFile('avatars',key,buffer);}
 try{const result=await prisma.user.updateMany({where:{id:user.id,status:'ACTIVE',avatarKey:old.avatarKey},data:{avatarKey:key,avatarUrl:key?`/api/v1/profiles/${user.id}/avatar?v=${key}`:null}});if(result.count!==1)throw new ProductError('La foto cambió. Intenta de nuevo.',409);}catch(e){if(key)await deleteStorageFile('avatars',key).catch(console.error);throw e;}
 if(old.avatarKey)await deleteStorageFile('avatars',old.avatarKey).catch(console.error);
 return mediaJson({message:remove?'Fotografía eliminada.':'Fotografía actualizada.'});
 }catch(e){return handleMediaError(e);}}
export async function POST(r:Request){return change(r,false);}
export async function DELETE(r:Request){return change(r,true);}
