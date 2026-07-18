import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Guard component — renders children only if the logged-in user
 * has an 'admin' row in the user_roles table.
 * - No session → /auth
 * - Not admin → /
 */
export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"loading" | "admin" | "no-session" | "not-admin">("loading");

  useEffect(() => {
    let active = true;
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        if (active) setStatus("no-session");
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!active) return;
      setStatus(data ? "admin" : "not-admin");
    };
    check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => check());
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  if (status === "no-session") return <Navigate to="/auth" replace />;
  if (status === "not-admin") return <Navigate to="/" replace />;
  return <>{children}</>;
}
