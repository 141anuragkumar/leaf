import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Truck, Check, X, Calendar, IndianRupee } from "lucide-react";

export type DeliveryInfo = {
  available: boolean;
  estimatedDays: number;
  shippingCharge: number;
  zone: string;
};

type Props = {
  pincode: string;
  onDeliveryInfo: (info: DeliveryInfo) => void;
};

// Pincode-based delivery estimation (covers all valid Indian pincodes)
export const checkPincode = (pincode: string): DeliveryInfo => {
  if (!/^\d{6}$/.test(pincode)) {
    return { available: false, estimatedDays: 0, shippingCharge: 0, zone: "Invalid" };
  }
  const prefix2 = parseInt(pincode.substring(0, 2));
  const prefix3 = parseInt(pincode.substring(0, 3));
  if (prefix2 < 10 || prefix2 > 85) {
    return { available: false, estimatedDays: 0, shippingCharge: 0, zone: "Unserviceable" };
  }
  // Metro
  const metroPrefixes = [110, 400, 560, 600, 700, 500, 411, 380, 122, 201];
  if (metroPrefixes.includes(prefix3)) {
    return { available: true, estimatedDays: 2, shippingCharge: 0, zone: "Metro" };
  }
  // Tier-2
  if (prefix2 >= 10 && prefix2 <= 69) {
    return { available: true, estimatedDays: 4, shippingCharge: 49, zone: "Tier-2" };
  }
  // Remote / NE
  return { available: true, estimatedDays: 7, shippingCharge: 99, zone: "Remote" };
};

const getEstimatedDate = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
};

const PincodeChecker = ({ pincode, onDeliveryInfo }: Props) => {
  const [info, setInfo] = useState<DeliveryInfo | null>(null);

  useEffect(() => {
    if (!pincode) return;
    const result = checkPincode(pincode);
    setInfo(result);
    onDeliveryInfo(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pincode]);

  if (!info) return null;

  return (
    <motion.div
      key={pincode}
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-4 rounded-xl border ${
        info.available
          ? "bg-primary/5 border-primary/20"
          : "bg-destructive/5 border-destructive/20"
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <Truck className="w-4 h-4 text-primary" />
        <span className="text-sm font-display font-bold text-foreground">
          Delivery to {pincode}
        </span>
        {info.available && (
          <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium uppercase">
            {info.zone}
          </span>
        )}
      </div>

      {info.available ? (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-primary font-medium">
            <Check className="w-4 h-4" />
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <IndianRupee className="w-4 h-4" />
            {info.shippingCharge === 0 ? (
              <span className="text-primary font-bold">FREE Shipping</span>
            ) : (
              <span className="text-foreground font-medium">₹{info.shippingCharge} shipping</span>
            )}
          </div>
          <div className="col-span-2 flex items-center gap-2 text-muted-foreground text-xs pt-2 border-t border-border/30">
            <Calendar className="w-3.5 h-3.5" />
            Estimated delivery by{" "}
            <span className="font-medium text-foreground">
              {getEstimatedDate(info.estimatedDays)}
            </span>
            <span className="opacity-60">({info.estimatedDays} days)</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-destructive text-sm font-medium">
          <X className="w-4 h-4" /> Sorry, we don't deliver to this pincode yet.
        </div>
      )}
    </motion.div>
  );
};

export default PincodeChecker;
