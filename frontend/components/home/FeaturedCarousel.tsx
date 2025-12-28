"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { productsAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { useCartStore } from "@/stores/cartStore";
import { useFavoriteStore } from "@/stores/favoriteStore";
import type { Product } from "@/stores/productStore";

interface FeaturedProduct extends Product {
  primary_image?: string;
}

export default function FeaturedCarousel() {
  const [products, setProducts] = useState<FeaturedProduct[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const { addItem } = useCartStore();
  const { toggleFavorite, isFavorite } = useFavoriteStore();

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  const loadFeaturedProducts = async () => {
    try {
      setIsLoading(true);
      const response = await productsAPI.getFeatured();
      setProducts(response.data || []);
    } catch (error) {
      console.error("Failed to load featured products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (products.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % products.length);
    }, 5000); // Auto-rotate every 5 seconds

    return () => clearInterval(interval);
  }, [products.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % products.length);
  };

  const handleAddToCart = (product: FeaturedProduct) => {
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: parseFloat(product.price),
      sale_price: product.sale_price ? parseFloat(product.sale_price) : undefined,
      primary_image: product.primary_image,
      stock_quantity: product.stock_quantity,
      material: product.material,
      color: product.color,
    });
  };

  const handleToggleFavorite = (product: FeaturedProduct) => {
    toggleFavorite(product as Product);
  };

  if (isLoading) {
    return (
      <div className="w-full py-20" style={{ background: "var(--grad-hero)" }}>
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse h-96 flex items-center justify-center">
            <div className="text-muted text-xl">Loading featured products...</div>
          </div>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return null; // Don't show carousel if no featured products
  }

  return (
    <div className="relative w-full py-12 md:py-16" style={{ background: "var(--grad-hero)" }}>
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="relative">
          {/* Carousel Container */}
          <div className="overflow-hidden rounded-lg">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {products.map((product) => (
                <div
                  key={product.id}
                  className="min-w-full flex-shrink-0"
                >
                  <div className="bg-surface rounded-lg shadow-lg p-6 md:p-8 lg:p-12 mx-4 sm:mx-6 lg:mx-8">
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 lg:gap-12 max-w-7xl mx-auto">
                      {/* Product Image - Left Side */}
                      <div className="relative w-full md:w-80 lg:w-96 h-80 md:h-96 flex-shrink-0 bg-bg rounded-lg overflow-hidden">
                        {product.primary_image ? (
                          <Image
                            src={product.primary_image}
                            alt={product.name}
                            fill
                            className="object-contain"
                            sizes="(max-width: 768px) 100vw, 384px"
                            priority={currentIndex === products.indexOf(product)}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted">
                            No Image
                          </div>
                        )}
                        {product.is_on_sale && (
                          <div className="absolute top-4 right-4">
                            <Badge variant="danger">Sale</Badge>
                          </div>
                        )}
                      </div>

                      {/* Product Details - Right Side */}
                      <div className="flex-1 flex flex-col justify-between w-full">
                        <div>
                          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-text">
                            {product.name}
                          </h2>
                          
                          {product.description && (
                            <p className="text-muted text-lg mb-6 line-clamp-3">
                              {product.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-4 mb-6">
                            {product.material && (
                              <div className="text-text">
                                <span className="font-semibold">Material: </span>
                                <span className="capitalize">{product.material}</span>
                              </div>
                            )}
                            {product.color && (
                              <div className="text-text">
                                <span className="font-semibold">Color: </span>
                                <span className="capitalize">{product.color}</span>
                              </div>
                            )}
                            <div className="text-text">
                              <span className="font-semibold">Stock: </span>
                              <span className={product.stock_quantity > 0 ? "text-success" : "text-danger"}>
                                {product.stock_quantity > 0 ? `${product.stock_quantity} available` : "Out of Stock"}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 mb-8">
                            <span className="text-3xl md:text-4xl font-bold text-accent">
                              {formatPrice(parseFloat(product.current_price))}
                            </span>
                            {product.sale_price && (
                              <span className="text-xl md:text-2xl text-muted line-through">
                                {formatPrice(parseFloat(product.price))}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                          {product.stock_quantity > 0 ? (
                            <Button
                              variant="primary"
                              size="lg"
                              onClick={() => handleAddToCart(product)}
                              className="flex-1"
                              style={{ background: "var(--grad-primary)" }}
                            >
                              Add to Cart
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="lg"
                              disabled
                              className="flex-1"
                            >
                              Out of Stock
                            </Button>
                          )}
                          
                          <button
                            type="button"
                            onClick={() => handleToggleFavorite(product)}
                            className="rounded-lg bg-surface border border-border p-4 shadow-sm hover:bg-surface2 transition-colors flex-shrink-0 text-text"
                            aria-label={isFavorite(product.id) ? "Remove from favorites" : "Add to favorites"}
                          >
                            <svg
                              className={`w-6 h-6 ${isFavorite(product.id) ? "text-danger" : "text-muted"}`}
                              viewBox="0 0 24 24"
                              fill={isFavorite(product.id) ? "currentColor" : "none"}
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                          </button>

                          <Link href={`/products/${product.slug}`} className="flex-1">
                            <Button
                              variant="outline"
                              size="lg"
                              className="w-full"
                            >
                              View Details
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Arrows */}
          {products.length > 1 && (
            <>
              <button
                onClick={goToPrevious}
                className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 bg-surface border border-border rounded-full p-3 shadow-lg hover:bg-surface2 transition-colors z-20"
                aria-label="Previous product"
              >
                <svg
                  className="w-6 h-6 text-text"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
              <button
                onClick={goToNext}
                className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 bg-surface border border-border rounded-full p-3 shadow-lg hover:bg-surface2 transition-colors z-20"
                aria-label="Next product"
              >
                <svg
                  className="w-6 h-6 text-text"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </>
          )}

          {/* Dots Indicator */}
          {products.length > 1 && (
            <div className="flex justify-center mt-8 space-x-2">
              {products.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentIndex
                      ? "bg-primary w-8"
                      : "bg-border w-2 hover:bg-primary/50"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

