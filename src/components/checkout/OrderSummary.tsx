import { motion } from "framer-motion";
import { Package, Receipt } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { AppliedCoupon } from "./CouponInput";
import CouponInput from "./CouponInput";

const GST_RATE = 0.18; // 18% GST

type Props = {
  shippingCharge: number;
  coupon: AppliedCoupon | null;
  onCouponChange: (coupon: AppliedCoupon | null) => void;
};

export const calculateOrderTotals = (
  subtotal: number,
  shippingCharge: number,
  coupon: AppliedCoupon | null
) => {
  const discount = coupon?.discountAmount || 0;
  const afterDiscount = Math.max(subtotal - discount, 0);
  const gst = Math.round(afterDiscount * GST_RATE * 100) / 100;
  const total = afterDiscount + gst + shippingCharge;
  return { subtotal, discount, afterDiscount, gst, shippingCharge, total };
};

const OrderSummary = ({ shippingCharge, coupon, onCouponChange }: Props) => {
  const { items, totalPrice } = useCart();
  const totals = calculateOrderTotals(totalPrice, shippingCharge, coupon);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <div className="glass rounded-xl p-6 border border-border/30 sticky top-20 space-y-4">
        <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" />
          Order Summary
        </h2>

        {/* Items */}
        <div className="space-y-3 max-h-[30vh] overflow-y-auto">
          {items.map((item) => (
            <div key={item.cartId} className="flex gap-3 p-2 rounded-lg bg-secondary/30">
              <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm text-foreground truncate">{item.name}</h4>
                {item.variantLabel && (
                  <p className="text-[11px] text-muted-foreground">{item.variantLabel}</p>
                )}
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                <p className="text-sm font-bold text-primary">₹{(item.price * item.quantity).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Coupon */}
        <div className="border-t border-border/30 pt-4">
          <CouponInput
            orderTotal={totalPrice}
            onApply={onCouponChange}
            appliedCoupon={coupon}
          />
        </div>

        {/* Price Breakdown */}
        <div className="border-t border-border/30 pt-4 space-y-2">
          <div className="flex items-center gap-1.5 mb-2">
            <Receipt className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-foreground">Price Breakdown</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Subtotal</span>
            <span>₹{totals.subtotal.toFixed(2)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-sm text-primary">
              <span>Coupon Discount</span>
              <span>-₹{totals.discount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>GST (18%)</span>
            <span>₹{totals.gst.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Delivery</span>
            <span className={totals.shippingCharge === 0 ? "text-primary font-medium" : ""}>
              {totals.shippingCharge === 0 ? "FREE" : `₹${totals.shippingCharge}`}
            </span>
          </div>
          <div className="flex justify-between font-display font-bold text-lg text-foreground pt-2 border-t border-border/30">
            <span>Total</span>
            <span>₹{totals.total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OrderSummary;
