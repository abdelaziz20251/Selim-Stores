"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { useAuthStore } from "@/stores/authStore";
import { adminAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

interface Order {
  id: number;
  user: { username: string; email: string };
  status: string;
  total_amount: string;
  full_name: string;
  phone: string;
  city: string;
  address_line1: string;
  created_at: string;
  items: Array<{
    product: { name: string };
    quantity: number;
    unit_price: string;
  }>;
}

export default function AdminOrdersPage() {
  const router = useRouter();
  const { user, isAuthenticated, fetchUser } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("");

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/admin/orders");
      return;
    }
    fetchUser().then(() => {
      if (!user?.is_staff) {
        router.push("/");
        return;
      }
      loadOrders();
    });
  }, [isAuthenticated, router]);

  const loadOrders = async () => {
    try {
      const response = await adminAPI.orders.list();
      setOrders(response.data.results || response.data || []);
    } catch (error) {
      console.error("Failed to load orders", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      await adminAPI.orders.updateStatus(orderId, newStatus);
      toast.success("Order status updated");
      loadOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleDownloadInvoice = async (orderId: number) => {
    try {
      const response = await adminAPI.orders.downloadInvoice(orderId);
      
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

  const filteredOrders = statusFilter
    ? orders.filter((order) => order.status === statusFilter)
    : orders;

  if (!isAuthenticated || !user?.is_staff) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Manage Orders</h1>
            <Link href="/admin">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-text mb-2">
              Filter by Status
            </label>
            <select
              className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-surface text-text"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Orders</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted">Loading orders...</p>
            </div>
          ) : filteredOrders.length > 0 ? (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <Card key={order.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <Link href={`/orders/${order.id}`}>
                        <h3 className="text-lg font-semibold text-text hover:text-primary transition-colors cursor-pointer">
                          Order #{order.id}
                        </h3>
                      </Link>
                      <p className="text-sm text-muted mt-1">
                        Customer: {order.user.username} ({order.user.email})
                      </p>
                      <p className="text-sm text-muted">
                        Date: {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold mb-2 text-accent">
                        {formatPrice(parseFloat(order.total_amount))}
                      </p>
                      <Badge variant={getStatusBadge(order.status)}>
                        {order.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="border-t border-border pt-4 mb-4">
                    <h4 className="font-semibold mb-2 text-text">Shipping Address</h4>
                    <p className="text-sm text-muted">
                      {order.full_name} | {order.phone}
                    </p>
                    <p className="text-sm text-muted">
                      {order.city} - {order.address_line1}
                    </p>
                  </div>

                  <div className="border-t border-border pt-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-text">Items</h4>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadInvoice(order.id)}
                          className="flex items-center gap-1"
                        >
                          <svg
                            className="w-4 h-4"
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
                          Invoice
                        </Button>
                        <Link href={`/orders/${order.id}`}>
                          <Button variant="outline" size="sm">
                            View Full Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                    <div className="space-y-1">
                      {order.items.map((item, idx) => (
                        <p key={idx} className="text-sm text-muted">
                          {item.product.name} x{item.quantity} @{" "}
                          {formatPrice(parseFloat(item.unit_price))}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-border pt-4">
                    <label className="block text-sm font-medium text-text mb-2">
                      Update Status
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {["pending", "paid", "shipped", "delivered", "cancelled"].map(
                        (status) => (
                          <Button
                            key={status}
                            variant={
                              order.status === status ? "primary" : "outline"
                            }
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusUpdate(order.id, status);
                            }}
                            disabled={order.status === status}
                            style={order.status === status ? { background: "var(--grad-primary)" } : undefined}
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted">No orders found</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

