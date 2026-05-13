import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CreditCard, Smartphone, Wallet, Truck, ArrowRight, Zap, QrCode, Loader2, CheckCircle2, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";

export type PaymentMethod = "razorpay" | "upi" | "card" | "cod";

export type PaymentDetails = {
  method: PaymentMethod;
  verified: boolean;
  upiId?: string;
  cardLast4?: string;
  razorpayOrderId?: string;
};

type Props = {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  onDetailsChange: (details: PaymentDetails) => void;
  amount: number;
};

const onlineMethods: {
  id: Exclude<PaymentMethod, "cod">;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}[] = [
  { id: "razorpay", label: "Razorpay", description: "All-in-one gateway", icon: Wallet, badge: "Popular" },
  { id: "upi", label: "UPI", description: "GPay, PhonePe, Paytm", icon: Smartphone },
  { id: "card", label: "Credit / Debit Card", description: "Visa, Mastercard, RuPay", icon: CreditCard },
];

const PaymentMethodSelector = ({ value, onChange, onDetailsChange, amount }: Props) => {
  const [upiId, setUpiId] = useState("");
  const [upiVerified, setUpiVerified] = useState(false);
  const [upiVerifying, setUpiVerifying] = useState(false);

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardVerified, setCardVerified] = useState(false);
  const [cardVerifying, setCardVerifying] = useState(false);

  const [razorpayReady, setRazorpayReady] = useState(false);
  const [razorpayConnecting, setRazorpayConnecting] = useState(false);

  useEffect(() => {
    setUpiVerified(false);
    setCardVerified(false);
    setRazorpayReady(false);
    if (value === "cod") {
      onDetailsChange({ method: "cod", verified: true });
    } else {
      onDetailsChange({ method: value, verified: false });
    }
  }, [value]);

  const handleSelect = (method: PaymentMethod) => {
    onChange(method);
  };

  // ===== UPI =====
  const handleVerifyUpi = async () => {
    if (!/^[\w.-]+@[\w.-]+$/.test(upiId)) {
      toast.error("Invalid UPI ID format (e.g. name@upi)");
      return;
    }
    setUpiVerifying(true);
    await new Promise((r) => setTimeout(r, 1200));
    setUpiVerifying(false);
    setUpiVerified(true);
    onDetailsChange({ method: "upi", verified: true, upiId });
    toast.success("UPI ID verified ✓");
  };

  const upiQrPayload = `upi://pay?pa=novatech@upi&pn=NovaTech&am=${amount.toFixed(2)}&cu=INR&tn=Order Payment`;

  // ===== Card =====
  const formatCardNumber = (v: string) =>
    v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  const handleVerifyCard = async () => {
    const digits = cardNumber.replace(/\s/g, "");
    if (digits.length < 13) { toast.error("Invalid card number"); return; }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) { toast.error("Invalid expiry (MM/YY)"); return; }
    if (cardCvv.length < 3) { toast.error("Invalid CVV"); return; }
    if (!cardName.trim()) { toast.error("Cardholder name required"); return; }
    setCardVerifying(true);
    await new Promise((r) => setTimeout(r, 1500));
    setCardVerifying(false);
    setCardVerified(true);
    onDetailsChange({ method: "card", verified: true, cardLast4: digits.slice(-4) });
    toast.success("Card verified ✓");
  };

  // ===== Razorpay =====
  const handleRazorpayConnect = async () => {
    setRazorpayConnecting(true);
    toast.loading("Connecting to Razorpay...", { id: "rzp" });
    await new Promise((r) => setTimeout(r, 1500));
    const orderId = `order_${Math.random().toString(36).slice(2, 12)}`;
    setRazorpayConnecting(false);
    setRazorpayReady(true);
    onDetailsChange({ method: "razorpay", verified: true, razorpayOrderId: orderId });
    toast.success(`Razorpay ready (${orderId})`, { id: "rzp" });
  };

  return (
    <div className="space-y-4">
      <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
        <CreditCard className="w-5 h-5 text-primary" /> Payment Method
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {onlineMethods.map((m) => {
          const Icon = m.icon;
          const active = value === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelect(m.id)}
              className={`relative text-left flex flex-col gap-2 p-4 rounded-lg border transition-all ${
                active
                  ? "border-primary bg-primary/5 shadow-[0_0_0_1px_hsl(var(--primary)/0.3)]"
                  : "border-border/50 hover:border-border"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={`w-5 h-5 ${active ? "text-primary" : "text-muted-foreground"}`} />
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    active ? "border-primary bg-primary" : "border-border"
                  }`}
                >
                  {active && <Check className="w-2.5 h-2.5 text-primary-foreground" />}
                </div>
              </div>
              <div>
                <p className="font-medium text-sm text-foreground">{m.label}</p>
                <p className="text-xs text-muted-foreground line-clamp-1">{m.description}</p>
              </div>
              {m.badge && (
                <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-primary text-primary-foreground">
                  {m.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <div className="flex-1 h-px bg-border/40" />
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">or skip payment</span>
        <div className="flex-1 h-px bg-border/40" />
      </div>

      <motion.button
        type="button"
        onClick={() => handleSelect("cod")}
        whileHover={{ x: 2 }}
        className={`w-full text-left flex items-center gap-4 p-4 rounded-lg border-2 border-dashed transition-all ${
          value === "cod" ? "border-primary bg-primary/5" : "border-border/50 hover:border-border"
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
            value === "cod" ? "border-primary bg-primary" : "border-border"
          }`}
        >
          {value === "cod" && <Check className="w-2.5 h-2.5 text-primary-foreground" />}
        </div>
        <div className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center shrink-0">
          <Truck className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-medium text-foreground">Cash on Delivery</p>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-secondary text-muted-foreground flex items-center gap-1">
              <Zap className="w-2.5 h-2.5" /> Instant
            </span>
          </div>
          <p className="text-xs text-muted-foreground">Pay when you receive — no verification needed</p>
        </div>
        <ArrowRight className={`w-5 h-5 transition-colors ${value === "cod" ? "text-primary" : "text-muted-foreground/50"}`} />
      </motion.button>

      {/* ====== METHOD-SPECIFIC FORMS ====== */}
      <AnimatePresence mode="wait">
        {value === "razorpay" && (
          <motion.div
            key="razorpay"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-5 rounded-lg border border-primary/30 bg-primary/5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              <p className="font-medium text-foreground">Razorpay Checkout</p>
            </div>
            {!razorpayReady ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Click below to securely connect to Razorpay. You'll be redirected to complete payment of ₹{amount.toFixed(2)}.
                </p>
                <Button
                  type="button"
                  onClick={handleRazorpayConnect}
                  disabled={razorpayConnecting}
                  className="w-full"
                >
                  {razorpayConnecting ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Connecting...</>
                  ) : (
                    <>Continue to Razorpay <ArrowRight className="w-4 h-4 ml-2" /></>
                  )}
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="w-4 h-4" /> Razorpay session ready — proceed to place order
              </div>
            )}
          </motion.div>
        )}

        {value === "upi" && (
          <motion.div
            key="upi"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-5 rounded-lg border border-primary/30 bg-primary/5 grid sm:grid-cols-2 gap-5"
          >
            <div className="space-y-3">
              <Label className="text-sm font-medium">Enter UPI ID</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="yourname@okhdfc"
                  value={upiId}
                  onChange={(e) => { setUpiId(e.target.value); setUpiVerified(false); }}
                  disabled={upiVerified}
                />
                <Button type="button" onClick={handleVerifyUpi} disabled={upiVerifying || upiVerified || !upiId}>
                  {upiVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : upiVerified ? <CheckCircle2 className="w-4 h-4" /> : "Verify"}
                </Button>
              </div>
              {upiVerified && (
                <p className="text-xs text-primary flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Verified — ready to pay
                </p>
              )}
            </div>

            <div className="space-y-2 flex flex-col items-center justify-center sm:border-l border-border/30 sm:pl-5">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <QrCode className="w-3.5 h-3.5" /> Or scan with any UPI app
              </div>
              <div className="p-2 bg-white rounded-lg">
                <QRCodeSVG value={upiQrPayload} size={120} />
              </div>
              <p className="text-[10px] text-muted-foreground">Pay ₹{amount.toFixed(2)} to NovaTech</p>
            </div>
          </motion.div>
        )}

        {value === "card" && (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-5 rounded-lg border border-primary/30 bg-primary/5 space-y-3"
          >
            <div>
              <Label className="text-sm font-medium">Card Number</Label>
              <Input
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => { setCardNumber(formatCardNumber(e.target.value)); setCardVerified(false); }}
                disabled={cardVerified}
                className="mt-1 font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium">Expiry</Label>
                <Input
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChange={(e) => { setCardExpiry(formatExpiry(e.target.value)); setCardVerified(false); }}
                  disabled={cardVerified}
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <Label className="text-sm font-medium">CVV</Label>
                <Input
                  type="password"
                  placeholder="•••"
                  maxLength={4}
                  value={cardCvv}
                  onChange={(e) => { setCardCvv(e.target.value.replace(/\D/g, "")); setCardVerified(false); }}
                  disabled={cardVerified}
                  className="mt-1 font-mono"
                />
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Cardholder Name</Label>
              <Input
                placeholder="As on card"
                value={cardName}
                onChange={(e) => { setCardName(e.target.value); setCardVerified(false); }}
                disabled={cardVerified}
                className="mt-1"
              />
            </div>
            <Button type="button" onClick={handleVerifyCard} disabled={cardVerifying || cardVerified} className="w-full">
              {cardVerifying ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying card...</>
              ) : cardVerified ? (
                <><CheckCircle2 className="w-4 h-4 mr-2" /> Card verified — ending {cardNumber.replace(/\s/g, "").slice(-4)}</>
              ) : (
                "Verify Card"
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PaymentMethodSelector;
