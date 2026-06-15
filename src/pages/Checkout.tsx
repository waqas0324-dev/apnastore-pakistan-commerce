import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StoreLayout from "@/components/storefront/StoreLayout";
import { useCart } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { z } from "zod";
import { toast } from "sonner";
import { formatPKR } from "@/lib/format";

const schema = z.object({
  full_name: z.string().trim().min(2, "Name is required").max(100),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, "Valid phone required"),
  email: z.string().trim().email().optional().or(z.literal("")),
  address_line: z.string().trim().min(5, "Address is required").max(300),
  city: z.string().trim().min(2, "City required").max(60),
  area: z.string().trim().max(80).optional(),
});

type PaymentMethod = "cod" | "easypaisa" | "jazzcash" | "bank_transfer";

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", address_line: "", city: "", area: "" });
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [paymentSender, setPaymentSender] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState("");
  const [settings, setSettings] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.from("settings").select("*").eq("id", 1).maybeSingle().then(({ data }) => {
      setSettings(data);
      if (data?.cod_enabled !== false) setPayment("cod");
      else if ((data as any)?.easypaisa_enabled) setPayment("easypaisa");
      else if ((data as any)?.jazzcash_enabled) setPayment("jazzcash");
      else if (data?.bank_transfer_enabled) setPayment("bank_transfer");
    });
  }, []);

  useEffect(() => {
    if (items.length === 0 && !submitting) navigate("/cart");
  }, [items, submitting, navigate]);

  useEffect(() => {
    setPaymentSender("");
    setPaymentReference("");
  }, [payment]);

  const shipping = settings ? (subtotal >= Number(settings.free_shipping_threshold) ? 0 : Number(settings.shipping_fee)) : 0;
  const total = Math.max(subtotal + shipping - discount, 0);

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    const { data } = await supabase.from("coupons").select("*").eq("code", coupon.trim().toUpperCase()).eq("active", true).maybeSingle();
    if (!data) { toast.error("Invalid coupon"); return; }
    if (data.expiry && new Date(data.expiry) < new Date()) { toast.error("Coupon expired"); return; }
    if (Number(data.min_order) > subtotal) { toast.error(`Minimum order ${formatPKR(data.min_order)} required`); return; }
    const couponDiscount = data.type === "percentage" ? Math.round(subtotal * Number(data.value) / 100) : Number(data.value);
    setDiscount(couponDiscount);
    setAppliedCode(data.code);
    toast.success(`Coupon applied: -${formatPKR(couponDiscount)}`);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    if (payment !== "cod" && (!paymentSender.trim() || !paymentReference.trim())) {
      toast.error("Enter the sender account and transaction/reference ID.");
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.rpc("place_order", {
      _customer: parsed.data,
      _items: items.map(item => ({ product_id: item.product_id, quantity: item.quantity })),
      _payment_method: payment as any,
      _coupon_code: appliedCode || null,
      _notes: notes || null,
    });

    if (error) { toast.error(error.message); setSubmitting(false); return; }
    const result = Array.isArray(data) ? data[0] : data;

    if (payment !== "cod") {
      const { error: paymentError } = await supabase.rpc("save_order_payment_details" as any, {
        _order_id: result.order_id,
        _order_phone: parsed.data.phone,
        _payment_reference: paymentReference.trim(),
        _payment_sender: paymentSender.trim(),
      } as any);
      if (paymentError) {
        toast.error("Order created, but payment reference could not be saved. Please contact the store.");
      }
    }

    clear();
    navigate(`/order-success/${result.order_number}`);
  };

  const manualPaymentDetails = payment === "easypaisa"
    ? { title: "Easypaisa", name: settings?.easypaisa_account_name, number: settings?.easypaisa_account_number, sender: "Your Easypaisa number" }
    : payment === "jazzcash"
      ? { title: "JazzCash", name: settings?.jazzcash_account_name, number: settings?.jazzcash_account_number, sender: "Your JazzCash number" }
      : payment === "bank_transfer"
        ? { title: settings?.bank_name || "Bank Transfer", name: settings?.bank_account_title, number: settings?.bank_iban || settings?.bank_account_number, sender: "Your bank account / sender name" }
        : null;

  return (
    <StoreLayout>
      <div className="container-app py-8">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Checkout</h1>
        <form onSubmit={submit} className="grid md:grid-cols-[1fr_380px] gap-8">
          <div className="space-y-6">
            <div className="border rounded-lg p-5">
              <h2 className="font-bold text-lg mb-4">Delivery Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2"><Label>Full Name *</Label><Input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required /></div>
                <div><Label>Phone *</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="03XX XXXXXXX" required /></div>
                <div><Label>Email (optional)</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                <div className="sm:col-span-2"><Label>Complete Address *</Label><Textarea value={form.address_line} onChange={e => setForm({ ...form, address_line: e.target.value })} required /></div>
                <div><Label>City *</Label><Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} required /></div>
                <div><Label>Area / Town</Label><Input value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} /></div>
                <div className="sm:col-span-2"><Label>Order Notes</Label><Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any special instructions..." /></div>
              </div>
            </div>

            <div className="border rounded-lg p-5">
              <h2 className="font-bold text-lg mb-4">Payment Method</h2>
              <RadioGroup value={payment} onValueChange={value => setPayment(value as PaymentMethod)} className="space-y-2">
                {settings?.cod_enabled !== false && (
                  <label className="flex items-start gap-3 border rounded p-3 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                    <RadioGroupItem value="cod" className="mt-1" />
                    <div><div className="font-medium">Cash on Delivery</div><div className="text-sm text-muted-foreground">Pay in cash when your order arrives.</div></div>
                  </label>
                )}
                {settings?.easypaisa_enabled && (
                  <label className="flex items-start gap-3 border rounded p-3 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                    <RadioGroupItem value="easypaisa" className="mt-1" />
                    <div><div className="font-medium">Easypaisa</div><div className="text-sm text-muted-foreground">Transfer from your Easypaisa account.</div></div>
                  </label>
                )}
                {settings?.jazzcash_enabled && (
                  <label className="flex items-start gap-3 border rounded p-3 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                    <RadioGroupItem value="jazzcash" className="mt-1" />
                    <div><div className="font-medium">JazzCash</div><div className="text-sm text-muted-foreground">Transfer from your JazzCash account.</div></div>
                  </label>
                )}
                {settings?.bank_transfer_enabled && (
                  <label className="flex items-start gap-3 border rounded p-3 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                    <RadioGroupItem value="bank_transfer" className="mt-1" />
                    <div><div className="font-medium">Bank Transfer</div><div className="text-sm text-muted-foreground">Transfer directly to the store bank account.</div></div>
                  </label>
                )}
              </RadioGroup>

              {manualPaymentDetails && (
                <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-3">
                  <div className="font-semibold">Send {formatPKR(total)} via {manualPaymentDetails.title}</div>
                  {manualPaymentDetails.name && <div className="text-sm">Account Title: <strong>{manualPaymentDetails.name}</strong></div>}
                  {manualPaymentDetails.number && <div className="text-sm">Account / IBAN: <strong>{manualPaymentDetails.number}</strong></div>}
                  {payment === "bank_transfer" && settings?.bank_account_number && <div className="text-sm">Account Number: <strong>{settings.bank_account_number}</strong></div>}
                  {payment === "bank_transfer" && settings?.bank_transfer_instructions && <div className="text-sm whitespace-pre-wrap">{settings.bank_transfer_instructions}</div>}
                  <div className="grid sm:grid-cols-2 gap-3 pt-2">
                    <div><Label>{manualPaymentDetails.sender} *</Label><Input value={paymentSender} onChange={e => setPaymentSender(e.target.value)} required /></div>
                    <div><Label>Transaction / Reference ID *</Label><Input value={paymentReference} onChange={e => setPaymentReference(e.target.value)} required /></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <aside className="border rounded-lg p-5 h-fit md:sticky md:top-24">
            <h2 className="font-bold text-lg mb-4">Your Order</h2>
            <div className="space-y-2 mb-4 max-h-64 overflow-auto">
              {items.map(item => (
                <div key={item.product_id} className="flex gap-2 text-sm">
                  <div className="w-12 h-12 bg-muted rounded overflow-hidden shrink-0">{item.image_url && <img src={item.image_url} className="w-full h-full object-cover" alt="" />}</div>
                  <div className="flex-1 min-w-0"><div className="line-clamp-1">{item.name}</div><div className="text-muted-foreground">x{item.quantity}</div></div>
                  <div className="font-medium">{formatPKR(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mb-4">
              <Input placeholder="Coupon code" value={coupon} onChange={e => setCoupon(e.target.value)} />
              <Button type="button" variant="outline" onClick={applyCoupon}>Apply</Button>
            </div>
            <div className="space-y-2 text-sm border-t pt-3">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatPKR(shipping)}</span></div>
              {discount > 0 && <div className="flex justify-between text-success"><span>Discount ({appliedCode})</span><span>-{formatPKR(discount)}</span></div>}
              <div className="flex justify-between text-lg font-bold border-t pt-2"><span>Total</span><span className="text-primary">{formatPKR(total)}</span></div>
            </div>
            <Button type="submit" disabled={submitting} className="w-full mt-4" size="lg">{submitting ? "Placing order..." : "Place Order"}</Button>
            <p className="text-xs text-muted-foreground mt-3 text-center">By placing your order you agree to our terms.</p>
          </aside>
        </form>
      </div>
    </StoreLayout>
  );
}
