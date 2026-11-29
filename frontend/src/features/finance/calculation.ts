import { commercial as c } from '../../config/commercial';
const vat = 1 + c.vatBps / 10000;
const rate = c.collectionBps / 10000 * vat;
const fixed = c.collectionFixed * vat;
export function quote(subtotal: number) {
  const share = c.buyerShareBps / 10000;
  const buyerFee = subtotal > 0 ? Math.ceil((rate * subtotal + fixed) * share / (1 - rate * share)) : 0;
  const total = subtotal + buyerFee;
  const processingFee = subtotal > 0 ? Math.round(rate * total + fixed) : 0;
  return { subtotal, buyerFee, total, processingFee, sellerFee: processingFee - buyerFee };
}
export function allocateFees(lines: readonly { subtotal: number }[], discount = 0) {
  const gross=lines.reduce((s,l)=>s+l.subtotal,0);
  const q = quote(gross-discount);
  let cumulative = 0, allocated = 0;
  return lines.map(l => {
    cumulative += l.subtotal;
    const next = Math.round(q.sellerFee * (cumulative / gross));
    const sellerProcessingFee = next - allocated;
    allocated = next;
    const commissionBps = c.productCommissionBps;
    const commissionAmount = Math.round(l.subtotal * commissionBps / 10000);
    return { commissionBps, commissionAmount, sellerProcessingFee, sellerNetAmount: l.subtotal - commissionAmount - sellerProcessingFee };
  });
}
export function payoutQuote(gross: number) {
  const a = c.payoutBps / 10000 * vat;
  const b = c.payoutFixed * vat;
  const net = Math.floor((gross - b) / (1 + a));
  const fee = gross - net;
  return { gross, fee, net };
}
