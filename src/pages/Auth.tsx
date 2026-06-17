import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import StoreLayout from "@/components/storefront/StoreLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function Auth() {
  const [sp] = useSearchParams();
  const tab = sp.get("tab") === "signup" ? "signup" : "signin";
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [signIn, setSignIn] = useState({ email: "", password: "" });
  const [signUp, setSignUp] = useState({ full_name: "", email: "", phone: "", password: "" });
  const [verificationSent, setVerificationSent] = useState(false);

  useEffect(() => { if (user) navigate("/account"); }, [user, navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword(signIn);
    setLoading(false);
    if (error) {
      const message = error.message.toLowerCase().includes("email not confirmed")
        ? "Please verify your email first. Check your inbox for the verification link."
        : error.message;
      toast.error(message);
    }
    else { toast.success("Welcome back!"); navigate("/account"); }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signUp.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: signUp.email,
      password: signUp.password,
      options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: signUp.full_name, phone: signUp.phone } },
    });
    setLoading(false);
    if (error) toast.error(error.message);
    else { 
      toast.success("Account created! Check your email to verify your account."); 
      setVerificationSent(true);
      // Show the verification message instead of redirecting
      setSignUp({ full_name: "", email: "", phone: "", password: "" });
    }
  };

  return (
    <StoreLayout>
      <div className="container-app py-12 max-w-md mx-auto">
        <Tabs defaultValue={tab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin" disabled={verificationSent}>Sign In</TabsTrigger>
            <TabsTrigger value="signup" disabled={verificationSent}>Create Account</TabsTrigger>
          </TabsList>
          <TabsContent value="signin">
            {verificationSent ? (
              <div className="border rounded-lg p-6 space-y-4 mt-4 text-center">
                <h2 className="text-xl font-bold">Check Your Email ✉️</h2>
                <p className="text-sm text-muted-foreground">
                  We've sent a verification link to your email. Please click the link to verify your account, then come back here to sign in.
                </p>
                <Button onClick={() => setVerificationSent(false)} className="w-full">
                  Back to Sign In
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSignIn} className="border rounded-lg p-6 space-y-4 mt-4">
                <h2 className="text-xl font-bold">Welcome back</h2>
                <div><Label>Email</Label><Input type="email" required value={signIn.email} onChange={e=>setSignIn({...signIn, email:e.target.value})}/></div>
                <div><Label>Password</Label><Input type="password" required value={signIn.password} onChange={e=>setSignIn({...signIn, password:e.target.value})}/></div>
                <Button type="submit" className="w-full" disabled={loading}>{loading?"Signing in...":"Sign In"}</Button>
              </form>
            )}
          </TabsContent>
          <TabsContent value="signup">
            <form onSubmit={handleSignUp} className="border rounded-lg p-6 space-y-4 mt-4">
              <h2 className="text-xl font-bold">Create your account</h2>
              <div><Label>Full Name</Label><Input required value={signUp.full_name} onChange={e=>setSignUp({...signUp, full_name:e.target.value})}/></div>
              <div><Label>Email</Label><Input type="email" required value={signUp.email} onChange={e=>setSignUp({...signUp, email:e.target.value})}/></div>
              <div><Label>Phone</Label><Input required value={signUp.phone} onChange={e=>setSignUp({...signUp, phone:e.target.value})} placeholder="03XX XXXXXXX"/></div>
              <div><Label>Password</Label><Input type="password" required minLength={6} value={signUp.password} onChange={e=>setSignUp({...signUp, password:e.target.value})}/></div>
              <Button type="submit" className="w-full" disabled={loading}>{loading?"Creating...":"Create Account"}</Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </StoreLayout>
  );
}
