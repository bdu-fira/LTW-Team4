/* ══════════════════════════════════════════════════════
   API SERVICE — Kết nối với Backend Node.js + MySQL
   ══════════════════════════════════════════════════════
   Cấu hình .env (frontend):
     VITE_API_URL_NGROK=https://xxx.ngrok-free.dev/api   ← ngrok URL
     VITE_API_URL_LOCAL=http://127.0.0.1:3000/api        ← localhost
   
   App tự động thử ngrok trước → nếu fail chuyển sang local.
   Không cần comment/uncomment gì cả!
   ══════════════════════════════════════════════════════ */

const NGROK_URL = (import.meta.env.VITE_API_URL_NGROK || '').trim().replace(/\/+$/, '');
const LOCAL_URL = (import.meta.env.VITE_API_URL_LOCAL || 'http://127.0.0.1:3000/api').trim().replace(/\/+$/, '');

// ── Active URL — được resolve khi app khởi động ─────────
let activeUrl: string = LOCAL_URL; // default local
let urlResolved = false;

const BASE_CHANGED_EVENT = 'hkl:api_base_changed';

function setActiveUrl(next: string, reason: string) {
  if (!next || next === activeUrl) return;
  activeUrl = next;
  urlResolved = true;
  try {
    window.dispatchEvent(new CustomEvent(BASE_CHANGED_EVENT, { detail: { baseUrl: activeUrl, reason } }));
  } catch {
    // ignore
  }
}

/**
 * Ping ngrok để xem có hoạt động không (timeout 3s).
 * Kết quả được cache — chỉ ping 1 lần duy nhất khi app start.
 */
async function resolveBaseUrl(): Promise<string> {
  if (urlResolved) return activeUrl;

  // Nếu không có ngrok URL → dùng local luôn
  if (!NGROK_URL) {
    setActiveUrl(LOCAL_URL, 'no_ngrok_url');
    console.info('[API] Chỉ có LOCAL URL, dùng:', LOCAL_URL);
    return activeUrl;
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3000); // timeout 3s
    const res = await fetch(`${NGROK_URL}/products?limit=1`, {
      method: 'HEAD',
      signal: ctrl.signal,
      headers: { 'ngrok-skip-browser-warning': 'true' },
    });
    clearTimeout(timer);

    if (res.ok || res.status === 405) {
      // 405 = Method Not Allowed = server đang chạy, chỉ không hỗ trợ HEAD
      setActiveUrl(NGROK_URL, 'ngrok_ok');
      console.info('[API] ✅ Ngrok OK →', NGROK_URL);
    } else {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch {
    // ngrok fail → fallback sang localhost
    setActiveUrl(LOCAL_URL, 'ngrok_unavailable');
    console.info('[API] 🔄 Ngrok không khả dụng, dùng LOCAL →', LOCAL_URL);
  }

  urlResolved = true;
  return activeUrl;
}

// Kick off resolution ngay khi module load (fire & forget)
resolveBaseUrl();

/** Trả về URL đang active (sau khi đã resolve) */
export async function getBaseUrl(): Promise<string> {
  return resolveBaseUrl();
}

/** Trả về URL hiện tại (sync, dùng trong UI để hiển thị) */
export function getCurrentBaseUrl(): string {
  return activeUrl;
}

/** Reset để test lại (hữu ích khi user đổi ngrok URL) */
export function resetUrlResolution(): void {
  urlResolved = false;
  activeUrl = LOCAL_URL;
  resolveBaseUrl();
}

// ── Token helpers ──────────────────────────────────────
const getToken = (): string | null => localStorage.getItem('hkl_token');
export const setToken = (token: string) => localStorage.setItem('hkl_token', token);
export const removeToken = () => localStorage.removeItem('hkl_token');
export const isLoggedIn = (): boolean => !!getToken();

// ── Generic request wrapper ────────────────────────────
async function request<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: string | null; status: number }> {
  try {
    const BASE = await getBaseUrl();
    const token = getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
      ...(options.headers as Record<string, string>),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const doFetch = async (base: string) => {
      const res = await fetch(`${base}${endpoint}`, { ...options, headers });
      const data = await res.json().catch(() => null);
      return { res, data };
    };

    let { res, data } = await doFetch(BASE);

    if (!res.ok) {
      // If ngrok is flaky (502/503/504), auto-fallback to LOCAL and retry once.
      const isNgrok = !!NGROK_URL && BASE === NGROK_URL;
      const isGateway = res.status === 502 || res.status === 503 || res.status === 504;
      if (isNgrok && isGateway) {
        setActiveUrl(LOCAL_URL, `ngrok_gateway_${res.status}`);
        const retry = await doFetch(activeUrl);
        res = retry.res;
        data = retry.data;
        if (res.ok) return { data: (retry.data as any) ?? null, error: null, status: res.status };
      }
      return { data: null, error: data?.message || `Lỗi ${res.status}`, status: res.status };
    }
    return { data, error: null, status: res.status };
  } catch (err: any) {
    console.error(`[API] ${options.method || 'GET'} ${endpoint}:`, err);

    // Network error: if we were on NGROK, fallback to LOCAL and retry once.
    try {
      const token = getToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
        ...(options.headers as Record<string, string>),
      };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const isNgrok = !!NGROK_URL && activeUrl === NGROK_URL;
      if (isNgrok) {
        setActiveUrl(LOCAL_URL, 'ngrok_network_error');
        const res2 = await fetch(`${activeUrl}${endpoint}`, { ...options, headers });
        const data2 = await res2.json().catch(() => null);
        if (res2.ok) return { data: data2, error: null, status: res2.status };
        return { data: null, error: data2?.message || `Lỗi ${res2.status}`, status: res2.status };
      }
    } catch {
      // ignore
    }

    return {
      data: null,
      error: 'Không kết nối được server. Kiểm tra backend đang chạy.',
      status: 0,
    };
  }
}

