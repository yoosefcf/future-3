const DEFAULT_API = 'https://back-future-medicale.vercel.app/api/v1';

const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API).replace(/\/+$/, '');
const TIMEOUT_MS = 10000;

export const endpoints = {
  products: '/products',
  product: (key) => `/products/${encodeURIComponent(key)}`,
  contact: '/contact',
};

export const apiBaseUrl = API_BASE;

const LIST_KEYS = ['products', 'data', 'items', 'results', 'docs', 'records'];

function pickList(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return null;

  for (const key of LIST_KEYS) {
    const value = payload[key];
    if (Array.isArray(value)) return value;
    if (value && typeof value === 'object') {
      for (const inner of LIST_KEYS) {
        if (Array.isArray(value[inner])) return value[inner];
      }
    }
  }

  return null;
}

function pickObject(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  if (payload.name && payload.reference) return payload;

  for (const key of ['product', 'data', 'item', 'result']) {
    const value = payload[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (value.name && value.reference) return value;
    }
  }

  return null;
}

async function request(path, options = {}) {
  const { headers: extraHeaders, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(rest.body && !(rest.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(extraHeaders || {}),
      },
    });

    if (!response.ok) {
      let message = `${path} responded ${response.status}`;
      try {
        const body = await response.json();
        if (body && (body.error || body.message)) message = body.error || body.message;
      } catch {

      }
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }

    const type = response.headers.get('content-type') || '';
    if (!type.includes('json')) {
      const error = new Error('The server answered with something other than JSON');
      error.status = 0;
      throw error;
    }

    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeout = new Error('The server did not answer in time');
      timeout.status = 0;
      throw timeout;
    }
    if (!error.status) {
      const offline = new Error('Could not reach the server');
      offline.status = 0;
      throw offline;
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function getProducts() {
  const data = await request(endpoints.products);
  const list = pickList(data);
  if (!list) {
    const error = new Error('Unexpected /products payload');
    error.status = 0;
    throw error;
  }
  return { products: list };
}

export async function getProduct(key) {
  const data = await request(endpoints.product(key));
  const product = pickObject(data);
  if (!product) {
    const error = new Error('Unexpected product payload');
    error.status = 0;
    throw error;
  }
  return { product };
}

export async function sendContactMessage(payload) {
  return request(endpoints.contact, { method: 'POST', body: JSON.stringify(payload) });
}

export async function adminListProducts() {
  const data = await request('/admin/products');
  const list = pickList(data);
  if (!list) {
    const error = new Error('Unexpected /admin/products payload');
    error.status = 0;
    throw error;
  }
  return list;
}

export function adminCreateProduct(product) {
  return request('/admin/products', { method: 'POST', body: JSON.stringify(product) });
}

export function adminUpdateProduct(id, product) {
  return request(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(product) });
}

export function adminDeleteProduct(id) {
  return request(`/admin/products/${id}`, { method: 'DELETE' });
}

export function adminUploadImage(file) {
  const body = new FormData();
  body.append('file', file);
  return request('/admin/upload', { method: 'POST', body });
}
