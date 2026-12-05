// Shared promo math: given a live promo + cart subtotal, returns the
// discount in NGN and whether delivery becomes free.

export function discountFor(promo, subtotal) {
  if (!promo) return { discount: 0, freeDelivery: false };
  const sub = Math.max(0, Number(subtotal) || 0);
  switch (promo.discountType) {
    case 'percent': {
      const pct = Math.min(100, Math.max(0, Number(promo.discountValue) || 0));
      return { discount: Math.round((sub * pct) / 100), freeDelivery: false };
    }
    case 'fixed':
      return { discount: Math.min(sub, Math.max(0, Number(promo.discountValue) || 0)), freeDelivery: false };
    case 'free-delivery':
      return { discount: 0, freeDelivery: true };
    default:
      return { discount: 0, freeDelivery: false };
  }
}

export function describePromo(promo) {
  if (!promo) return '';
  switch (promo.discountType) {
    case 'percent':
      return `${promo.discountValue}% off`;
    case 'fixed':
      return `₦${Number(promo.discountValue).toLocaleString()} off`;
    case 'free-delivery':
      return 'Free delivery';
    default:
      return '';
  }
}
