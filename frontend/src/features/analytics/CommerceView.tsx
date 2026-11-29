'use client';

import { useEffect, useRef } from 'react';
import { trackGaCommerce, type GaItem } from './ga4';

type Props = { kind: 'product' | 'catalog'; items: GaItem[]; searchKey?: string; resultCount?: number };

export function CommerceView({ kind, items, searchKey = '', resultCount = 0 }: Props) {
  const lastView = useRef('');
  const lastSearch = useRef('');
  const viewKey = JSON.stringify([kind, items, searchKey]);
  useEffect(() => {
    function measure() {
      if (lastView.current !== viewKey && items.length > 0) {
        const sent = kind === 'product'
          ? trackGaCommerce('view_item', { currency: 'COP', items })
          : trackGaCommerce('view_item_list', { item_list_id: 'catalog', item_list_name: 'Catálogo', items });
        if (sent) lastView.current = viewKey;
      }
      if (!searchKey) lastSearch.current = '';
      else if (kind === 'catalog' && lastSearch.current !== searchKey) {
        // Search text is intentionally not transmitted: it can contain personal data.
        if (trackGaCommerce('catalog_search', { result_count: resultCount })) lastSearch.current = searchKey;
      }
    }
    measure();
    window.addEventListener('um:ga-consent-changed', measure);
    window.addEventListener('focus', measure);
    return () => {
      window.removeEventListener('um:ga-consent-changed', measure);
      window.removeEventListener('focus', measure);
    };
  }, [kind, items, viewKey, searchKey, resultCount]);
  return null;
}
