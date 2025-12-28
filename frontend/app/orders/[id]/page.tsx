"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/stores/authStore";
import { ordersAPI, adminAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

interface OrderItem {
  id: number;
  product: {
    id: number;
    name: string;
    slug: string;
    primary_image?: string;
  };
  quantity: number;
  unit_price: string;
  subtotal: string;
}

interface Order {
  id: number;
  user?: { username: string; email: string };
  user_email?: string;
  status: string;
  total_amount: string;
  full_name: string;
  phone: string;
  city: string;
  address_line1: string;
  address_line2?: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const { user, isAuthenticated, fetchUser } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/orders/${orderId}`);
      return;
    }
    fetchUser().then(() => {
      if (user?.is_staff) {
        setIsAdmin(true);
      }
      loadOrder();
    });
  }, [isAuthenticated, orderId, router]);

  const loadOrder = async () => {
    try {
      setIsLoading(true);
      const response = await ordersAPI.getById(parseInt(orderId));
      const orderData = response.data;
      
      // Check if user has permission to view this order
      const orderUserId = typeof orderData.user === 'object' ? orderData.user.id : orderData.user;
      if (!user?.is_staff && orderUserId !== user?.id) {
        toast.error("You don't have permission to view this order");
        router.push("/account");
        return;
      }
      
      setOrder(orderData);
    } catch (error: any) {
      console.error("Failed to load order:", error);
      toast.error("Failed to load order details");
      router.push(isAdmin ? "/admin/orders" : "/account");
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

  const handleDownloadInvoice = async () => {
    try {
      const response = await ordersAPI.downloadInvoice(parseInt(orderId));
      
      // With responseType: 'blob', response.data is already a Blob
      // Check content type to ensure it's a PDF
      const contentType = response.headers['content-type'] || '';
      if (!contentType.includes('application/pdf')) {
        // If not PDF, might be an error - try to read as text
        const text = await response.data.text();
        try {
          const errorData = JSON.parse(text);
          toast.error(errorData.error || "Failed to download invoice");
        } catch {
          toast.error("Failed to download invoice - invalid response");
        }
        return;
      }
      
      // Create download link
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice_${orderId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Invoice downloaded successfully");
    } catch (error: any) {
      // Check if this is a network error but download might have succeeded
      // (browser sometimes closes connection after initiating download)
      if (error.message === 'Network Error' && !error.response) {
        // Check if download was actually triggered by checking if blob was received
        // If it's just a network error without response, the download might have succeeded
        // Don't show error to user if download prompt appeared
        console.warn("Network error during download, but file may have downloaded successfully");
        return;
      }
      
      console.error("Failed to download invoice:", error);
      
      // If error response is a blob, try to parse it as JSON
      if (error.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const errorData = JSON.parse(text);
          toast.error(errorData.error || "Failed to download invoice");
        } catch {
          toast.error("Failed to download invoice");
        }
      } else if (error.response?.data) {
        toast.error(error.response.data.error || "Failed to download invoice");
      } else if (error.message !== 'Network Error') {
        // Only show error if it's not a network error (which might be false positive)
        toast.error(error.message || "Failed to download invoice");
      }
    }
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center py-12">
              <p className="text-muted">Loading order details...</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center py-12">
              <p className="text-muted">Order not found</p>
              <Link href={isAdmin ? "/admin/orders" : "/account"}>
                <Button variant="outline" className="mt-4">
                  Go Back
                </Button>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link href={isAdmin ? "/admin/orders" : "/account"}>
              <Button variant="outline" size="sm">
                ← Back to {isAdmin ? "Orders" : "Account"}
              </Button>
            </Link>
          </div>

          <div className="mb-8 flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-text">Order Details</h1>
              <p className="text-muted mt-2">Order #{order.id}</p>
            </div>
            <Button
              variant="primary"
              onClick={handleDownloadInvoice}
              className="flex items-center gap-2"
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
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Download Invoice
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Order Items - Main Content */}
            <div className="lg:col-span-2">
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-6 text-text">Order Items</h2>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-4 p-4 border border-border rounded-lg hover:bg-surface transition-colors"
                    >
                      {/* Product Image */}
                      <Link href={`/products/${item.product.slug}`} className="flex-shrink-0">
                        <div className="relative w-24 h-24 md:w-32 md:h-32 bg-bg rounded-lg overflow-hidden">
                          {item.product.primary_image ? (
                            <Image
                              src={item.product.primary_image}
                              alt={item.product.name}
                              fill
                              className="object-contain"
                              sizes="(max-width: 768px) 96px, 128px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted text-xs">
                              No Image
                            </div>
                          )}
                        </div>
                      </Link>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${item.product.slug}`}>
                          <h3 className="font-semibold text-lg text-text hover:text-primary transition-colors mb-2">
                            {item.product.name}
                          </h3>
                        </Link>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
                          <span>Quantity: <span className="font-semibold text-text">{item.quantity}</span></span>
                          <span>Unit Price: <span className="font-semibold text-text">{formatPrice(parseFloat(item.unit_price))}</span></span>
                        </div>
                      </div>

                      {/* Subtotal */}
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-lg text-accent">
                          {formatPrice(parseFloat(item.subtotal))}
                        </p>
                        <p className="text-xs text-muted mt-1">Subtotal</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Total */}
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-semibold text-text">Total Amount:</span>
                    <span className="text-2xl font-bold text-accent">
                      {formatPrice(parseFloat(order.total_amount))}
                    </span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Order Information - Sidebar */}
            <div className="space-y-6">
              {/* Order Status */}
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4 text-text">Order Status</h2>
                <div className="space-y-3">
                  <div>
                    <Badge variant={getStatusBadge(order.status)} className="text-base px-4 py-2">
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted">
                    <p>Ordered: {new Date(order.created_at).toLocaleString()}</p>
                    {order.updated_at !== order.created_at && (
                      <p className="mt-1">Updated: {new Date(order.updated_at).toLocaleString()}</p>
                    )}
                  </div>
                </div>
              </Card>

              {/* Shipping Address */}
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4 text-text">Shipping Address</h2>
                <div className="space-y-2 text-sm">
                  <p className="font-semibold text-text">{order.full_name}</p>
                  <p className="text-muted">{order.address_line1}</p>
                  {order.address_line2 && (
                    <p className="text-muted">{order.address_line2}</p>
                  )}
                  <p className="text-muted">{order.city}</p>
                  <p className="text-muted">Phone: {order.phone}</p>
                </div>
              </Card>

              {/* Customer Info (Admin Only) */}
              {isAdmin && order.user && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4 text-text">Customer Information</h2>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-semibold text-text">Username:</span>{" "}
                      <span className="text-muted">{order.user.username}</span>
                    </p>
                    <p>
                      <span className="font-semibold text-text">Email:</span>{" "}
                      <span className="text-muted">{order.user_email || order.user.email}</span>
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

