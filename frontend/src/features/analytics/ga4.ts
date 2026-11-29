import { pageKind, preferenceCookie, type Channel, type PageKind } from './constants';

const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '';
export const gaConfigured = /^G-[A-Z0-9]+$/.test(id);
export const gaPreferenceCookie = 'um_ga_consent_v2';

type GaWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};

const publicRoutes: Record<PageKind, { path: string; title: string }> = {
  home: { path: '/', title: 'Inicio' },
  catalog: { path: '/productos', title: 'Catálogo' },
  product: { path: '/productos/detalle', title: 'Detalle de producto' },
  categories: { path: '/categorias', title: 'Categorías' },
  tutoring: { path: '/tutorias', title: 'Tutorías' },
  information: { path: '/informacion', title: 'Información' },
  promotions: { path: '/promociones', title: 'Promociones' },
};
let initialized = false;
let previousPage = '';

function safeReferrer(): string {
  if (previousPage) return previousPage;
  try { return new URL(document.referrer).origin; } catch { return ''; }
}

export function stopGa(clearCookies = false) {
  if (!gaConfigured || typeof window === 'undefined') return;
  const w = window as unknown as GaWindow;
  w[`ga-disable-${id}`] = true;
  previousPage = '';
  if (clearCookies) {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (name === '_ga' || name === `_ga_${id.slice(2)}`) {
        for (const domain of ['', `; Domain=${location.hostname}`]) {
          document.cookie = `${name}=; Max-Age=0; Path=/${domain}${location.protocol === 'https:' ? '; Secure' : ''}`;
        }
      }
    }
  }
}

function hasConsent() {
  if (!gaConfigured || typeof window === 'undefined') return false;
  const cookies = document.cookie.split(';').map(value => value.trim());
  return cookies.includes(`${preferenceCookie}=1`) && cookies.includes(`${gaPreferenceCookie}=1`);
}

function prepareRoute(route: {path:string;title:string}) {
  if (!hasConsent()) return null;
  const w = window as unknown as GaWindow;
  const page = {
    page_location: `${location.origin}${route.path}`,
    page_title: `${route.title} | UniMarket`,
    page_referrer: safeReferrer(),
  };
  w[`ga-disable-${id}`] = false;
  if (!initialized) {
    const layer = (w.dataLayer ??= []);
    // Google tag's documented command queue uses the arguments object.
    // eslint-disable-next-line prefer-rest-params
    w.gtag = function () { layer.push(arguments); };
    w.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied',
    });
    w.gtag('js', new Date());
    w.gtag('config', id, {
      ...page,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'none',
      cookie_expires: 15552000,
      cookie_update: false,
    });
    initialized = true;
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  }
  return { w, page };
}

function prepareGa(kind: PageKind) {
  if (pageKind(location.pathname) !== kind) return null;
  return prepareRoute(publicRoutes[kind]);
}

function debugParameters() {
  return location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? { debug_mode: true } : {};
}

export function trackGaPage(kind: PageKind, channel: Channel) {
  const context = prepareGa(kind);
  if (!context) return;
  const { w, page } = context;
  w.gtag?.('set', page);
  w.gtag?.('event', 'page_view', { ...page, send_to: id, um_channel: channel, ...debugParameters() });
  previousPage = page.page_location;
}

export type GaItem = { item_id: string; price?: number; quantity?: number; item_category?: 'physical' | 'digital' | 'tutoring' | 'fee' };
export type GaCommerceEvent = 'view_item_list' | 'view_item' | 'catalog_search' | 'add_to_cart' | 'add_to_wishlist' | 'generate_lead';
type CommerceParameters = { items?: GaItem[]; item_list_id?: string; item_list_name?: string; currency?: 'COP'; result_count?: number; lead_type?: 'tutoring_reservation' };

// Best effort: analytics must never interrupt shopping or navigation.
// Only public routes and explicit consent; do not forward raw queries, titles or user IDs.
export function trackGaCommerce(event: GaCommerceEvent, parameters: CommerceParameters): boolean {
  try {
    if (!hasConsent()) return false;
    const kind = pageKind(location.pathname);
    if (!kind) return false;
    const context = prepareGa(kind);
    if (!context?.w.gtag) return false;
    context.w.gtag('event', event, {
      ...parameters, ...context.page, ...debugParameters(), send_to: id, um_environment: 'sandbox',
    });
    return true;
  } catch { return false; }
}


