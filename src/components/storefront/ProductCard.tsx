import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { formatPKR } from "@/lib/format";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  price: number;
  sale_price: number | null;
  image_url: string | null;
  stock: number;
  badge: string | null;
  rating: number;
  review_count: number;
};

export default function ProductCard({ p }: { p: ProductCardData }) {
  const { add } = useCart();
  const { ids, toggle } = useWishlist();
  const inWish = ids.has(p.id);
  const finalPrice = p.sale_price ?? p.price;
  const discount = p.sale_price && p.price > p.sale_price ? Math.round(((p.price - p.sale_price) / p.price) * 100) : 0;

  return (
    <div className="group bg-card border rounded-lg overflow-hidden card-hover relative flex flex-col">
      {p.badge && <span className="badge-discount">{p.badge}</span>}
      {!p.badge && discount > 0 && <span className="badge-discount">-{discount}%</span>}
      <button
        onClick={() => toggle(p.id, p.name)}
        className={`absolute top-2 right-2 p-1.5 rounded-full bg-background/90 hover:bg-primary hover:text-primary-foreground z-10 ${inWish ? 'text-primary' : ''}`}
        aria-label="Toggle wishlist"
      >
        <Heart className={`w-4 h-4 ${inWish ? 'fill-current' : ''}`}/>
      </button>
      <Link to={`/product/${p.slug}`} className="block aspect-square bg-muted overflow-hidden">
        {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition" loading="lazy"/> : <div className="w-full h-full bg-muted"/>}
      </Link>
      <div className="p-3 flex-1 flex flex-col">
        <Link to={`/product/${p.slug}`} className="font-medium text-sm line-clamp-2 hover:text-primary min-h-[2.5rem]">{p.name}</Link>
        <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
          <Star className="w-3 h-3 fill-warning text-warning"/>
          <span>{Number(p.rating).toFixed(1)}</span>
          <span>({p.review_count})</span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="price-new">{formatPKR(finalPrice)}</span>
          {p.sale_price && <span className="price-old">{formatPKR(p.price)}</span>}
        </div>
        {p.stock === 0 ? (
          <Button disabled size="sm" className="mt-3 w-full">Out of stock</Button>
        ) : (
          <Button onClick={() => add({ product_id: p.id, name: p.name, slug: p.slug, price: finalPrice, image_url: p.image_url, stock: p.stock })} size="sm" className="mt-3 w-full">
            <ShoppingCart className="w-4 h-4 mr-1"/> Add to Cart
          </Button>
        )}
      </div>
    </div>
  );
}
