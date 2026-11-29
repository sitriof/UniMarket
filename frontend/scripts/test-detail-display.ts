import assert from 'node:assert/strict';
import { galleryIndex, quantityLimit, purchaseQuantity } from '../src/features/marketplace/utils/detail-display';
const tests:[string,()=>void][]=[
 ['empty gallery',()=>assert.equal(galleryIndex(0,0,1),0)],
 ['single photo',()=>assert.equal(galleryIndex(0,1,-1),0)],
 ['next',()=>assert.equal(galleryIndex(0,4,1),1)],
 ['previous',()=>assert.equal(galleryIndex(2,4,-1),1)],
 ['wrap next',()=>assert.equal(galleryIndex(3,4,1),0)],
 ['wrap previous',()=>assert.equal(galleryIndex(0,4,-1),3)],
 ['outdated index',()=>assert.equal(galleryIndex(4,2),0)],
 ['invalid index',()=>assert.equal(galleryIndex(NaN,3),0)],
 ['digital stock',()=>assert.equal(purchaseQuantity(8,1),1)],
 ['empty stock',()=>assert.equal(purchaseQuantity(1,0),0)],
 ['negative stock',()=>assert.equal(quantityLimit(-5),0)],
 ['invalid stock',()=>assert.equal(quantityLimit(Infinity),0)],
 ['maximum',()=>assert.equal(quantityLimit(1500),1000)],
 ['stock decreased',()=>assert.equal(purchaseQuantity(10,3),3)],
 ['lower bound',()=>assert.equal(purchaseQuantity(0,3),1)],
 ['valid quantity',()=>assert.equal(purchaseQuantity(4,10),4)],
 ['invalid quantity',()=>assert.equal(purchaseQuantity(NaN,5),1)],
 ['integer quantity',()=>assert.equal(purchaseQuantity(2.9,5),2)],
];
for(const [name,test] of tests){test();console.log('OK:',name);}
console.log(`${tests.length} comprobaciones satisfactorias.`);
