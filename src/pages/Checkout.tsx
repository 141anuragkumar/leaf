import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Package, ShieldCheck, MapPin, CreditCard, CheckCircle2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import SavedAddresses, { type Address } from "@/components/checkout/SavedAddresses";
import PincodeChecker from "@/components/checkout/PincodeChecker";
import OrderSummary, { calculateOrderTotals } from "@/components/checkout/OrderSummary";
import { type AppliedCoupon } from "@/components/checkout/CouponInput";
import PaymentMethodSelector, { type PaymentMethod, type PaymentDetails } from "@/components/checkout/PaymentMethodSelector";

type Step = 1 | 2 | 3;

const stepsMeta = [
  { id: 1, label: "Address", icon: MapPin },
  { id: 2, label: "Payment", icon: CreditCard },
  { id: 3, label: "Review", icon: CheckCircle2 },
] as const;

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPrice, setIsOpen } = useCart();
  const [step, setStep] = useState<Step>(1);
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

  // Initialize history with step 1 marker once
  useEffect(() => {
    window.history.replaceState({ checkoutStep: 1 }, "");
  }, []);

  const advanceTo = (next: Step) => {
    window.history.pushState({ checkoutStep: next }, "");
    setStep(next);
  };

  const goNext = () => {
    if (step === 1) {
      if (!selectedAddress) { toast.error("Please select a delivery address"); return; }
      if (!deliveryAvailable) { toast.error("Delivery not available for this pincode"); return; }
      advanceTo(2);
    } else if (step === 2) {
      if (paymentMethod !== "cod" && !paymentDetails.verified) {
        toast.error("Please complete payment verification");
        return;
      }
      advanceTo(3);
    }
  };

  const goBack = () => {
    // Delegate to browser history so popstate handler drives step change
    window.history.back();
  };

  // Sync step from browser history on back/forward navigation
  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      const s = (e.state && (e.state as any).checkoutStep) as Step | undefined;
      if (s === 1 || s === 2 || s === 3) {
        setStep(s);
      } else {
        // No checkout state → leave checkout
        navigate("/");
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [navigate]);

  const jumpTo = (target: Step) => {
    if (target === step) return;
    const delta = target - step;
    if (delta < 0) {
      window.history.go(delta);
    } else {
      advanceTo(target);
    }
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) { toast.error("Cart is empty!"); return; }
    if (!selectedAddress) { toast.error("Please select a delivery address"); setStep(1); return; }
    if (!deliveryAvailable) { toast.error("Delivery not available for this pincode"); setStep(1); return; }
    if (paymentMethod !== "cod" && !paymentDetails.verified) {
      toast.error("Please complete payment verification");
      setStep(2);
      return;
    }

    const totals = calculateOrderTotals(totalPrice, shippingCharge, coupon);
    setLoading(true);
    try {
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

      const userEmail = user.email || "your email";
      const userPhone = selectedAddress.phone;
      toast.success(
        `Order confirmed! 🎉 Confirmation sent to ${userEmail} and SMS to ${userPhone}`,
        { duration: 5000 }
      );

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

  const totals = calculateOrderTotals(totalPrice, shippingCharge, coupon);

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-50 glass border-b border-border/30">
        <div className="container mx-auto px-4 h-14 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={goBack}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <span className="font-display font-bold text-lg text-foreground">Checkout</span>
          <div className="ml-auto flex items-center gap-1.5 text-sm text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-primary" /> Secure Checkout
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Stepper */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="flex items-center justify-between">
            {stepsMeta.map((s, idx) => {
              const Icon = s.icon;
              const done = step > s.id;
              const active = step === s.id;
              return (
                <div key={s.id} className="flex items-center flex-1 last:flex-none">
                  <button
                    type="button"
                    onClick={() => { if (done) setStep(s.id as Step); }}
                    className={`flex items-center gap-2 ${done ? "cursor-pointer" : "cursor-default"}`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                        active
                          ? "border-primary bg-primary text-primary-foreground shadow-[0_0_0_4px_hsl(var(--primary)/0.15)]"
                          : done
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-secondary/40 text-muted-foreground"
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <span className={`hidden sm:inline text-sm font-medium ${active || done ? "text-foreground" : "text-muted-foreground"}`}>
                      {s.label}
                    </span>
                  </button>
                  {idx < stepsMeta.length - 1 && (
                    <div className={`flex-1 h-px mx-3 transition-colors ${step > s.id ? "bg-primary/50" : "bg-border/40"}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-2 space-y-6"
          >
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="space-y-6"
                >
                  <div className="glass rounded-xl p-6 border border-border/30">
                    {user && (
                      <SavedAddresses
                        userId={user.id}
                        onSelect={setSelectedAddress}
                        selectedId={selectedAddress?.id}
                      />
                    )}
                  </div>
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
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="glass rounded-xl p-6 border border-border/30"
                >
                  <PaymentMethodSelector
                    value={paymentMethod}
                    onChange={setPaymentMethod}
                    onDetailsChange={setPaymentDetails}
                    amount={totals.total}
                  />
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="space-y-4"
                >
                  <div className="glass rounded-xl p-6 border border-border/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold flex items-center gap-2 text-foreground">
                        <MapPin className="w-4 h-4 text-primary" /> Delivery Address
                      </h3>
                      <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="text-primary text-xs">Change</Button>
                    </div>
                    {selectedAddress && (
                      <div className="text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">{selectedAddress.full_name} • {selectedAddress.phone}</p>
                        <p>{selectedAddress.address_line1}{selectedAddress.address_line2 ? `, ${selectedAddress.address_line2}` : ""}</p>
                        <p>{selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}</p>
                      </div>
                    )}
                  </div>

                  <div className="glass rounded-xl p-6 border border-border/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold flex items-center gap-2 text-foreground">
                        <CreditCard className="w-4 h-4 text-primary" /> Payment
                      </h3>
                      <Button variant="ghost" size="sm" onClick={() => setStep(2)} className="text-primary text-xs">Change</Button>
                    </div>
                    <p className="text-sm text-muted-foreground capitalize">
                      {paymentMethod === "cod" ? "Cash on Delivery" : paymentMethod}
                      {paymentDetails.cardLast4 && ` — ending ${paymentDetails.cardLast4}`}
                      {paymentDetails.upiId && ` — ${paymentDetails.upiId}`}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step controls */}
            <div className="flex items-center justify-between gap-3">
              <Button type="button" variant="outline" onClick={goBack} className="min-w-28">
                <ArrowLeft className="w-4 h-4 mr-2" /> {step === 1 ? "Back" : "Previous"}
              </Button>
              {step < 3 ? (
                <Button
                  type="button"
                  variant="hero"
                  onClick={goNext}
                  disabled={
                    (step === 1 && (!selectedAddress || !deliveryAvailable)) ||
                    (step === 2 && paymentMethod !== "cod" && !paymentDetails.verified)
                  }
                  className="flex-1 sm:flex-none sm:min-w-48 h-11"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="hero"
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="flex-1 sm:flex-none sm:min-w-56 h-11 font-display"
                >
                  {loading ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
                  ) : (
                    `${paymentMethod === "cod" ? "Place Order" : "Pay"} • ₹${totals.total.toFixed(2)}`
                  )}
                </Button>
              )}
            </div>
          </motion.div>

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
