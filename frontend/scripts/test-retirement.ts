import assert from 'node:assert/strict';
import { openProductOrderWhere, openTutoringBookingWhere, retirementBlock } from '../src/features/marketplace/services/retirement-rules';
const scenarios = [
  {moderated:false,reserved:false,openActivity:false,blocked:false},
  {moderated:false,reserved:true,openActivity:false,blocked:true},
  {moderated:false,reserved:false,openActivity:true,blocked:true},
  {moderated:true,reserved:false,openActivity:false,blocked:true},
  {moderated:true,reserved:true,openActivity:true,blocked:true},
  {moderated:false,openActivity:false,blocked:false},
  {moderated:false,openActivity:true,blocked:true},
];
for(const s of scenarios) assert.equal(Boolean(retirementBlock(s)),s.blocked);
assert.deepEqual(openProductOrderWhere.OR[0],{order:{status:'PENDING_PAYMENT'}});
assert.deepEqual(openProductOrderWhere.OR[1],{order:{status:{in:['CONFIRMED','COMPLETED']}},deliveryStatus:{notIn:['DELIVERED','CANCELLED']}});
assert.deepEqual(openTutoringBookingWhere,{status:{in:['PENDING_PAYMENT','CONFIRMED']}});
console.log('10 comprobaciones de reglas de eliminación satisfactorias.');
