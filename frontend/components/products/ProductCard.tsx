"use client";

import Link from "next/link";
import Image from "next/image";
import { Product } from "@/stores/productStore";
import { formatPrice } from "@/lib/utils";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useCartStore } from "@/stores/cartStore";
import { useFavoriteStore } from "@/stores/favoriteStore";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore();
  const { toggleFavorite, isFavorite } = useFavoriteStore();
  const price = parseFloat(product.current_price);
  const originalPrice = product.sale_price
    ? parseFloat(product.price)
    : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: price,
      sale_price: product.sale_price ? parseFloat(product.sale_price) : undefined,
      primary_image: product.primary_image,
      stock_quantity: product.stock_quantity,
      material: product.material,
      color: product.color,
    });
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product);
  };

  return (
    <Link href={`/products/${product.slug}`}>
      <Card className="group overflow-hidden hover:shadow-card-hover transition-all duration-200">
        <div className="relative aspect-square bg-bg flex items-center justify-center">
          <button
            type="button"
            onClick={handleToggleFavorite}
            className="absolute top-2 left-2 z-10 rounded-full bg-surface/80 p-1.5 shadow-sm hover:bg-surface2 transition-colors"
            aria-label={isFavorite(product.id) ? "Remove from favorites" : "Add to favorites"}
          >
            <svg
              className={`w-5 h-5 ${isFavorite(product.id) ? "text-danger" : "text-muted"}`}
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
          {product.primary_image ? (
            <Image
              src={product.primary_image}
              alt={product.name}
              fill
              className="object-contain group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted">
              No Image
            </div>
          )}
          {product.is_on_sale && (
            <div className="absolute top-2 right-2">
              <Badge variant="danger">Sale</Badge>
            </div>
          )}
        </div>
        <div className="p-5">
          <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-text transition-colors text-text">
            {product.name}
          </h3>
          {product.category && (
            <p className="text-sm text-muted mb-3">{product.category.name}</p>
          )}
          
          {/* Product Details */}
          <div className="space-y-2 mb-3">
            {product.material && (
              <div className="flex items-center text-sm">
                <span className="font-medium text-text mr-2">Material:</span>
                <span className="text-muted capitalize">{product.material}</span>
              </div>
            )}
            {product.color && (
              <div className="flex items-center text-sm">
                <span className="font-medium text-text mr-2">Color:</span>
                <span className="text-muted capitalize">{product.color}</span>
              </div>
            )}
            <div className="flex items-center text-sm">
              <span className="font-medium text-text mr-2">Stock:</span>
              <span className={product.stock_quantity > 0 ? "text-success font-semibold" : "text-danger font-semibold"}>
                {product.stock_quantity > 0 ? `${product.stock_quantity} available` : "Out of Stock"}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-accent">{formatPrice(price)}</span>
              {originalPrice && (
                <span className="text-sm text-muted line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Add to Cart Button */}
          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={handleAddToCart}
            disabled={product.stock_quantity === 0}
            style={{ background: "var(--grad-primary)" }}
          >
            {product.stock_quantity > 0 ? "Add to Cart" : "Out of Stock"}
          </Button>
        </div>
      </Card>
    </Link>
  );
}

