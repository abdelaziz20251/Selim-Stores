import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Only access localStorage in browser environment
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    // Remove Content-Type header for FormData to let browser set it with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only handle redirects in browser environment
    if (typeof window !== "undefined" && error.response?.status === 401) {
      // Only redirect if not already on login page
      const currentPath = window.location.pathname;
      if (!currentPath.includes("/auth/login")) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/auth/login";
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: {
    username: string;
    email: string;
    password: string;
    password2: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
  }) => api.post("/auth/register", data),

  login: (data: { username: string; password: string }) =>
    api.post("/auth/login", data),

  me: () => api.get("/auth/me"),

  updateProfile: (data: {
    email?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
  }) => api.patch("/auth/me", data),
};

// Products API
export const productsAPI = {
  list: (params?: {
    search?: string;
    category?: string;
    min_price?: number;
    max_price?: number;
    material?: string;
    color?: string;
    sort?: string;
    page?: number;
  }) => {
    // Map 'sort' to 'ordering' for Django REST Framework OrderingFilter
    const apiParams: any = { ...params };
    if (apiParams.sort) {
      apiParams.ordering = apiParams.sort;
      delete apiParams.sort;
    }
    console.log("Fetching products from:", `${API_URL}/api/products/`, "with params:", apiParams);
    return api.get("/products/", { params: apiParams });
  },

  getBySlug: (slug: string) => api.get(`/products/${slug}/`),

  getCategories: () => api.get("/products/categories/"),

  getMaterials: () => api.get("/products/materials/"),

  getColors: () => api.get("/products/colors/"),

  getFeatured: () => api.get("/products/featured/"),
};

// Reviews API
export const reviewsAPI = {
  list: (productId?: number) => {
    if (productId) {
      return api.get("/products/reviews/by_product/", { params: { product_id: productId } });
    }
    return api.get("/products/reviews/");
  },
  
  create: (data: {
    product: number;
    rating: number;
    comment?: string;
  }) => api.post("/products/reviews/", data),
  
  update: (id: number, data: {
    rating?: number;
    comment?: string;
  }) => api.patch(`/products/reviews/${id}/`, data),
  
  delete: (id: number) => api.delete(`/products/reviews/${id}/`),
};

// Orders API
export const ordersAPI = {
  create: (data: {
    items: Array<{ product_id: number; quantity: number }>;
    full_name: string;
    phone: string;
    city: string;
    address_line1: string;
    address_line2?: string;
  }) => api.post("/orders/", data),

  list: () => api.get("/orders/"),

  getById: (id: number) => api.get(`/orders/${id}/`),

  downloadInvoice: (id: number) => 
    api.get(`/orders/${id}/download_invoice/`, { responseType: 'blob' }),
};

// Admin API
export const adminAPI = {
  stats: () => api.get("/admin/stats"),

  products: {
    list: () => api.get("/admin/products/"),
    create: (data: FormData) => api.post("/admin/products/", data),
    update: (id: number, data: FormData) =>
      api.put(`/admin/products/${id}/`, data),
    delete: (id: number) => api.delete(`/admin/products/${id}/`),
    uploadImage: (id: number, data: FormData) =>
      api.post(`/admin/products/${id}/upload_image/`, data),
    deleteImage: (id: number, imageId: number) =>
      api.delete(`/admin/products/${id}/delete_image/`, { params: { image_id: imageId } }),
  },

  orders: {
    list: () => api.get("/admin/orders/"),
    updateStatus: (id: number, status: string) =>
      api.patch(`/admin/orders/${id}/update_status/`, { status }),
    downloadInvoice: (id: number) =>
      api.get(`/admin/orders/${id}/download_invoice/`, { responseType: 'blob' }),
  },

  reviews: {
    list: () => api.get("/admin/reviews/all/"),
  },

  categories: {
    list: () => api.get("/admin/categories/"),
    create: (data: { name: string; description?: string }) =>
      api.post("/admin/categories/", data),
    update: (id: number, data: { name?: string; description?: string }) =>
      api.put(`/admin/categories/${id}/`, data),
    delete: (id: number) => api.delete(`/admin/categories/${id}/`),
  },

  materials: {
    list: () => api.get("/admin/materials/"),
    create: (data: { name: string; description?: string }) =>
      api.post("/admin/materials/", data),
    update: (id: number, data: { name?: string; description?: string }) =>
      api.put(`/admin/materials/${id}/`, data),
    delete: (id: number) => api.delete(`/admin/materials/${id}/`),
  },

  colors: {
    list: () => api.get("/admin/colors/"),
    create: (data: { name: string; hex_code?: string }) =>
      api.post("/admin/colors/", data),
    update: (id: number, data: { name?: string; hex_code?: string }) =>
      api.put(`/admin/colors/${id}/`, data),
    delete: (id: number) => api.delete(`/admin/colors/${id}/`),
  },

  settings: {
    get: () => api.get("/admin/settings/"),
    update: (data: { shipping_fee?: number; tax_rate?: number }) =>
      api.put("/admin/settings/1/", data),
  },
};

export default api;

