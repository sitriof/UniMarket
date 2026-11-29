'use client';
import {useEffect} from 'react';
import {trackGaPurchase,type GaPurchase} from './ga4';

export function PurchaseAnalytics({purchase}:{purchase:GaPurchase}) {
  useEffect(()=>{
    // Run after the root analytics route effect. Only an eligible payment marker can send.
    const timer=window.setTimeout(()=>{trackGaPurchase(purchase);},0);
    return ()=>window.clearTimeout(timer);
  },[purchase]);
  return null;
}
