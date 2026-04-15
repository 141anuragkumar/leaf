import { useState } from "react";
import { motion } from "framer-motion";
import { Tag, Check, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type AppliedCoupon = {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  max_discount: number | null;
  discountAmount: number;
};

type Props = {
  orderTotal: number;
  onApply: (coupon: AppliedCoupon | null) => void;
  appliedCoupon: AppliedCoupon | null;
};

const CouponInput = ({ orderTotal, onApply, appliedCoupon }: Props) => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleApply = async () => {
    if (!code.trim()) return;
    setLoading(true);

    const { data: coupon, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", code.trim().toUpperCase())
      .eq("is_active", true)
      .maybeSingle();

    if (error || !coupon) {
      toast.error("Invalid coupon code");
      setLoading(false);
      return;
    }

    // Check validity
    const now = new Date();
    if (coupon.valid_until && new Date(coupon.valid_until) < now) {
      toast.error("Coupon has expired");
      setLoading(false);
      return;
    }
    if (coupon.valid_from && new Date(coupon.valid_from) > now) {
      toast.error("Coupon is not yet active");
      setLoading(false);
      return;
    }
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      toast.error("Coupon usage limit reached");
      setLoading(false);
      return;
    }
    if (orderTotal < coupon.min_order_amount) {
      toast.error(`Minimum order ₹${coupon.min_order_amount} required`);
      setLoading(false);
      return;
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discount_type === "percentage") {
      discountAmount = (orderTotal * coupon.discount_value) / 100;
      if (coupon.max_discount && discountAmount > coupon.max_discount) {
        discountAmount = coupon.max_discount;
      }
    } else {
      discountAmount = coupon.discount_value;
    }
    discountAmount = Math.min(discountAmount, orderTotal);

    onApply({
      id: coupon.id,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      max_discount: coupon.max_discount,
      discountAmount,
    });
    toast.success(`Coupon applied! You save ₹${discountAmount.toFixed(2)}`);
    setLoading(false);
  };

  const handleRemove = () => {
    onApply(null);
    setCode("");
  };

  if (appliedCoupon) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20"
      >
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground">{appliedCoupon.code}</span>
          <span className="text-xs text-primary font-medium">-₹{appliedCoupon.discountAmount.toFixed(2)}</span>
        </div>
        <button onClick={handleRemove} className="text-muted-foreground hover:text-destructive transition-colors">
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Tag className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-foreground">Coupon Code</span>
      </div>
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Enter coupon code"
          className="h-9 bg-secondary/50 text-sm uppercase"
        />
        <Button
          onClick={handleApply}
          disabled={loading || !code.trim()}
          size="sm"
          variant="outline"
          className="h-9 text-xs whitespace-nowrap"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Apply"}
        </Button>
      </div>
    </div>
  );
};

export default CouponInput;
