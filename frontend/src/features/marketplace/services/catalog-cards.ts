import 'server-only';
import { prisma } from '@/lib/prisma';
import { productRating, sellerRating } from '@/features/reviews/service';
import { publicProductWhere } from './catalog.service';

// Enrich only the products displayed on this page, using existing verified-review rules.
// Recheck public visibility and select no private account information.
export async function catalogCardDetails(ids:string[]){
 if(!ids.length)return new Map<string,CardDetails>();
 const rows=await prisma.product.findMany({where:{AND:[publicProductWhere,{id:{in:ids}}]},select:{id:true,seller:{select:{id:true,name:true,avatarKey:true}}}});
 const sellers=[...new Set(rows.map(r=>r.seller.id))];
 const [productRatings,sellerRatings]=await Promise.all([
  Promise.all(rows.map(async r=>[r.id,await productRating(r.id)] as const)),
  Promise.all(sellers.map(async id=>[id,await sellerRating(id)] as const)),
 ]);
 const byProduct=new Map(productRatings),bySeller=new Map(sellerRatings);
 return new Map<string,CardDetails>(rows.map(r=>{const p=byProduct.get(r.id),s=bySeller.get(r.seller.id);return [r.id,{seller:r.seller,productRating:{average:p?._avg.rating??null,count:p?._count.rating??0},sellerRating:{average:s?._avg.rating??null,count:s?._count.rating??0}}];}));
}
export type CardDetails={seller:{id:string;name:string;avatarKey:string|null};productRating:{average:number|null;count:number};sellerRating:{average:number|null;count:number}};
