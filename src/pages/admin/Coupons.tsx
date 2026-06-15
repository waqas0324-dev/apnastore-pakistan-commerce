import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Edit, Plus, Trash2 } from "lucide-react";

const empty = { code:"", type:"percentage", value:10, min_order:0, expiry:"", usage_limit:null as number|null, active:true };

export default function AdminCoupons() {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);

  const load = () => supabase.from("coupons").select("*").order("created_at",{ascending:false}).then(({data})=>setItems(data??[]));
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, code: form.code.toUpperCase().trim(), value: Number(form.value), min_order: Number(form.min_order), usage_limit: form.usage_limit?Number(form.usage_limit):null, expiry: form.expiry || null };
    const { error } = editing ? await supabase.from("coupons").update(payload).eq("id", editing.id) : await supabase.from("coupons").insert(payload);
    if (error) toast.error(error.message); else { toast.success("Saved"); setOpen(false); load(); }
  };
  const del = async (id: string) => { if (confirm("Delete?")) { await supabase.from("coupons").delete().eq("id", id); load(); } };

  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="text-2xl font-bold">Coupons</h1><Button onClick={()=>{setEditing(null);setForm(empty);setOpen(true);}}><Plus className="w-4 h-4 mr-1"/>New</Button></div>
      <div className="bg-card border rounded overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted"><tr><th className="p-3 text-left">Code</th><th>Type</th><th className="text-right">Value</th><th className="text-right">Min Order</th><th>Used</th><th>Active</th><th></th></tr></thead>
          <tbody>{items.map(c => (
            <tr key={c.id} className="border-t">
              <td className="p-3 font-mono font-bold text-primary">{c.code}</td>
              <td className="text-center capitalize">{c.type}</td>
              <td className="text-right">{c.type==="percentage"?`${c.value}%`:`Rs. ${c.value}`}</td>
              <td className="text-right">Rs. {c.min_order}</td>
              <td className="text-center">{c.used_count}{c.usage_limit?`/${c.usage_limit}`:""}</td>
              <td className="text-center">{c.active?"✓":"✗"}</td>
              <td className="text-right pr-3"><Button variant="ghost" size="icon" onClick={()=>{setEditing(c);setForm({...c, expiry: c.expiry?c.expiry.slice(0,10):""});setOpen(true);}}><Edit className="w-4 h-4"/></Button><Button variant="ghost" size="icon" onClick={()=>del(c.id)}><Trash2 className="w-4 h-4 text-destructive"/></Button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?"Edit":"New"} Coupon</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-3">
            <div><Label>Code</Label><Input value={form.code} onChange={e=>setForm({...form,code:e.target.value})} required/></div>
            <div><Label>Type</Label>
              <Select value={form.type} onValueChange={v=>setForm({...form,type:v})}><SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent><SelectItem value="percentage">Percentage</SelectItem><SelectItem value="fixed">Fixed (Rs.)</SelectItem></SelectContent></Select>
            </div>
            <div><Label>Value</Label><Input type="number" step="0.01" value={form.value} onChange={e=>setForm({...form,value:e.target.value})} required/></div>
            <div><Label>Minimum Order (Rs.)</Label><Input type="number" value={form.min_order} onChange={e=>setForm({...form,min_order:e.target.value})}/></div>
            <div><Label>Expiry Date</Label><Input type="date" value={form.expiry??""} onChange={e=>setForm({...form,expiry:e.target.value})}/></div>
            <div><Label>Usage Limit</Label><Input type="number" value={form.usage_limit??""} onChange={e=>setForm({...form,usage_limit:e.target.value||null})} placeholder="unlimited"/></div>
            <label className="flex items-center gap-2"><Checkbox checked={form.active} onCheckedChange={v=>setForm({...form,active:!!v})}/> Active</label>
            <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancel</Button><Button type="submit">Save</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
