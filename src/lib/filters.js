export const sortOptions = [
  { id: 'featured', label: 'Featured' },
  { id: 'name-asc', label: 'Name: A–Z' },
  { id: 'name-desc', label: 'Name: Z–A' },
  { id: 'family-asc', label: 'Family: A–Z' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
];

const list = (value) => (value ? value.split(',').filter(Boolean) : []);
const readList = (params, key) => list(params.getAll(key).join(','));

export function readFilters(params) {
  return {
    q: params.get('q') || '',
    brands: readList(params, 'brand'),
    cats: readList(params, 'cat'),
    sort: sortOptions.some((option) => option.id === params.get('sort')) ? params.get('sort') : 'featured',
  };
}

export function writeFilters(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.brands.length) params.set('brand', filters.brands.join(','));
  if (filters.cats.length) params.set('cat', filters.cats.join(','));
  if (filters.sort && filters.sort !== 'featured') params.set('sort', filters.sort);
  return params;
}

export function countActive(filters) {
  return (filters.q ? 1 : 0) + filters.brands.length + filters.cats.length;
}

export const categoryPath = (product) => (product.category || []).join(' > ');

export const priceAmount = (product) => {
  const amount = product.price && product.price.amount;
  return Number.isFinite(Number(amount)) ? Number(amount) : 0;
};

export function applyFilters(products, filters, ignore = null) {
  const query = filters.q.trim().toLowerCase();

  return products.filter((product) => {
    if (query) {
      const haystack = [
        product.name,
        product.manufacturer,
        product.manufacturerRef,
        product.reference,
        product.family,
        categoryPath(product),
        product.shortDescription,
        product.specifications ? Object.values(product.specifications).join(' ') : '',
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (ignore !== 'brand' && filters.brands.length && !filters.brands.includes(product.manufacturer)) {
      return false;
    }

    if (ignore !== 'cat' && filters.cats.length && !filters.cats.includes(categoryPath(product))) {
      return false;
    }

    return true;
  });
}

export function sortProducts(products, sort) {
  const copy = [...products];

  switch (sort) {
    case 'name-asc':
      return copy.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    case 'name-desc':
      return copy.sort((a, b) => String(b.name).localeCompare(String(a.name)));
    case 'family-asc':
      return copy.sort((a, b) => String(a.family || '').localeCompare(String(b.family || '')));
    case 'price-asc':
      return copy.sort((a, b) => priceAmount(a) - priceAmount(b));
    case 'price-desc':
      return copy.sort((a, b) => priceAmount(b) - priceAmount(a));
    default:
      return copy.sort((a, b) => {
        const family = String(a.family || '').localeCompare(String(b.family || ''));
        if (family !== 0) return family;
        return String(a.name).localeCompare(String(b.name));
      });
  }
}

export function activeChips(filters, { categories, brands }) {
  const chips = [];

  if (filters.q) {
    chips.push({ type: 'q', value: filters.q, label: `“${filters.q}”` });
  }

  filters.brands.forEach((id) => {
    const brand = brands.find((item) => item.id === id);
    chips.push({ type: 'brand', value: id, label: brand ? brand.name : id });
  });

  filters.cats.forEach((id) => {
    const category = categories.find((item) => item.id === id);
    chips.push({ type: 'cat', value: id, label: category ? category.title : id });
  });

  return chips;
}
