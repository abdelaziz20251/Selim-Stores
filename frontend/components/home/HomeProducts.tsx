"use client";

import { useEffect } from "react";
import ProductCard from "@/components/products/ProductCard";
import { useProductStore } from "@/stores/productStore";

export default function HomeProducts() {
  const { products, fetchProducts, isLoading, error } = useProductStore();

  useEffect(() => {
    fetchProducts(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const featuredProducts = products.slice(0, 6);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-border animate-pulse rounded-lg h-96" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-danger">Error loading products: {error}</p>
        <p className="text-muted text-sm mt-2">Make sure the backend is running at http://localhost:8000</p>
      </div>
    );
  }

  if (!isLoading && featuredProducts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted">No products available</p>
        <p className="text-muted/70 text-sm mt-2">Check browser console for API errors</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {featuredProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

