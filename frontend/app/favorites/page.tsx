"use client";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ProductCard from "@/components/products/ProductCard";
import { useFavoriteStore } from "@/stores/favoriteStore";

export default function FavoritesPage() {
  const { items, clearFavorites } = useFavoriteStore();

  const hasFavorites = items.length > 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-8 bg-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl md:text-4xl font-bold text-text">
              My Favorites
            </h1>
            {hasFavorites && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFavorites}
              >
                Clear All
              </Button>
            )}
          </div>

          {!hasFavorites ? (
            <Card className="p-8 text-center">
              <p className="text-text mb-2">You don&apos;t have any favorite products yet.</p>
              <p className="text-muted text-sm">
                Tap the heart icon on a product to add it to your favorites.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}


