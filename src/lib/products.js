export const productId = (product) => (product && (product._id || product.id)) || '';

export const productReference = (product) => (product && product.reference) || '';

export function categoryId(product) {
  const value = product && product.category;
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value._id || '';
}

export function categoryName(product, byId = {}) {
  const value = product && product.category;
  if (value && typeof value === 'object' && value.name) return value.name;
  const id = categoryId(product);
  const match = id ? byId[id] : null;
  return (match && match.name) || '';
}

export function categoryIndex(categories) {
  const index = {};
  (categories || []).forEach((category) => {
    if (category && category._id) index[category._id] = category;
  });
  return index;
}

export function relatedIds(product) {
  return ((product && product.relatedProducts) || [])
    .map((entry) => (typeof entry === 'string' ? entry : entry && (entry._id || entry.id)) || '')
    .filter(Boolean);
}

export function priceAmount(product) {
  const amount = product && product.price && product.price.amount;
  return Number.isFinite(Number(amount)) ? Number(amount) : 0;
}

export function hasPrice(product) {
  const onRequest = product && product.price && product.price.isOnRequest;
  return priceAmount(product) > 0 && !onRequest;
}

export function mainImage(product) {
  const images = (product && product.images) || [];
  return images.find((image) => image.viewType === 'main') || images[0] || null;
}
