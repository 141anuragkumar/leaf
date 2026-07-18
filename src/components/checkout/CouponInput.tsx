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

    const { data, error } = await (supabase as any).rpc("validate_coupon", {
      _code: code.trim().toUpperCase(),
      _order_total: orderTotal,
    });

    if (error || !data || data.length === 0) {
      toast.error(error?.message?.replace(/^.*?:\s*/, "") || "Invalid coupon code");
      setLoading(false);
      return;
    }

    const c = data[0];
    onApply({
      id: c.id,
      code: c.code,
      discount_type: c.discount_type,
      discount_value: c.discount_value,
      max_discount: c.max_discount,
      discountAmount: Number(c.discount_amount),
    });
    toast.success(`Coupon applied! You save ₹${Number(c.discount_amount).toFixed(2)}`);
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
