import {quote} from '@/features/finance/calculation';
export const codePattern=/^[A-Z0-9][A-Z0-9_-]{2,29}$/;
export type CouponQuote=ReturnType<typeof quote>&{discount:number;code:string|null;originalSubtotal:number};
export function discountedQuote(subtotal:number,discount=0,code:string|null=null):CouponQuote{return {...quote(subtotal-discount),discount,code,originalSubtotal:subtotal};}
