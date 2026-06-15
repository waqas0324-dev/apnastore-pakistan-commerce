import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";
import { toast } from "sonner";

type WishlistCtx = {
  ids: Set<string>;
  toggle: (productId: string, name?: string) => Promise<void>;
  count: number;
};

const Ctx = createContext<WishlistCtx | null>(null);
const KEY = "apnastore_wishlist";

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      supabase.from("wishlists").select("product_id").eq("user_id", user.id).then(({ data }) => {
        setIds(new Set((data ?? []).map(d => d.product_id)));
      });
    } else {
      try { const raw = localStorage.getItem(KEY); if (raw) setIds(new Set(JSON.parse(raw))); } catch {}
    }
  }, [user]);

  useEffect(() => { if (!user) localStorage.setItem(KEY, JSON.stringify([...ids])); }, [ids, user]);

  const toggle = async (productId: string, name?: string) => {
    const has = ids.has(productId);
    const next = new Set(ids);
    if (has) next.delete(productId); else next.add(productId);
    setIds(next);
    if (user) {
      if (has) await supabase.from("wishlists").delete().eq("user_id", user.id).eq("product_id", productId);
      else await supabase.from("wishlists").insert({ user_id: user.id, product_id: productId });
    }
    toast.success(has ? `Removed${name ? " "+name : ""} from wishlist` : `Added${name ? " "+name : ""} to wishlist`);
  };

  return <Ctx.Provider value={{ ids, toggle, count: ids.size }}>{children}</Ctx.Provider>;
}

export const useWishlist = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useWishlist requires WishlistProvider");
  return c;
};
