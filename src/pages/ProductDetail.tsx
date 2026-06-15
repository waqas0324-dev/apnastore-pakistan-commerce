import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import StoreLayout from "@/components/storefront/StoreLayout";
import ProductCard, { ProductCardData } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { formatPKR } from "@/lib/format";
import { Heart, Minus, Plus, ShoppingCart, Star, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [p, setP] = useState<any>(null);
  const [related, setRelated] = useState<ProductCardData[]>([]);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState<string | null>(null);
  const { add } = useCart();
  const { ids, toggle } = useWishlist();

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
      setP(data);
      setActiveImg(data?.image_url ?? null);
      setQty(1);
      if (data?.category_id) {
        const { data: rel } = await supabase.from("products").select("id,name,slug,price,sale_price,image_url,stock,badge,rating,review_count").eq("category_id", data.category_id).neq("id", data.id).limit(4);
        setRelated((rel as any) ?? []);
      }
    };
    load();
  }, [slug]);

  if (!p) return <StoreLayout><div className="container-app py-20 text-center">Loading...</div></StoreLayout>;

  const finalPrice = p.sale_price ?? p.price;
  const discount = p.sale_price && p.price > p.sale_price ? Math.round(((p.price - p.sale_price) / p.price) * 100) : 0;
  const gallery: string[] = [p.image_url, ...(Array.isArray(p.gallery) ? p.gallery : [])].filter(Boolean);
  const inWish = ids.has(p.id);
  const specs: { label: string; value: string }[] = Array.isArray(p.specs) ? p.specs : [];

  const handleAdd = () => add({ product_id: p.id, name: p.name, slug: p.slug, price: finalPrice, image_url: p.image_url, stock: p.stock }, qty);
  const buyNow = () => { handleAdd(); navigate("/checkout"); };

  return (
    <StoreLayout>
      <div className="container-app py-6">
        <div className="text-sm text-muted-foreground mb-4"><Link to="/" className="hover:text-primary">Home</Link> / <Link to="/shop" className="hover:text-primary">Shop</Link> / <span>{p.name}</span></div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-3">
              {activeImg && <img src={activeImg} alt={p.name} className="w-full h-full object-cover"/>}
            </div>
            {gallery.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {gallery.map((g, i) => (
                  <button key={i} onClick={()=>setActiveImg(g)} className={`aspect-square rounded border-2 overflow-hidden ${activeImg===g?'border-primary':'border-transparent'}`}>
                    <img src={g} alt="" className="w-full h-full object-cover"/>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            {p.badge && <span className="inline-block bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded mb-2">{p.badge}</span>}
            <h1 className="text-2xl md:text-3xl font-bold mb-2">{p.name}</h1>
            <div className="flex items-center gap-2 mb-3 text-sm">
              <div className="flex items-center gap-1"><Star className="w-4 h-4 fill-warning text-warning"/><span className="font-medium">{Number(p.rating).toFixed(1)}</span></div>
              <span className="text-muted-foreground">({p.review_count} reviews)</span>
              <span className="text-muted-foreground">| SKU: {p.sku ?? "-"}</span>
            </div>
            <p className="text-muted-foreground mb-4">{p.short_description}</p>

            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl font-extrabold text-primary">{formatPKR(finalPrice)}</span>
              {p.sale_price && <><span className="price-old text-base">{formatPKR(p.price)}</span><span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded">-{discount}%</span></>}
            </div>

            <div className="mb-4">
              {p.stock > 0 ? <span className="text-success font-semibold">✓ In Stock ({p.stock} available)</span> : <span className="text-destructive font-semibold">Out of Stock</span>}
            </div>

            {p.stock > 0 && (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm font-medium">Quantity:</span>
                  <div className="flex items-center border rounded">
                    <Button variant="ghost" size="icon" onClick={()=>setQty(q=>Math.max(1,q-1))}><Minus className="w-4 h-4"/></Button>
                    <span className="px-4 font-medium">{qty}</span>
                    <Button variant="ghost" size="icon" onClick={()=>setQty(q=>Math.min(p.stock,q+1))}><Plus className="w-4 h-4"/></Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mb-6">
                  <Button onClick={handleAdd} size="lg" variant="outline"><ShoppingCart className="w-4 h-4 mr-2"/>Add to Cart</Button>
                  <Button onClick={buyNow} size="lg">Buy Now</Button>
                  <Button onClick={()=>toggle(p.id, p.name)} size="lg" variant="outline"><Heart className={`w-4 h-4 mr-2 ${inWish?'fill-primary text-primary':''}`}/>Wishlist</Button>
                </div>
              </>
            )}

            <div className="grid grid-cols-3 gap-3 border rounded-lg p-4 mb-6 text-xs">
              <div className="flex items-center gap-2"><Truck className="w-5 h-5 text-primary"/><div><div className="font-semibold">Free Delivery</div><div className="text-muted-foreground">Above Rs. 5,000</div></div></div>
              <div className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-primary"/><div><div className="font-semibold">Cash on Delivery</div><div className="text-muted-foreground">Pay on receipt</div></div></div>
              <div className="flex items-center gap-2"><RotateCcw className="w-5 h-5 text-primary"/><div><div className="font-semibold">7-Day Returns</div><div className="text-muted-foreground">Easy returns</div></div></div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="description" className="mt-10">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specs">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({p.review_count})</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="prose max-w-none py-6 text-sm">
            <p>{p.description || p.short_description}</p>
          </TabsContent>
          <TabsContent value="specs" className="py-6">
            {specs.length > 0 ? (
              <table className="w-full border text-sm">
                <tbody>{specs.map((s, i) => <tr key={i} className="border-b"><td className="p-2 bg-muted font-medium w-1/3">{s.label}</td><td className="p-2">{s.value}</td></tr>)}</tbody>
              </table>
            ) : <p className="text-muted-foreground text-sm">No specifications listed.</p>}
          </TabsContent>
          <TabsContent value="reviews" className="py-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl font-bold text-primary">{Number(p.rating).toFixed(1)}</div>
              <div>
                <div className="flex">{[1,2,3,4,5].map(i => <Star key={i} className={`w-5 h-5 ${i<=Math.round(p.rating)?'fill-warning text-warning':'text-muted'}`}/>)}</div>
                <div className="text-sm text-muted-foreground">{p.review_count} customer reviews</div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Verified buyers love this product. Sign in to leave your own review.</p>
          </TabsContent>
        </Tabs>

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Related Products</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map(r => <ProductCard key={r.id} p={r}/>)}
            </div>
          </section>
        )}
      </div>
    </StoreLayout>
  );
}
