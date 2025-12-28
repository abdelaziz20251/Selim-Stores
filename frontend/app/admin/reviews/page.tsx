"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import { useAuthStore } from "@/stores/authStore";
import { adminAPI } from "@/lib/api";
import StarRating from "@/components/products/StarRating";
import Link from "next/link";

interface Review {
  id: number;
  product: number;
  product_name: string;
  product_slug: string;
  user: string;
  user_id: number;
  username: string;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
}

export default function AdminReviewsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/admin/reviews");
      return;
    }

    if (!user?.is_staff) {
      router.push("/");
      return;
    }

    loadReviews();
  }, [isAuthenticated, user, router]);

  const loadReviews = async () => {
    try {
      setIsLoading(true);
      const response = await adminAPI.reviews.list();
      setReviews(response.data);
    } catch (error: any) {
      console.error("Failed to load reviews:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated || !user?.is_staff) {
    return null;
  }

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((r) => r.rating === rating).length,
    percentage: reviews.length > 0
      ? (reviews.filter((r) => r.rating === rating).length / reviews.length) * 100
      : 0,
  }));

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-8 bg-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-text mb-2">
              Product Reviews
            </h1>
            <p className="text-muted">
              Manage and view all customer reviews
            </p>
          </div>

          {/* Statistics */}
          {reviews.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6">
                <h3 className="text-sm font-medium text-muted mb-2">Total Reviews</h3>
                <p className="text-3xl font-bold text-text">{reviews.length}</p>
              </Card>
              <Card className="p-6">
                <h3 className="text-sm font-medium text-muted mb-2">Average Rating</h3>
                <div className="flex items-center gap-2">
                  <StarRating rating={Math.round(averageRating)} readonly size="lg" />
                  <span className="text-2xl font-bold text-text">
                    {averageRating.toFixed(1)}
                  </span>
                </div>
              </Card>
              <Card className="p-6">
                <h3 className="text-sm font-medium text-muted mb-2">Products Reviewed</h3>
                <p className="text-3xl font-bold text-text">
                  {new Set(reviews.map((r) => r.product)).size}
                </p>
              </Card>
            </div>
          )}

          {/* Rating Distribution */}
          {reviews.length > 0 && (
            <Card className="p-6 mb-8">
              <h2 className="text-xl font-semibold text-text mb-4">Rating Distribution</h2>
              <div className="space-y-3">
                {ratingDistribution.map(({ rating, count, percentage }) => (
                  <div key={rating} className="flex items-center gap-4">
                    <div className="flex items-center gap-2 w-24">
                      <span className="text-sm font-medium text-text">{rating}</span>
                      <StarRating rating={rating} readonly size="sm" />
                    </div>
                    <div className="flex-1">
                      <div className="h-4 bg-border rounded-full overflow-hidden">
                        <div
                          className="h-full bg-yellow-400 transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm text-muted w-16 text-right">
                      {count} ({percentage.toFixed(0)}%)
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Reviews List */}
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Card key={i} className="p-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-border rounded w-1/4 mb-2"></div>
                    <div className="h-4 bg-border rounded w-1/6 mb-4"></div>
                    <div className="h-4 bg-border rounded w-full"></div>
                  </div>
                </Card>
              ))}
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((review) => (
                <Card key={review.id} className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-text">{review.username}</h4>
                        <StarRating rating={review.rating} readonly size="sm" />
                      </div>
                      <Link
                        href={`/products/${review.product_slug}`}
                        className="text-primary hover:underline text-sm font-medium"
                      >
                        {review.product_name}
                      </Link>
                      <p className="text-sm text-muted mt-1">
                        {new Date(review.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-text mt-3 whitespace-pre-wrap bg-surface p-4 rounded-lg">
                      {review.comment}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <p className="text-muted">No reviews yet.</p>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

