"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";
import { ordersAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotal, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    city: "",
    address_line1: "",
    address_line2: "",
  });

  const subtotal = getTotal();
  const shipping = subtotal > 0 ? 10 : 0;
  const total = subtotal + shipping;

  // Wait for component to mount and stores to rehydrate
  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Handle navigation in useEffect to avoid render-time navigation
  useEffect(() => {
    if (!hasMounted) return;

    let mounted = true;
    let timeoutId: NodeJS.Timeout;
    
    const checkAuthAndCart = () => {
      if (!mounted) return;

      // Check if user is authenticated
      const token = localStorage.getItem("token");
      if (!token || !isAuthenticated) {
        router.push("/auth/login?redirect=/checkout");
        return;
      }

      // Check if cart has items
      if (items.length === 0) {
        router.push("/cart");
        return;
      }

      // All checks passed, show checkout form
      if (mounted) {
        setIsChecking(false);
      }
    };

    // Small delay to allow stores to rehydrate
    const timer = setTimeout(checkAuthAndCart, 150);

    // Safety timeout - if still checking after 1 second, show form anyway
    timeoutId = setTimeout(() => {
      if (mounted && isChecking) {
        console.warn("Checkout page timeout - showing form anyway");
        setIsChecking(false);
      }
    }, 1000);

    return () => {
      mounted = false;
      clearTimeout(timer);
      clearTimeout(timeoutId);
    };
  }, [hasMounted, isAuthenticated, items.length, router, isChecking]);

  // Show loading state while checking
  if (isChecking || !isAuthenticated || items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center py-12">
              <p className="text-muted">Loading...</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const orderData = {
        items: items.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
        ...formData,
      };

      await ordersAPI.create(orderData);
      clearCart();
      toast.success("Order placed successfully!");
      router.push("/account");
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.items?.[0] ||
        "Failed to place order";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-8">Checkout</h1>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">
                    Shipping Information
                  </h2>
                  <div className="space-y-4">
                    <Input
                      label="Full Name"
                      required
                      value={formData.full_name}
                      onChange={(e) =>
                        setFormData({ ...formData, full_name: e.target.value })
                      }
                    />
                    <Input
                      label="Phone Number"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                    <Input
                      label="City"
                      required
                      value={formData.city}
                      onChange={(e) =>
                        setFormData({ ...formData, city: e.target.value })
                      }
                    />
                    <Input
                      label="Address Line 1"
                      required
                      value={formData.address_line1}
                      onChange={(e) =>
                        setFormData({ ...formData, address_line1: e.target.value })
                      }
                    />
                    <Input
                      label="Address Line 2 (Optional)"
                      value={formData.address_line2}
                      onChange={(e) =>
                        setFormData({ ...formData, address_line2: e.target.value })
                      }
                    />
                  </div>
                </Card>

                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">Payment Method</h2>
                  <div className="bg-surface2 p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="cod"
                        name="payment"
                        defaultChecked
                        className="w-4 h-4"
                      />
                      <label htmlFor="cod" className="font-medium text-text">
                        Cash on Delivery
                      </label>
                    </div>
                    <p className="text-sm text-muted mt-2 ml-6">
                      Pay when you receive your order
                    </p>
                  </div>
                </Card>
              </div>

              <div className="lg:col-span-1">
                <Card className="p-6 sticky top-24">
                  <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                  <div className="space-y-2 mb-4">
                    {items.map((item) => {
                      const itemPrice = item.sale_price || item.price;
                      return (
                        <div
                          key={item.id}
                          className="flex justify-between text-sm text-gray-600"
                        >
                          <span>
                            {item.name} x{item.quantity}
                          </span>
                          <span>{formatPrice(itemPrice * item.quantity)}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="border-t border-gray-200 pt-4 space-y-2">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span>{formatPrice(shipping)}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-2">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span>{formatPrice(total)}</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full mt-6"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Placing Order..." : "Place Order"}
                  </Button>
                </Card>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}

