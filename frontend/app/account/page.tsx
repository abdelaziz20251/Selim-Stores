"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAuthStore } from "@/stores/authStore";
import { ordersAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface Order {
  id: number;
  status: string;
  total_amount: string;
  created_at: string;
  items: Array<{
    product: {
      name: string;
      slug: string;
    };
    quantity: number;
    unit_price: string;
  }>;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, isAuthenticated, fetchUser, updateProfile } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    first_name: "",
    last_name: "",
    phone: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/account");
      return;
    }
    fetchUser();
    loadOrders();
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email ?? "",
        first_name: user.first_name ?? "",
        last_name: user.last_name ?? "",
        phone: user.phone ?? "",
      });
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      const response = await ordersAPI.list();
      setOrders(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to load orders", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "success" | "warning" | "danger"> = {
      pending: "warning",
      paid: "default",
      shipped: "success",
      delivered: "success",
      cancelled: "danger",
    };
    return variants[status] || "default";
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile(formData);
      setIsEditing(false);
    } catch (error) {
      // Error handled by store
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        email: user.email || "",
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        phone: user.phone || "",
      });
    }
    setIsEditing(false);
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-8 text-text">My Account</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-text">Profile</h2>
                  {!isEditing && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(true)}
                    >
                      Edit
                    </Button>
                  )}
                </div>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted mb-2">
                        <span className="font-semibold text-text">Username:</span> {user.username}
                      </p>
                      <p className="text-xs text-muted italic">Username cannot be changed</p>
                    </div>
                    <Input
                      label="Email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                    <Input
                      label="First Name"
                      type="text"
                      value={formData.first_name}
                      onChange={(e) =>
                        setFormData({ ...formData, first_name: e.target.value })
                      }
                    />
                    <Input
                      label="Last Name"
                      type="text"
                      value={formData.last_name}
                      onChange={(e) =>
                        setFormData({ ...formData, last_name: e.target.value })
                      }
                    />
                    <Input
                      label="Phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                    <div className="flex space-x-2 pt-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex-1"
                        style={{ background: "var(--grad-primary)" }}
                      >
                        {isSaving ? "Saving..." : "Save"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCancel}
                        disabled={isSaving}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p>
                      <span className="font-semibold text-text">Username:</span>{" "}
                      <span className="text-muted">{user.username}</span>
                    </p>
                    <p>
                      <span className="font-semibold text-text">Email:</span>{" "}
                      <span className="text-muted">{user.email}</span>
                    </p>
                    {(user.first_name || user.last_name) && (
                      <p>
                        <span className="font-semibold text-text">Name:</span>{" "}
                        <span className="text-muted">
                          {user.first_name} {user.last_name}
                        </span>
                      </p>
                    )}
                    {user.phone && (
                      <p>
                        <span className="font-semibold text-text">Phone:</span>{" "}
                        <span className="text-muted">{user.phone}</span>
                      </p>
                    )}
                  </div>
                )}
              </Card>
            </div>

            <div className="lg:col-span-2">
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4 text-text">Order History</h2>
                {isLoading ? (
                  <div className="text-center py-8">
                    <p className="text-muted">Loading orders...</p>
                  </div>
                ) : orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <Link
                        key={order.id}
                        href={`/orders/${order.id}`}
                        className="block border border-border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="font-semibold text-text">Order #{order.id}</p>
                            <p className="text-sm text-muted">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg text-accent">
                              {formatPrice(parseFloat(order.total_amount))}
                            </p>
                            <Badge variant={getStatusBadge(order.status)}>
                              {order.status}
                            </Badge>
                          </div>
                        </div>
                        <div className="mt-2 pt-2 border-t border-border">
                          <p className="text-sm text-muted">
                            {order.items.length} item(s)
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted">No orders yet</p>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