/* ══════════════════════════════════════
   AUTH APIs
   ══════════════════════════════════════ */
export const authApi = {
  /** POST /api/auth/register */
  register: async (data: {
    email: string;
    password: string;
    name?: string;
    phone?: string;
    role?: string;
  }) => {
    return await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ role: 'user', ...data }),
    });
  },

  /** POST /api/auth/login */
  login: async (email: string, password: string) => {
    const result = await request<{
      message: string;
      token: string;
      role: string;
      user: { id: number; email: string; name: string; role: string };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    // Tự động lưu token nếu login thành công
    if (result.data?.token) setToken(result.data.token);
    return result;
  },

  /** GET /api/auth/profile */
  getProfile: async () => request('/auth/profile'),

  /** Đăng xuất (client-side) */
  logout: () => removeToken(),

  // ── OAuth ────────────────────────────────────────────

  /**
   * Chuyển hướng sang Google đăng nhập
   */
  loginWithGoogle: async () => {
    const base = await getBaseUrl();
    window.location.href = `${base}/auth/google`;
  },

  /**
   * Chuyển hướng sang Facebook đăng nhập
   */
  loginWithFacebook: async () => {
    const base = await getBaseUrl();
    window.location.href = `${base}/auth/facebook`;
  },

  /**
   * Gọi hàm này ở trang /oauth-success để lấy token từ URL
   * Backend redirect về: /oauth-success?token=xxx&role=yyy
   */
  handleOAuthSuccess: (): { token: string; role: string } | null => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const role = params.get('role');

    if (token && role) {
      setToken(token);
      return { token, role };
    }
    return null;
  },

  /** POST /api/auth/forgot-password */
  forgotPassword: async (email: string) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  /** POST /api/auth/reset-password */
  resetPassword: async (token: string, password: string) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    }),
};

/* ══════════════════════════════════════
   PRODUCT APIs
   ══════════════════════════════════════ */
