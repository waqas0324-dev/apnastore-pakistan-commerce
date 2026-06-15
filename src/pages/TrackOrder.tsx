import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import StoreLayout from "@/components/storefront/StoreLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPKR, formatDateTime } from "@/lib/format";
import { toast } from "sonner";

const STATUSES = ["pending","confirmed","processing","shipped","delivered"] as const;

export default function TrackOrder() {
  const [sp] = useSearchParams();
  const [orderNo, setOrderNo] = useState(sp.get("order") ?? "");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const search = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!orderNo || !phone) return;
    setLoading(true);
    const { data, error } = await supabase.rpc("track_order", { _order_number: orderNo, _phone: phone });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    if (!data || (data as any[]).length === 0) { toast.error("Order not found. Check your order number and phone."); setResult(null); return; }
    setResult((data as any[])[0]);
  };

  return (
    <StoreLayout>
      <div className="container-app py-10 max-w-2xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Track Your Order</h1>
        <p className="text-muted-foreground mb-6">Enter your order number and phone number used at checkout.</p>
        <form onSubmit={search} className="border rounded-lg p-5 space-y-4 mb-6">
          <div><Label>Order Number</Label><Input value={orderNo} onChange={e=>setOrderNo(e.target.value)} placeholder="AS241215XXXXX" required/></div>
          <div><Label>Phone Number</Label><Input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="03XX XXXXXXX" required/></div>
          <Button type="submit" disabled={loading}>{loading?"Searching...":"Track Order"}</Button>
        </form>

        {result && (
          <div className="border rounded-lg p-5">
            <div className="flex justify-between mb-4">
              <div>
                <div className="text-sm text-muted-foreground">Order #</div>
                <div className="font-bold text-primary">{result.order_number}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Total</div>
                <div className="font-bold">{formatPKR(result.total)}</div>
              </div>
            </div>
            <div className="text-sm mb-4">Placed on {formatDateTime(result.created_at)} • {result.full_name}, {result.city}</div>

            {result.status === "cancelled" ? (
              <div className="bg-destructive/10 text-destructive p-4 rounded font-semibold text-center">This order has been cancelled.</div>
            ) : (
              <div className="flex items-center justify-between mt-6">
                {STATUSES.map((s, i) => {
                  const currentIdx = STATUSES.indexOf(result.status);
                  const done = i <= currentIdx;
                  return (
                    <div key={s} className="flex-1 flex flex-col items-center relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10 ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{i+1}</div>
                      <div className={`text-xs mt-2 capitalize ${done?'font-semibold':'text-muted-foreground'}`}>{s}</div>
                      {i < STATUSES.length - 1 && <div className={`absolute top-4 left-1/2 w-full h-0.5 ${i < currentIdx ? 'bg-primary' : 'bg-muted'}`}/>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
