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
const ADMIN_PASSWORD = "admin123456"; // آپ یہ بدل سکتے ہو

export default function AdminLogin() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      // پہلے سے admin ہے تو dashboard پر جائیں
      window.location.replace("/admin");
    }
  }, [user, isAdmin, loading]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Checking admin access...</div>;
  }

  if (user && isAdmin) return <Navigate to="/admin" replace />;

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);

    // پہلے check کریں کہ password صحیح ہے
    if (password !== ADMIN_PASSWORD) {
      toast.error("Invalid admin password");
      setSubmitting(false);
      return;
    }

    // اگر دوسرا user logged in ہے تو logout کریں
    if (user && user.email?.toLowerCase() !== OWNER_EMAIL) {
      await signOut();
    }

    // Owner email سے login کریں
    const { error } = await supabase.auth.signInWithPassword({
      email: OWNER_EMAIL,
      password: ADMIN_PASSWORD,
    });

    if (error) {
      toast.error(error.message);
      setSubmitting(false);
      return;
    }

    // Admin role دیں
    try {
      const { error: insertError } = await supabase
        .from("user_roles")
        .upsert(
          { user_id: (await supabase.auth.getUser()).data.user?.id, role: "admin" },
          { onConflict: "user_id,role" }
        );

      if (insertError) throw insertError;
    } catch (err) {
      console.log("Role upsert:", err);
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
            <Label>Admin Password</Label>
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter admin password"
              required
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in to Admin Panel"}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-4 text-center">
          Password: admin123456 (تبدیل کریں!)
        </p>
      </form>
    </div>
  );
}
