"use client";

import { useEffect, useState } from "react";
import { reviewsAPI } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import StarRating from "./StarRating";
import toast from "react-hot-toast";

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

interface ProductReviewsProps {
  productId: number;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { isAuthenticated, user } = useAuthStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userReview, setUserReview] = useState<Review | null>(null);

  useEffect(() => {
    loadReviews();
  }, [productId]);

  const loadReviews = async () => {
    try {
      setIsLoading(true);
      const response = await reviewsAPI.list(productId);
      setReviews(response.data);
      
      // Check if current user has a review
      if (isAuthenticated && user) {
        const review = response.data.find((r: Review) => r.user_id === user.id);
        setUserReview(review || null);
      }
    } catch (error: any) {
      console.error("Failed to load reviews:", error);
      toast.error("Failed to load reviews");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userReview) {
      setRating(userReview.rating);
      setComment(userReview.comment || "");
      setShowForm(true);
    }
  }, [userReview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error("Please login to add a review");
      return;
    }

    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setIsSubmitting(true);
    try {
      if (userReview) {
        // Update existing review
        await reviewsAPI.update(userReview.id, { rating, comment: comment.trim() || undefined });
        toast.success("Review updated successfully");
      } else {
        // Create new review
        await reviewsAPI.create({
          product: productId,
          rating,
          comment: comment.trim() || undefined,
        });
        toast.success("Review added successfully");
      }
      
      setComment("");
      setRating(5);
      setShowForm(false);
      loadReviews();
    } catch (error: any) {
      const message = error.response?.data?.product?.[0] || 
                     error.response?.data?.detail ||
                     "Failed to submit review";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: number) => {
    if (!confirm("Are you sure you want to delete your review?")) return;

    try {
      await reviewsAPI.delete(reviewId);
      toast.success("Review deleted successfully");
      loadReviews();
    } catch (error: any) {
      toast.error("Failed to delete review");
    }
  };

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-text mb-2">Reviews</h2>
          {reviews.length > 0 && (
            <div className="flex items-center gap-3">
              <StarRating rating={Math.round(averageRating)} readonly size="md" />
              <span className="text-muted">
                {averageRating.toFixed(1)} ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
              </span>
            </div>
          )}
        </div>
        {isAuthenticated && !userReview && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "Add Review"}
          </Button>
        )}
      </div>

      {/* Review Form */}
      {isAuthenticated && (showForm || userReview) && (
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-text">
            {userReview ? "Your Review" : "Write a Review"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Rating *
              </label>
              <StarRating rating={rating} onRatingChange={setRating} />
            </div>
            <div>
              <Input
                label="Comment (optional)"
                type="textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts about this product..."
                rows={4}
              />
            </div>
            <div className="flex gap-3">
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                style={{ background: "var(--grad-primary)" }}
              >
                {isSubmitting ? "Submitting..." : userReview ? "Update Review" : "Submit Review"}
              </Button>
              {userReview && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDelete(userReview.id)}
                >
                  Delete Review
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      {/* Reviews List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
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
                <div>
                  <h4 className="font-semibold text-text">{review.username}</h4>
                  <p className="text-sm text-muted">
                    {new Date(review.created_at).toLocaleDateString()}
                  </p>
                </div>
                <StarRating rating={review.rating} readonly size="sm" />
              </div>
              {review.comment && (
                <p className="text-text mt-3 whitespace-pre-wrap">{review.comment}</p>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <p className="text-muted">No reviews yet. Be the first to review this product!</p>
        </Card>
      )}
    </div>
  );
}

