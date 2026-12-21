export const SUPPORTED_REGIONS = [
  {
    code: 'NG',
    country: 'Nigeria',
    currency: 'NGN',
    symbol: '₦',
    rateFromNGN: 1,
    locale: 'en-NG',
    flag: '🇳🇬',
  },
  {
    code: 'US',
    country: 'United States',
    currency: 'USD',
    symbol: '$',
    rateFromNGN: 1 / 1550,
    locale: 'en-US',
    flag: '🇺🇸',
  },
  {
    code: 'GB',
    country: 'United Kingdom',
    currency: 'GBP',
    symbol: '£',
    rateFromNGN: 1 / 1960,
    locale: 'en-GB',
    flag: '🇬🇧',
  },
  {
    code: 'EU',
    country: 'Europe',
    currency: 'EUR',
    symbol: '€',
    rateFromNGN: 1 / 1680,
    locale: 'en-IE',
    flag: '🇪🇺',
  },
  {
    code: 'GH',
    country: 'Ghana',
    currency: 'GHS',
    symbol: '₵',
    rateFromNGN: 1 / 102,
    locale: 'en-GH',
    flag: '🇬🇭',
  },
  {
    code: 'KE',
    country: 'Kenya',
    currency: 'KES',
    symbol: 'KSh',
    rateFromNGN: 1 / 12,
    locale: 'en-KE',
    flag: '🇰🇪',
  },
];

/**
 * Converts a base NGN amount to the selected region's currency and formats it.
 */
export function formatPrice(amountInNGN, region = SUPPORTED_REGIONS[0]) {
  const converted = amountInNGN * region.rateFromNGN;
  const fractionDigits = region.currency === 'NGN' || region.currency === 'KES' ? 0 : 2;

  try {
    return new Intl.NumberFormat(region.locale, {
      style: 'currency',
      currency: region.currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(converted);
  } catch {
    return `${region.symbol}${converted.toLocaleString(undefined, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })}`;
  }
}
