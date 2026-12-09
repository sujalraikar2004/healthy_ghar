import type { Product } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1').replace(/\/$/, '');
const GUEST_TOKEN_KEY = 'healthy_ghar_guest_token';

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: Record<string, unknown>;
  code?: string;
}

function getGuestToken() {
  let token = localStorage.getItem(GUEST_TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(GUEST_TOKEN_KEY, token);
  }
  return token;
}

function readCookie(name: string) {
  return document.cookie.split('; ').find((item) => item.startsWith(`${name}=`))?.split('=').slice(1).join('=');
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const method = (init.method || 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  headers.set('X-Guest-Token', getGuestToken());
  const csrf = sessionStorage.getItem('healthy_ghar_csrf') || readCookie('csrfToken');
  if (csrf && !['GET', 'HEAD', 'OPTIONS'].includes(method)) headers.set('X-CSRF-Token', csrf);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, method, headers, credentials: 'include' });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`Unable to connect to Healthy Ghar API at ${API_BASE_URL}. Start the backend and verify its MongoDB connection.`);
    }
    throw error;
  }
  const payload = (await response.json().catch(() => ({}))) as Partial<ApiEnvelope<T>>;

  if (response.status === 401 && retry && !path.startsWith('/auth/')) {
    try {
      await request('/auth/refresh', { method: 'POST', body: JSON.stringify({}) }, false);
      return request<T>(path, init, false);
    } catch {
      // Fall through to the original error so the UI can return to login.
    }
  }
  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }
  return (payload.data ?? payload) as T;
}

async function requestWithMeta<T>(path: string, init: RequestInit = {}, retry = true): Promise<ApiEnvelope<T>> {
  const method = (init.method || 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  headers.set('X-Guest-Token', getGuestToken());
  const csrf = sessionStorage.getItem('healthy_ghar_csrf') || readCookie('csrfToken');
  if (csrf && !['GET', 'HEAD', 'OPTIONS'].includes(method)) headers.set('X-CSRF-Token', csrf);
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, method, headers, credentials: 'include' });
  const payload = (await response.json().catch(() => ({}))) as ApiEnvelope<T>;
  if (response.status === 401 && retry && !path.startsWith('/auth/')) {
    await request('/auth/refresh', { method: 'POST', body: JSON.stringify({}) });
    return requestWithMeta<T>(path, init, false);
  }
  if (!response.ok || payload.success === false) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}

