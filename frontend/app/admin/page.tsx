"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/stores/authStore";
import { adminAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Stats {
  total_sales: number;
  total_orders: number;
  orders_last_7_days: number;
  orders_last_30_days: number;
  average_order_value: number;
  sales_by_day: Array<{ day: string; sales: number; orders: number }>;
  orders_by_status: Array<{ status: string; count: number }>;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isAuthenticated, fetchUser } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/admin");
      return;
    }
    fetchUser().then(() => {
      if (!user?.is_staff) {
        router.push("/");
        return;
      }
      loadStats();
    });
  }, [isAuthenticated, router]);

  const loadStats = async () => {
    try {
      const response = await adminAPI.stats();
      setStats(response.data);
    } catch (error) {
      console.error("Failed to load stats", error);
    } finally {
      setIsLoading(false);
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
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <div className="flex space-x-4">
              <Link href="/admin/products">
                <Button variant="primary" style={{ background: "var(--grad-primary)" }}>
                  Manage Products
                </Button>
              </Link>
              <Link href="/admin/orders">
                <Button variant="primary" style={{ background: "var(--grad-primary)" }}>
                  Manage Orders
                </Button>
              </Link>
              <Link href="/admin/reviews">
                <Button variant="primary" style={{ background: "var(--grad-primary)" }}>
                  View Reviews
                </Button>
              </Link>
              <Link href="/admin/settings">
                <Button variant="primary" style={{ background: "var(--grad-primary)" }}>
                  Store Settings
                </Button>
              </Link>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-text-muted">Loading statistics...</p>
            </div>
          ) : stats ? (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6">
                  <h3 className="text-sm font-medium text-text-muted mb-2">
                    Total Sales
                  </h3>
                  <p className="text-3xl font-bold text-accent">
                    {formatPrice(stats.total_sales)}
                  </p>
                </Card>
                <Card className="p-6">
                  <h3 className="text-sm font-medium text-text-muted mb-2">
                    Total Orders
                  </h3>
                  <p className="text-3xl font-bold text-text-primary">{stats.total_orders}</p>
                </Card>
                <Card className="p-6">
                  <h3 className="text-sm font-medium text-text-muted mb-2">
                    Orders (Last 7 Days)
                  </h3>
                  <p className="text-3xl font-bold text-text-primary">
                    {stats.orders_last_7_days}
                  </p>
                </Card>
                <Card className="p-6">
                  <h3 className="text-sm font-medium text-text-muted mb-2">
                    Avg Order Value
                  </h3>
                  <p className="text-3xl font-bold text-accent">
                    {formatPrice(stats.average_order_value)}
                  </p>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-lg font-bold mb-4">Sales by Day (Last 30 Days)</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={stats.sales_by_day}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="sales"
                        stroke="#8B5E3C"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>

                <Card className="p-6">
                  <h3 className="text-lg font-bold mb-4">Orders by Status</h3>
                  <div className="space-y-2">
                    {stats.orders_by_status.map((item) => (
                      <div
                        key={item.status}
                        className="flex items-center justify-between p-2 bg-background rounded"
                      >
                        <span className="capitalize text-text-primary">{item.status}</span>
                        <span className="font-bold text-accent">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-text-muted">Failed to load statistics</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

