const DEFAULT_API = 'https://back-future-medicale.vercel.app/api/v1';

const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API).replace(/\/+$/, '');
const READ_TIMEOUT_MS = 12000;
const WRITE_TIMEOUT_MS = 90000;

export const apiBaseUrl = API_BASE;

export const endpoints = {
  products: '/products',
  product: (key) => `/products/${encodeURIComponent(key)}`,
  categories: '/categories',
  contact: '/contact',
};

function apiError(message, status = 0) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function request(path, { method = 'GET', body, timeout = READ_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      body,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      },
    });

    const text = await response.text();
    let payload = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      const message = payload && (payload.error || payload.message);
      throw apiError(message || `${path} answered ${response.status}`, response.status);
    }

    if (!payload || typeof payload !== 'object') {
      throw apiError('The server answered with something other than JSON', 0);
    }

    if (payload.success === false) {
      throw apiError(payload.error || payload.message || 'The server rejected the request', response.status);
    }

    return payload;
  } catch (error) {
    if (error.name === 'AbortError') throw apiError('The server did not answer in time');
    if (typeof error.status !== 'number') throw apiError('Could not reach the server');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function getProducts() {
  const payload = await request(endpoints.products);
  if (!Array.isArray(payload.data)) throw apiError('The product list came back in an unexpected shape');
  return payload.data;
}

export async function getProduct(key) {
  const payload = await request(endpoints.product(key));
  const product = payload.data;
  if (!product || typeof product !== 'object' || Array.isArray(product)) {
    throw apiError('The product came back in an unexpected shape');
  }
  return product;
}

export async function getCategories() {
  const payload = await request(endpoints.categories);
  if (!Array.isArray(payload.data)) throw apiError('The category list came back in an unexpected shape');
  return payload.data;
}

export async function createProduct(form) {
  const payload = await request(endpoints.products, { method: 'POST', body: form, timeout: WRITE_TIMEOUT_MS });
  return payload.data || null;
}

export async function updateProduct(id, form) {
  const payload = await request(endpoints.product(id), { method: 'PUT', body: form, timeout: WRITE_TIMEOUT_MS });
  return payload.data || null;
}

export async function deleteProduct(id) {
  await request(endpoints.product(id), { method: 'DELETE' });
}

export function sendContactMessage(payload) {
  return request(endpoints.contact, { method: 'POST', body: JSON.stringify(payload) });
}
