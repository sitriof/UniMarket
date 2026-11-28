import { siteConfig } from '@/config/site';

const currencyFormatter = new Intl.NumberFormat(siteConfig.language, {
  style: 'currency',
  currency: siteConfig.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}
