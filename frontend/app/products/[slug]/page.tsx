"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { useProductStore } from "@/stores/productStore";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";
import { adminAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";
import Input from "@/components/ui/Input";
import { useFavoriteStore } from "@/stores/favoriteStore";
import ProductReviews from "@/components/products/ProductReviews";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { getProductBySlug } = useProductStore();
  const { addItem } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const { toggleFavorite, isFavorite } = useFavoriteStore();
  const [product, setProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [showImageManager, setShowImageManager] = useState(false);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);

  useEffect(() => {
    async function loadProduct() {
      setIsLoading(true);
      const data = await getProductBySlug(slug);
      setProduct(data);
      if (data?.images?.[0]) {
        setSelectedImage(data.images[0].image_url);
      } else if (data?.primary_image) {
        setSelectedImage(data.primary_image);
      }
      setIsLoading(false);
    }
    if (slug) {
      loadProduct();
    }
  }, [slug, getProductBySlug]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: parseFloat(product.current_price),
      sale_price: product.sale_price ? parseFloat(product.sale_price) : undefined,
      primary_image: product.primary_image,
      stock_quantity: product.stock_quantity,
      material: product.material,
      color: product.color,
    });
  };

  const handleToggleFavorite = () => {
    if (!product) return;
    toggleFavorite(product);
  };

  const handleImageUpload = async () => {
    if (!product || newImages.length === 0) return;
    
    let successCount = 0;
    let failCount = 0;
    
    for (let i = 0; i < newImages.length; i++) {
      try {
        const imageData = new FormData();
        imageData.append("image", newImages[i]);
        imageData.append("is_primary", "false");
        await adminAPI.products.uploadImage(product.id, imageData);
        successCount++;
      } catch (error: any) {
        console.error(`Image ${i + 1} upload error:`, error);
        failCount++;
      }
    }
    
    if (successCount > 0) {
      toast.success(`${successCount} image(s) uploaded successfully${failCount > 0 ? `, ${failCount} failed` : ''}`);
      // Reload product to show new images
      const data = await getProductBySlug(slug);
      setProduct(data);
      setNewImages([]);
      setNewImagePreviews([]);
      setShowImageManager(false);
    } else {
      toast.error("All image uploads failed");
    }
  };

  const handleNewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setNewImages(files);
      const previews: string[] = [];
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          previews.push(reader.result as string);
          if (previews.length === files.length) {
            setNewImagePreviews(previews);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="animate-pulse">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-border h-96 rounded-lg" />
                <div className="space-y-4">
                  <div className="bg-border h-8 w-3/4 rounded" />
                  <div className="bg-border h-4 w-1/2 rounded" />
                  <div className="bg-border h-6 w-1/4 rounded" />
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-2xl font-bold mb-4">Product not found</h1>
            <Button variant="outline" onClick={() => window.history.back()}>
              Go Back
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const price = parseFloat(product.current_price);
  const originalPrice = product.sale_price ? parseFloat(product.price) : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      {/* Hero Section */}
      <section className="py-12" style={{ background: "var(--grad-hero)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-2 text-text">{product.name}</h1>
            {product.category && (
              <p className="text-muted text-lg">{product.category.name}</p>
            )}
          </div>
        </div>
      </section>
      <main className="flex-grow py-12 bg-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Image Gallery */}
            <div>
              <Card className="overflow-hidden p-0">
                <div className="relative aspect-square bg-bg flex items-center justify-center">
                  {selectedImage ? (
                    <Image
                      src={selectedImage}
                      alt={product.name}
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted">
                      No Image
                    </div>
                  )}
                </div>
              </Card>
              {product.images && product.images.length > 0 && (
                <div className="grid grid-cols-4 gap-3 mt-4">
                  {product.images.map((img: any) => (
                    <div key={img.id} className="relative group">
                      <button
                        onClick={() => setSelectedImage(img.image_url)}
                        className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all w-full ${
                          selectedImage === img.image_url
                            ? "border-primary shadow-md"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <Image
                          src={img.image_url}
                          alt={img.alt_text || product.name}
                          fill
                          className="object-contain"
                          sizes="(max-width: 768px) 25vw, 12vw"
                        />
                      </button>
                      {img.is_primary && (
                        <span 
                          className="absolute top-1 left-1 text-text text-xs px-1.5 py-0.5 rounded font-semibold"
                          style={{ background: "var(--grad-accent)" }}
                        >
                          Primary
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
              
              {/* Admin Image Management */}
              {isAuthenticated && user?.is_staff && (
                <div className="mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowImageManager(!showImageManager)}
                    className="w-full"
                  >
                    {showImageManager ? "Hide" : "Manage Images"}
                  </Button>
                  
                  {showImageManager && (
                    <Card className="mt-4 p-4">
                      <h3 className="font-semibold text-text mb-3">Add More Images</h3>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleNewImageChange}
                        className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text mb-3"
                      />
                      {newImagePreviews.length > 0 && (
                        <div className="grid grid-cols-4 gap-2 mb-3">
                          {newImagePreviews.map((preview, index) => (
                            <div key={index} className="relative aspect-square">
                              <img
                                src={preview}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-full object-cover rounded-lg border border-border"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleImageUpload}
                        disabled={newImages.length === 0}
                        style={{ background: "var(--grad-primary)" }}
                        className="w-full"
                      >
                        Upload {newImages.length > 0 ? `${newImages.length} ` : ''}Image(s)
                      </Button>
                    </Card>
                  )}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <span className="text-4xl font-bold text-accent">{formatPrice(price)}</span>
                {originalPrice && (
                  <>
                    <span className="text-xl text-muted line-through">
                      {formatPrice(originalPrice)}
                    </span>
                    {product.is_on_sale && (
                      <Badge variant="danger">On Sale</Badge>
                    )}
                  </>
                )}
                </div>
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  className="rounded-full bg-surface p-2 shadow-sm hover:bg-surface2 transition-colors"
                  aria-label={isFavorite(product.id) ? "Remove from favorites" : "Add to favorites"}
                >
                  <svg
                    className={`w-6 h-6 ${isFavorite(product.id) ? "text-red-500" : "text-muted"}`}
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
              </div>

              <div className="mb-8">
                <p className="text-text whitespace-pre-line leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="space-y-4 mb-8">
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
                  <span
                    className={
                      product.stock_quantity > 0 ? "text-success" : "text-danger"
                    }
                  >
                    {product.stock_quantity > 0
                      ? `${product.stock_quantity} available`
                      : "Out of Stock"}
                  </span>
                </div>
              </div>

              {product.stock_quantity > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <label className="font-semibold text-text">Quantity:</label>
                    <input
                      type="number"
                      min="1"
                      max={product.stock_quantity}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, Math.min(product.stock_quantity, parseInt(e.target.value) || 1)))
                      }
                      className="w-20 px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                    />
                  </div>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={handleAddToCart}
                  >
                    Add to Cart
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="lg" className="w-full" disabled>
                  Out of Stock
                </Button>
              )}
            </div>
          </div>
          
          {/* Reviews Section */}
          {product && (
            <div className="mt-12">
              <ProductReviews productId={product.id} />
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

