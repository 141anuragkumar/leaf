import { AdminLayout } from "@/components/admin/AdminLayout";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Shield, ShieldOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
};

export default function UsersPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [adminIds, setAdminIds] = useState<Set<string>>(new Set());
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const fetchAll = async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    setCurrentUserId(session?.user.id ?? null);
    const [{ data: profs }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("id, full_name, phone, address, created_at").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id, role").eq("role", "admin"),
    ]);
    setProfiles(profs ?? []);
    setAdminIds(new Set((roles ?? []).map((r: any) => r.user_id)));
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const filtered = useMemo(() => {
    if (!search) return profiles;
    const q = search.toLowerCase();
    return profiles.filter((p) => (p.full_name ?? "").toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
  }, [profiles, search]);

  const toggleAdmin = async (userId: string, makeAdmin: boolean) => {
    if (userId === currentUserId) {
      return toast({ title: "Not allowed", description: "You cannot change your own role.", variant: "destructive" });
    }
    const op = makeAdmin
      ? supabase.from("user_roles").insert({ user_id: userId, role: "admin" })
      : supabase.from("user_roles").delete().eq("user_id", userId).eq("role", "admin");
    const { error } = await op;
    if (error) return toast({ title: "Failed", description: error.message, variant: "destructive" });
    toast({ title: makeAdmin ? "Promoted to admin" : "Demoted to user" });
    fetchAll();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-2xl font-display font-bold text-foreground">Users</h1>
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No users found</TableCell></TableRow>
                ) : (
                  filtered.map((p) => {
                    const isAdmin = adminIds.has(p.id);
                    const isSelf = p.id === currentUserId;
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium text-foreground">
                          {p.full_name || <span className="text-muted-foreground italic">—</span>}
                          {isSelf && <span className="text-xs text-muted-foreground ml-2">(you)</span>}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{p.phone || "—"}</TableCell>
                        <TableCell>
                          <Badge className={isAdmin ? "bg-primary/20 text-primary border-0" : "bg-muted text-muted-foreground border-0"}>
                            {isAdmin ? "Admin" : "User"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            onClick={() => toggleAdmin(p.id, !isAdmin)}
                          >
                            {isAdmin ? <><ShieldOff className="w-3.5 h-3.5 mr-1" /> Remove Admin</> : <><Shield className="w-3.5 h-3.5 mr-1" /> Make Admin</>}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
