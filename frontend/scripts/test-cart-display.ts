import assert from 'node:assert/strict';
import {cartCounts,cartIssue,groupCart} from '../src/features/shopping/cart-display';
import {quote} from '../src/features/finance/calculation';
import {discountedQuote} from '../src/features/growth/coupon-constants';
import type {CartData,CartLine} from '../src/features/shopping/types';
let checks=0;
function check<T>(actual:T,expected:T){assert.deepEqual(actual,expected);checks++;}
function line(id:string, seller:string|null, type:'PHYSICAL'|'DIGITAL'='PHYSICAL',quantity=1,price=10000,valid=true):CartLine{return {id,quantity,product:{id,title:id,slug:id,type,price,image:null,available:valid,maxQuantity:valid?(type==='PHYSICAL'?10:1):0},seller:seller?{id:seller,name:'Mismo nombre'}:null,subtotal:price*quantity,valid};}
function cart(items:CartLine[],canCheckout=true):CartData{return {items,count:items.reduce((s,i)=>s+i.quantity,0),total:items.reduce((s,i)=>s+(i.valid?i.subtotal:0),0),canCheckout};}
const a=line('a','s1','PHYSICAL',2),b=line('b','s2','DIGITAL'),c=line('c','s1'),d=line('d',null,'PHYSICAL',1,10000,false);
check(groupCart([a,b,c,d]).map(g=>g.id),['s1','s2','unavailable']);
check(groupCart([a,b,c,d]).map(g=>g.items.map(i=>i.id)),[['a','c'],['b'],['d']]);
check(groupCart([a,b]).length,2); // same display name, different sellers
check(groupCart([d])[0].publicProfile,false);
check(groupCart([]),[]);
check(cartCounts(cart([a,b,c,d])),{units:5,physical:4,digital:1});
check(cartCounts(cart([])),{units:0,physical:0,digital:0});
check(cartIssue(cart([a,b,c])),null);
check(cartIssue(cart([d],false)),'Revisa los productos no disponibles o las cantidades antes de continuar.');
check(cartIssue(cart([])),'Tu carrito está vacío.');
check(cartIssue(cart([line('small','s1','PHYSICAL',1,4999)])),'El subtotal no alcanza el mínimo de compra.');
check(cartIssue(cart([line('min','s1','PHYSICAL',1,5000)])),null);
check(cartIssue(cart([line('big','s1','PHYSICAL',1,2147483647)])),'El pedido supera el límite permitido. Retira algunos productos.');
check(cartIssue(cart(Array.from({length:501},(_,i)=>line(String(i),'s1')))),'El pedido supera el límite permitido. Retira algunos productos.');
check(cartIssue(cart([a],false)),'Revisa el carrito antes de continuar.');
const subtotal=cart([a,b,c,d]).total;
check(subtotal,40000);
check(quote(subtotal).total,subtotal+quote(subtotal).buyerFee);
check(discountedQuote(subtotal),{...quote(subtotal),discount:0,code:null,originalSubtotal:subtotal});
const discount=discountedQuote(subtotal,3000,'ESTUDIO');
check(discount.total,subtotal-3000+discount.buyerFee);
check(discount.originalSubtotal,subtotal);
console.log(`${checks} comprobaciones satisfactorias.`);
