import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const OWNER_EMAIL = "wasoboy23@gmail.com";

export default function AdminLogin() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (!loading && user && !isAdmin && user.email?.toLowerCase() === OWNER_EMAIL && !claiming) {
      setClaiming(true);
      supabase.rpc("claim_store_owner" as any).then(({ error }) => {
        if (error) {
          toast.error(error.message);
          setClaiming(false);
          return;
        }
        window.location.replace("/admin");
      });
    }
  }, [user, isAdmin, loading, claiming]);

  if (loading || claiming) {
    return <div className="min-h-screen flex items-center justify-center">Checking admin access...</div>;
  }

  if (user && isAdmin) return <Navigate to="/admin" replace />;

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);

    if (user && user.email?.toLowerCase() !== OWNER_EMAIL) {
      await signOut();
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: OWNER_EMAIL,
      password,
    });

    if (error) {
      const message = error.message.toLowerCase().includes("email not confirmed")
        ? "Owner email confirmation is still pending. Reopen the confirmation email, then try again."
        : error.message;
      toast.error(message);
      setSubmitting(false);
      return;
    }

    const { error: claimError } = await supabase.rpc("claim_store_owner" as any);
    if (claimError) {
      toast.error(claimError.message);
      setSubmitting(false);
      return;
    }

    toast.success("Admin login successful");
    window.location.replace("/admin");
  };

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center p-4">
      <form onSubmit={login} className="w-full max-w-md rounded-xl border bg-background p-7 shadow-xl">
        <ShieldCheck className="mx-auto mb-3 h-12 w-12 text-primary" />
        <h1 className="text-center text-2xl font-bold">ApnaStore Admin</h1>
        <p className="mb-6 mt-2 text-center text-sm text-muted-foreground">
          This private login is restricted to the store owner.
        </p>

        <div className="space-y-4">
          <div>
            <Label>Owner Email</Label>
            <Input type="email" value={OWNER_EMAIL} readOnly className="bg-muted" />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in to Admin Panel"}
          </Button>
        </div>
      </form>
    </div>
  );
}
