import { Link } from "react-router-dom";
import StoreLayout from "@/components/storefront/StoreLayout";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { formatPKR } from "@/lib/format";

export default function Cart() {
  const { items, update, remove, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <StoreLayout>
        <div className="container-app py-20 text-center">
          <ShoppingCart className="w-16 h-16 mx-auto text-muted-foreground mb-4"/>
          <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
          <p className="text-muted-foreground mb-6">Looks like you haven't added anything yet.</p>
          <Button asChild><Link to="/shop">Start Shopping</Link></Button>
        </div>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <div className="container-app py-8">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Shopping Cart</h1>
        <div className="grid md:grid-cols-[1fr_350px] gap-8">
          <div className="space-y-3">
            {items.map(i => (
              <div key={i.product_id} className="border rounded-lg p-3 flex gap-3 items-center">
                <Link to={`/product/${i.slug}`} className="w-20 h-20 bg-muted rounded overflow-hidden shrink-0">
                  {i.image_url && <img src={i.image_url} alt={i.name} className="w-full h-full object-cover"/>}
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${i.slug}`} className="font-medium hover:text-primary line-clamp-2">{i.name}</Link>
                  <div className="text-primary font-bold mt-1">{formatPKR(i.price)}</div>
                </div>
                <div className="flex items-center border rounded">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={()=>update(i.product_id, i.quantity-1)}><Minus className="w-3 h-3"/></Button>
                  <span className="px-3 text-sm font-medium">{i.quantity}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={()=>update(i.product_id, i.quantity+1)}><Plus className="w-3 h-3"/></Button>
                </div>
                <div className="font-bold w-24 text-right hidden sm:block">{formatPKR(i.price * i.quantity)}</div>
                <Button variant="ghost" size="icon" onClick={()=>remove(i.product_id)}><Trash2 className="w-4 h-4 text-destructive"/></Button>
              </div>
            ))}
          </div>
          <div className="border rounded-lg p-5 h-fit sticky top-24">
            <h2 className="font-bold text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span className="font-medium">{formatPKR(subtotal)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>Calculated at checkout</span></div>
              <div className="border-t pt-2 flex justify-between text-lg font-bold"><span>Total</span><span className="text-primary">{formatPKR(subtotal)}</span></div>
            </div>
            <Button asChild className="w-full mt-4" size="lg"><Link to="/checkout">Proceed to Checkout</Link></Button>
            <Button asChild variant="outline" className="w-full mt-2"><Link to="/shop">Continue Shopping</Link></Button>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
