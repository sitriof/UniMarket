import {handle} from '@/features/shopping/request';
import {promotionInput,savePromotion} from '@/features/growth/service';
export async function POST(request:Request){return handle(request,async actor=>savePromotion(actor,promotionInput.parse(await request.json())));}
