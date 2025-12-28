"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { useAuthStore } from "@/stores/authStore";
import { adminAPI, productsAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

export default function AdminProductsPage() {
  const router = useRouter();
  const { user, isAuthenticated, fetchUser } = useAuthStore();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    sale_price: "",
    category_id: "",
    material_id: "",
    color_id: "",
    stock_quantity: "",
    is_active: true,
    is_featured: false,
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<any[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<number[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/admin/products");
      return;
    }
    fetchUser().then(() => {
      if (!user?.is_staff) {
        router.push("/");
        return;
      }
      loadProducts();
      loadCategories();
      loadMaterials();
      loadColors();
    });
  }, [isAuthenticated, router]);

  const loadProducts = async () => {
    try {
      const response = await adminAPI.products.list();
      setProducts(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to load products", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await productsAPI.getCategories();
      setCategories(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to load categories", error);
    }
  };

  const loadMaterials = async () => {
    try {
      const response = await adminAPI.materials.list();
      setMaterials(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to load materials", error);
    }
  };

  const loadColors = async () => {
    try {
      const response = await adminAPI.colors.list();
      setColors(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to load colors", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        const value = formData[key as keyof typeof formData];
        if (value !== "" && value !== null && value !== undefined) {
          // Handle boolean values correctly
          if (typeof value === 'boolean') {
            data.append(key, value ? 'true' : 'false');
          } else {
            data.append(key, value.toString());
          }
        }
      });

      let productId: number;
      if (editingProduct) {
        await adminAPI.products.update(editingProduct.id, data);
        productId = editingProduct.id;
        toast.success("Product updated successfully");
      } else {
        const response = await adminAPI.products.create(data);
        productId = response.data.id;
        toast.success("Product created successfully");
      }

      // Delete images marked for deletion
      if (imagesToDelete.length > 0 && productId) {
        let deleteSuccessCount = 0;
        let deleteFailCount = 0;
        
        for (const imageId of imagesToDelete) {
          try {
            await adminAPI.products.deleteImage(productId, imageId);
            deleteSuccessCount++;
          } catch (error: any) {
            console.error(`Image ${imageId} delete error:`, error);
            deleteFailCount++;
          }
        }
        
        if (deleteSuccessCount > 0) {
          toast.success(`${deleteSuccessCount} image(s) deleted successfully${deleteFailCount > 0 ? `, ${deleteFailCount} failed` : ''}`);
        }
      }

      // Upload new images if provided
      if (imageFiles.length > 0 && productId) {
        let successCount = 0;
        let failCount = 0;
        
        for (let i = 0; i < imageFiles.length; i++) {
          try {
            const imageData = new FormData();
            imageData.append("image", imageFiles[i]);
            // Only set as primary if there are no existing images or if it's the first new image and no existing primary
            const hasExistingPrimary = existingImages.some(img => img.is_primary && !imagesToDelete.includes(img.id));
            imageData.append("is_primary", (i === 0 && !hasExistingPrimary) ? "true" : "false");
            await adminAPI.products.uploadImage(productId, imageData);
            successCount++;
          } catch (error: any) {
            console.error(`Image ${i + 1} upload error:`, error);
            failCount++;
          }
        }
        
        if (successCount > 0) {
          toast.success(`${successCount} image(s) uploaded successfully${failCount > 0 ? `, ${failCount} failed` : ''}`);
        } else {
          toast.error("All image uploads failed");
        }
      }

      setShowForm(false);
      setEditingProduct(null);
      resetForm();
      setImageFiles([]);
      setImagePreviews([]);
      setExistingImages([]);
      setImagesToDelete([]);
      loadProducts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save product");
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      sale_price: product.sale_price || "",
      category_id: product.category?.id || "",
      material_id: product.material_obj?.id || product.material_id || "",
      color_id: product.color_obj?.id || product.color_id || "",
      stock_quantity: product.stock_quantity || "",
      is_active: product.is_active ?? true,
      is_featured: product.is_featured ?? false,
    });
    // Load existing images
    setExistingImages(product.images || []);
    setImagePreviews([]);
    setImageFiles([]);
    setImagesToDelete([]);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await adminAPI.products.delete(id);
      toast.success("Product deleted successfully");
      loadProducts();
    } catch (error: any) {
      console.error("Delete error:", error);
      console.error("Error response:", error.response?.data);
      
      // Extract error message - prioritize message over detail
      let errorMessage = "Failed to delete product";
      if (error.response?.data) {
        const errors = error.response.data;
        // Prioritize message field (more user-friendly)
        if (errors.message) {
          errorMessage = errors.message;
        } else if (errors.detail) {
          errorMessage = errors.detail;
        } else if (typeof errors === "string") {
          errorMessage = errors;
        } else if (errors.non_field_errors) {
          errorMessage = Array.isArray(errors.non_field_errors) 
            ? errors.non_field_errors.join(", ")
            : errors.non_field_errors;
        } else {
          // Try to extract any error message
          const errorKeys = Object.keys(errors);
          if (errorKeys.length > 0) {
            const firstError = errors[errorKeys[0]];
            errorMessage = Array.isArray(firstError) 
              ? `${errorKeys[0]}: ${firstError.join(", ")}`
              : `${errorKeys[0]}: ${firstError}`;
          }
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage, { duration: 5000 }); // Show for 5 seconds for longer messages
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      sale_price: "",
      category_id: "",
      material_id: "",
      color_id: "",
      stock_quantity: "",
      is_active: true,
      is_featured: false,
    });
    setImageFiles([]);
    setImagePreviews([]);
    setExistingImages([]);
    setImagesToDelete([]);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setImageFiles(files);
      const previews: string[] = [];
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          previews.push(reader.result as string);
          if (previews.length === files.length) {
            setImagePreviews(previews);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImagePreview = (index: number) => {
    setImageFiles(imageFiles.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const removeExistingImage = (imageId: number) => {
    setImagesToDelete([...imagesToDelete, imageId]);
    setExistingImages(existingImages.filter(img => img.id !== imageId));
  };

  if (!isAuthenticated || !user?.is_staff) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Manage Products</h1>
            <div className="flex space-x-4">
              <Link href="/admin">
                <Button variant="outline">Back to Dashboard</Button>
              </Link>
              {showForm ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingProduct(null);
                    resetForm();
                  }}
                  className="border-primary text-primary hover:bg-surface2"
                >
                  Cancel
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => setShowForm(true)}
                  style={{ background: "var(--grad-primary)" }}
                >
                  Add Product
                </Button>
              )}
            </div>
          </div>

          {showForm && (
            <Card className="p-6 mb-8">
              <h2 className="text-xl font-bold mb-4">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Name"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                  <Input
                    label="Price"
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                  />
                  <Input
                    label="Sale Price (Optional)"
                    type="number"
                    step="0.01"
                    value={formData.sale_price}
                    onChange={(e) =>
                      setFormData({ ...formData, sale_price: e.target.value })
                    }
                  />
                  <Input
                    label="Stock Quantity"
                    type="number"
                    required
                    value={formData.stock_quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        stock_quantity: e.target.value,
                      })
                    }
                  />
                  <div>
                    <label className="block text-sm font-medium text-text mb-2">
                      Category
                    </label>
                    <select
                      className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                      value={formData.category_id}
                      onChange={(e) =>
                        setFormData({ ...formData, category_id: e.target.value })
                      }
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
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
                      value={formData.material_id}
                      onChange={(e) =>
                        setFormData({ ...formData, material_id: e.target.value })
                      }
                    >
                      <option value="">Select Material</option>
                      {materials.map((material) => (
                        <option key={material.id} value={material.id}>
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
                      value={formData.color_id}
                      onChange={(e) =>
                        setFormData({ ...formData, color_id: e.target.value })
                      }
                    >
                      <option value="">Select Color</option>
                      {colors.map((color) => (
                        <option key={color.id} value={color.id}>
                          {color.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            is_active: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-primary focus:ring-accent"
                      />
                      <span className="text-sm font-medium text-text">
                        Active
                      </span>
                    </label>
                  </div>
                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.is_featured}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            is_featured: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-primary focus:ring-accent"
                      />
                      <span className="text-sm font-medium text-text">
                        Featured (Show in homepage carousel)
                      </span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    Description
                  </label>
                  <textarea
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                    rows={4}
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    Product Images
                  </label>
                  
                  {/* Existing Images */}
                  {existingImages.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-muted mb-2">Existing Images:</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {existingImages.map((image) => (
                          <div key={image.id} className="relative group">
                            <img
                              src={image.image_url || image.image}
                              alt={image.alt_text || "Product image"}
                              className="w-full aspect-square object-cover rounded-lg border border-border"
                            />
                            {image.is_primary && (
                              <span className="absolute top-1 left-1 bg-accent text-text text-xs px-2 py-0.5 rounded font-semibold">
                                Primary
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => removeExistingImage(image.id)}
                              className="absolute top-1 right-1 bg-danger text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                              title="Remove image"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Add New Images */}
                  <div>
                    <p className="text-sm text-muted mb-2">
                      {existingImages.length > 0 ? "Add New Images:" : "Add Images:"}
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                    />
                    <p className="text-xs text-muted mt-1">
                      Select multiple images. The first image will be set as primary if no primary exists.
                    </p>
                    {imagePreviews.length > 0 && (
                      <div className="mt-4 grid grid-cols-4 gap-3">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={preview}
                              alt={`Preview ${index + 1}`}
                              className="w-full aspect-square object-cover rounded-lg border border-border"
                            />
                            {index === 0 && existingImages.filter(img => img.is_primary && !imagesToDelete.includes(img.id)).length === 0 && (
                              <span className="absolute top-1 left-1 bg-accent text-text text-xs px-2 py-0.5 rounded font-semibold">
                                Primary
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => removeImagePreview(index)}
                              className="absolute top-1 right-1 bg-danger text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                              title="Remove preview"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <Button type="submit" variant="primary">
                  {editingProduct ? "Update Product" : "Create Product"}
                </Button>
              </form>
            </Card>
          )}

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted">Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted text-lg">No products found</p>
              <p className="text-muted text-sm mt-2">Click "Add Product" to create your first product</p>
            </div>
          ) : (
            <div className="space-y-4">
              {products.map((product) => (
                <Card key={product.id} className="p-6">
                  <div className="flex items-start gap-6">
                    {product.primary_image && (
                      <img
                        src={product.primary_image}
                        alt={product.name}
                        className="w-24 h-24 object-cover rounded-lg border border-border"
                      />
                    )}
                    <div className="flex-grow">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-text">{product.name}</h3>
                        {product.is_featured && (
                          <Badge variant="default" className="bg-yellow-500 text-white">
                            Featured
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted text-sm mt-1">
                        {product.category?.name || "No category"}
                      </p>
                      <p className="text-accent font-bold text-xl mt-2">
                        {formatPrice(parseFloat(product.current_price))}
                        {product.is_on_sale && (
                          <span className="text-muted line-through ml-2 text-base">
                            {formatPrice(parseFloat(product.price))}
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-muted mt-1">
                        Stock: {product.stock_quantity} | Status:{" "}
                        <span className={product.is_active ? "text-success" : "text-danger"}>
                          {product.is_active ? "Active" : "Inactive"}
                        </span>
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(product.id)}
                        className="text-danger border-danger hover:bg-danger/10 hover:border-danger"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

