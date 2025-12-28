import { create } from "zustand";
import { productsAPI } from "@/lib/api";

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  sale_price?: string;
  current_price: string;
  is_on_sale: boolean;
  category?: { id: number; name: string; slug: string };
  material?: string;
  color?: string;
  stock_quantity: number;
  is_active: boolean;
  primary_image?: string;
  images?: Array<{
    id: number;
    image_url: string;
    alt_text: string;
    is_primary: boolean;
  }>;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

interface ProductState {
  products: Product[];
  categories: Category[];
  filters: {
    search?: string;
    category?: string;
    min_price?: number;
    max_price?: number;
    material?: string;
    color?: string;
    sort?: string;
  };
  pagination: {
    count: number;
    next: string | null;
    previous: string | null;
    currentPage: number;
  };
  isLoading: boolean;
  error: string | null;
  setFilters: (filters: Partial<ProductState["filters"]>) => void;
  fetchProducts: (page?: number) => Promise<void>;
  fetchCategories: () => Promise<void>;
  getProductBySlug: (slug: string) => Promise<Product | null>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  categories: [],
  filters: {},
  pagination: {
    count: 0,
    next: null,
    previous: null,
    currentPage: 1,
  },
  isLoading: false,
  error: null,

  setFilters: (newFilters) => {
    set({ filters: { ...get().filters, ...newFilters } });
  },

  fetchProducts: async (page = 1) => {
    set({ isLoading: true, error: null });
    try {
      const filters = get().filters;
      const response = await productsAPI.list({
        ...filters,
        page,
      });
      // Handle both paginated and non-paginated responses
      const productsData = response.data.results || response.data || [];
      set({
        products: Array.isArray(productsData) ? productsData : [],
        pagination: {
          count: response.data.count || productsData.length || 0,
          next: response.data.next || null,
          previous: response.data.previous || null,
          currentPage: page,
        },
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Error fetching products:", error);
      const errorMessage = error.response?.data?.message || 
                           error.message || 
                           "Failed to fetch products. Make sure the backend is running.";
      set({
        error: errorMessage,
        isLoading: false,
      });
    }
  },

  fetchCategories: async () => {
    try {
      const response = await productsAPI.getCategories();
      set({ categories: response.data.results || response.data });
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  },

  getProductBySlug: async (slug: string) => {
    try {
      const response = await productsAPI.getBySlug(slug);
      return response.data;
    } catch (error) {
      set({ error: "Product not found" });
      return null;
    }
  },
}));

