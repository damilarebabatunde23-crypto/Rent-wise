import React, { createContext, useContext } from 'react';

export const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($)', rate: 1, locale: 'en-US' },
  { code: 'NGN', symbol: '₦', label: 'NGN (₦)', rate: 1550, locale: 'en-NG' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)', rate: 0.79, locale: 'en-GB' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)', rate: 0.92, locale: 'de-DE' },
  { code: 'KES', symbol: 'KSh ', label: 'KES (KSh)', rate: 129, locale: 'en-KE' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$)', rate: 1.38, locale: 'en-CA' },
];

export function formatMoney(amount, currencyCode = 'USD') {
  const curr = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
  const converted = Number(amount || 0) * curr.rate;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: curr.rate >= 100 ? 0 : 2,
    maximumFractionDigits: curr.rate >= 100 ? 0 : 2,
  }).format(converted);
  return `${curr.symbol}${formatted}`;
}

export const CurrencyContext = createContext({
  currency: 'USD',
  setCurrency: () => {},
  fmt: (v) => formatMoney(v, 'USD'),
});

export function useCurrency() {
  return useContext(CurrencyContext);
}
