const DEFAULT_API = "https://back-future-medicale.vercel.app/api/v1";

const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API).replace(
  /\/+$/,
  "",
);
const READ_TIMEOUT_MS = 12000;
const WRITE_TIMEOUT_MS = 90000;

export const apiBaseUrl = API_BASE;

// 🔥 دالة لجلب الـ Token من localStorage
function getAuthToken() {
  return localStorage.getItem("token");
}

export const endpoints = {
  // Products
  products: "/products",
  product: (key) => `/products/${encodeURIComponent(key)}`,

  // Categories
  categories: "/categories",

  // Contact
  contact: "/contact",

  // 🔥 Auth Endpoints
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    logout: "/auth/logout",
    me: "/auth/me",
    profile: "/auth/profile",
    changePassword: "/auth/change-password",
    forgotPassword: "/auth/forgot-password",
    resetPassword: (token) => `/auth/reset-password/${token}`,
    verifyEmail: (token) => `/auth/verify-email/${token}`,
    resendVerification: "/auth/resend-verification",
  },
};

function apiError(message, status = 0) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function request(
  path,
  { method = "GET", body, timeout = READ_TIMEOUT_MS } = {},
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    // 🔥 إضافة الـ Token في الـ Headers لو موجود
    const token = getAuthToken();
    const headers = {
      Accept: "application/json",
      ...(body && !(body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const response = await fetch(`${API_BASE}${path}`, {
      method,
      body,
      signal: controller.signal,
      headers,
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

    // 🔥 لو الـ Token غير صالح (401)، نمسحه من localStorage
    if (response.status === 401) {
      localStorage.removeItem("token");
    }

    if (!response.ok) {
      const message = payload && (payload.error || payload.message);
      throw apiError(
        message || `${path} answered ${response.status}`,
        response.status,
      );
    }

    if (!payload || typeof payload !== "object") {
      throw apiError("The server answered with something other than JSON", 0);
    }

    if (payload.success === false) {
      throw apiError(
        payload.error || payload.message || "The server rejected the request",
        response.status,
      );
    }

    return payload;
  } catch (error) {
    if (error.name === "AbortError")
      throw apiError("The server did not answer in time");
    if (typeof error.status !== "number")
      throw apiError("Could not reach the server");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// ====== Products ======
export async function getProducts() {
  const payload = await request(endpoints.products);
  if (!Array.isArray(payload.data))
    throw apiError("The product list came back in an unexpected shape");
  return payload.data;
}

export async function getProduct(key) {
  const payload = await request(endpoints.product(key));
  const product = payload.data;
  if (!product || typeof product !== "object" || Array.isArray(product)) {
    throw apiError("The product came back in an unexpected shape");
  }
  return product;
}

// ====== Categories ======
export async function getCategories() {
  const payload = await request(endpoints.categories);
  if (!Array.isArray(payload.data))
    throw apiError("The category list came back in an unexpected shape");
  return payload.data;
}

// ====== Products (Admin) ======
export async function createProduct(form) {
  const payload = await request(endpoints.products, {
    method: "POST",
    body: form,
    timeout: WRITE_TIMEOUT_MS,
  });
  return payload.data || null;
}

export async function updateProduct(id, form) {
  const payload = await request(endpoints.product(id), {
    method: "PUT",
    body: form,
    timeout: WRITE_TIMEOUT_MS,
  });
  return payload.data || null;
}

export async function deleteProduct(id) {
  await request(endpoints.product(id), { method: "DELETE" });
}

// ====== Contact ======
export function sendContactMessage(payload) {
  return request(endpoints.contact, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ====== 🔥 Auth Functions ======

// Login
export async function login(email, password) {
  return request(endpoints.auth.login, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

// Register
export async function register(name, email, password, phone) {
  return request(endpoints.auth.register, {
    method: "POST",
    body: JSON.stringify({ name, email, password, phone }),
  });
}

// Get Current User
export async function getMe() {
  return request(endpoints.auth.me);
}

// Logout
export async function logout() {
  return request(endpoints.auth.logout, { method: "POST" });
}

// Update Profile
export async function updateProfile(data) {
  return request(endpoints.auth.profile, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// Change Password
export async function changePassword(currentPassword, newPassword) {
  return request(endpoints.auth.changePassword, {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// Forgot Password
export async function forgotPassword(email) {
  return request(endpoints.auth.forgotPassword, {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

// Reset Password
export async function resetPassword(token, password) {
  return request(endpoints.auth.resetPassword(token), {
    method: "POST",
    body: JSON.stringify({ password }),
  });
}

// Verify Email
export async function verifyEmail(token) {
  return request(endpoints.auth.verifyEmail(token));
}

// Resend Verification Email
export async function resendVerification(email) {
  return request(endpoints.auth.resendVerification, {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}
