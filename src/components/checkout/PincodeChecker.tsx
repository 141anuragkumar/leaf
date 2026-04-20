import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Truck, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type DeliveryInfo = {
  available: boolean;
  estimatedDays: number;
  shippingCharge: number;
  city?: string;
  state?: string;
};

type Props = {
  pincode: string;
  onPincodeChange: (pincode: string) => void;
  onDeliveryInfo: (info: DeliveryInfo) => void;
};

// Pincode-based delivery estimation (covers all valid Indian pincodes)
const checkPincode = (pincode: string): DeliveryInfo => {
  if (!/^\d{6}$/.test(pincode)) {
    return { available: false, estimatedDays: 0, shippingCharge: 0 };
  }

  const prefix2 = parseInt(pincode.substring(0, 2));
  const prefix3 = parseInt(pincode.substring(0, 3));

  // First digit 0 is invalid in Indian pincodes
  if (prefix2 < 10 || prefix2 > 85) {
    return { available: false, estimatedDays: 0, shippingCharge: 0 };
  }

  // Metro cities — FREE delivery, 1-2 days
  // Delhi (110), Mumbai (400), Bangalore (560), Chennai (600),
  // Kolkata (700), Hyderabad (500), Pune (411), Ahmedabad (380), Gurgaon (122), Noida (201)
  const metroPrefixes = [110, 400, 560, 600, 700, 500, 411, 380, 122, 201];
  if (metroPrefixes.includes(prefix3)) {
    return { available: true, estimatedDays: 2, shippingCharge: 0 };
  }

  // Tier-2 cities — ₹49 shipping, 3-4 days (most of India)
  if (prefix2 >= 10 && prefix2 <= 69) {
    return { available: true, estimatedDays: 4, shippingCharge: 49 };
  }

  // North-East & remote — ₹99 shipping, 6-7 days
  return { available: true, estimatedDays: 7, shippingCharge: 99 };
};

const getEstimatedDate = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
};

const PincodeChecker = ({ pincode, onPincodeChange, onDeliveryInfo }: Props) => {
  const [checked, setChecked] = useState(false);
  const [info, setInfo] = useState<DeliveryInfo | null>(null);

  const handleCheck = () => {
    const result = checkPincode(pincode);
    setInfo(result);
    setChecked(true);
    onDeliveryInfo(result);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Truck className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-foreground">Delivery Check</span>
      </div>
      <div className="flex gap-2">
        <Input
          value={pincode}
          onChange={(e) => {
            onPincodeChange(e.target.value.replace(/\D/g, "").slice(0, 6));
            setChecked(false);
          }}
          placeholder="Enter pincode"
          maxLength={6}
          className="h-9 bg-secondary/50 text-sm w-36"
        />
        <Button
          onClick={handleCheck}
          disabled={pincode.length !== 6}
          size="sm"
          variant="outline"
          className="h-9 text-xs"
        >
          Check
        </Button>
      </div>

      {checked && info && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3 rounded-lg text-sm ${
            info.available
              ? "bg-primary/5 border border-primary/20"
              : "bg-destructive/5 border border-destructive/20"
          }`}
        >
          {info.available ? (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-primary font-medium">
                <Check className="w-4 h-4" /> Delivery available
              </div>
              <p className="text-muted-foreground text-xs">
                Estimated delivery by <span className="font-medium text-foreground">{getEstimatedDate(info.estimatedDays)}</span>
              </p>
              <p className="text-muted-foreground text-xs">
                Shipping: {info.shippingCharge === 0 ? (
                  <span className="text-primary font-medium">FREE</span>
                ) : (
                  <span className="font-medium text-foreground">₹{info.shippingCharge}</span>
                )}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-destructive font-medium">
              <X className="w-4 h-4" /> Delivery not available for this pincode
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default PincodeChecker;
