import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Mail, MessageSquare, Package, ArrowRight, Home, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const WA_AUTO_OPEN_KEY = "novatech_wa_auto_open";

const OrderSuccess = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setEmail(session?.user?.email || "");
      if (!id) return;
      const { data } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
      setOrder(data);
    };
    load();
  }, [id]);

  const formatPhone = (p?: string) => {
    if (!p) return "";
    const digits = p.replace(/\D/g, "");
    if (digits.length === 10) return "91" + digits;
    return digits;
  };

  const buildWhatsAppLink = () => {
    if (!order) return "#";
    const phone = formatPhone(order.phone);
    const msg =
      `🎉 *Order Confirmed - NovaTech*%0A%0A` +
      `Hi ${order.full_name || "there"}!%0A%0A` +
      `Your order *#${order.id.slice(0, 8).toUpperCase()}* has been placed successfully.%0A` +
      `*Total:* ₹${Number(order.total_amount).toFixed(2)}%0A` +
      `*Payment:* ${order.payment_method} (${order.status})%0A` +
      `*Shipping to:* ${order.shipping_address || ""}%0A%0A` +
      `Thank you for shopping with us! 🛍️`;
    return `https://wa.me/${phone}?text=${msg}`;
  };

  // Auto-open WhatsApp confirmation once order loads (toggleable)
  const [waOpened, setWaOpened] = useState(false);
  const [autoOpen, setAutoOpen] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const v = localStorage.getItem(WA_AUTO_OPEN_KEY);
    return v === null ? true : v === "true";
  });

  useEffect(() => {
    localStorage.setItem(WA_AUTO_OPEN_KEY, String(autoOpen));
  }, [autoOpen]);

  useEffect(() => {
    if (order && !waOpened && order.phone && autoOpen) {
      setWaOpened(true);
      const link = buildWhatsAppLink();
      const win = window.open(link, "_blank", "noopener,noreferrer");
      const blocked = !win || win.closed || typeof win.closed === "undefined";
      if (blocked) {
        toast.error("WhatsApp popup blocked", {
          description: "Please click the green button below to send your order confirmation manually.",
          duration: 8000,
          action: {
            label: "Send now",
            onClick: () => window.open(link, "_blank", "noopener,noreferrer"),
          },
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, autoOpen]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg w-full glass rounded-2xl p-8 border border-border/30 text-center space-y-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center"
        >
          <CheckCircle2 className="w-12 h-12 text-primary" />
        </motion.div>

        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-foreground">Order Confirmed!</h1>
          <p className="text-muted-foreground">Thank you for shopping with NovaTech 🎉</p>
        </div>

        {order && (
          <div className="rounded-xl bg-secondary/30 p-4 text-left space-y-2 border border-border/20">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Order ID</span>
              <span className="font-mono text-foreground">#{order.id.slice(0, 8).toUpperCase()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="font-semibold text-foreground">₹{Number(order.total_amount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Payment</span>
              <span className="text-foreground capitalize">{order.payment_method} · {order.status}</span>
            </div>
          </div>
        )}

        <div className="space-y-3 text-sm">
          <p className="text-foreground font-medium">Confirmation sent to:</p>
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Mail className="w-4 h-4 text-primary" /> {email || "your email"}
          </div>
          {order?.phone && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <MessageSquare className="w-4 h-4 text-primary" /> SMS to {order.phone}
            </div>
          )}
          {order?.phone && (
            <div className="flex items-center justify-center gap-2 text-[#25D366] font-medium">
              <Send className="w-4 h-4" /> WhatsApp confirmation to +{formatPhone(order.phone)}
            </div>
          )}
        </div>

        {order?.phone && (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg bg-secondary/30 border border-border/30 px-4 py-3">
              <div className="text-left">
                <Label htmlFor="wa-auto" className="text-sm font-medium text-foreground cursor-pointer">
                  Auto-open WhatsApp
                </Label>
                <p className="text-xs text-muted-foreground">
                  {autoOpen ? "WhatsApp popup will open after each order" : "Popup disabled — use button below"}
                </p>
              </div>
              <Switch id="wa-auto" checked={autoOpen} onCheckedChange={setAutoOpen} />
            </div>
            <a
              href={buildWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-md bg-[#25D366] hover:bg-[#1ebe57] text-white font-medium transition-colors"
            >
              <Send className="w-4 h-4" /> Send Confirmation on WhatsApp
            </a>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button asChild variant="outline" className="flex-1">
            <Link to="/"><Home className="w-4 h-4 mr-2" /> Home</Link>
          </Button>
          <Button onClick={() => navigate("/profile")} className="flex-1">
            <Package className="w-4 h-4 mr-2" /> My Orders <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default OrderSuccess;
