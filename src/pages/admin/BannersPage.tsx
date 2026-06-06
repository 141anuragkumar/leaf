import { AdminLayout } from "@/components/admin/AdminLayout";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, Loader2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Banner = {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  link_url: string | null;
  is_active: boolean;
  display_order: number;
};

const emptyForm = {
  title: "",
  description: "",
  image_url: "",
  link_url: "",
  is_active: true,
  display_order: 0,
};

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { toast } = useToast();

  const fetchBanners = async () => {
    setLoading(true);
    const { data } = await (supabase as any)
      .from("promo_banners")
      .select("*")
      .order("display_order", { ascending: true });
    setBanners((data as Banner[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchBanners(); }, []);

  const handleSave = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const payload = {
      title: form.title,
      description: form.description || null,
      image_url: form.image_url,
      link_url: form.link_url || null,
      is_active: form.is_active,
      display_order: form.display_order,
    };

    await (supabase as any).from("promo_banners").insert({ ...payload, created_by: session.user.id });
    toast({ title: "Banner added!" });
    setDialogOpen(false);
    setForm(emptyForm);
    fetchBanners();
  };

  const handleDelete = async (id: string) => {
    await (supabase as any).from("promo_banners").delete().eq("id", id);
    toast({ title: "Banner deleted" });
    fetchBanners();
  };

  const toggleActive = async (id: string, is_active: boolean) => {
    await (supabase as any).from("promo_banners").update({ is_active }).eq("id", id);
    setBanners((prev) => prev.map((b) => b.id === id ? { ...b, is_active } : b));
    toast({ title: is_active ? "Banner activated" : "Banner deactivated" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Ad / Festival Banners</h1>
            <p className="text-sm text-muted-foreground">Add promotional banners for festivals, sales, or ads. They appear on the homepage.</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setForm(emptyForm);
          }}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-1" /> Add Banner</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Banner</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div>
                  <Label>Title *</Label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Diwali Sale, Summer Fest..." />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description for the banner..." />
                </div>
                <div>
                  <Label>Banner Image URL *</Label>
                  <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
                  {form.image_url && (
                    <img src={form.image_url} alt="preview" className="mt-2 w-full h-32 object-cover rounded-md border border-border" />
                  )}
                </div>
                <div>
                  <Label>Link URL (optional)</Label>
                  <Input value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} placeholder="https://..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Display Order</Label>
                    <Input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: +e.target.value })} />
                  </div>
                  <div className="flex items-center gap-2 pt-6">
                    <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
                    <Label>Active</Label>
                  </div>
                </div>
                <Button onClick={handleSave} disabled={!form.title || !form.image_url}>
                  Add Banner
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : banners.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="py-12 text-center text-muted-foreground">
              No banners yet. Add your first banner to display on the homepage!
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {banners.map((b) => (
              <Card key={b.id} className="bg-card border-border overflow-hidden">
                <img src={b.image_url} alt={b.title} className="w-full h-40 object-cover" />
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">{b.title}</h3>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${b.is_active ? "text-green-400" : "text-muted-foreground"}`}>
                        {b.is_active ? "Active" : "Inactive"}
                      </span>
                      <Switch checked={b.is_active} onCheckedChange={(v) => toggleActive(b.id, v)} />
                    </div>
                  </div>
                  {b.description && <p className="text-sm text-muted-foreground line-clamp-2">{b.description}</p>}
                  {b.link_url && (
                    <a href={b.link_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" /> {b.link_url}
                    </a>
                  )}
                  <Button variant="outline" size="sm" className="w-full mt-2" onClick={() => handleDelete(b.id)}>
                    <Trash2 className="w-3 h-3 mr-1 text-destructive" /> Delete
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
