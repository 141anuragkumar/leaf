import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Send, Trash2, Edit2, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";

type Review = {
  id: string;
  product_id: string;
  user_id: string;
  reviewer_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

export function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const fetchReviews = async () => {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    if (data) setReviews(data);
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "0";

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const userReview = user ? reviews.find((r) => r.user_id === user.id) : null;

  const handleSubmit = async () => {
    if (!user) return toast.error("Please login to leave a review");
    if (rating === 0) return toast.error("Please select a rating");
    setLoading(true);

    const name =
      user.user_metadata?.full_name || user.email?.split("@")[0] || "User";

    const { error } = await supabase.from("reviews").insert({
      product_id: productId,
      user_id: user.id,
      reviewer_name: name,
      rating,
      comment: comment.trim() || null,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Review submitted!");
      setRating(0);
      setComment("");
      fetchReviews();
    }
    setLoading(false);
  };

  const handleUpdate = async (id: string) => {
    if (editRating === 0) return toast.error("Please select a rating");
    setLoading(true);
    const { error } = await supabase
      .from("reviews")
      .update({ rating: editRating, comment: editComment.trim() || null })
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Review updated!");
      setEditingId(null);
      fetchReviews();
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Review deleted");
      fetchReviews();
    }
  };

  const StarSelector = ({
    value,
    hover,
    onSet,
    onHover,
    onLeave,
    size = "w-6 h-6",
  }: {
    value: number;
    hover: number;
    onSet: (v: number) => void;
    onHover: (v: number) => void;
    onLeave: () => void;
    size?: string;
  }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onSet(s)}
          onMouseEnter={() => onHover(s)}
          onMouseLeave={onLeave}
          className="transition-transform hover:scale-110"
        >
          <Star
            className={`${size} transition-colors ${
              s <= (hover || value)
                ? "text-primary fill-primary"
                : "text-muted-foreground/30"
            }`}
          />
        </button>
      ))}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="mt-16"
    >
      <h2 className="text-2xl font-display font-bold text-foreground mb-6">
        Customer Reviews
      </h2>

      {/* Summary */}
      <div className="flex flex-col sm:flex-row gap-8 mb-8 p-6 rounded-xl bg-card border border-border/50">
        <div className="flex flex-col items-center justify-center gap-1">
          <span className="text-4xl font-display font-bold text-foreground">
            {avgRating}
          </span>
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-4 h-4 ${
                  s <= Math.round(Number(avgRating))
                    ? "text-primary fill-primary"
                    : "text-muted-foreground/30"
                }`}
              />
            ))}
          </div>
          <span className="text-sm text-muted-foreground">
            {reviews.length} review{reviews.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="flex-1 space-y-1.5">
          {ratingCounts.map(({ star, count }) => (
            <div key={star} className="flex items-center gap-2 text-sm">
              <span className="w-4 text-muted-foreground">{star}</span>
              <Star className="w-3.5 h-3.5 text-primary fill-primary" />
              <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: reviews.length
                      ? `${(count / reviews.length) * 100}%`
                      : "0%",
                  }}
                />
              </div>
              <span className="w-6 text-right text-muted-foreground">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Write Review */}
      {user && !userReview && (
        <div className="mb-8 p-6 rounded-xl bg-card border border-border/50 space-y-4">
          <h3 className="font-display font-semibold text-foreground">
            Write a Review
          </h3>
          <StarSelector
            value={rating}
            hover={hoverRating}
            onSet={setRating}
            onHover={setHoverRating}
            onLeave={() => setHoverRating(0)}
          />
          <Textarea
            placeholder="Share your experience with this product..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="bg-secondary/50 border-border/50 focus:border-primary resize-none"
            rows={3}
          />
          <Button onClick={handleSubmit} disabled={loading} className="gap-2">
            <Send className="w-4 h-4" />
            Submit Review
          </Button>
        </div>
      )}

      {!user && (
        <p className="mb-8 text-sm text-muted-foreground italic">
          Please login to leave a review.
        </p>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        <AnimatePresence>
          {reviews.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="p-5 rounded-xl bg-card border border-border/50"
            >
              {editingId === review.id ? (
                <div className="space-y-3">
                  <StarSelector
                    value={editRating}
                    hover={0}
                    onSet={setEditRating}
                    onHover={() => {}}
                    onLeave={() => {}}
                    size="w-5 h-5"
                  />
                  <Textarea
                    value={editComment}
                    onChange={(e) => setEditComment(e.target.value)}
                    className="bg-secondary/50 border-border/50 resize-none"
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleUpdate(review.id)}
                      disabled={loading}
                      className="gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingId(null)}
                    >
                      <X className="w-3.5 h-3.5" /> Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="font-display font-semibold text-foreground text-sm">
                        {review.reviewer_name}
                      </span>
                      <span className="text-xs text-muted-foreground ml-2">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {user?.id === review.user_id && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            setEditingId(review.id);
                            setEditRating(review.rating);
                            setEditComment(review.comment || "");
                          }}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(review.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-0.5 mb-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= review.rating
                            ? "text-primary fill-primary"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                  {review.comment && (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {reviews.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            No reviews yet. Be the first to review this product!
          </p>
        )}
      </div>
    </motion.div>
  );
}
