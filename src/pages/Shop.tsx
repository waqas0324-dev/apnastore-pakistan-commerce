import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import StoreLayout from "@/components/storefront/StoreLayout";
import ProductCard, { ProductCardData } from "@/components/storefront/ProductCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";
import { Filter } from "lucide-react";

export default function Shop() {
  const [sp, setSp] = useSearchParams();
  const search = sp.get("search") ?? "";
  const categorySlug = sp.get("category") ?? "";
  const filter = sp.get("filter") ?? "";
  const sort = sp.get("sort") ?? "newest";
  const page = Number(sp.get("page") ?? 1);

  const [cats, setCats] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 25000]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [loading, setLoading] = useState(true);

  const PER_PAGE = 12;

  useEffect(() => {
    supabase.from("categories").select("id,name,slug").order("sort_order").then(({ data }) => setCats(data ?? []));
  }, []);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      let cat: { id: string } | null = null;
      if (categorySlug) {
        const { data } = await supabase.from("categories").select("id").eq("slug", categorySlug).maybeSingle();
        cat = data;
      }
      let q = supabase.from("products").select("id,name,slug,price,sale_price,image_url,stock,badge,rating,review_count", { count: "exact" }).eq("status", "active");
      if (search) q = q.ilike("name", `%${search}%`);
      if (cat) q = q.eq("category_id", cat.id);
      if (filter === "new") q = q.eq("new_arrival", true);
      if (filter === "best") q = q.eq("best_seller", true);
      if (filter === "deals") q = q.not("sale_price", "is", null);
      if (inStockOnly) q = q.gt("stock", 0);
      if (minRating > 0) q = q.gte("rating", minRating);
      q = q.gte("price", priceRange[0]).lte("price", priceRange[1]);
      if (sort === "price_asc") q = q.order("price", { ascending: true });
      else if (sort === "price_desc") q = q.order("price", { ascending: false });
      else if (sort === "rating") q = q.order("rating", { ascending: false });
      else q = q.order("created_at", { ascending: false });
      q = q.range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
      const { data, count } = await q;
      setProducts((data as any) ?? []);
      setTotal(count ?? 0);
      setLoading(false);
    };
    run();
  }, [search, categorySlug, filter, sort, page, inStockOnly, minRating, priceRange]);

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  const setParam = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); n.delete("page"); setSp(n); };

  const Sidebar = (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-3">Categories</h3>
        <div className="space-y-1">
          <button onClick={()=>setParam("category","")} className={`block text-sm hover:text-primary ${!categorySlug?'text-primary font-semibold':''}`}>All Products</button>
          {cats.map(c => (
            <button key={c.id} onClick={()=>setParam("category",c.slug)} className={`block text-sm hover:text-primary ${categorySlug===c.slug?'text-primary font-semibold':''}`}>{c.name}</button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-semibold mb-3">Price Range (Rs.)</h3>
        <Slider value={priceRange} onValueChange={(v)=>setPriceRange(v as [number,number])} min={0} max={25000} step={500}/>
        <div className="flex justify-between text-xs text-muted-foreground mt-2"><span>Rs. {priceRange[0]}</span><span>Rs. {priceRange[1]}</span></div>
      </div>
      <div>
        <h3 className="font-semibold mb-3">Availability</h3>
        <label className="flex items-center gap-2 text-sm"><Checkbox checked={inStockOnly} onCheckedChange={v=>setInStockOnly(!!v)}/> In stock only</label>
      </div>
      <div>
        <h3 className="font-semibold mb-3">Min Rating</h3>
        <Select value={String(minRating)} onValueChange={v=>setMinRating(Number(v))}>
          <SelectTrigger><SelectValue/></SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Any</SelectItem>
            <SelectItem value="3">3★ & up</SelectItem>
            <SelectItem value="4">4★ & up</SelectItem>
            <SelectItem value="4.5">4.5★ & up</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  return (
    <StoreLayout>
      <div className="container-app py-6">
        <div className="flex items-center justify-between mb-4 gap-4">
          <h1 className="text-2xl font-bold">{search ? `Search: ${search}` : filter === "new" ? "New Arrivals" : filter === "best" ? "Best Sellers" : filter === "deals" ? "Flash Deals" : categorySlug ? cats.find(c=>c.slug===categorySlug)?.name ?? "Shop" : "All Products"}</h1>
          <div className="flex gap-2 items-center">
            <Sheet>
              <SheetTrigger asChild><Button variant="outline" size="sm" className="md:hidden"><Filter className="w-4 h-4 mr-1"/>Filters</Button></SheetTrigger>
              <SheetContent side="left">{Sidebar}</SheetContent>
            </Sheet>
            <Select value={sort} onValueChange={v=>setParam("sort",v)}>
              <SelectTrigger className="w-44"><SelectValue/></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="rating">Top Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid md:grid-cols-[240px_1fr] gap-6">
          <aside className="hidden md:block">{Sidebar}</aside>
          <div>
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{Array.from({length:8}).map((_,i)=><div key={i} className="aspect-[3/4] bg-muted animate-pulse rounded"/>)}</div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">No products found. Try adjusting filters.</div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {products.map(p => <ProductCard key={p.id} p={p}/>)}
                </div>
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-8">
                    {Array.from({length: totalPages}).map((_, i) => (
                      <Button key={i} size="sm" variant={page===i+1?"default":"outline"} onClick={()=>{const n=new URLSearchParams(sp);n.set("page",String(i+1));setSp(n);}}>{i+1}</Button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
