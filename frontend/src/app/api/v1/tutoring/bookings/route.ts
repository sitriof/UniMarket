import { z } from 'zod';
import {couponCode} from '@/features/growth/coupons';
import { handle,idSchema } from '@/features/shopping/request';
import { reserve } from '@/features/tutoring/bookings';
const schema=z.object({slotId:idSchema,couponCode:couponCode.optional(),expectedTotal:z.number().int().positive().max(2147483647).optional(),modality:z.enum(['VIRTUAL','PRESENCIAL']),expectedPrice:z.number().int().min(5000).max(1000000)});
export function POST(request:Request){return handle(request,async userId=>{const d=schema.parse(await request.json());return reserve(userId,d.slotId,d.modality,d.expectedPrice,d.couponCode,d.expectedTotal);});}
