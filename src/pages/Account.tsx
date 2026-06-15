import { useEffect, useState } from "react";
import { Link, Navigate, Routes, Route, useLocation } from "react-router-dom";
import StoreLayout from "@/components/storefront/StoreLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { formatPKR, formatDate } from "@/lib/format";
import { User, Package, MapPin, Heart, LogOut } from "lucide-react";

function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  useEffect(() => {
    if (user) supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => setProfile(data));
  }, [user]);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("profiles").update({ full_name: profile.full_name, phone: profile.phone }).eq("id", user!.id);
    if (error) toast.error(error.message); else toast.success("Profile updated");
  };
  if (!profile) return <div>Loading...</div>;
  return (
    <form onSubmit={save} className="space-y-4 max-w-md">
      <h2 className="text-xl font-bold">My Profile</h2>
      <div><Label>Email</Label><Input value={user?.email ?? ""} disabled/></div>
      <div><Label>Full Name</Label><Input value={profile.full_name ?? ""} onChange={e=>setProfile({...profile, full_name:e.target.value})}/></div>
      <div><Label>Phone</Label><Input value={profile.phone ?? ""} onChange={e=>setProfile({...profile, phone:e.target.value})}/></div>
      <Button type="submit">Save</Button>
    </form>
  );
}

function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  useEffect(() => {
    if (user) supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).then(({ data }) => setOrders(data ?? []));
  }, [user]);
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">My Orders</h2>
      {orders.length === 0 ? <p className="text-muted-foreground">No orders yet. <Link to="/shop" className="text-primary">Start shopping</Link></p> : (
        <div className="space-y-3">
          {orders.map(o => (
            <div key={o.id} className="border rounded p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <div className="font-bold text-primary">{o.order_number}</div>
                <div className="text-sm text-muted-foreground">{formatDate(o.created_at)}</div>
              </div>
              <div className="text-sm capitalize bg-muted px-2 py-1 rounded inline-block w-fit">{o.status}</div>
              <div className="font-bold">{formatPKR(o.total)}</div>
              <Button asChild size="sm" variant="outline"><Link to={`/track?order=${o.order_number}`}>Track</Link></Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Addresses() {
  const { user } = useAuth();
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ full_name:"", phone:"", address_line:"", city:"", area:"" });
  const load = () => user && supabase.from("addresses").select("*").eq("user_id", user.id).then(({ data }) => setList(data ?? []));
  useEffect(() => { load(); }, [user]);
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("addresses").insert({ ...form, user_id: user!.id });
    if (error) toast.error(error.message); else { toast.success("Added"); setForm({full_name:"",phone:"",address_line:"",city:"",area:""}); load(); }
  };
  const del = async (id: string) => { await supabase.from("addresses").delete().eq("id", id); load(); };
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Address Book</h2>
      <div className="space-y-3 mb-6">
        {list.map(a => (
          <div key={a.id} className="border rounded p-3 flex justify-between gap-2">
            <div className="text-sm"><div className="font-medium">{a.full_name} • {a.phone}</div><div className="text-muted-foreground">{a.address_line}, {a.area && `${a.area}, `}{a.city}</div></div>
            <Button size="sm" variant="ghost" onClick={()=>del(a.id)}>Delete</Button>
          </div>
        ))}
      </div>
      <form onSubmit={add} className="border rounded p-4 space-y-3 max-w-md">
        <h3 className="font-semibold">Add new address</h3>
        <Input placeholder="Full name" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} required/>
        <Input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} required/>
        <Input placeholder="Address" value={form.address_line} onChange={e=>setForm({...form,address_line:e.target.value})} required/>
        <div className="grid grid-cols-2 gap-2"><Input placeholder="City" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} required/><Input placeholder="Area" value={form.area} onChange={e=>setForm({...form,area:e.target.value})}/></div>
        <Button type="submit">Add Address</Button>
      </form>
    </div>
  );
}

export default function Account() {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();
  if (loading) return <StoreLayout><div className="container-app py-20 text-center">Loading...</div></StoreLayout>;
  if (!user) return <Navigate to="/auth" replace state={{ from: location }}/>;

  const links = [
    { to: "/account", label: "Profile", icon: User, end: true },
    { to: "/account/orders", label: "My Orders", icon: Package },
    { to: "/account/addresses", label: "Addresses", icon: MapPin },
    { to: "/wishlist", label: "Wishlist", icon: Heart },
  ];

  return (
    <StoreLayout>
      <div className="container-app py-8 grid md:grid-cols-[220px_1fr] gap-8">
        <aside className="border rounded-lg p-3 h-fit">
          <div className="px-3 py-2 mb-2 border-b"><div className="font-semibold truncate">{user.email}</div><div className="text-xs text-muted-foreground">Customer</div></div>
          {links.map(l => (
            <Link key={l.to} to={l.to} className={`flex items-center gap-2 px-3 py-2 rounded text-sm hover:bg-muted ${location.pathname===l.to?'bg-muted font-semibold':''}`}><l.icon className="w-4 h-4"/>{l.label}</Link>
          ))}
          <button onClick={signOut} className="flex items-center gap-2 px-3 py-2 rounded text-sm hover:bg-muted w-full text-left text-destructive"><LogOut className="w-4 h-4"/>Sign Out</button>
        </aside>
        <div>
          <Routes>
            <Route index element={<Profile/>}/>
            <Route path="orders" element={<Orders/>}/>
            <Route path="addresses" element={<Addresses/>}/>
          </Routes>
        </div>
      </div>
    </StoreLayout>
  );
}
