"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import { useAuthStore } from "@/stores/authStore";
import { adminAPI } from "@/lib/api";
import toast from "react-hot-toast";

type TabType = "categories" | "materials" | "colors" | "store";

export default function AdminSettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, fetchUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabType>("categories");
  const [isLoading, setIsLoading] = useState(true);

  // Categories
  const [categories, setCategories] = useState<any[]>([]);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [categoryFormData, setCategoryFormData] = useState({ name: "", description: "" });

  // Materials
  const [materials, setMaterials] = useState<any[]>([]);
  const [showMaterialForm, setShowMaterialForm] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<any>(null);
  const [materialFormData, setMaterialFormData] = useState({ name: "", description: "" });

  // Colors
  const [colors, setColors] = useState<any[]>([]);
  const [showColorForm, setShowColorForm] = useState(false);
  const [editingColor, setEditingColor] = useState<any>(null);
  const [colorFormData, setColorFormData] = useState({ name: "", hex_code: "" });

  // Store Settings
  const [settings, setSettings] = useState<any>(null);
  const [settingsFormData, setSettingsFormData] = useState({ shipping_fee: "", tax_rate: "" });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/admin/settings");
      return;
    }
    fetchUser().then(() => {
      if (!user?.is_staff) {
        router.push("/");
        return;
      }
      loadAllData();
    });
  }, [isAuthenticated, router]);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadCategories(),
        loadMaterials(),
        loadColors(),
        loadSettings(),
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Categories
  const loadCategories = async () => {
    try {
      const response = await adminAPI.categories.list();
      setCategories(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to load categories", error);
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await adminAPI.categories.update(editingCategory.id, categoryFormData);
        toast.success("Category updated successfully");
      } else {
        await adminAPI.categories.create(categoryFormData);
        toast.success("Category created successfully");
      }
      setShowCategoryForm(false);
      setEditingCategory(null);
      setCategoryFormData({ name: "", description: "" });
      loadCategories();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.detail || 
                          error.response?.data?.error ||
                          (typeof error.response?.data === 'string' ? error.response.data : null) ||
                          error.message || 
                          "Failed to save category";
      toast.error(errorMessage);
      console.error("Category error:", error.response?.data || error);
    }
  };

  const handleCategoryEdit = (category: any) => {
    setEditingCategory(category);
    setCategoryFormData({ name: category.name, description: category.description || "" });
    setShowCategoryForm(true);
  };

  const handleCategoryDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      await adminAPI.categories.delete(id);
      toast.success("Category deleted successfully");
      loadCategories();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.detail || 
                          error.response?.data?.error ||
                          error.message || 
                          "Failed to delete category";
      toast.error(errorMessage);
      console.error("Category delete error:", error.response?.data || error);
    }
  };

  // Materials
  const loadMaterials = async () => {
    try {
      const response = await adminAPI.materials.list();
      setMaterials(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to load materials", error);
    }
  };

  const handleMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMaterial) {
        await adminAPI.materials.update(editingMaterial.id, materialFormData);
        toast.success("Material updated successfully");
      } else {
        await adminAPI.materials.create(materialFormData);
        toast.success("Material created successfully");
      }
      setShowMaterialForm(false);
      setEditingMaterial(null);
      setMaterialFormData({ name: "", description: "" });
      loadMaterials();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.detail || 
                          error.response?.data?.error ||
                          (typeof error.response?.data === 'string' ? error.response.data : null) ||
                          error.message || 
                          "Failed to save material";
      toast.error(errorMessage);
      console.error("Material error:", error.response?.data || error);
    }
  };

  const handleMaterialEdit = (material: any) => {
    setEditingMaterial(material);
    setMaterialFormData({ name: material.name, description: material.description || "" });
    setShowMaterialForm(true);
  };

  const handleMaterialDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this material?")) return;
    try {
      await adminAPI.materials.delete(id);
      toast.success("Material deleted successfully");
      loadMaterials();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.detail || 
                          error.response?.data?.error ||
                          error.message || 
                          "Failed to delete material";
      toast.error(errorMessage);
      console.error("Material delete error:", error.response?.data || error);
    }
  };

  // Colors
  const loadColors = async () => {
    try {
      const response = await adminAPI.colors.list();
      setColors(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to load colors", error);
    }
  };

  const handleColorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingColor) {
        await adminAPI.colors.update(editingColor.id, colorFormData);
        toast.success("Color updated successfully");
      } else {
        await adminAPI.colors.create(colorFormData);
        toast.success("Color created successfully");
      }
      setShowColorForm(false);
      setEditingColor(null);
      setColorFormData({ name: "", hex_code: "" });
      loadColors();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.detail || 
                          error.response?.data?.error ||
                          (typeof error.response?.data === 'string' ? error.response.data : null) ||
                          error.message || 
                          "Failed to save color";
      toast.error(errorMessage);
      console.error("Color error:", error.response?.data || error);
    }
  };

  const handleColorEdit = (color: any) => {
    setEditingColor(color);
    setColorFormData({ name: color.name, hex_code: color.hex_code || "" });
    setShowColorForm(true);
  };

  const handleColorDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this color?")) return;
    try {
      await adminAPI.colors.delete(id);
      toast.success("Color deleted successfully");
      loadColors();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.detail || 
                          error.response?.data?.error ||
                          error.message || 
                          "Failed to delete color";
      toast.error(errorMessage);
      console.error("Color delete error:", error.response?.data || error);
    }
  };

  // Store Settings
  const loadSettings = async () => {
    try {
      const response = await adminAPI.settings.get();
      const settingsData = Array.isArray(response.data) ? response.data[0] : response.data;
      setSettings(settingsData);
      if (settingsData) {
        setSettingsFormData({
          shipping_fee: settingsData.shipping_fee || "0",
          tax_rate: settingsData.tax_rate || "0",
        });
      }
    } catch (error) {
      console.error("Failed to load settings", error);
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminAPI.settings.update({
        shipping_fee: parseFloat(settingsFormData.shipping_fee),
        tax_rate: parseFloat(settingsFormData.tax_rate),
      });
      toast.success("Store settings updated successfully");
      loadSettings();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.detail || 
                          error.response?.data?.error ||
                          (typeof error.response?.data === 'string' ? error.response.data : null) ||
                          error.message || 
                          "Failed to update settings";
      toast.error(errorMessage);
      console.error("Settings error:", error.response?.data || error);
    }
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
            <h1 className="text-3xl font-bold">Store Settings</h1>
            <Link href="/admin">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
          </div>

          {/* Tabs */}
          <div className="flex space-x-4 mb-6 border-b border-border">
            <button
              onClick={() => setActiveTab("categories")}
              className={`px-4 py-2 font-medium ${
                activeTab === "categories"
                  ? "border-b-2 border-accent text-accent"
                  : "text-muted hover:text-text"
              }`}
            >
              Categories
            </button>
            <button
              onClick={() => setActiveTab("materials")}
              className={`px-4 py-2 font-medium ${
                activeTab === "materials"
                  ? "border-b-2 border-accent text-accent"
                  : "text-muted hover:text-text"
              }`}
            >
              Materials
            </button>
            <button
              onClick={() => setActiveTab("colors")}
              className={`px-4 py-2 font-medium ${
                activeTab === "colors"
                  ? "border-b-2 border-accent text-accent"
                  : "text-muted hover:text-text"
              }`}
            >
              Colors
            </button>
            <button
              onClick={() => setActiveTab("store")}
              className={`px-4 py-2 font-medium ${
                activeTab === "store"
                  ? "border-b-2 border-accent text-accent"
                  : "text-muted hover:text-text"
              }`}
            >
              Store Settings
            </button>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted">Loading...</p>
            </div>
          ) : (
            <>
              {/* Categories Tab */}
              {activeTab === "categories" && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Categories</h2>
                    <Button
                      variant="primary"
                      onClick={() => {
                        setShowCategoryForm(true);
                        setEditingCategory(null);
                        setCategoryFormData({ name: "", description: "" });
                      }}
                    >
                      Add Category
                    </Button>
                  </div>

                  {showCategoryForm && (
                    <Card className="p-6 mb-6">
                      <h3 className="text-lg font-bold mb-4">
                        {editingCategory ? "Edit Category" : "Add Category"}
                      </h3>
                      <form onSubmit={handleCategorySubmit} className="space-y-4">
                        <Input
                          label="Name"
                          required
                          value={categoryFormData.name}
                          onChange={(e) =>
                            setCategoryFormData({ ...categoryFormData, name: e.target.value })
                          }
                        />
                        <div>
                          <label className="block text-sm font-medium text-text mb-2">
                            Description
                          </label>
                          <textarea
                            className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                            rows={3}
                            value={categoryFormData.description}
                            onChange={(e) =>
                              setCategoryFormData({
                                ...categoryFormData,
                                description: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="flex space-x-2">
                          <Button type="submit" variant="primary">
                            {editingCategory ? "Update" : "Create"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setShowCategoryForm(false);
                              setEditingCategory(null);
                              setCategoryFormData({ name: "", description: "" });
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    </Card>
                  )}

                  <div className="space-y-2">
                    {categories.map((category) => (
                      <Card key={category.id} className="p-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <h3 className="font-semibold">{category.name}</h3>
                            {category.description && (
                              <p className="text-sm text-muted mt-1">{category.description}</p>
                            )}
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCategoryEdit(category)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCategoryDelete(category.id)}
                              className="text-danger border-danger hover:bg-danger/10"
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Materials Tab */}
              {activeTab === "materials" && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Materials</h2>
                    <Button
                      variant="primary"
                      onClick={() => {
                        setShowMaterialForm(true);
                        setEditingMaterial(null);
                        setMaterialFormData({ name: "", description: "" });
                      }}
                    >
                      Add Material
                    </Button>
                  </div>

                  {showMaterialForm && (
                    <Card className="p-6 mb-6">
                      <h3 className="text-lg font-bold mb-4">
                        {editingMaterial ? "Edit Material" : "Add Material"}
                      </h3>
                      <form onSubmit={handleMaterialSubmit} className="space-y-4">
                        <Input
                          label="Name"
                          required
                          value={materialFormData.name}
                          onChange={(e) =>
                            setMaterialFormData({ ...materialFormData, name: e.target.value })
                          }
                        />
                        <div>
                          <label className="block text-sm font-medium text-text mb-2">
                            Description
                          </label>
                          <textarea
                            className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
                            rows={3}
                            value={materialFormData.description}
                            onChange={(e) =>
                              setMaterialFormData({
                                ...materialFormData,
                                description: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="flex space-x-2">
                          <Button type="submit" variant="primary">
                            {editingMaterial ? "Update" : "Create"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setShowMaterialForm(false);
                              setEditingMaterial(null);
                              setMaterialFormData({ name: "", description: "" });
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    </Card>
                  )}

                  <div className="space-y-2">
                    {materials.map((material) => (
                      <Card key={material.id} className="p-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <h3 className="font-semibold">{material.name}</h3>
                            {material.description && (
                              <p className="text-sm text-muted mt-1">{material.description}</p>
                            )}
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleMaterialEdit(material)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleMaterialDelete(material.id)}
                              className="text-danger border-danger hover:bg-danger/10"
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors Tab */}
              {activeTab === "colors" && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Colors</h2>
                    <Button
                      variant="primary"
                      onClick={() => {
                        setShowColorForm(true);
                        setEditingColor(null);
                        setColorFormData({ name: "", hex_code: "" });
                      }}
                    >
                      Add Color
                    </Button>
                  </div>

                  {showColorForm && (
                    <Card className="p-6 mb-6">
                      <h3 className="text-lg font-bold mb-4">
                        {editingColor ? "Edit Color" : "Add Color"}
                      </h3>
                      <form onSubmit={handleColorSubmit} className="space-y-4">
                        <Input
                          label="Name"
                          required
                          value={colorFormData.name}
                          onChange={(e) =>
                            setColorFormData({ ...colorFormData, name: e.target.value })
                          }
                        />
                        <Input
                          label="Hex Code (e.g., #FF0000)"
                          value={colorFormData.hex_code}
                          onChange={(e) =>
                            setColorFormData({ ...colorFormData, hex_code: e.target.value })
                          }
                          placeholder="#FF0000"
                        />
                        {colorFormData.hex_code && (
                          <div className="flex items-center space-x-2">
                            <div
                              className="w-12 h-12 rounded border border-border"
                              style={{ backgroundColor: colorFormData.hex_code }}
                            />
                            <span className="text-sm text-muted">Color Preview</span>
                          </div>
                        )}
                        <div className="flex space-x-2">
                          <Button type="submit" variant="primary">
                            {editingColor ? "Update" : "Create"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setShowColorForm(false);
                              setEditingColor(null);
                              setColorFormData({ name: "", hex_code: "" });
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    </Card>
                  )}

                  <div className="space-y-2">
                    {colors.map((color) => (
                      <Card key={color.id} className="p-4">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-3">
                            {color.hex_code && (
                              <div
                                className="w-10 h-10 rounded border border-border"
                                style={{ backgroundColor: color.hex_code }}
                              />
                            )}
                            <div>
                              <h3 className="font-semibold">{color.name}</h3>
                              {color.hex_code && (
                                <p className="text-sm text-muted">{color.hex_code}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleColorEdit(color)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleColorDelete(color.id)}
                              className="text-danger border-danger hover:bg-danger/10"
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Store Settings Tab */}
              {activeTab === "store" && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">Store Settings</h2>
                  <form onSubmit={handleSettingsSubmit} className="space-y-4 max-w-md">
                    <Input
                      label="Shipping Fee ($)"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={settingsFormData.shipping_fee}
                      onChange={(e) =>
                        setSettingsFormData({
                          ...settingsFormData,
                          shipping_fee: e.target.value,
                        })
                      }
                    />
                    <Input
                      label="Tax Rate (%)"
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      required
                      value={settingsFormData.tax_rate}
                      onChange={(e) =>
                        setSettingsFormData({
                          ...settingsFormData,
                          tax_rate: e.target.value,
                        })
                      }
                    />
                    <Button type="submit" variant="primary">
                      Update Settings
                    </Button>
                  </form>
                </Card>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

