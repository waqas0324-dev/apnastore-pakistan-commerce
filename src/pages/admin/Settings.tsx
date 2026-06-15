import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

export default function AdminSettings() {
  const [s, setS] = useState<any>(null);

  useEffect(() => { supabase.from("settings").select("*").eq("id",1).maybeSingle().then(({data})=>setS(data)); }, []);

  if (!s) return <div>Loading...</div>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...s, shipping_fee: Number(s.shipping_fee), free_shipping_threshold: Number(s.free_shipping_threshold) };
    const { error } = await supabase.from("settings").update(payload).eq("id", 1);
    if (error) toast.error(error.message); else toast.success("Settings saved");
  };

  const setField = (k: string, v: any) => setS({...s, [k]: v});
  const setSocial = (k: string, v: string) => setS({...s, social: {...s.social, [k]: v}});

  return (
    <form onSubmit={save} className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Site Settings</h1>

      <section className="bg-card border rounded-lg p-5 space-y-3">
        <h2 className="font-bold">Store Info</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>Store Name</Label><Input value={s.store_name??""} onChange={e=>setField("store_name",e.target.value)}/></div>
          <div><Label>Logo URL</Label><Input value={s.logo_url??""} onChange={e=>setField("logo_url",e.target.value)}/></div>
          <div><Label>Contact Email</Label><Input type="email" value={s.contact_email??""} onChange={e=>setField("contact_email",e.target.value)}/></div>
          <div><Label>Contact Phone</Label><Input value={s.contact_phone??""} onChange={e=>setField("contact_phone",e.target.value)}/></div>
        </div>
      </section>

      <section className="bg-card border rounded-lg p-5 space-y-3">
        <h2 className="font-bold">Social Links</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {["facebook","instagram","youtube","tiktok"].map(k => (
            <div key={k}><Label className="capitalize">{k}</Label><Input value={s.social?.[k]??""} onChange={e=>setSocial(k, e.target.value)}/></div>
          ))}
        </div>
      </section>

      <section className="bg-card border rounded-lg p-5 space-y-3">
        <h2 className="font-bold">Shipping & Payment</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>Shipping Fee (Rs.)</Label><Input type="number" value={s.shipping_fee} onChange={e=>setField("shipping_fee",e.target.value)}/></div>
          <div><Label>Free Shipping Threshold (Rs.)</Label><Input type="number" value={s.free_shipping_threshold} onChange={e=>setField("free_shipping_threshold",e.target.value)}/></div>
        </div>
        <label className="flex items-center gap-2"><Checkbox checked={s.cod_enabled} onCheckedChange={v=>setField("cod_enabled",!!v)}/> Cash on Delivery enabled</label>
        <label className="flex items-center gap-2"><Checkbox checked={s.bank_transfer_enabled} onCheckedChange={v=>setField("bank_transfer_enabled",!!v)}/> Bank Transfer enabled</label>
        <div><Label>Bank Transfer Instructions</Label><Textarea rows={3} value={s.bank_transfer_instructions??""} onChange={e=>setField("bank_transfer_instructions",e.target.value)}/></div>
      </section>

      <section className="bg-card border rounded-lg p-5 space-y-3">
        <h2 className="font-bold">Homepage Promotion</h2>
        <div><Label>Hero Title</Label><Input value={s.hero_text??""} onChange={e=>setField("hero_text",e.target.value)}/></div>
        <div><Label>Hero Subtitle</Label><Input value={s.hero_subtext??""} onChange={e=>setField("hero_subtext",e.target.value)}/></div>
      </section>

      <Button type="submit" size="lg">Save Settings</Button>
    </form>
  );
}
