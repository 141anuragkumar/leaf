import { AdminLayout } from "@/components/admin/AdminLayout";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [siteName, setSiteName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    (async () => {
      const { data } = await (supabase as any).from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (data) {
        setSiteName(data.site_name ?? "");
        setContactEmail(data.contact_email ?? "");
        setLogoUrl(data.logo_url ?? "");
      }
      setLoading(false);
    })();
  }, []);

  const handleLogoUpload = async (file: File) => {
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `logos/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("banners").upload(path, file, { upsert: false });
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    } else {
      const { data } = supabase.storage.from("banners").getPublicUrl(path);
      setLogoUrl(data.publicUrl);
      toast({ title: "Logo uploaded" });
    }
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await (supabase as any)
      .from("site_settings")
      .update({ site_name: siteName, contact_email: contactEmail, logo_url: logoUrl })
      .eq("id", 1);
    if (error) toast({ title: "Save failed", description: error.message, variant: "destructive" });
    else toast({ title: "Settings saved" });
    setSaving(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-2xl">
        <h1 className="text-2xl font-display font-bold text-foreground">Site Settings</h1>
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <Card className="bg-card border-border">
            <CardContent className="p-6 space-y-5">
              <div>
                <Label>Site Name</Label>
                <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} placeholder="NovaTech" />
              </div>
              <div>
                <Label>Contact Email</Label>
                <Input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="support@example.com" />
              </div>
              <div>
                <Label>Site Logo</Label>
                <div className="flex items-center gap-4 mt-2">
                  {logoUrl && <img src={logoUrl} alt="logo" className="w-16 h-16 object-contain rounded-md border border-border bg-muted" />}
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0])} />
                    <Button asChild variant="outline" size="sm" disabled={uploading}>
                      <span>{uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}{uploading ? "Uploading..." : "Upload Logo"}</span>
                    </Button>
                  </label>
                </div>
                <Input className="mt-2" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="Or paste URL" />
              </div>
              <Button onClick={handleSave} disabled={saving} className="w-full">
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save Settings
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
