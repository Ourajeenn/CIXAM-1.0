export function validateCart(items, origin) {
  if (!Array.isArray(items) || items.length > 50 || !items.every((item) => (
    item
    && typeof item.id === 'string' && item.id.length > 0 && item.id.length <= 120
    && typeof item.name === 'string' && item.name.length > 0 && item.name.length <= 200
    && Number.isFinite(item.price)
    && item.price >= 0 && item.price <= 1_000_000
    && Number.isInteger(item.quantity)
    && item.quantity > 0 && item.quantity <= 99
    && ['EUR', 'USD', 'GBP'].includes(item.currency)
    && typeof item.image === 'string'
    && (() => {
      try {
        const image = new URL(item.image, origin);
        return image.origin === origin && image.pathname.startsWith('/assets/');
      } catch {
        return false;
      }
    })()
  ))) {
    throw new Error('Les données du panier sont invalides.');
  }
  return items;
}
