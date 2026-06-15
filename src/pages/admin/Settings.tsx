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

  useEffect(() => {
    supabase.from("settings").select("*").eq("id", 1).maybeSingle().then(({ data }) => setS(data));
  }, []);

  if (!s) return <div>Loading...</div>;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload = {
      ...s,
      shipping_fee: Number(s.shipping_fee),
      free_shipping_threshold: Number(s.free_shipping_threshold),
    };
    const { error } = await supabase.from("settings").update(payload as any).eq("id", 1);
    if (error) toast.error(error.message);
    else toast.success("Settings saved");
  };

  const setField = (key: string, value: any) => setS({ ...s, [key]: value });
  const setSocial = (key: string, value: string) => setS({ ...s, social: { ...s.social, [key]: value } });

  return (
    <form onSubmit={save} className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Site Settings</h1>

      <section className="bg-card border rounded-lg p-5 space-y-3">
        <h2 className="font-bold">Store Info</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>Store Name</Label><Input value={s.store_name ?? ""} onChange={e => setField("store_name", e.target.value)} /></div>
          <div><Label>Logo URL</Label><Input value={s.logo_url ?? ""} onChange={e => setField("logo_url", e.target.value)} /></div>
          <div><Label>Contact Email</Label><Input type="email" value={s.contact_email ?? ""} onChange={e => setField("contact_email", e.target.value)} /></div>
          <div><Label>Contact Phone</Label><Input value={s.contact_phone ?? ""} onChange={e => setField("contact_phone", e.target.value)} /></div>
        </div>
      </section>

      <section className="bg-card border rounded-lg p-5 space-y-3">
        <h2 className="font-bold">Social Links</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {["facebook", "instagram", "youtube", "tiktok"].map(key => (
            <div key={key}><Label className="capitalize">{key}</Label><Input value={s.social?.[key] ?? ""} onChange={e => setSocial(key, e.target.value)} /></div>
          ))}
        </div>
      </section>

      <section className="bg-card border rounded-lg p-5 space-y-5">
        <h2 className="font-bold">Shipping & Payment</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>Shipping Fee (Rs.)</Label><Input type="number" value={s.shipping_fee} onChange={e => setField("shipping_fee", e.target.value)} /></div>
          <div><Label>Free Shipping Threshold (Rs.)</Label><Input type="number" value={s.free_shipping_threshold} onChange={e => setField("free_shipping_threshold", e.target.value)} /></div>
        </div>

        <div className="rounded-lg border p-4 space-y-3">
          <label className="flex items-center gap-2 font-medium">
            <Checkbox checked={s.cod_enabled} onCheckedChange={value => setField("cod_enabled", !!value)} />
            Cash on Delivery enabled
          </label>
        </div>

        <div className="rounded-lg border p-4 space-y-3">
          <label className="flex items-center gap-2 font-medium">
            <Checkbox checked={!!s.easypaisa_enabled} onCheckedChange={value => setField("easypaisa_enabled", !!value)} />
            Easypaisa enabled
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>Account Title</Label><Input value={s.easypaisa_account_name ?? ""} onChange={e => setField("easypaisa_account_name", e.target.value)} /></div>
            <div><Label>Account Number</Label><Input value={s.easypaisa_account_number ?? ""} onChange={e => setField("easypaisa_account_number", e.target.value)} placeholder="03XX XXXXXXX" /></div>
          </div>
        </div>

        <div className="rounded-lg border p-4 space-y-3">
          <label className="flex items-center gap-2 font-medium">
            <Checkbox checked={!!s.jazzcash_enabled} onCheckedChange={value => setField("jazzcash_enabled", !!value)} />
            JazzCash enabled
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>Account Title</Label><Input value={s.jazzcash_account_name ?? ""} onChange={e => setField("jazzcash_account_name", e.target.value)} /></div>
            <div><Label>Account Number</Label><Input value={s.jazzcash_account_number ?? ""} onChange={e => setField("jazzcash_account_number", e.target.value)} placeholder="03XX XXXXXXX" /></div>
          </div>
        </div>

        <div className="rounded-lg border p-4 space-y-3">
          <label className="flex items-center gap-2 font-medium">
            <Checkbox checked={s.bank_transfer_enabled} onCheckedChange={value => setField("bank_transfer_enabled", !!value)} />
            Bank Transfer enabled
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>Bank Name</Label><Input value={s.bank_name ?? ""} onChange={e => setField("bank_name", e.target.value)} /></div>
            <div><Label>Account Title</Label><Input value={s.bank_account_title ?? ""} onChange={e => setField("bank_account_title", e.target.value)} /></div>
            <div><Label>Account Number</Label><Input value={s.bank_account_number ?? ""} onChange={e => setField("bank_account_number", e.target.value)} /></div>
            <div><Label>IBAN</Label><Input value={s.bank_iban ?? ""} onChange={e => setField("bank_iban", e.target.value)} /></div>
          </div>
          <div><Label>Bank Transfer Instructions</Label><Textarea rows={3} value={s.bank_transfer_instructions ?? ""} onChange={e => setField("bank_transfer_instructions", e.target.value)} /></div>
        </div>
      </section>

      <section className="bg-card border rounded-lg p-5 space-y-3">
        <h2 className="font-bold">Homepage Promotion</h2>
        <div><Label>Hero Title</Label><Input value={s.hero_text ?? ""} onChange={e => setField("hero_text", e.target.value)} /></div>
        <div><Label>Hero Subtitle</Label><Input value={s.hero_subtext ?? ""} onChange={e => setField("hero_subtext", e.target.value)} /></div>
      </section>

      <Button type="submit" size="lg">Save Settings</Button>
    </form>
  );
}
