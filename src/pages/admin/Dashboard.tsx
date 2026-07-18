import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Package, ShoppingCart, TrendingUp, AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

type RecentOrder = { id: string; full_name: string | null; total_amount: number; status: string; created_at: string };

export default function AdminDashboard() {
  const [userCount, setUserCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [recent, setRecent] = useState<RecentOrder[]>([]);
  const [lowStock, setLowStock] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    (async () => {
      const [u, p, oCount, orders, lows] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        (supabase as any).from("products_db").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id, full_name, total_amount, status, created_at").order("created_at", { ascending: false }).limit(10),
        (supabase as any).from("products_db").select("id, name").eq("in_stock", false).limit(5),
      ]);
      setUserCount(u.count ?? 0);
      setProductCount(p.count ?? 0);
      setOrderCount(oCount.count ?? 0);
      const list = (orders.data as RecentOrder[]) ?? [];
      setRecent(list);
      setRevenue(list.reduce((s, o) => s + Number(o.total_amount), 0));
      setLowStock(((lows as any).data) ?? []);
    })();
  }, []);

  const stats = [
    { title: "Total Users", value: userCount, icon: Users, color: "text-primary" },
    { title: "Products", value: productCount, icon: Package, color: "text-green-400" },
    { title: "Orders", value: orderCount, icon: ShoppingCart, color: "text-yellow-400" },
    { title: "Revenue (recent)", value: `₹${revenue.toFixed(0)}`, icon: TrendingUp, color: "text-pink-400" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-display font-bold text-foreground">Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {lowStock.length > 0 && (
          <Card className="bg-card border-yellow-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2 text-yellow-400">
                <AlertTriangle className="h-4 w-4" /> Low Stock Alert
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {lowStock.map((p) => <Badge key={p.id} variant="outline" className="border-yellow-500/40 text-yellow-300">{p.name}</Badge>)}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-card border-border">
          <CardHeader><CardTitle className="text-base">Recent Orders</CardTitle></CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No orders yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {recent.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-xs">{o.id.slice(0, 8)}…</TableCell>
                      <TableCell>{o.full_name || "—"}</TableCell>
                      <TableCell>₹{Number(o.total_amount).toFixed(2)}</TableCell>
                      <TableCell><Badge variant="secondary" className="capitalize">{o.status}</Badge></TableCell>
                      <TableCell className="text-muted-foreground text-xs">{new Date(o.created_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
