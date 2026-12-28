const DEFAULT_API = 'https://back-future-medicale.vercel.app/api/v1';

const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API).replace(/\/+$/, '');
const READ_TIMEOUT_MS = 12000;
const WRITE_TIMEOUT_MS = 90000;
const MAX_API_ERROR_LENGTH = 1000;

export const apiBaseUrl = API_BASE;

export const endpoints = {
  products: '/products',
  product: (key) => `/products/${encodeURIComponent(key)}`,
  categories: '/categories',
};

function apiError(message, status = 0) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function request(path, { method = 'GET', body, timeout = READ_TIMEOUT_MS, credentials = false, token } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      body,
      signal: controller.signal,
      ...(credentials ? { credentials: 'include' } : {}),
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
      const textError = response.headers.get('content-type')?.includes('text/plain')
        ? text.trim().slice(0, MAX_API_ERROR_LENGTH)
        : '';
      const uploadError = response.status === 413 ? 'The server rejected the combined upload size. Try fewer or smaller images.' : '';
      throw apiError(message || textError || uploadError || `${path} answered ${response.status}`, response.status);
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

export async function getProductPage({ page = 1, limit = 20, search = '', manufacturer = '', category = '' } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.set('search', search);
  if (manufacturer) params.set('manufacturer', manufacturer);
  if (category) params.set('category', category);

  const payload = await request(`${endpoints.products}?${params.toString()}`);
  if (!Array.isArray(payload.data)) throw apiError('The product list came back in an unexpected shape');

  return {
    items: payload.data,
    total: Number(payload.total) || payload.data.length,
    totalPages: Number(payload.totalPages) || 1,
    currentPage: Number(payload.currentPage) || page,
    hasNextPage: Boolean(payload.hasNextPage),
  };
}

export async function countProducts(filters = {}) {
  const page = await getProductPage({ ...filters, page: 1, limit: 1 });
  return page.total;
}

const PRODUCTS_PER_REQUEST = 1000;

export async function getProducts() {
  const payload = await request(`${endpoints.products}?limit=${PRODUCTS_PER_REQUEST}`);
  if (!Array.isArray(payload.data)) throw apiError('The product list came back in an unexpected shape');

  // The API answers 20 at a time unless a bigger limit is asked for, so keep asking while it says there is more.
  const items = [...payload.data];
  let page = payload.currentPage || 1;
  let more = Boolean(payload.hasNextPage);

  while (more) {
    page += 1;
    const next = await request(`${endpoints.products}?limit=${PRODUCTS_PER_REQUEST}&page=${page}`);
    if (!Array.isArray(next.data)) break;
    items.push(...next.data);
    more = Boolean(next.hasNextPage);
  }

  return items;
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

export async function createProduct(form, token) {
  const payload = await request(endpoints.products, { method: 'POST', body: form, timeout: WRITE_TIMEOUT_MS, credentials: true, token });
  return payload.data || null;
}

export async function updateProduct(id, form, token) {
  const payload = await request(endpoints.product(id), { method: 'PUT', body: form, timeout: WRITE_TIMEOUT_MS, credentials: true, token });
  return payload.data || null;
}

export async function deleteProduct(id, token) {
  await request(endpoints.product(id), { method: 'DELETE', credentials: true, token });
}

export async function createCategory(payload, token) {
  const result = await request(endpoints.categories, { method: 'POST', credentials: true, body: JSON.stringify(payload), token });
  return result.data || null;
}

export async function updateCategory(id, payload, token) {
  const result = await request(`${endpoints.categories}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: true,
    body: JSON.stringify(payload),
    token,
  });
  return result.data || null;
}

export async function deleteCategory(id, token) {
  await request(`${endpoints.categories}/${encodeURIComponent(id)}`, { method: 'DELETE', credentials: true, token });
}

export function login(email, password) {
  return request('/auth/login', {
    method: 'POST',
    credentials: true,
    body: JSON.stringify({ email, password }),
  });
}

export function register(payload) {
  return request('/auth/register', {
    method: 'POST',
    credentials: true,
    timeout: WRITE_TIMEOUT_MS,
    body: JSON.stringify(payload),
  });
}

export function getCurrentUser(token) {
  return request('/auth/me', { credentials: true, token });
}

export function logout(token) {
  return request('/auth/logout', { method: 'POST', credentials: true, token });
}

export function updateProfile(payload, token) {
  return request('/auth/profile', {
    method: 'PATCH',
    credentials: true,
    body: JSON.stringify(payload),
    token,
  });
}

export function verifyEmailToken(token) {
  return request(`/auth/verify-email/${encodeURIComponent(token)}`);
}

export function resendVerification(email) {
  return request('/auth/resend-verification', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(token, password) {
  return request(`/auth/reset-password/${encodeURIComponent(token)}`, {
    method: 'POST',
    timeout: WRITE_TIMEOUT_MS,
    body: JSON.stringify({ password }),
  });
}

export function changePassword(currentPassword, newPassword, token) {
  return request('/auth/change-password', {
    method: 'PATCH',
    credentials: true,
    body: JSON.stringify({ currentPassword, newPassword }),
    token,
  });
}

export function getCart(token) {
  return request('/cart', { token });
}

export function addCartItem(payload, token) {
  return request('/cart/items', { method: 'POST', body: JSON.stringify(payload), token });
}

export function updateCartItem(id, quantity, token) {
  return request(`/cart/items/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ quantity }), token });
}

export function removeCartItem(id, token) {
  return request(`/cart/items/${encodeURIComponent(id)}`, { method: 'DELETE', token });
}

export function clearCart(token) {
  return request('/cart', { method: 'DELETE', token });
}

export function requestPhoneResetCode(phone) {
  return request('/auth/password-reset/phone/request', { method: 'POST', body: JSON.stringify({ phone }) });
}

export function verifyPhoneResetCode(phone, code) {
  return request('/auth/password-reset/phone/verify', { method: 'POST', body: JSON.stringify({ phone, code }) });
}

export async function requestPasswordReset(email) {
  await request('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}
