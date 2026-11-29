import Image from 'next/image';
export function Avatar({id,name,avatarKey,large=false}:{id:string;name:string;avatarKey:string|null;large?:boolean}){
  return <div className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent font-bold text-accent-foreground ${large?'size-28 border-4 border-white text-3xl shadow-md sm:size-32':'size-20 text-xl'}`}>{avatarKey?<Image src={`/api/v1/profiles/${id}/avatar?v=${encodeURIComponent(avatarKey)}`} alt={`Foto de ${name}`} fill unoptimized sizes={large?'128px':'80px'} className="object-cover"/>:name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase()}</div>;
}
