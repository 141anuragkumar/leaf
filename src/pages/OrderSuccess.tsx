import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Mail, MessageSquare, Package, ShoppingCart, Home, Send, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { products } from "@/data/products";
import { useCart } from "@/context/CartContext";

type OrderItem = {
  id: string;
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
};

const buildTrackingId = (orderId: string) =>
  "NTRK" + orderId.replace(/-/g, "").slice(0, 10).toUpperCase();

const resolveProductImage = (productId: string): string | null => {
  // product_id may be a variant id like "1-black" — strip suffix
  const baseId = productId.split("-")[0];
  const product = products.find((p) => p.id === productId || p.id === baseId);
  if (!product?.image) return null;
  if (product.image.startsWith("http")) return product.image;
  return typeof window !== "undefined" ? window.location.origin + product.image : product.image;
};

const OrderSuccess = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setIsOpen: setCartOpen, items: cartItems } = useCart();
  const [order, setOrder] = useState<any>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setEmail(session?.user?.email || "");
      if (!id) return;
      const [{ data: ord }, { data: its }] = await Promise.all([
        supabase.from("orders").select("*").eq("id", id).maybeSingle(),
        supabase.from("order_items").select("*").eq("order_id", id),
      ]);
      setOrder(ord);
      setItems(its || []);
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
    const trackingId = buildTrackingId(order.id);
    const orderShort = order.id.slice(0, 8).toUpperCase();

    const lines: string[] = [];
    lines.push(`*Order Confirmed - Leaf*`);
    lines.push(``);
    lines.push(`Hi ${order.full_name || "there"}!`);
    lines.push(`Your order has been placed successfully.`);
    lines.push(``);
    lines.push(`*Order ID:* #${orderShort}`);
    lines.push(`*Tracking ID:* ${trackingId}`);
    lines.push(`*Payment:* ${order.payment_method?.toUpperCase()} (${order.status})`);
    lines.push(`*Total:* ₹${Number(order.total_amount).toFixed(2)}`);
    lines.push(``);
    lines.push(`*Products (${items.length}):*`);
    items.forEach((it, i) => {
      const img = resolveProductImage(it.product_id);
      lines.push(`${i + 1}. ${it.product_name}`);
      lines.push(`    Qty: ${it.quantity} × ₹${Number(it.price).toFixed(2)}`);
      if (img) lines.push(`     ${img}`);
    });
    lines.push(``);
    lines.push(`*Shipping to:* ${order.shipping_address || ""}`);
    lines.push(``);
    lines.push(`Track your order anytime in *My Orders*.`);
    lines.push(`Thank you for shopping with Leaf! `);

    const msg = encodeURIComponent(lines.join("\n"));
    // Use web.whatsapp.com on desktop, wa.me on mobile (some networks block api.whatsapp.com which wa.me redirects to)
    const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    return isMobile
      ? `https://wa.me/${phone}?text=${msg}`
      : `https://web.whatsapp.com/send?phone=${phone}&text=${msg}`;
  };

  const handleSendWhatsApp = () => {
    if (!order?.phone) {
      toast.error("Phone number missing on order");
      return;
    }
    const link = buildWhatsAppLink();
    window.open(link, "_blank", "noopener,noreferrer");
    toast.success("Click here to send order details on WhatsApp");
  };

  const trackingId = order ? buildTrackingId(order.id) : "";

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
          <p className="text-muted-foreground">Thank you for shopping with Leaf</p>
        </div>

        {order && (
          <div className="rounded-xl bg-secondary/30 p-4 text-left space-y-2 border border-border/20">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Order ID</span>
              <span className="font-mono text-foreground">#{order.id.slice(0, 8).toUpperCase()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5"><Truck className="w-3.5 h-3.5" /> Tracking ID</span>
              <span className="font-mono text-primary">{trackingId}</span>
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

        {items.length > 0 && (
          <div className="rounded-xl bg-secondary/20 p-4 text-left space-y-3 border border-border/20">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-foreground flex items-center gap-1.5">
                <Package className="w-4 h-4 text-primary" /> Products ({items.length})
              </h3>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((it) => {
                const img = resolveProductImage(it.product_id);
                return (
                  <div key={it.id} className="flex gap-3 items-center">
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-secondary/40 border border-border/30 flex-shrink-0">
                      {img ? (
                        <img src={img} alt={it.product_name} className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-5 h-5 text-muted-foreground/40" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{it.product_name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {it.quantity} × ₹{Number(it.price).toFixed(2)}</p>
                    </div>
                    <p className="text-sm font-semibold text-foreground whitespace-nowrap">
                      ₹{(Number(it.price) * it.quantity).toFixed(2)}
                    </p>
                  </div>
                );
              })}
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
              <Send className="w-4 h-4" /> WhatsApp ready for +{formatPhone(order.phone)}
            </div>
          )}
        </div>

        {order?.phone && (
          <Button
            onClick={handleSendWhatsApp}
            className="w-full bg-[#25D366] hover:bg-[#1eb558] text-white"
          >
            <Send className="w-4 h-4 mr-2" /> Send Order Confirmation on WhatsApp
          </Button>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button asChild variant="outline" className="flex-1">
            <Link to="/"><Home className="w-4 h-4 mr-2" /> Home</Link>
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => {
              if (cartItems.length === 0) {
                toast.info("Cart is empty");
                navigate("/");
                return;
              }
              setCartOpen(true);
            }}
          >
            <ShoppingCart className="w-4 h-4 mr-2" /> Back to Cart
          </Button>
          <Button onClick={() => navigate("/profile")} className="flex-1">
            <Package className="w-4 h-4 mr-2" /> My Orders
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default OrderSuccess;
