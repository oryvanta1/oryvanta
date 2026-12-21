export const PROMO_CODES = {
  ORYVANTA10: {
    code: 'ORYVANTA10',
    type: 'percent',
    value: 10,
    label: '10% off order subtotal',
  },
  WELCOME5000: {
    code: 'WELCOME5000',
    type: 'fixedNGN',
    value: 5000,
    label: '₦5,000 welcome discount',
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'freeShipping',
    value: 0,
    label: 'Free standard delivery',
  },
};

/**
 * Groups cart items by sellerId so multi-vendor shipping and subtotals
 * are calculated cleanly per seller.
 */
export function groupCartBySeller(cartItems) {
  const groups = new Map();

  cartItems.forEach((item) => {
    const key = item.sellerId || item.seller;
    if (!groups.has(key)) {
      groups.set(key, {
        sellerId: item.sellerId,
        sellerName: item.seller,
        sellerVerified: item.sellerVerified,
        shipsFrom: item.shipsFrom || 'Lagos, Nigeria',
        items: [],
      });
    }
    groups.get(key).items.push(item);
  });

  return Array.from(groups.values());
}

/**
 * Calculates subtotal, per-seller shipping fees, promo discount, and final total (in base NGN).
 */
export function calculateCartTotals({
  cartItems,
  regionCode = 'NG',
  promoCode = '',
  shippingSpeed = 'standard',
}) {
  const sellerGroups = groupCartBySeller(cartItems);
  const isNigeria = regionCode === 'NG';

  const subtotalNGN = cartItems.reduce(
    (sum, item) => sum + item.priceNGN * item.quantity,
    0
  );

  const normalizedPromo = promoCode.trim().toUpperCase();
  const promo = PROMO_CODES[normalizedPromo] || null;

  const baseDomesticFee = shippingSpeed === 'express' ? 5500 : 3500;
  const baseIntlFee = shippingSpeed === 'express' ? 36000 : 24000;

  const shippingBreakdown = sellerGroups.map((group) => {
    const allItemsFreeDomestic = group.items.every((item) => item.freeShipping);
    let feeNGN = 0;

    if (isNigeria) {
      if (allItemsFreeDomestic && shippingSpeed === 'standard') {
        feeNGN = 0;
      } else if (allItemsFreeDomestic && shippingSpeed === 'express') {
        feeNGN = 2500;
      } else {
        feeNGN = baseDomesticFee;
      }
    } else {
      feeNGN = allItemsFreeDomestic ? Math.round(baseIntlFee * 0.75) : baseIntlFee;
    }

    if (promo?.type === 'freeShipping' && isNigeria && shippingSpeed === 'standard') {
      feeNGN = 0;
    }

    const groupSubtotalNGN = group.items.reduce(
      (sum, item) => sum + item.priceNGN * item.quantity,
      0
    );

    return {
      sellerId: group.sellerId,
      sellerName: group.sellerName,
      feeNGN,
      groupSubtotalNGN,
    };
  });

  const shippingNGN = shippingBreakdown.reduce((sum, s) => sum + s.feeNGN, 0);

  let discountNGN = 0;
  if (promo?.type === 'percent') {
    discountNGN = Math.round((subtotalNGN * promo.value) / 100);
  } else if (promo?.type === 'fixedNGN') {
    discountNGN = Math.min(subtotalNGN, promo.value);
  }

  const totalNGN = Math.max(0, subtotalNGN + shippingNGN - discountNGN);

  return {
    sellerGroups,
    shippingBreakdown,
    subtotalNGN,
    shippingNGN,
    discountNGN,
    totalNGN,
    appliedPromo: promo,
  };
}
