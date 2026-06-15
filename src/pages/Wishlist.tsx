import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StoreLayout from "@/components/storefront/StoreLayout";
import { supabase } from "@/integrations/supabase/client";
import { useWishlist } from "@/contexts/WishlistContext";
import ProductCard, { ProductCardData } from "@/components/storefront/ProductCard";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Wishlist() {
  const { ids } = useWishlist();
  const [products, setProducts] = useState<ProductCardData[]>([]);
  useEffect(() => {
    const list = [...ids];
    if (list.length === 0) { setProducts([]); return; }
    supabase.from("products").select("id,name,slug,price,sale_price,image_url,stock,badge,rating,review_count").in("id", list).then(({ data }) => setProducts((data as any) ?? []));
  }, [ids]);

  return (
    <StoreLayout>
      <div className="container-app py-8">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">My Wishlist</h1>
        {products.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4"/>
            <p className="text-muted-foreground mb-4">Your wishlist is empty.</p>
            <Button asChild><Link to="/shop">Browse products</Link></Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(p => <ProductCard key={p.id} p={p}/>)}
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
