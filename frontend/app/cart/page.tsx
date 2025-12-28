"use client";

import Link from "next/link";
import Image from "next/image";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useCartStore } from "@/stores/cartStore";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotal, clearCart } =
    useCartStore();

  const total = getTotal();
  const shipping = total > 0 ? 10 : 0; // Placeholder shipping cost
  const finalTotal = total + shipping;

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center py-12">
              <h1 className="text-3xl font-bold mb-4 text-text">Your Cart is Empty</h1>
              <p className="text-muted mb-8">
                Start shopping to add items to your cart
              </p>
              <Link href="/products">
                <Button variant="primary" size="lg">
                  Browse Products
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
          <h1 className="text-3xl font-bold mb-8 text-text">Shopping Cart</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => {
                const itemPrice = item.sale_price || item.price;
                const itemTotal = itemPrice * item.quantity;

                return (
                  <Card
                    key={item.id}
                    className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4"
                  >
                    {item.primary_image && (
                      <Link href={`/products/${item.slug}`}>
                        <div className="relative w-full sm:w-32 h-32 bg-background rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={item.primary_image}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="128px"
                          />
                        </div>
                      </Link>
                    )}
                    <div className="flex-grow">
                      <Link href={`/products/${item.slug}`}>
                        <h3 className="text-lg font-semibold mb-2 hover:text-primary transition-colors text-text">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="text-muted mb-3">
                        {formatPrice(itemPrice)} each
                      </p>
                      
                      {/* Product Details */}
                      <div className="space-y-1.5 mb-3">
                        {item.material && (
                          <div className="flex items-center text-sm">
                            <span className="font-medium text-text mr-2">Material:</span>
                            <span className="text-muted capitalize">{item.material}</span>
                          </div>
                        )}
                        {item.color && (
                          <div className="flex items-center text-sm">
                            <span className="font-medium text-text mr-2">Color:</span>
                            <span className="text-muted capitalize">{item.color}</span>
                          </div>
                        )}
                        <div className="flex items-center text-sm">
                          <span className="font-medium text-text mr-2">Stock:</span>
                          <span className={item.stock_quantity > 0 ? "text-success font-semibold" : "text-danger font-semibold"}>
                            {item.stock_quantity > 0 ? `${item.stock_quantity} available` : "Out of Stock"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="w-8 h-8 border border-border rounded-lg hover:bg-surface2 transition-colors text-text"
                          >
                            -
                          </button>
                          <span className="w-12 text-center text-text">{item.quantity}</span>
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.stock_quantity}
                            className="w-8 h-8 border border-border rounded-lg hover:bg-surface2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-text"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-accent">
                            {formatPrice(itemTotal)}
                          </p>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-sm font-medium text-danger hover:text-danger hover:underline mt-2 transition-all duration-200 flex items-center gap-1.5 ml-auto"
                            aria-label="Remove item from cart"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <h2 className="text-xl font-bold mb-4 text-text">Order Summary</h2>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Shipping</span>
                    <span>{formatPrice(shipping)}</span>
                  </div>
                  <div className="border-t border-border pt-2 mt-2">
                    <div className="flex justify-between text-lg font-bold text-text">
                      <span>Total</span>
                      <span className="text-accent">{formatPrice(finalTotal)}</span>
                    </div>
                  </div>
                </div>
                <Link href="/checkout" className="block">
                  <Button variant="primary" size="lg" className="w-full">
                    Proceed to Checkout
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  className="w-full mt-2"
                  onClick={clearCart}
                >
                  Clear Cart
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