export const productApi = {
  getAll: async (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return await request(`/products${query}`);
  },
  getById: async (id: number) => request(`/products/${id}`),
  /** Lấy tồn kho thực tế từ DB */
  getStock: async (id: number) => request<{ id: number; stock: number; name: string }>(`/products/${id}/stock`),
  create: async (product: any) =>
    request('/products', { method: 'POST', body: JSON.stringify(product) }),
  update: async (id: number, data: any) =>
    request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id: number) => request(`/products/${id}`, { method: 'DELETE' }),
};

/* ══════════════════════════════════════
   ORDER APIs
   ══════════════════════════════════════ */
export const orderApi = {
  create: async (orderData: any) =>
    request('/orders', { method: 'POST', body: JSON.stringify(orderData) }),
  getMyOrders: async (userId: string) => request(`/orders/user/${userId}`),
  getOrderDetail: async (id: string | number) => request(`/orders/${id}`),
  getAll: async () => request('/orders/all'),
  updateStatus: async (id: string, status: string) =>
    request(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
  cancel: async (id: string, userId: string, reason?: string) =>
    request(`/orders/${id}/cancel`, {
      method: 'PUT',
      body: JSON.stringify({ user_id: userId, reason }),
    }),
  confirmDelivery: async (id: string, delivery_photo: string) =>
    request(`/orders/${id}/confirm-delivery`, {
      method: 'PUT',
      body: JSON.stringify({ delivery_photo }),
    }),
  uploadPaymentProof: async (id: string | number, payment_proof: string) =>
    request(`/orders/${id}/payment-proof`, {
      method: 'PUT',
      body: JSON.stringify({ payment_proof }),
    }),
};

/* ══════════════════════════════════════
   CART APIs
   ══════════════════════════════════════ */
export const cartApi = {
  get: async () => request('/cart'),
  add: async (productId: number, qty: number) =>
    request('/cart', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity: qty }),
    }),
  update: async (productId: number, qty: number) =>
    request(`/cart/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity: qty }),
    }),
  remove: async (productId: number) => request(`/cart/${productId}`, { method: 'DELETE' }),
  clear: async () => request('/cart/clear', { method: 'DELETE' }),
};

/* ══════════════════════════════════════
   REVIEW APIs
   ══════════════════════════════════════ */
export const reviewApi = {
  getByProduct: async (productId: number) => request(`/reviews/product/${productId}`),
  create: async (data: { product_id: number; rating: number; comment: string }) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(data) }),
  delete: async (id: number) => request(`/reviews/${id}`, { method: 'DELETE' }),
  /**
   * POST /api/reviews/:id/replies
   * Yêu cầu role support/admin ở backend
   */
  reply: async (reviewId: number, data: { text: string }) =>
    request(`/reviews/${reviewId}/replies`, { method: 'POST', body: JSON.stringify(data) }),
};

/* ══════════════════════════════════════
   SUPPORT CHAT APIs
   ══════════════════════════════════════ */
export const chatApi = {
  /**
   * GET /api/chat/conversations/me
   * - user: trả về conversation của khách (tạo nếu chưa có)
   * - support/admin: có thể trả về danh sách assigned (tùy backend)
   */
  getMyConversation: async () => request('/chat/conversations/me'),

  /** POST /api/chat/conversations/me/request — khách bấm "chat với nhân viên" */
  requestMyConversation: async () => request('/chat/conversations/me/request', { method: 'POST' }),

  /** GET /api/chat/conversations (support/admin) */
  listConversations: async (params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/chat/conversations${q}`);
  },

  /** GET /api/chat/conversations/:id */
  getConversation: async (conversationId: number | string) =>
    request(`/chat/conversations/${conversationId}`),

  /** GET /api/chat/conversations/:id/messages */
  listMessages: async (conversationId: number | string, params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/chat/conversations/${conversationId}/messages${q}`);
  },

  /** POST /api/chat/conversations/:id/messages */
  sendMessage: async (conversationId: number | string, data: { text: string }) =>
    request(`/chat/conversations/${conversationId}/messages`, { method: 'POST', body: JSON.stringify(data) }),

  /** GET /api/chat/conversations/:id/typing */
  getTyping: async (conversationId: number | string) =>
    request(`/chat/conversations/${conversationId}/typing`),

  /** POST /api/chat/conversations/:id/typing */
  setTyping: async (conversationId: number | string, is_typing: boolean) =>
    request(`/chat/conversations/${conversationId}/typing`, { method: 'POST', body: JSON.stringify({ is_typing }) }),

  /** PUT /api/chat/conversations/:id/assign (support/admin) */
  assign: async (conversationId: number | string) =>
    request(`/chat/conversations/${conversationId}/assign`, { method: 'PUT' }),

  /** PUT /api/chat/conversations/:id/accept (support/admin) */
  accept: async (conversationId: number | string) =>
    request(`/chat/conversations/${conversationId}/accept`, { method: 'PUT' }),

  /** PUT /api/chat/conversations/:id/close (support/admin) */
  close: async (conversationId: number | string) =>
    request(`/chat/conversations/${conversationId}/close`, { method: 'PUT' }),
};

/* ══════════════════════════════════════
   FLASH SALE (WEEKEND) APIs
   ══════════════════════════════════════ */
export type WeekendFlashSaleConfig = {
  enabled: boolean;
  ends_at?: string | null; // ISO string
  product_ids: number[];
};

export const flashSaleApi = {
  /** Public: GET /api/flash-sale/weekend */
  getWeekend: async () =>
    request<WeekendFlashSaleConfig>('/flash-sale/weekend'),

  /** Admin: GET /api/admin/flash-sale/weekend */
  getWeekendAdmin: async () =>
    request<WeekendFlashSaleConfig>('/admin/flash-sale/weekend'),

  /** Admin: PUT /api/admin/flash-sale/weekend */
  saveWeekendAdmin: async (data: WeekendFlashSaleConfig) =>
    request('/admin/flash-sale/weekend', { method: 'PUT', body: JSON.stringify(data) }),
};

/* ══════════════════════════════════════
   SUPPORT APIs
   ══════════════════════════════════════ */
export const supportApi = {
  /** GET /api/support/reviews */
  listReviews: async (params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/support/reviews${q}`);
  },

  /** PUT /api/support/reviews/:id/toggle */
  toggleReview: async (id: number) =>
    request(`/support/reviews/${id}/toggle`, { method: 'PUT' }),

  /** DELETE /api/support/reviews/:id */
  deleteReview: async (id: number) =>
    request(`/support/reviews/${id}`, { method: 'DELETE' }),
};

