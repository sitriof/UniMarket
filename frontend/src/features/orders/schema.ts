import { z } from 'zod';
import {couponCode} from '@/features/growth/coupons';
export const checkoutSchema = z.object({ reference: z.string().uuid(), couponCode:couponCode.optional(), total: z.number().int().min(1).max(2147483647), items: z.array(z.object({ id: z.string().uuid(), quantity: z.number().int().min(1).max(1000), price: z.number().int().min(1).max(100000000) })).min(1).max(500) });
export type CheckoutInput = z.infer<typeof checkoutSchema>;
