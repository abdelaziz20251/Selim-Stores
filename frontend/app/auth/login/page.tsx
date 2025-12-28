"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import { useAuthStore } from "@/stores/authStore";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated } = useAuthStore();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const redirect = searchParams.get("redirect") || "/";
      router.push(redirect);
    }
  }, [isAuthenticated, router, searchParams]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      await login(formData.username, formData.password);
      // Only redirect if login was successful
      const redirect = searchParams.get("redirect") || "/";
      router.push(redirect);
    } catch (error: any) {
      // Error is handled by store (toast notification)
      // Don't redirect on error - stay on login page
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fillCredentials = (username: string, password: string) => {
    setFormData({ username, password });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-8">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-center">Login</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Username or Email"
                type="text"
                required
                placeholder="Enter your username or email"
                value={formData.username}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
              />
              <Input
                label="Password"
                type="password"
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? "Logging in..." : "Login"}
              </Button>
            </form>

            {/* Test Credentials Section */}
            <div className="mt-8 pt-6 border-t border-border">
              <p className="text-sm text-muted mb-3 text-center font-medium">
                Quick Access (Development)
              </p>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => fillCredentials("testuser", "testpass123")}
                  className="w-full text-left px-4 py-2 rounded-lg border border-border hover:bg-surface2 transition-colors text-sm"
                >
                  <div className="font-semibold text-text">Regular User</div>
                  <div className="text-muted text-xs mt-0.5">
                    Username: <span className="font-mono">testuser</span> | Password: <span className="font-mono">testpass123</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => fillCredentials("admin", "admin123")}
                  className="w-full text-left px-4 py-2 rounded-lg border border-border hover:bg-surface2 transition-colors text-sm"
                >
                  <div className="font-semibold text-text">Admin User</div>
                  <div className="text-muted text-xs mt-0.5">
                    Username: <span className="font-mono">admin</span> | Password: <span className="font-mono">admin123</span>
                  </div>
                </button>
              </div>
            </div>

            <p className="mt-6 text-center text-muted">
              Don't have an account?{" "}
              <Link href="/auth/register" className="text-primary font-semibold hover:underline">
                Sign up
              </Link>
            </p>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}

