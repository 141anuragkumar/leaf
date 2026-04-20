import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Plus, Trash2, Check, Home, Briefcase, Tag, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type Address = {
  id: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
  label: string;
};

type Props = {
  userId: string;
  onSelect: (addr: Address) => void;
  selectedId?: string;
};

const labelIcons: Record<string, React.ReactNode> = {
  home: <Home className="w-3.5 h-3.5" />,
  office: <Briefcase className="w-3.5 h-3.5" />,
  other: <Tag className="w-3.5 h-3.5" />,
};

const SavedAddresses = ({ userId, onSelect, selectedId }: Props) => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    pincode: "",
    label: "home",
  });

  const fetchAddresses = async () => {
    const { data } = await supabase
      .from("saved_addresses")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false });
    if (data) {
      setAddresses(data);
      if (!selectedId && data.length > 0) {
        const def = data.find((a) => a.is_default) || data[0];
        onSelect(def);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAddresses();
  }, [userId]);

  const handleSave = async () => {
    if (!form.full_name || !form.phone || !form.address_line1 || !form.city || !form.state || !form.pincode) {
      toast.error("Please fill all required fields");
      return;
    }
    if (form.pincode.length !== 6 || !/^\d{6}$/.test(form.pincode)) {
      toast.error("Enter a valid 6-digit pincode");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("saved_addresses").insert({
      user_id: userId,
      ...form,
      address_line2: form.address_line2 || null,
      is_default: addresses.length === 0,
    });
    if (error) {
      toast.error("Failed to save address");
    } else {
      toast.success("Address saved!");
      setShowForm(false);
      setForm({ full_name: "", phone: "", address_line1: "", address_line2: "", city: "", state: "", pincode: "", label: "home" });
      fetchAddresses();
    }
    setSaving(false);
  };

  const handleDetectLocation = async () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported in this browser");
      return;
    }
    toast.loading("Detecting your location...", { id: "geo" });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
          );
          const data = await res.json();
          const a = data.address || {};
          setForm((f) => ({
            ...f,
            address_line1: [a.house_number, a.road, a.neighbourhood, a.suburb].filter(Boolean).join(", ") || f.address_line1,
            city: a.city || a.town || a.village || a.county || f.city,
            state: a.state || f.state,
            pincode: a.postcode?.replace(/\s/g, "").slice(0, 6) || f.pincode,
          }));
          setShowForm(true);
          toast.success("Location detected — review and save", { id: "geo" });
        } catch {
          toast.error("Couldn't fetch address details", { id: "geo" });
        }
      },
      (err) => {
        toast.error(
          err.code === 1
            ? "Location permission denied. Please enable it in browser settings."
            : "Failed to detect location",
          { id: "geo" }
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleDelete = async (id: string) => {
    await supabase.from("saved_addresses").delete().eq("id", id);
    toast.success("Address removed");
    fetchAddresses();
  };

  if (loading) {
    return <div className="h-20 flex items-center justify-center text-muted-foreground text-sm">Loading addresses...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-foreground flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" /> Delivery Address
        </h3>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={handleDetectLocation} className="text-primary text-xs">
            <LocateFixed className="w-3.5 h-3.5 mr-1" /> Use Current Location
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowForm(!showForm)} className="text-primary text-xs">
            <Plus className="w-3.5 h-3.5 mr-1" /> New Address
          </Button>
        </div>
      </div>

      {/* Saved address cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {addresses.map((addr) => (
          <motion.div
            key={addr.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(addr)}
            className={`relative p-4 rounded-xl border cursor-pointer transition-all ${
              selectedId === addr.id
                ? "border-primary bg-primary/5 shadow-[var(--glow)]"
                : "border-border/50 bg-secondary/30 hover:border-border"
            }`}
          >
            {selectedId === addr.id && (
              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                <Check className="w-3 h-3 text-primary-foreground" />
              </div>
            )}
            <div className="flex items-center gap-1.5 mb-2">
              {labelIcons[addr.label] || labelIcons.other}
              <span className="text-xs font-medium uppercase text-muted-foreground">{addr.label}</span>
              {addr.is_default && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium">Default</span>
              )}
            </div>
            <p className="font-medium text-sm text-foreground">{addr.full_name}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ""}
            </p>
            <p className="text-xs text-muted-foreground">
              {addr.city}, {addr.state} - {addr.pincode}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{addr.phone}</p>
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(addr.id); }}
              className="absolute bottom-3 right-3 text-muted-foreground hover:text-destructive transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </div>

      {/* New address form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 rounded-xl border border-border/50 bg-secondary/20 space-y-3 mt-2">
              <div className="flex gap-2">
                {["home", "office", "other"].map((l) => (
                  <button
                    key={l}
                    onClick={() => setForm({ ...form, label: l })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all ${
                      form.label === l ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {labelIcons[l]} {l}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Full Name *</Label>
                  <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="h-9 bg-secondary/50 text-sm" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Phone *</Label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-9 bg-secondary/50 text-sm" />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Address Line 1 *</Label>
                <Input value={form.address_line1} onChange={(e) => setForm({ ...form, address_line1: e.target.value })} className="h-9 bg-secondary/50 text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Address Line 2</Label>
                <Input value={form.address_line2} onChange={(e) => setForm({ ...form, address_line2: e.target.value })} className="h-9 bg-secondary/50 text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">City *</Label>
                  <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="h-9 bg-secondary/50 text-sm" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">State *</Label>
                  <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="h-9 bg-secondary/50 text-sm" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Pincode *</Label>
                  <Input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} maxLength={6} className="h-9 bg-secondary/50 text-sm" />
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <Button onClick={handleSave} disabled={saving} size="sm" className="bg-primary text-primary-foreground">
                  {saving ? "Saving..." : "Save Address"}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {addresses.length === 0 && !showForm && (
        <p className="text-sm text-muted-foreground text-center py-4">No saved addresses. Add one above.</p>
      )}
    </div>
  );
};

export default SavedAddresses;
