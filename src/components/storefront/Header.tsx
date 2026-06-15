import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, ShoppingCart, Heart, User, Menu, Phone, MapPin, ChevronDown, LogOut, LayoutDashboard } from "lucide-react";
import { useState, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

export default function Header() {
  const { count: cartCount } = useCart();
  const { count: wishCount } = useWishlist();
  const { user, isAdmin, signOut } = useAuth();
  const [q, setQ] = useState("");
  const [cats, setCats] = useState<{ name: string; slug: string }[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.from("categories").select("name,slug").order("sort_order").then(({ data }) => setCats(data ?? []));
  }, []);

  const search = (e: React.FormEvent) => { e.preventDefault(); navigate(`/shop?search=${encodeURIComponent(q)}`); };

  const navLinks = (
    <>
      <NavLink to="/" end className={({isActive})=>`px-3 py-2 text-sm font-medium hover:text-primary ${isActive?'text-primary':''}`}>Home</NavLink>
      <NavLink to="/shop" className={({isActive})=>`px-3 py-2 text-sm font-medium hover:text-primary ${isActive?'text-primary':''}`}>Shop</NavLink>
      <NavLink to="/shop?filter=new" className="px-3 py-2 text-sm font-medium hover:text-primary">New Arrivals</NavLink>
      <NavLink to="/shop?filter=best" className="px-3 py-2 text-sm font-medium hover:text-primary">Best Sellers</NavLink>
      <NavLink to="/shop?filter=deals" className="px-3 py-2 text-sm font-medium hover:text-primary">Flash Deals</NavLink>
      <NavLink to="/track" className="px-3 py-2 text-sm font-medium hover:text-primary">Track Order</NavLink>
    </>
  );

  return (
    <header className="sticky top-0 z-40 bg-background border-b">
      <div className="bg-secondary text-secondary-foreground text-xs">
        <div className="container-app flex items-center justify-between h-9">
          <div className="flex items-center gap-4">
            <span className="hidden sm:flex items-center gap-1"><Phone className="w-3 h-3"/> +92 300 1234567</span>
            <span className="hidden md:flex items-center gap-1"><MapPin className="w-3 h-3"/> Free delivery on orders over Rs. 5,000</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/track" className="hover:text-primary">Track Order</Link>
            {!user && <Link to="/auth" className="hover:text-primary">Sign In</Link>}
            {isAdmin && <Link to="/admin" className="hover:text-primary flex items-center gap-1"><LayoutDashboard className="w-3 h-3"/>Admin</Link>}
          </div>
        </div>
      </div>

      <div className="container-app py-4 flex items-center gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden"><Menu/></Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <Link to="/" className="text-2xl font-extrabold mb-6 block"><span className="text-foreground">Apna</span><span className="text-primary">Store</span></Link>
            <nav className="flex flex-col gap-1">{navLinks}</nav>
            <div className="mt-6 border-t pt-4">
              <p className="font-semibold mb-2">Categories</p>
              {cats.map(c => <Link key={c.slug} to={`/shop?category=${c.slug}`} className="block py-2 text-sm hover:text-primary">{c.name}</Link>)}
            </div>
          </SheetContent>
        </Sheet>

        <Link to="/" className="text-2xl md:text-3xl font-extrabold whitespace-nowrap">
          <span className="text-foreground">Apna</span><span className="text-primary">Store</span>
        </Link>

        <div className="hidden md:block flex-1 max-w-2xl mx-auto">
          <form onSubmit={search} className="flex">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" className="rounded-r-none border-r-0 hidden sm:flex">All Categories <ChevronDown className="w-4 h-4 ml-1"/></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {cats.map(c => <DropdownMenuItem key={c.slug} onClick={()=>navigate(`/shop?category=${c.slug}`)}>{c.name}</DropdownMenuItem>)}
              </DropdownMenuContent>
            </DropdownMenu>
            <Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search for microphones, tripods, ring lights..." className="rounded-none" />
            <Button type="submit" className="rounded-l-none"><Search className="w-4 h-4"/></Button>
          </form>
        </div>

        <div className="flex items-center gap-1 ml-auto">
          <Link to="/wishlist" className="relative p-2 hover:text-primary">
            <Heart className="w-5 h-5"/>
            {wishCount > 0 && <span className="absolute -top-0 -right-0 bg-primary text-primary-foreground text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">{wishCount}</span>}
          </Link>
          <Link to="/cart" className="relative p-2 hover:text-primary">
            <ShoppingCart className="w-5 h-5"/>
            {cartCount > 0 && <span className="absolute -top-0 -right-0 bg-primary text-primary-foreground text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">{cartCount}</span>}
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon"><User className="w-5 h-5"/></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {user ? (
                <>
                  <DropdownMenuItem onClick={()=>navigate('/account')}>My Account</DropdownMenuItem>
                  <DropdownMenuItem onClick={()=>navigate('/account/orders')}>My Orders</DropdownMenuItem>
                  <DropdownMenuItem onClick={()=>navigate('/wishlist')}>Wishlist</DropdownMenuItem>
                  {isAdmin && <DropdownMenuItem onClick={()=>navigate('/admin')}>Admin Panel</DropdownMenuItem>}
                  <DropdownMenuSeparator/>
                  <DropdownMenuItem onClick={signOut}><LogOut className="w-4 h-4 mr-2"/>Sign Out</DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={()=>navigate('/auth')}>Sign In</DropdownMenuItem>
                  <DropdownMenuItem onClick={()=>navigate('/auth?tab=signup')}>Create Account</DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="md:hidden container-app pb-3">
        <form onSubmit={search} className="flex">
          <Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search..." className="rounded-r-none"/>
          <Button type="submit" className="rounded-l-none"><Search className="w-4 h-4"/></Button>
        </form>
      </div>

      <nav className="hidden lg:block border-t bg-muted/30">
        <div className="container-app flex items-center gap-1">{navLinks}</div>
      </nav>
    </header>
  );
}
