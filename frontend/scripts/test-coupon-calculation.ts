import assert from 'node:assert/strict';
import {quote,allocateFees} from '../src/features/finance/calculation';
import {commercial} from '../src/config/commercial';
let tested=0;
for(const lines of [[{subtotal:10000}],[{subtotal:10000},{subtotal:20000}],[{subtotal:5000},{subtotal:17001}],[{subtotal:100000000},{subtotal:70000001}]]){
 const gross=lines.reduce((s,l)=>s+l.subtotal,0);const original=allocateFees(lines);const grossCommission=original.reduce((s,l)=>s+l.commissionAmount,0);
 for(const discount of [0,Math.floor(gross/20),grossCommission]){if(gross-discount<commercial.minimumPurchase)continue;const q=quote(gross-discount);const fees=allocateFees(lines,discount);const sellerNet=fees.reduce((s,l)=>s+l.sellerNetAmount,0),commission=fees.reduce((s,l)=>s+l.commissionAmount,0),sellerFees=fees.reduce((s,l)=>s+l.sellerProcessingFee,0);assert.equal(commission,grossCommission);assert.equal(sellerFees,q.sellerFee);assert.equal(q.total,sellerNet+commission-discount+q.processingFee);assert.ok(commission-discount>=0);fees.forEach((l,i)=>assert.ok(l.sellerNetAmount>=original[i].sellerNetAmount));tested++;}
}
for(const gross of [5000,10000,20001,1000000]){const commission=Math.round(gross*commercial.tutoringCommissionBps/10000);for(const discount of [0,Math.floor(gross/10),commission]){if(gross-discount<commercial.minimumPurchase)continue;const q=quote(gross-discount);assert.equal(q.total,gross-commission-q.sellerFee+commission-discount+q.processingFee);tested++;}}
console.log(`${tested} escenarios de conciliación aritmética correctos.`);
