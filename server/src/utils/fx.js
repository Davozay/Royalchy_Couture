// Exchange rates vs NGN. Live-first (free, keyless API), cached in memory,
// with clearly-marked fallback rates when offline.

const FX_URL = 'https://open.er-api.com/v6/latest/NGN';
const LIVE_TTL = 12 * 60 * 60 * 1000;
const FALLBACK_TTL = 10 * 60 * 1000;

export const FALLBACK_RATES = { NGN: 1, USD: 0.00065, EUR: 0.0006, GBP: 0.00051 };

let cache = null;

export async function getRates() {
  if (cache && Date.now() - cache.at < cache.ttl) return cache.data;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(FX_URL, { signal: ctrl.signal });
    clearTimeout(timer);
    const data = await res.json();
    const rates = {
      NGN: 1,
      USD: data?.rates?.USD,
      EUR: data?.rates?.EUR,
      GBP: data?.rates?.GBP,
    };
    if (data?.result !== 'success' || !rates.USD || !rates.EUR || !rates.GBP) {
      throw new Error('fx incomplete');
    }
    cache = {
      at: Date.now(),
      ttl: LIVE_TTL,
      data: { base: 'NGN', rates, source: 'live', updatedAt: new Date().toISOString() },
    };
  } catch {
    cache = {
      at: Date.now(),
      ttl: FALLBACK_TTL,
      data: { base: 'NGN', rates: FALLBACK_RATES, source: 'fallback', updatedAt: null },
    };
  }
  return cache.data;
}
