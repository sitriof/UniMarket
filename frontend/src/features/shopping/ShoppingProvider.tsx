'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {shoppingRequest} from './client';
import type {ShoppingSummary} from './types';
const Context=createContext<ShoppingSummary|null>(null);
export function useShopping(){return useContext(Context);}
export function ShoppingProvider({children}:{children:ReactNode}){
 const [data,setData]=useState<ShoppingSummary|null>(null);
 useEffect(()=>{
   let active=true;let sequence=0;
   function load(){const current=++sequence;void shoppingRequest<ShoppingSummary>('shopping/summary').then(v=>{if(active&&current===sequence)setData(v);}).catch(()=>{if(active&&current===sequence)setData(null);});}
   load();window.addEventListener('unimarket:shopping',load);window.addEventListener('focus',load);
   return()=>{active=false;window.removeEventListener('unimarket:shopping',load);window.removeEventListener('focus',load);};
 },[]);
 return <Context.Provider value={data}>{children}</Context.Provider>;
}
