import {handle} from '@/features/shopping/request';
import {couponInput,saveCoupon} from '@/features/growth/coupons';
export function POST(request:Request){return handle(request,async id=>saveCoupon(id,couponInput.parse(await request.json())));}