export const api = {
  baseUrl: API_BASE_URL,
  getCsrf: async () => {
    const result = await request<{ csrfToken: string }>('/auth/csrf-token');
    sessionStorage.setItem('healthy_ghar_csrf', result.csrfToken);
    return result;
  },
  login: async (identifier: string, password: string) => {
    const result = await request<{ user: BackendUser; csrfToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    sessionStorage.setItem('healthy_ghar_csrf', result.csrfToken);
    return result.user;
  },
  requestLoginOtp: (identifier: string) => request('/auth/request-login-otp', { method: 'POST', body: JSON.stringify({ identifier }) }),
  verifyLoginOtp: async (identifier: string, otp: string) => {
    const result = await request<{ user: BackendUser; csrfToken: string }>('/auth/verify-login-otp', { method: 'POST', body: JSON.stringify({ identifier, otp }) });
    sessionStorage.setItem('healthy_ghar_csrf', result.csrfToken);
    return result.user;
  },
  register: (input: { fullName: string; email: string; phone: string; termsAccepted: boolean; password?: string; confirmPassword?: string }) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        ...(input.password ? { password: input.password, confirmPassword: input.confirmPassword } : {}),
        termsAccepted: input.termsAccepted,
      }),
    }),
  verifyEmail: (email: string, otp: string) => request('/auth/verify-email', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  verifyPhone: (phone: string, otp: string) => request<{ verified: boolean; phone: string; user?: BackendUser; csrfToken?: string }>('/auth/verify-phone', { method: 'POST', body: JSON.stringify({ phone, otp }) }),
  resendEmailOtp: (email: string) => request('/auth/resend-email-otp', { method: 'POST', body: JSON.stringify({ email }) }),
  resendPhoneOtp: (phone: string) => request('/auth/resend-phone-otp', { method: 'POST', body: JSON.stringify({ phone }) }),
  me: async () => (await request<{ user: BackendUser }>('/auth/me')).user,
  logout: () => request('/auth/logout', { method: 'POST' }),
  products: (query = '') => request<BackendProduct[]>(`/products${query ? `?${query}` : ''}`),
  catalogue: async (query = '') => {
    const result = await requestWithMeta<BackendProduct[]>(`/products${query ? `?${query}` : ''}`);
    return {
      items: result.data,
      meta: result.meta?.pagination as CatalogueResponse['meta'],
      facets: result.meta?.facets as CatalogueFacets | undefined,
    } satisfies CatalogueResponse;
  },
  product: (slug: string) => request<BackendProduct>(`/products/${encodeURIComponent(slug)}`),
  cart: () => request<BackendCart>('/cart'),
  addresses: () => request<BackendAddress[]>('/customers/me/addresses'),
  wishlist: () => request<BackendProduct[]>('/wishlist'),
  addWishlist: (productId: string) => request<BackendProduct[]>('/wishlist', { method: 'POST', body: JSON.stringify({ productId }) }),
  removeWishlist: (productId: string) => request<BackendProduct[]>(`/wishlist/${productId}`, { method: 'DELETE' }),
  profile: () => request<{ user: BackendUser; profile: Record<string, unknown> }>('/customers/me'),
  updateProfile: (input: Record<string, unknown>) => request<{ user: BackendUser; profile: Record<string, unknown> }>('/customers/me', { method: 'PATCH', body: JSON.stringify(input) }),
  createAddress: (input: Record<string, unknown>) => request<BackendAddress>('/customers/me/addresses', { method: 'POST', body: JSON.stringify(input) }),
  addCartItem: (productId: string, quantity: number, variantId?: string) =>
    request<BackendCart>('/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity, variantId: variantId || null }) }),
  updateCartItem: (itemId: string, quantity: number) => request<BackendCart>(`/cart/items/${itemId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }),
  removeCartItem: (itemId: string) => request<BackendCart>(`/cart/items/${itemId}`, { method: 'DELETE' }),
  clearCart: () => request<BackendCart>('/cart', { method: 'DELETE' }),
  applyCoupon: (code: string) => request<BackendCart>('/cart/coupon', { method: 'POST', body: JSON.stringify({ code }) }),
  checkout: (input: Record<string, unknown>) => request<{ order: BackendOrder; payment?: Record<string, unknown>; providerCheckout?: ProviderCheckout | null }>('/orders/checkout', { method: 'POST', headers: { 'Idempotency-Key': crypto.randomUUID() }, body: JSON.stringify(input) }),
  verifyPayment: (input: { orderId: string; providerOrderId: string; providerPaymentId: string; signature: string }) => request('/payments/verify', { method: 'POST', body: JSON.stringify(input) }),
  orders: () => request<BackendOrder[]>('/orders/my-orders'),
  prescriptions: () => request<BackendPrescription[]>('/prescriptions/my-prescriptions'),
  paymentFailure: (orderId: string, reason: string) => request(`/payments/failure`, { method: 'POST', body: JSON.stringify({ orderId, reason }) }),
  uploadPrescription: (file: File, metadata: Record<string, string>) => {
    const body = new FormData();
    body.append('file', file);
    Object.entries(metadata).forEach(([key, value]) => body.append(key, value));
    return request<{ _id: string; fileName?: string; fileUrl?: string; status?: string }>('/prescriptions/upload', { method: 'POST', body });
  },
};

export interface BackendUser {
  id: string; fullName: string; email: string; phone: string; accountType?: string;
  roles?: string[]; permissions?: string[]; emailVerified?: boolean; status?: string;
}
export interface BackendProduct {
  _id: string; name: string; slug: string; description?: string; shortDescription?: string;
  manufacturer?: string; composition?: string; dosageForm?: string; packSize?: string;
  mrp: number; sellingPrice: number; averageRating?: number; reviewCount?: number;
  requiresPrescription?: boolean; scheduleClass?: string; tags?: string[]; images?: Array<{ url: string; isPrimary?: boolean }>;
  categoryId?: { name?: string; slug?: string } | string; brandId?: { name?: string; slug?: string } | string;
  inStock?: boolean; availableQuantity?: number; variants?: Array<{ _id: string; parentVariantId?: string | null; label?: string; name?: string; packSize?: string; mrp: number; sellingPrice: number; sku: string; variantGroups?: Array<{ name: string; value: string }>; attributes?: Record<string, string>; properties?: Record<string, string>; productDetails?: any; details?: any; images?: Array<{ url: string; isPrimary?: boolean }>; imageUrl?: string; isActive?: boolean; availableQuantity?: number; inStock?: boolean }>;
}
export interface CatalogueFacets {
  brands?: Array<{ value: string; label: string; count: number }>;
  categories?: Array<{ value: string; label: string; count: number }>;
  dosageForms?: Array<{ value: string; label: string; count: number }>;
  manufacturers?: Array<{ value: string; label: string; count: number }>;
  schedules?: Array<{ value: string; label: string; count: number }>;
  prescription?: Array<{ value: string; label: string; count: number }>;
  attributes?: Record<string, Array<{ value: string; label: string; count: number }>>;
}
export interface CatalogueResponse {
  items: BackendProduct[];
  meta?: { page?: number; limit?: number; total?: number; totalPages?: number; hasNextPage?: boolean; hasPreviousPage?: boolean };
  facets?: CatalogueFacets;
}
export interface BackendCart { _id?: string; items: Array<{ _id?: string; productId: BackendProduct; quantity: number; variantId?: string }>; couponCode?: string; totals?: Record<string, number> }
export interface BackendOrder { _id: string; orderNumber?: string; status: string; paymentStatus?: string; grandTotal?: number; createdAt?: string; items?: unknown[] }
export interface BackendPrescription { _id: string; fileName?: string; fileUrl?: string; documentKey?: string; doctorName?: string; patientName?: string; status?: string; uploadedAt?: string; createdAt?: string; notes?: string }
export interface ProviderCheckout { provider: string; isSimulated: boolean; providerOrderId: string; amountPaise: number; currency: string; keyId: string; warning?: string }
export interface BackendAddress { _id: string; label: string; recipientName: string; phone: string; alternatePhone?: string; line1: string; line2?: string; landmark?: string; city: string; state: string; pincode: string; location?: { latitude: number; longitude: number; accuracy?: number }; isDefault?: boolean }

export function mapProduct(product: BackendProduct): Product {
  const category = typeof product.categoryId === 'object' ? product.categoryId?.name : '';
  const brand = typeof product.brandId === 'object' ? product.brandId?.name : '';
  const image = product.images?.find((item) => item.isPrimary)?.url || product.images?.[0]?.url || '';
  return {
    id: product._id,
    name: product.name,
    slug: product.slug,
    brand: brand || 'Healthy Ghar',
    manufacturer: product.manufacturer || brand || 'Healthy Ghar',
    category: category || 'Healthcare',
    subcategory: category || 'Healthcare',
    description: product.description || product.shortDescription || '',
    saltComposition: product.composition || '',
    dosageForm: (product.dosageForm || 'Tablets') as Product['dosageForm'],
    packSize: product.packSize || '',
    mrp: product.mrp,
    price: product.sellingPrice,
    discountPercent: product.mrp ? Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100) : 0,
    rating: product.averageRating || 0,
    reviewCount: product.reviewCount || 0,
    stockCount: product.availableQuantity || 0,
    inStock: Boolean(product.inStock),
    isRxRequired: Boolean(product.requiresPrescription),
    scheduleType: (product.scheduleClass || 'OTC') as Product['scheduleType'],
    images: product.images?.map((item) => item.url) || (image ? [image] : []),
    primaryImage: image,
    tags: product.tags || [],
    variants: product.variants?.map((variant) => ({ id: variant._id, name: variant.label || variant.name || variant.packSize || 'Variant', packSize: variant.packSize || '', tabletsCount: 0, mrp: variant.mrp, price: variant.sellingPrice, discountPercent: variant.mrp ? Math.round(((variant.mrp - variant.sellingPrice) / variant.mrp) * 100) : 0, sku: variant.sku, inStock: variant.inStock ?? (variant.isActive !== false), parentVariantId: variant.parentVariantId ? String(variant.parentVariantId) : null, availableQuantity: variant.availableQuantity, variantGroups: variant.variantGroups || [], attributes: variant.attributes || {}, properties: variant.properties || {}, productDetails: variant.productDetails || variant.details || {}, images: (variant.images || (variant.imageUrl ? [{ url: variant.imageUrl }] : [])).map((image) => image.url) }))
  };
}