const pendingPrefix = 'um_ga_pending_purchase:';
const pendingAge = 7 * 24 * 60 * 60 * 1000;
const orderPath = /^\/mi-cuenta\/compras\/[^/]+$/;

export function clearPendingGaPurchases() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(pendingPrefix)) localStorage.removeItem(key);
    }
  } catch { /* Analytics is optional. */ }
}

// Only payments initiated with explicit consent are eligible; no historical import.
export function markGaPaymentStarted(orderId: string) {
  try {
    if (!hasConsent() || location.pathname !== `/mi-cuenta/compras/${orderId}`) return;
    localStorage.setItem(pendingPrefix + orderId, String(Date.now()));
  } catch { /* Storage is optional. */ }
}

type PrivateEvent = 'remove_from_cart' | 'add_to_cart' | 'add_to_wishlist' | 'begin_checkout' | 'login' | 'sign_up';
type PrivateParameters = { items?: GaItem[]; currency?: 'COP'; value?: number; method?: 'email' };
export function trackGaPrivate(event: PrivateEvent, parameters: PrivateParameters): boolean {
  try {
    if (!hasConsent()) return false;
    const path = location.pathname;
    const cartEvent = event === 'remove_from_cart' || event === 'add_to_cart' || event === 'add_to_wishlist';
    const route = cartEvent && path === '/carrito' ? {path:'/carrito',title:'Carrito'} :
      event === 'begin_checkout' && path === '/checkout' ? {path:'/checkout',title:'Finalizar compra'} :
      event === 'login' && path === '/iniciar-sesion' ? {path:'/iniciar-sesion',title:'Acceso'} :
      event === 'sign_up' && path === '/registro' ? {path:'/registro',title:'Registro'} : null;
    if (!route) return false;
    const context = prepareRoute(route);
    if (!context?.w.gtag) return false;
    context.w.gtag('set', context.page);
    context.w.gtag('event', event, {...parameters,...context.page,...debugParameters(),send_to:id,um_environment:'sandbox'});
    return true;
  } catch { return false; }
}

export type GaPurchase = {orderId:string; value:number; discount:number; items:GaItem[]};

export function trackGaPurchase(purchase: GaPurchase): boolean {
  try {
    if (!hasConsent() || !orderPath.test(location.pathname) || location.pathname !== `/mi-cuenta/compras/${purchase.orderId}`) return false;
    const key = pendingPrefix + purchase.orderId;
    const started = Number(localStorage.getItem(key));
    if (!started || Date.now() - started > pendingAge || started > Date.now()) {localStorage.removeItem(key);return false;}
    if (!Number.isFinite(purchase.value) || purchase.value <= 0 || !purchase.items.length) return false;
    const gross = purchase.items.reduce((sum,item)=>sum+(item.price??0)*(item.quantity??1),0);
    if (gross <= 0 || purchase.discount < 0 || purchase.discount > gross) return false;
    // Allocate the order-level discount proportionally; include the processing fee
    // as a separate line so the reported value matches the confirmed amount in COP.
    let cumulative=0,allocated=0;
    const items=purchase.items.map(item=>{
      const quantity=item.quantity??1,price=item.price??0;
      cumulative+=price*quantity;
      const next=Math.round(purchase.discount*cumulative/gross);
      const discount=next-allocated;allocated=next;
      return {...item,price:(price*quantity-discount)/quantity,discount:discount/quantity};
    });
    const fee=purchase.value-(gross-purchase.discount);
    if (fee<0) return false;
    if(fee>0) items.push({item_id:'processing-fee',item_category:'fee',price:fee,quantity:1,discount:0});
    const context=prepareRoute({path:'/mi-cuenta/compras/detalle',title:'Compra confirmada'});
    if (!context?.w.gtag) return false;
    context.w.gtag('set',context.page);
    context.w.gtag('event','purchase',{
      transaction_id:purchase.orderId,value:purchase.value,currency:'COP',items,
      ...context.page,...debugParameters(),send_to:id,um_environment:'sandbox',
    });
    // GA4 also deduplicates purchase events by transaction_id. A queue is not a delivery receipt.
    localStorage.removeItem(key);
    return true;
  } catch { return false; }
}
