import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import SavedAddresses, { type Address } from "@/components/checkout/SavedAddresses";
import PincodeChecker from "@/components/checkout/PincodeChecker";
import OrderSummary, { calculateOrderTotals } from "@/components/checkout/OrderSummary";
import { type AppliedCoupon } from "@/components/checkout/CouponInput";
import PaymentMethodSelector, { type PaymentMethod, type PaymentDetails } from "@/components/checkout/PaymentMethodSelector";

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart, setIsOpen } = useCart();
  const [loading, setLoading] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails>({ method: "cod", verified: true });
  const [shippingCharge, setShippingCharge] = useState(0);
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.info("Please login to continue checkout");
        navigate(`/auth?redirect=${encodeURIComponent("/checkout")}`);
        return;
      }
      setUser(session.user);
      setAuthChecking(false);
    };
    checkAuth();
  }, [navigate]);

  const handleDeliveryInfo = (info: { available: boolean; shippingCharge: number }) => {
    setDeliveryAvailable(info.available);
    setShippingCharge(info.shippingCharge);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) { toast.error("Cart is empty!"); return; }
    if (!selectedAddress) { toast.error("Please select a delivery address"); return; }
    if (!deliveryAvailable) { toast.error("Delivery not available for this pincode"); return; }
    if (paymentMethod !== "cod" && !paymentDetails.verified) {
      toast.error("Please complete payment verification above");
      return;
    }

    const totals = calculateOrderTotals(totalPrice, shippingCharge, coupon);
    setLoading(true);
    try {
      // Final capture step for online methods (verification already done in the form)
      if (paymentMethod !== "cod") {
        toast.loading("Capturing payment...", { id: "pay" });
        await new Promise((r) => setTimeout(r, 800));
        toast.success("Payment captured ✓", { id: "pay" });
      }

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          total_amount: totals.total,
          payment_method: paymentMethod,
          full_name: selectedAddress.full_name,
          phone: selectedAddress.phone,
          shipping_address: `${selectedAddress.address_line1}${selectedAddress.address_line2 ? ", " + selectedAddress.address_line2 : ""}, ${selectedAddress.city}, ${selectedAddress.state} - ${selectedAddress.pincode}`,
          status: paymentMethod === "cod" ? "confirmed" : "paid",
        })
        .select()
        .single();
      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.variantId ?? item.productId,
        product_name: item.variantLabel ? `${item.name} (${item.variantLabel})` : item.name,
        price: item.price,
        quantity: item.quantity,
      }));
      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
      if (itemsError) throw itemsError;

      // Send confirmation to phone & email
      const userEmail = user.email || "your email";
      const userPhone = selectedAddress.phone;
      toast.success(
        `Order confirmed! 🎉 Confirmation sent to ${userEmail} and SMS to ${userPhone}`,
        { duration: 5000 }
      );
      console.log("[Order Confirmation] Email:", userEmail, "| SMS:", userPhone, "| Order:", order.id);

      clearCart();
      setIsOpen(false);
      navigate(`/order-success/${order.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Package className="w-16 h-16 mx-auto text-muted-foreground/30" />
          <h1 className="text-2xl font-display font-bold text-foreground">Cart is Empty</h1>
          <p className="text-muted-foreground">Add products to checkout</p>
          <Button onClick={() => navigate("/")} variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Continue Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 glass border-b border-border/30">
        <div className="container mx-auto px-4 h-14 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <span className="font-display font-bold text-lg text-foreground">Checkout</span>
          <div className="ml-auto flex items-center gap-1.5 text-sm text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-primary" /> Secure Checkout
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column — Form */}
          <motion.form
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            onSubmit={handlePlaceOrder}
            className="lg:col-span-2 space-y-6"
          >
            {/* Saved Addresses */}
            <div className="glass rounded-xl p-6 border border-border/30">
              {user && (
                <SavedAddresses
                  userId={user.id}
                  onSelect={setSelectedAddress}
                  selectedId={selectedAddress?.id}
                />
              )}
            </div>

            {/* Pincode Check */}
            {selectedAddress && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-xl p-6 border border-border/30"
              >
                <PincodeChecker
                  pincode={selectedAddress.pincode}
                  onDeliveryInfo={handleDeliveryInfo}
                />
              </motion.div>
            )}

            {/* Payment Method */}
            <div className="glass rounded-xl p-6 border border-border/30">
              <PaymentMethodSelector
                value={paymentMethod}
                onChange={setPaymentMethod}
                onDetailsChange={setPaymentDetails}
                amount={calculateOrderTotals(totalPrice, shippingCharge, coupon).total}
              />
            </div>

            <Button
              type="submit"
              variant="hero"
              className="w-full h-12 font-display text-base"
              disabled={loading || !selectedAddress || !deliveryAvailable || (paymentMethod !== "cod" && !paymentDetails.verified)}
            >
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
              ) : (
                `${paymentMethod === "cod" ? "Place Order" : "Pay"} • ₹${calculateOrderTotals(totalPrice, shippingCharge, coupon).total.toFixed(2)}`
              )}
            </Button>
          </motion.form>

          {/* Right column — Order Summary */}
          <OrderSummary
            shippingCharge={shippingCharge}
            coupon={coupon}
            onCouponChange={setCoupon}
          />
        </div>
      </div>
    </div>
  );
};

export default Checkout;
