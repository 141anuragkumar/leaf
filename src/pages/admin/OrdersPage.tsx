import { Fragment } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Loader2, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type Order = {
  id: string;
  user_id: string;
  status: string;
  total_amount: number;
  payment_method: string;
  full_name: string | null;
  phone: string | null;
  shipping_address: string | null;
  created_at: string;
};

type Item = {
  id: string;
  product_name: string;
  price: number;
  quantity: number;
};

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

const statusColor = (s: string) => {
  switch (s) {
    case "pending": return "bg-yellow-500/20 text-yellow-400";
    case "processing": return "bg-blue-500/20 text-blue-400";
    case "shipped": return "bg-purple-500/20 text-purple-400";
    case "delivered": return "bg-green-500/20 text-green-400";
    case "cancelled": return "bg-red-500/20 text-red-400";
    default: return "bg-muted text-muted-foreground";
  }
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [itemsMap, setItemsMap] = useState<Record<string, Item[]>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const { toast } = useToast();

  const fetchOrders = async () => {
    setLoading(true);
    let q = supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (filter !== "all") q = q.eq("status", filter);
    const { data } = await q;
    setOrders((data as Order[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); /* eslint-disable-next-line */ }, [filter]);

  const toggleExpand = async (id: string) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!itemsMap[id]) {
      const { data } = await supabase.from("order_items").select("id, product_name, price, quantity").eq("order_id", id);
      setItemsMap((m) => ({ ...m, [id]: (data as Item[]) ?? [] }));
    }
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return toast({ title: "Update failed", description: error.message, variant: "destructive" });
    toast({ title: "Status updated" });
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold text-foreground">Orders</h1>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border border-border rounded-lg">No orders found.</div>
        ) : (
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-10"></TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Change Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <Fragment key={o.id}>
                    <TableRow className="cursor-pointer" onClick={() => toggleExpand(o.id)}>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          {expanded === o.id ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </Button>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{o.id.slice(0, 8)}…</TableCell>
                      <TableCell className="text-foreground">{o.full_name || "—"}</TableCell>
                      <TableCell className="text-foreground">₹{Number(o.total_amount).toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge className={`${statusColor(o.status)} capitalize border-0`}>{o.status}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{new Date(o.created_at).toLocaleDateString()}</TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                          <SelectTrigger className="w-36 h-8"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                    {expanded === o.id && (
                      <TableRow key={`${o.id}-detail`}>
                        <TableCell colSpan={7} className="bg-muted/30">
                          <div className="p-4 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                              <div><span className="text-muted-foreground">Phone:</span> <span className="text-foreground">{o.phone || "—"}</span></div>
                              <div><span className="text-muted-foreground">Payment:</span> <span className="text-foreground capitalize">{o.payment_method}</span></div>
                              <div><span className="text-muted-foreground">Address:</span> <span className="text-foreground">{o.shipping_address || "—"}</span></div>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-2">ITEMS</p>
                              {itemsMap[o.id]?.length ? (
                                <div className="space-y-1">
                                  {itemsMap[o.id].map((it) => (
                                    <div key={it.id} className="flex justify-between text-sm">
                                      <span className="text-foreground">{it.product_name} × {it.quantity}</span>
                                      <span className="text-muted-foreground">₹{Number(it.price).toFixed(2)}</span>
                                    </div>
                                  ))}
                                </div>
                              ) : <p className="text-sm text-muted-foreground">No items</p>}
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
