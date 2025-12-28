"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import Button from "@/components/ui/Button";
import ThemeToggle from "@/components/ThemeToggle";

export default function Header() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const itemCount = useCartStore((state) => state.getItemCount());

  // Avoid hydration mismatches for cart badge when persisted cart rehydrates on the client
  const [hasMounted, setHasMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Close mobile menu when clicking outside or on route change
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  return (
    <header className="bg-surface shadow-md sticky top-0 z-50 relative border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center space-x-2 sm:space-x-3 hover:opacity-80 transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="relative h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 flex-shrink-0">
              <Image
                src="/logo.png"
                alt="Selim Store Logo"
                fill
                className="object-contain"
                priority
                sizes="(max-width: 640px) 48px, (max-width: 768px) 64px, 80px"
              />
            </div>
            <span className="text-xl sm:text-2xl font-bold text-text hidden xs:block">Selim Store</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              href="/products"
              className="text-text font-medium hover:text-primary transition-colors"
            >
              Products
            </Link>
            <Link
              href="/favorites"
              className="text-text font-medium hover:text-primary transition-colors"
            >
              Favorites
            </Link>
            <Link
              href="/about"
              className="text-text font-medium hover:text-primary transition-colors"
            >
              About
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  href="/account"
                  className="text-text font-medium hover:text-primary transition-colors"
                >
                  Account
                </Link>
                {user?.is_staff && (
                  <Link
                    href="/admin"
                    className="text-text font-medium hover:text-primary transition-colors"
                  >
                    Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            <ThemeToggle />
            <Link
              href="/cart"
              className="relative text-text hover:text-primary transition-colors p-2"
            >
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              {hasMounted && itemCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-text text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold"
                  style={{ background: "var(--grad-accent)" }}
                >
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Desktop Auth Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <span className="text-sm text-text font-medium hidden lg:inline">{user?.username}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full px-4 sm:px-5 shadow-sm hover:shadow-md text-sm"
                    onClick={handleLogout}
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-full px-4 sm:px-5 text-sm font-medium hover:bg-surface2/80 hover:text-primary"
                    >
                      Login
                    </Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button
                      variant="primary"
                      size="sm"
                      className="rounded-full px-5 sm:px-6 text-sm font-semibold shadow-premium hover:opacity-95"
                      style={{ background: "var(--grad-primary)" }}
                    >
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-text hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg rounded-lg"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 pt-2 pb-4 space-y-1 border-t border-border bg-surface">
          {/* Mobile Navigation Links */}
          <nav className="space-y-1">
            <Link
              href="/products"
              className="block px-4 py-3 text-text font-medium hover:text-primary hover:bg-surface2 rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Products
            </Link>
            <Link
              href="/favorites"
              className="block px-4 py-3 text-text font-medium hover:text-primary hover:bg-surface2 rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Favorites
            </Link>
            <Link
              href="/about"
              className="block px-4 py-3 text-text font-medium hover:text-primary hover:bg-surface2 rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  href="/account"
                  className="block px-4 py-3 text-text font-medium hover:text-primary hover:bg-surface2 rounded-lg transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Account
                </Link>
                {user?.is_staff && (
                  <Link
                    href="/admin"
                    className="block px-4 py-3 text-text font-medium hover:text-primary hover:bg-surface2 rounded-lg transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          {/* Mobile Auth Section */}
          <div className="pt-4 border-t border-border space-y-2">
            {isAuthenticated ? (
              <>
                <div className="px-4 py-2">
                  <p className="text-sm text-muted">Logged in as</p>
                  <p className="text-text font-semibold">{user?.username}</p>
                </div>
                <Button
                  variant="outline"
                  className="w-full justify-center"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="block" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-center">
                    Login
                  </Button>
                </Link>
                <Link href="/auth/register" className="block" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    variant="primary"
                    className="w-full justify-center"
                    style={{ background: "var(--grad-primary)" }}
                  >
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Gradient divider line */}
      <div className="h-px" style={{ background: "var(--grad-divider)" }}></div>
    </header>
  );
}

