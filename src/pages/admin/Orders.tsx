import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { formatPKR, formatDateTime } from "@/lib/format";
import { Eye } from "lucide-react";

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [viewing, setViewing] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);

  const load = async () => {
    let query = supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (status !== "all") query = query.eq("status", status as any);
    if (search) query = query.or(`order_number.ilike.%${search}%,phone.ilike.%${search}%,full_name.ilike.%${search}%`);
    const { data } = await query;
    setOrders(data ?? []);
  };

  useEffect(() => { load(); }, [search, status]);

  const view = async (order: any) => {
    setViewing(order);
    const { data } = await supabase.from("order_items").select("*").eq("order_id", order.id);
    setItems(data ?? []);
  };

  const updateOrder = async (patch: any) => {
    const { error } = await supabase.from("orders").update(patch as any).eq("id", viewing.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Updated");
      setViewing({ ...viewing, ...patch });
      load();
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Orders</h1>
      <div className="flex gap-2 mb-4 flex-wrap">
        <Input placeholder="Search order #, name, phone..." value={search} onChange={e => setSearch(e.target.value)} className="max-w-sm" />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Statuses</SelectItem>{STATUSES.map(item => <SelectItem key={item} value={item} className="capitalize">{item}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="bg-card border rounded overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted"><tr><th className="p-3 text-left">Order #</th><th className="text-left">Date</th><th className="text-left">Customer</th><th className="text-left">Phone</th><th>Payment</th><th>Payment Status</th><th>Status</th><th className="text-right">Total</th><th></th></tr></thead>
          <tbody>{orders.map(order => (
            <tr key={order.id} className="border-t">
              <td className="p-3 font-medium text-primary">{order.order_number}</td>
              <td className="text-muted-foreground">{formatDateTime(order.created_at)}</td>
              <td>{order.full_name}</td>
              <td>{order.phone}</td>
              <td className="text-center text-xs uppercase">{order.payment_method.replace("_", " ")}</td>
              <td className="text-center"><span className="capitalize text-xs bg-muted px-2 py-0.5 rounded">{order.payment_status ?? "pending"}</span></td>
              <td className="text-center"><span className="capitalize text-xs bg-muted px-2 py-0.5 rounded">{order.status}</span></td>
              <td className="text-right font-medium">{formatPKR(order.total)}</td>
              <td className="text-right pr-3"><Button variant="ghost" size="icon" onClick={() => view(order)}><Eye className="w-4 h-4" /></Button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      <Dialog open={!!viewing} onOpenChange={open => !open && setViewing(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-auto">
          {viewing && <>
            <DialogHeader><DialogTitle>Order {viewing.order_number}</DialogTitle></DialogHeader>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="border rounded p-3">
                <div className="font-semibold mb-2">Customer</div>
                <div>{viewing.full_name}</div>
                <div>{viewing.phone}</div>
                {viewing.email && <div>{viewing.email}</div>}
                <div className="text-muted-foreground mt-2">{viewing.address_line}<br />{viewing.area && `${viewing.area}, `}{viewing.city}</div>
                {viewing.notes && <div className="mt-2 italic">"{viewing.notes}"</div>}
              </div>
              <div className="border rounded p-3 space-y-3">
                <div><Label>Order Status</Label>
                  <Select value={viewing.status} onValueChange={value => updateOrder({ status: value })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map(item => <SelectItem key={item} value={item} className="capitalize">{item}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Payment Status</Label>
                  <Select value={viewing.payment_status ?? "pending"} onValueChange={value => updateOrder({ payment_status: value })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{PAYMENT_STATUSES.map(item => <SelectItem key={item} value={item} className="capitalize">{item}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Internal Notes</Label><Textarea value={viewing.admin_notes ?? ""} onChange={e => setViewing({ ...viewing, admin_notes: e.target.value })} onBlur={() => updateOrder({ admin_notes: viewing.admin_notes })} /></div>
              </div>
            </div>

            <div className="border rounded mt-4 p-3 text-sm space-y-1">
              <div><strong>Payment Method:</strong> {viewing.payment_method.replace("_", " ").toUpperCase()}</div>
              {viewing.payment_sender && <div><strong>Sender Account:</strong> {viewing.payment_sender}</div>}
              {viewing.payment_reference && <div><strong>Transaction / Reference ID:</strong> {viewing.payment_reference}</div>}
              {viewing.payment_method !== "cod" && !viewing.payment_reference && <div className="text-destructive">No payment reference was provided.</div>}
            </div>

            <div className="border rounded mt-4">
              <table className="w-full text-sm">
                <thead className="bg-muted"><tr><th className="p-2 text-left">Item</th><th>Qty</th><th className="text-right">Price</th><th className="text-right pr-3">Subtotal</th></tr></thead>
                <tbody>{items.map(item => (
                  <tr key={item.id} className="border-t"><td className="p-2 flex items-center gap-2"><div className="w-8 h-8 bg-muted rounded">{item.image_url && <img src={item.image_url} className="w-full h-full object-cover rounded" alt="" />}</div>{item.name}</td><td className="text-center">{item.quantity}</td><td className="text-right">{formatPKR(item.price)}</td><td className="text-right pr-3 font-medium">{formatPKR(item.subtotal)}</td></tr>
                ))}</tbody>
              </table>
            </div>
            <div className="border rounded mt-4 p-3 text-sm space-y-1 max-w-xs ml-auto">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(viewing.subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{formatPKR(viewing.shipping_fee)}</span></div>
              {Number(viewing.discount) > 0 && <div className="flex justify-between text-success"><span>Discount</span><span>-{formatPKR(viewing.discount)}</span></div>}
              <div className="flex justify-between font-bold text-base pt-1 border-t"><span>Total</span><span className="text-primary">{formatPKR(viewing.total)}</span></div>
            </div>
          </>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