/* ══════════════════════════════════════
   USER APIs
   ══════════════════════════════════════ */
export const userApi = {
  updateProfile: async (data: { name?: string; phone?: string; email?: string; dob?: string; avatar?: string; addresses?: any[] }) =>
    request('/users/profile', { method: 'PUT', body: JSON.stringify(data) }),
  changePassword: async (currentPassword: string, newPassword: string) =>
    request('/users/change-password', { method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }) }),
  getAll: async () => request('/users'),
  toggleStatus: async (id: number) =>
    request(`/users/${id}/toggle`, { method: 'PUT' }),
  deleteUser: async (id: number) =>
    request(`/users/${id}`, { method: 'DELETE' }),
};

/* ══════════════════════════════════════
   ADMIN APIs
   ══════════════════════════════════════ */
export const adminApi = {
  /** GET /api/admin/stats — thống kê tổng quan */
  getStats: async () => request('/admin/stats'),

  /** GET /api/admin/orders — tất cả đơn hàng */
  getOrders: async (params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/admin/orders${q}`);
  },

  /** PUT /api/admin/orders/:id — cập nhật trạng thái đơn */
  updateOrderStatus: async (id: string | number, status: string, note?: string) =>
    request(`/admin/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status, note }),
    }),

  /** GET /api/orders/:id — chi tiết đơn hàng (items + ảnh sản phẩm) */
  getOrderDetail: async (id: string | number) => request(`/orders/${id}`),

  /** POST /api/admin/products — tạo sản phẩm mới */
  createProduct: async (data: {
    name: string;
    price: number;
    sale_price?: number | null;
    stock?: number;
    image?: string | null;
    images?: string[] | null;
    video_url?: string[] | null;
    description?: string | null;
    brand_id?: number | null;
    category_id?: number | null;
    specs?: Record<string, string> | null;
    slug?: string;
    is_active?: number;
  }) =>
    request('/admin/products', { method: 'POST', body: JSON.stringify(data) }),

  /** GET /api/admin/products — danh sách sản phẩm (admin) */
  getProducts: async (params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/admin/products${q}`);
  },

  /** GET /api/admin/products/:id — chi tiết sản phẩm (admin, bao gồm specs, images) */
  getProductById: async (id: number) =>
    request(`/admin/products/${id}`),

  /** PUT /api/admin/products/:id — cập nhật sản phẩm */
  updateProduct: async (id: number, data: {
    name?: string;
    price?: number | null;
    sale_price?: number | null;
    stock?: number;
    is_active?: number;
    image?: string | null;
    images?: string[] | null;
    video_url?: string[] | null;
    description?: string | null;
    brand_id?: number | null;
    category_id?: number | null;
    specs?: Record<string, string> | null;
    slug?: string;
  }) =>
    request(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  /** PUT /api/admin/products/:id/toggle — bật/tắt hiển thị sản phẩm */
  toggleProduct: async (id: number) =>
    request(`/admin/products/${id}/toggle`, { method: 'PUT' }),

  /** DELETE /api/admin/products/:id — xóa sản phẩm */
  deleteProduct: async (id: number) =>
    request(`/admin/products/${id}`, { method: 'DELETE' }),

  /** GET /api/admin/users — tất cả tài khoản */
  getUsers: async (params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/admin/users${q}`);
  },

  /** PUT /api/admin/users/:id/toggle — khóa/mở tài khoản */
  toggleUserStatus: async (id: number) =>
    request(`/admin/users/${id}/toggle`, { method: 'PUT' }),

  /** PUT /api/admin/users/:id/role — đổi role (user/support/admin) */
  setUserRole: async (id: number, role: 'user' | 'support' | 'admin') =>
    request(`/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),

  /** DELETE /api/admin/users/:id — xóa tài khoản */
  deleteUser: async (id: number) =>
    request(`/admin/users/${id}`, { method: 'DELETE' }),

  /** GET /api/admin/reviews — tất cả đánh giá (kể cả ẩn) */
  getReviews: async () => request('/admin/reviews'),

  /** PUT /api/admin/reviews/:id/toggle — ẩn/hiện bình luận trong DB */
  toggleReview: async (id: number) =>
    request(`/admin/reviews/${id}/toggle`, { method: 'PUT' }),

  /** DELETE /api/admin/reviews/:id — xóa đánh giá */
  deleteReview: async (id: number) =>
    request(`/admin/reviews/${id}`, { method: 'DELETE' }),

  /** GET /api/admin/brands */
  getBrands: async () => request('/admin/brands'),
  createBrand: async (data: { name: string; image?: string }) => request('/admin/brands', { method: 'POST', body: JSON.stringify(data) }),
  updateBrand: async (id: number, data: { name: string; image?: string }) => request(`/admin/brands/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBrand: async (id: number) => request(`/admin/brands/${id}`, { method: 'DELETE' }),

  /** GET /api/admin/categories */
  getCategories: async () => request('/admin/categories'),
  createCategory: async (data: { name: string; image?: string }) => request('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: async (id: number, data: { name: string; image?: string }) => request(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: async (id: number) => request(`/admin/categories/${id}`, { method: 'DELETE' }),

  /** Lọc nâng cao */
  getFilterConfig: async () => request('/admin/filter-config'),
  updateFilterConfig: async (data: any) => request('/admin/filter-config', { method: 'PUT', body: JSON.stringify(data) }),

  /** Vouchers */
  getVouchers: async () => request('/admin/vouchers'),
  createVoucher: async (data: any) => request('/admin/vouchers', { method: 'POST', body: JSON.stringify(data) }),
  updateVoucher: async (id: number | string, data: any) => request(`/admin/vouchers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteVoucher: async (id: number | string) => request(`/admin/vouchers/${id}`, { method: 'DELETE' }),
};

/* ══════════════════════════════════════
   WARRANTY APIs
   ══════════════════════════════════════ */
export const warrantyApi = {
  /** GET /api/warranty — danh sách bảo hành của tôi */
  getMyWarranties: () => request('/warranty'),
  /** GET /api/warranty/:id — chi tiết */
  getDetail: (id: number) => request(`/warranty/${id}`),
  /** POST /api/warranty/register — đăng ký bảo hành */
  register: (data: { order_id?: number; product_id: number; serial_number?: string; purchase_date: string; warranty_months?: number }) =>
    request('/warranty/register', { method: 'POST', body: JSON.stringify(data) }),
  /** POST /api/warranty/:id/request — gửi yêu cầu bảo hành */
  submitRequest: (id: number, data: { issue_description: string; photos?: string[] }) =>
    request(`/warranty/${id}/request`, { method: 'POST', body: JSON.stringify(data) }),
  /** Admin */
  adminGetAll: (params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/warranty/admin/all${q}`);
  },
  adminGetRequests: (params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/warranty/admin/requests${q}`);
  },
  adminUpdateRequest: (id: number, data: { status: string; admin_note?: string }) =>
    request(`/warranty/admin/requests/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminUpdateWarranty: (id: number, status: string) =>
    request(`/warranty/admin/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
};

/* ══════════════════════════════════════
   CHATBOT API (proxy qua backend)
   ══════════════════════════════════════ */
export const chatbotApi = {
  /** POST /api/chatbot/chat */
  chat: async (message: string, history: { role: string; content: string }[] = [], userId?: number | null) =>
    request<{ reply: string | null; source: string }>('/chatbot/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history, user_id: userId || null }),
    }),
};

/* ══════════════════════════════════════
   VOUCHER APIs
   ══════════════════════════════════════ */
export const voucherApi = {
  /** GET /api/vouchers — danh sách voucher hiện hành */
  getAll: async () => request('/vouchers'),

  /** POST /api/vouchers/validate — validate mã giảm giá */
  validate: async (code: string, order_total: number) =>
    request('/vouchers/validate', {
      method: 'POST',
      body: JSON.stringify({ code, order_total }),
    }),

  /** GET /api/vouchers/rewards — danh mục phần thưởng đổi điểm */
  getRewards: async () => request('/vouchers/rewards'),

  /** POST /api/vouchers/redeem — đổi điểm lấy phần thưởng */
  redeem: async (reward_id: number) =>
    request('/vouchers/redeem', {
      method: 'POST',
      body: JSON.stringify({ reward_id }),
    }),
};

/* ══════════════════════════════════════
   ACCESSORY APIs
   ══════════════════════════════════════ */
export const accessoryApi = {
  getAll: async () => request('/accessories'),
  getByProduct: async (productId: number | string) => request(`/accessories/product/${productId}`),
  create: async (data: any) => request('/accessories', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id: number | string, data: any) => request(`/accessories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id: number | string) => request(`/accessories/${id}`, { method: 'DELETE' }),
};

export default {
  auth: authApi,
  products: productApi,
  orders: orderApi,
  cart: cartApi,
  reviews: reviewApi,
  users: userApi,
  admin: adminApi,
  vouchers: voucherApi,
  chat: chatApi,
  chatbot: chatbotApi,
  flashSale: flashSaleApi,
  support: supportApi,
  accessory: accessoryApi,
};