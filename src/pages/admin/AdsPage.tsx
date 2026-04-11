import { AdminLayout } from "@/components/admin/AdminLayout";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Loader2, TrendingUp, DollarSign, MousePointer, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Campaign = {
  id: string;
  name: string;
  platform: string;
  status: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  start_date: string | null;
  end_date: string | null;
  target_url: string | null;
  notes: string | null;
  created_at: string;
};

const emptyForm = {
  name: "",
  platform: "google",
  status: "draft",
  budget: 0,
  impressions: 0,
  clicks: 0,
  conversions: 0,
  spent: 0,
  start_date: "",
  end_date: "",
  target_url: "",
  notes: "",
};

export default function AdsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [form, setForm] = useState(emptyForm);
  const { toast } = useToast();

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    const { data } = await (supabase as any)
      .from("ad_campaigns")
      .select("*")
      .order("created_at", { ascending: false });
    setCampaigns((data as Campaign[]) ?? []);
    setLoading(false);
  };

  const handleSave = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const payload = {
      name: form.name,
      platform: form.platform,
      status: form.status,
      budget: form.budget,
      spent: form.spent,
      impressions: form.impressions,
      clicks: form.clicks,
      conversions: form.conversions,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      target_url: form.target_url || null,
      notes: form.notes || null,
    };

    if (editing) {
      await (supabase as any).from("ad_campaigns").update(payload).eq("id", editing.id);
      toast({ title: "Campaign updated!" });
    } else {
      await (supabase as any).from("ad_campaigns").insert({
        ...payload,
        created_by: session.user.id,
      });
      toast({ title: "Campaign created!" });
    }
    setDialogOpen(false);
    setEditing(null);
    setForm(emptyForm);
    fetchCampaigns();
  };

  const handleEdit = (c: Campaign) => {
    setEditing(c);
    setForm({
      name: c.name,
      platform: c.platform,
      status: c.status,
      budget: c.budget,
      spent: c.spent,
      impressions: c.impressions,
      clicks: c.clicks,
      conversions: c.conversions,
      start_date: c.start_date || "",
      end_date: c.end_date || "",
      target_url: c.target_url || "",
      notes: c.notes || "",
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    await (supabase as any).from("ad_campaigns").delete().eq("id", id);
    toast({ title: "Campaign deleted" });
    fetchCampaigns();
  };

  const totalBudget = campaigns.reduce((s, c) => s + Number(c.budget), 0);
  const totalSpent = campaigns.reduce((s, c) => s + Number(c.spent), 0);
  const totalClicks = campaigns.reduce((s, c) => s + c.clicks, 0);
  const totalImpressions = campaigns.reduce((s, c) => s + c.impressions, 0);

  const statusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "paused": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "completed": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold text-foreground">Ad Campaigns</h1>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) { setEditing(null); setForm(emptyForm); }
          }}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-1" /> New Campaign</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editing ? "Edit" : "New"} Campaign</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div>
                  <Label>Campaign Name</Label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Platform</Label>
                    <Select value={form.platform} onValueChange={(v) => setForm({ ...form, platform: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="google">Google Ads</SelectItem>
                        <SelectItem value="facebook">Facebook/Meta</SelectItem>
                        <SelectItem value="manual">Manual Banner</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="paused">Paused</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Budget (₹)</Label>
                    <Input type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: +e.target.value })} />
                  </div>
                  <div>
                    <Label>Spent (₹)</Label>
                    <Input type="number" value={form.spent} onChange={(e) => setForm({ ...form, spent: +e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Impressions</Label>
                    <Input type="number" value={form.impressions} onChange={(e) => setForm({ ...form, impressions: +e.target.value })} />
                  </div>
                  <div>
                    <Label>Clicks</Label>
                    <Input type="number" value={form.clicks} onChange={(e) => setForm({ ...form, clicks: +e.target.value })} />
                  </div>
                  <div>
                    <Label>Conversions</Label>
                    <Input type="number" value={form.conversions} onChange={(e) => setForm({ ...form, conversions: +e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Start Date</Label>
                    <Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
                  </div>
                  <div>
                    <Label>End Date</Label>
                    <Input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
                  </div>
                </div>
                <div>
                  <Label>Target URL</Label>
                  <Input value={form.target_url} onChange={(e) => setForm({ ...form, target_url: e.target.value })} placeholder="https://..." />
                </div>
                <div>
                  <Label>Notes</Label>
                  <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
                <Button onClick={handleSave} disabled={!form.name}>
                  {editing ? "Update" : "Create"} Campaign
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-muted-foreground">Total Budget</CardTitle>
              <DollarSign className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold text-foreground">₹{totalBudget.toFixed(0)}</div></CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-muted-foreground">Total Spent</CardTitle>
              <TrendingUp className="h-5 w-5 text-yellow-400" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold text-foreground">₹{totalSpent.toFixed(0)}</div></CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-muted-foreground">Total Impressions</CardTitle>
              <Eye className="h-5 w-5 text-blue-400" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold text-foreground">{totalImpressions.toLocaleString()}</div></CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-muted-foreground">Total Clicks</CardTitle>
              <MousePointer className="h-5 w-5 text-green-400" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold text-foreground">{totalClicks.toLocaleString()}</div></CardContent>
          </Card>
        </div>

        {/* Campaigns Table */}
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Name</TableHead>
                  <TableHead>Platform</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead>Spent</TableHead>
                  <TableHead>Impressions</TableHead>
                  <TableHead>Clicks</TableHead>
                  <TableHead>CTR</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaigns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                      No campaigns yet. Create your first campaign!
                    </TableCell>
                  </TableRow>
                ) : (
                  campaigns.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium text-foreground">{c.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">{c.platform}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColor(c.status)}>{c.status}</Badge>
                      </TableCell>
                      <TableCell className="text-foreground">₹{Number(c.budget).toFixed(0)}</TableCell>
                      <TableCell className="text-foreground">₹{Number(c.spent).toFixed(0)}</TableCell>
                      <TableCell className="text-muted-foreground">{c.impressions.toLocaleString()}</TableCell>
                      <TableCell className="text-muted-foreground">{c.clicks.toLocaleString()}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {c.impressions > 0 ? `${((c.clicks / c.impressions) * 100).toFixed(1)}%` : "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(c)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
