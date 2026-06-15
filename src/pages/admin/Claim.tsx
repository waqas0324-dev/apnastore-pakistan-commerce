import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";

// Self-service: first signed-in user can claim admin role if no admin exists yet.
export default function AdminClaim() {
  const { user, isAdmin, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace/>;
  if (isAdmin) return <Navigate to="/admin" replace/>;

  const claim = async () => {
    setBusy(true);
    const { count } = await supabase.from("user_roles").select("*", { count: "exact", head: true }).eq("role", "admin");
    if ((count ?? 0) > 0) { toast.error("An admin already exists. Ask them to grant you access."); setBusy(false); return; }
    const { error } = await supabase.from("user_roles").insert({ user_id: user.id, role: "admin" });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("You are now an admin. Reloading...");
    setTimeout(()=>window.location.assign("/admin"), 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full border rounded-lg p-6 text-center">
        <ShieldCheck className="w-12 h-12 text-primary mx-auto mb-3"/>
        <h1 className="text-2xl font-bold mb-2">Claim Admin Access</h1>
        <p className="text-muted-foreground mb-4">Click below to become the first admin of this store. Only works if no admin exists yet.</p>
        <p className="text-sm mb-6">Signed in as <strong>{user.email}</strong></p>
        <Button onClick={claim} disabled={busy} className="w-full">{busy ? "Claiming..." : "Make me admin"}</Button>
      </div>
    </div>
  );
}
