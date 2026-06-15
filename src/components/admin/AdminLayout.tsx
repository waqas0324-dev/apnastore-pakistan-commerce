import { ReactNode, useEffect } from "react";
import { Navigate, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { LayoutDashboard, Package, ShoppingBag, Users, Tag, FolderTree, Settings, LogOut, Ticket, ArrowLeft } from "lucide-react";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace/>;
  if (!isAdmin) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-2xl font-bold">Access Denied</h1>
      <p className="text-muted-foreground">You don't have permission to access the admin panel.</p>
      <button onClick={()=>navigate("/")} className="text-primary underline">Back to store</button>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-muted/30">
      <aside className="w-64 bg-secondary text-secondary-foreground flex flex-col">
        <div className="p-5 border-b border-white/10">
          <div className="text-xl font-extrabold"><span className="text-white">Apna</span><span className="text-primary">Store</span></div>
          <div className="text-xs text-white/60">Admin Panel</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({isActive})=>`flex items-center gap-2 px-3 py-2 rounded text-sm hover:bg-white/10 ${isActive?'bg-primary text-primary-foreground':''}`}>
              <l.icon className="w-4 h-4"/>{l.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-1">
          <button onClick={()=>navigate("/")} className="flex items-center gap-2 px-3 py-2 rounded text-sm hover:bg-white/10 w-full"><ArrowLeft className="w-4 h-4"/>View Store</button>
          <button onClick={signOut} className="flex items-center gap-2 px-3 py-2 rounded text-sm hover:bg-white/10 w-full text-destructive"><LogOut className="w-4 h-4"/>Sign Out</button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  );
}
