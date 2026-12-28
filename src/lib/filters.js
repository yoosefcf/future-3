const list = (value) => (value ? value.split(',').filter(Boolean) : []);
const readList = (params, key) => list(params.getAll(key).join(','));

export function readFilters(params) {
  return {
    q: params.get('q') || '',
    brands: readList(params, 'brand'),
    cats: readList(params, 'cat'),
    page: Math.max(1, Number(params.get('page')) || 1),
  };
}

export function writeFilters(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.brands.length) params.set('brand', filters.brands.join(','));
  if (filters.cats.length) params.set('cat', filters.cats.join(','));
  if (filters.page > 1) params.set('page', String(filters.page));
  return params;
}

export function countActive(filters) {
  return (filters.q ? 1 : 0) + filters.brands.length + filters.cats.length;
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
    chips.push({ type: 'cat', value: id, label: category ? category.name : id });
  });

  return chips;
}
