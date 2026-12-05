export const naira = (n) =>
  '₦' + Number(n || 0).toLocaleString('en-NG');

export const CURRENCIES = [
  { code: 'NGN', symbol: '₦', label: 'NGN ₦' },
  { code: 'USD', symbol: '$', label: 'USD $' },
  { code: 'EUR', symbol: '€', label: 'EUR €' },
  { code: 'GBP', symbol: '£', label: 'GBP £' },
];

export const FALLBACK_RATES = { NGN: 1, USD: 0.00065, EUR: 0.0006, GBP: 0.00051 };

// Display-only conversion from a NGN amount. Non-NGN values are prefixed
// with ~ because Paystack still charges the exact NGN figure.
export function money(ngn, currency = 'NGN', rates = FALLBACK_RATES) {
  const n = Number(ngn) || 0;
  if (currency === 'NGN') return naira(n);
  const rate = Number(rates?.[currency]) || FALLBACK_RATES[currency] || 0;
  const sym = (CURRENCIES.find((c) => c.code === currency) || {}).symbol || '';
  return `~${sym}${(n * rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const shortId = (id) => String(id || '').slice(-6).toUpperCase();

export const ORDER_STATUSES = [
  'pending',
  'paid',
  'tailoring',
  'ready',
  'shipped',
  'delivered',
  'cancelled',
];

export const BESPOKE_STATUSES = [
  'requested',
  'quoted',
  'paid',
  'in-progress',
  'fitting',
  'ready',
  'delivered',
  'cancelled',
];
