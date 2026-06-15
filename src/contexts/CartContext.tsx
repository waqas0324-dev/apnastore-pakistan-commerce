import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { toast } from "sonner";

export type CartItem = {
  product_id: string;
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
  quantity: number;
  stock: number;
};

type CartContextValue = {
  items: CartItem[];
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  remove: (productId: string) => void;
  update: (productId: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
};

const CartContext = createContext<CartContextValue | null>(null);
const KEY = "apnastore_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setItems(JSON.parse(raw)); } catch {}
  }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);

  const add: CartContextValue["add"] = (item, qty = 1) => {
    setItems(prev => {
      const existing = prev.find(p => p.product_id === item.product_id);
      if (existing) {
        const newQty = Math.min(existing.quantity + qty, item.stock);
        return prev.map(p => p.product_id === item.product_id ? { ...p, quantity: newQty } : p);
      }
      return [...prev, { ...item, quantity: Math.min(qty, item.stock) }];
    });
    toast.success(`${item.name} added to cart`);
  };
  const remove = (id: string) => setItems(prev => prev.filter(p => p.product_id !== id));
  const update = (id: string, qty: number) => setItems(prev => prev.map(p => p.product_id === id ? { ...p, quantity: Math.max(1, Math.min(qty, p.stock)) } : p));
  const clear = () => setItems([]);

  const count = items.reduce((a, b) => a + b.quantity, 0);
  const subtotal = items.reduce((a, b) => a + b.price * b.quantity, 0);

  return <CartContext.Provider value={{ items, add, remove, update, clear, count, subtotal }}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
};
