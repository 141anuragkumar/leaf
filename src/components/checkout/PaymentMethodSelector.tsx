import { motion } from "framer-motion";
import { CreditCard, Smartphone, Wallet, Truck, ArrowRight, Zap } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export type PaymentMethod = "razorpay" | "upi" | "card" | "cod";

type Props = {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
};

const onlineMethods: {
  id: Exclude<PaymentMethod, "cod">;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}[] = [
  {
    id: "razorpay",
    label: "Razorpay",
    description: "All-in-one payment gateway",
    icon: Wallet,
    badge: "Popular",
  },
  {
    id: "upi",
    label: "UPI",
    description: "GPay, PhonePe, Paytm & more",
    icon: Smartphone,
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    description: "Visa, Mastercard, RuPay",
    icon: CreditCard,
  },
];

const PaymentMethodSelector = ({ value, onChange }: Props) => {
  return (
    <div className="space-y-4">
      <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
        <CreditCard className="w-5 h-5 text-primary" /> Payment Method
      </h2>

      <RadioGroup
        value={value}
        onValueChange={(v) => onChange(v as PaymentMethod)}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        {onlineMethods.map((m) => {
          const Icon = m.icon;
          const active = value === m.id;
          return (
            <label
              key={m.id}
              htmlFor={m.id}
              className={`relative flex flex-col gap-2 p-4 rounded-lg border cursor-pointer transition-all ${
                active
                  ? "border-primary bg-primary/5 shadow-[0_0_0_1px_hsl(var(--primary)/0.3)]"
                  : "border-border/50 hover:border-border"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={`w-5 h-5 ${active ? "text-primary" : "text-muted-foreground"}`} />
                <RadioGroupItem value={m.id} id={m.id} />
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
            </label>
          );
        })}

        {/* COD — visually separated as alternate flow */}
        <div className="sm:col-span-3 flex items-center gap-3 pt-1">
          <div className="flex-1 h-px bg-border/40" />
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">or skip payment</span>
          <div className="flex-1 h-px bg-border/40" />
        </div>

        <motion.label
          htmlFor="cod"
          whileHover={{ x: 2 }}
          className={`sm:col-span-3 flex items-center gap-4 p-4 rounded-lg border-2 border-dashed cursor-pointer transition-all ${
            value === "cod"
              ? "border-primary bg-primary/5"
              : "border-border/50 hover:border-border"
          }`}
        >
          <RadioGroupItem value="cod" id="cod" />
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
            <p className="text-xs text-muted-foreground">
              Pay when you receive — no payment verification needed
            </p>
          </div>
          <ArrowRight className={`w-5 h-5 transition-colors ${value === "cod" ? "text-primary" : "text-muted-foreground/50"}`} />
        </motion.label>
      </RadioGroup>
    </div>
  );
};

export default PaymentMethodSelector;
