import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import StoreLayout from "@/components/storefront/StoreLayout";
import ProductCard, { ProductCardData } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { Truck, ShieldCheck, RotateCcw, Headphones, ArrowRight, Zap } from "lucide-react";

type Category = { id: string; name: string; slug: string; image_url: string | null };

export default function Home() {
  const [cats, setCats] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<ProductCardData[]>([]);
  const [deals, setDeals] = useState<ProductCardData[]>([]);
  const [best, setBest] = useState<ProductCardData[]>([]);
  const [arrivals, setArrivals] = useState<ProductCardData[]>([]);

  useEffect(() => {
    const sel = "id,name,slug,price,sale_price,image_url,stock,badge,rating,review_count";
    supabase.from("categories").select("id,name,slug,image_url").order("sort_order").then(({ data }) => setCats(data ?? []));
    supabase.from("products").select(sel).eq("featured", true).limit(8).then(({ data }) => setFeatured((data as any) ?? []));
    supabase.from("products").select(sel).not("sale_price", "is", null).limit(8).then(({ data }) => setDeals((data as any) ?? []));
    supabase.from("products").select(sel).eq("best_seller", true).limit(8).then(({ data }) => setBest((data as any) ?? []));
    supabase.from("products").select(sel).eq("new_arrival", true).limit(8).then(({ data }) => setArrivals((data as any) ?? []));
  }, []);

  return (
    <StoreLayout>
      {/* Hero */}
      <section className="bg-secondary text-secondary-foreground">
        <div className="container-app grid md:grid-cols-2 gap-8 py-10 md:py-16 items-center">
          <div>
            <span className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-xs font-semibold mb-4">PAKISTAN'S #1 CREATOR STORE</span>
            <h1 className="text-3xl md:text-5xl font-extrabold mb-4 text-white">Gear up for <span className="text-primary">greatness</span>.</h1>
            <p className="text-white/70 mb-6 max-w-md">Microphones, lights, tripods, power banks and more. Free delivery on orders over Rs. 5,000. Cash on Delivery available nationwide.</p>
            <div className="flex gap-3">
              <Button asChild size="lg"><Link to="/shop">Shop Now <ArrowRight className="w-4 h-4 ml-2"/></Link></Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 hover:text-white"><Link to="/shop?filter=deals">View Deals</Link></Button>
            </div>
          </div>
          <div className="relative aspect-square max-w-md mx-auto">
            <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-3xl"/>
            <img src="https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800" alt="Creator gear" className="relative rounded-3xl w-full h-full object-cover"/>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-b">
        <div className="container-app grid grid-cols-2 md:grid-cols-4 gap-4 py-6">
          {[
            { i: Truck, t: "Free Delivery", s: "Orders above Rs. 5,000" },
            { i: ShieldCheck, t: "Secure Checkout", s: "100% safe payment" },
            { i: RotateCcw, t: "Easy Returns", s: "7 days return policy" },
            { i: Headphones, t: "24/7 Support", s: "Call +92 300 1234567" },
          ].map((b, i) => (
            <div key={i} className="flex items-center gap-3 p-2">
              <div className="p-2 bg-primary/10 text-primary rounded-lg"><b.i className="w-5 h-5"/></div>
              <div><div className="font-semibold text-sm">{b.t}</div><div className="text-xs text-muted-foreground">{b.s}</div></div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-app py-12">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-2xl md:text-3xl">Shop by Category</h2>
          <Link to="/shop" className="text-sm text-primary hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-3">
          {cats.map(c => (
            <Link key={c.id} to={`/shop?category=${c.slug}`} className="bg-card border rounded-lg p-3 text-center card-hover">
              <div className="aspect-square bg-muted rounded-md mb-2 overflow-hidden flex items-center justify-center text-2xl font-bold text-primary">{c.name[0]}</div>
              <div className="text-xs font-medium line-clamp-2">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash deals */}
      {deals.length > 0 && (
        <section className="bg-primary/5 py-12">
          <div className="container-app">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="text-2xl md:text-3xl flex items-center gap-2"><Zap className="text-primary"/>Flash Deals</h2>
              <Link to="/shop?filter=deals" className="text-sm text-primary hover:underline">View all</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {deals.slice(0,4).map(p => <ProductCard key={p.id} p={p}/>)}
            </div>
          </div>
        </section>
      )}

      {/* Best sellers */}
      <section className="container-app py-12">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-2xl md:text-3xl">Best Sellers</h2>
          <Link to="/shop?filter=best" className="text-sm text-primary hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {best.slice(0,8).map(p => <ProductCard key={p.id} p={p}/>)}
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-app py-12">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-2xl md:text-3xl">New Arrivals</h2>
          <Link to="/shop?filter=new" className="text-sm text-primary hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {arrivals.slice(0,8).map(p => <ProductCard key={p.id} p={p}/>)}
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-secondary text-secondary-foreground">
        <div className="container-app py-12 text-center">
          <h3 className="text-2xl font-bold text-white mb-2">Get exclusive deals in your inbox</h3>
          <p className="text-white/70 mb-6">Subscribe to our newsletter and get 10% off your first order.</p>
          <form onSubmit={e=>{e.preventDefault();}} className="max-w-md mx-auto flex gap-2">
            <input type="email" required placeholder="Enter your email" className="flex-1 px-4 py-2 rounded bg-white/10 border border-white/20 placeholder:text-white/50 text-white"/>
            <Button type="submit">Subscribe</Button>
          </form>
        </div>
      </section>
    </StoreLayout>
  );
}
