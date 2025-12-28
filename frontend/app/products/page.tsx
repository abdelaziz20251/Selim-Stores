"use client";

import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/products/ProductCard";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useProductStore } from "@/stores/productStore";
import { productsAPI } from "@/lib/api";

export default function ProductsPage() {
  const {
    products,
    categories,
    filters,
    pagination,
    isLoading,
    setFilters,
    fetchProducts,
    fetchCategories,
  } = useProductStore();

  const [searchTerm, setSearchTerm] = useState(filters.search || "");
  const [materials, setMaterials] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchMaterials();
    fetchColors();
    fetchProducts(1);
  }, []);

  const fetchMaterials = async () => {
    try {
      const response = await productsAPI.getMaterials();
      setMaterials(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to fetch materials", error);
    }
  };

  const fetchColors = async () => {
    try {
      const response = await productsAPI.getColors();
      setColors(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to fetch colors", error);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setFilters({ search: searchTerm || undefined });
      fetchProducts(1);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters({ [key]: value || undefined });
    fetchProducts(1);
  };

  const handlePageChange = (page: number) => {
    fetchProducts(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-text">All Products</h1>
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 border border-border rounded-lg bg-surface text-text hover:bg-surface2 transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                />
              </svg>
              Filters
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <aside className={`lg:col-span-1 ${filtersOpen ? 'block' : 'hidden lg:block'}`}>
              <Card className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-text">Filters</h2>
                  <button
                    onClick={() => setFiltersOpen(false)}
                    className="lg:hidden p-1 text-muted hover:text-text transition-colors"
                    aria-label="Close filters"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <Input
                  label="Search"
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    Category
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                    value={filters.category || ""}
                    onChange={(e) => handleFilterChange("category", e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    Material
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                    value={filters.material || ""}
                    onChange={(e) => handleFilterChange("material", e.target.value)}
                  >
                    <option value="">All Materials</option>
                    {materials.map((material) => (
                      <option key={material.id} value={material.slug || material.name.toLowerCase()}>
                        {material.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    Color
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                    value={filters.color || ""}
                    onChange={(e) => handleFilterChange("color", e.target.value)}
                  >
                    <option value="">All Colors</option>
                    {colors.map((color) => (
                      <option key={color.id} value={color.slug || color.name.toLowerCase()}>
                        {color.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="Min Price"
                    type="number"
                    placeholder="0"
                    value={filters.min_price || ""}
                    onChange={(e) =>
                      handleFilterChange(
                        "min_price",
                        e.target.value ? e.target.value : ""
                      )
                    }
                  />
                  <Input
                    label="Max Price"
                    type="number"
                    placeholder="1000"
                    value={filters.max_price || ""}
                    onChange={(e) =>
                      handleFilterChange(
                        "max_price",
                        e.target.value ? e.target.value : ""
                      )
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    Sort By
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                    value={filters.sort || ""}
                    onChange={(e) => handleFilterChange("sort", e.target.value)}
                  >
                    <option value="">Default</option>
                    <option value="price">Price: Low to High</option>
                    <option value="-price">Price: High to Low</option>
                    <option value="-created_at">Newest First</option>
                  </select>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setFilters({});
                    setSearchTerm("");
                    fetchProducts(1);
                  }}
                >
                  Clear Filters
                </Button>
              </Card>
            </aside>

            {/* Products Grid */}
            <div className="lg:col-span-3">
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="bg-border animate-pulse rounded-lg h-96"
                    />
                  ))}
                </div>
              ) : products.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination.count > 12 && (
                    <div className="mt-8 flex justify-center items-center space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => handlePageChange(pagination.currentPage - 1)}
                        disabled={!pagination.previous}
                      >
                        Previous
                      </Button>
                      <span className="text-muted">
                        Page {pagination.currentPage} of{" "}
                        {Math.ceil(pagination.count / 12)}
                      </span>
                      <Button
                        variant="outline"
                        onClick={() => handlePageChange(pagination.currentPage + 1)}
                        disabled={!pagination.next}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted text-lg">No products found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

