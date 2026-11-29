import {handle} from '@/features/shopping/request';
import {previewCoupon,previewInput} from '@/features/growth/coupons';
export function POST(request:Request){return handle(request,async id=>previewCoupon(id,previewInput.parse(await request.json())));}
