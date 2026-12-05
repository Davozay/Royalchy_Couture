import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import { CURRENCIES, FALLBACK_RATES, money } from '../lib/format';

const CurrencyContext = createContext(null);
const KEY = 'royalchy_currency';
const valid = (c) => CURRENCIES.some((x) => x.code === c);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      return valid(saved) ? saved : 'NGN';
    } catch {
      return 'NGN';
    }
  });
  const [rates, setRates] = useState(FALLBACK_RATES);

  useEffect(() => {
    api
      .get('/fx')
      .then(({ data }) => {
        if (data?.rates?.USD) setRates(data.rates);
      })
      .catch(() => {});
  }, []);

  const value = useMemo(() => {
    const setCurrency = (code) => {
      if (!valid(code)) return;
      setCurrencyState(code);
      try {
        localStorage.setItem(KEY, code);
      } catch {
        /* private mode — preference simply won't persist */
      }
    };
    return { currency, setCurrency, rates, fmt: (n) => money(n, currency, rates) };
  }, [currency, rates]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export const useCurrency = () => useContext(CurrencyContext);
