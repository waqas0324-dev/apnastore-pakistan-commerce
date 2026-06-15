import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Edit, Plus, Trash2 } from "lucide-react";
import { formatPKR } from "@/lib/format";

const empty = { name:"", slug:"", sku:"", category_id:"", price:0, sale_price:null as number|null, stock:0, status:"active", featured:false, best_seller:false, new_arrival:false, short_description:"", description:"", image_url:"", badge:"" };

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);

  const load = async () => {
    let q = supabase.from("products").select("*, categories(name)").order("created_at", { ascending: false });
    if (search) q = q.ilike("name", `%${search}%`);
    const { data } = await q;
    setProducts(data ?? []);
  };
  useEffect(() => { load(); }, [search]);
  useEffect(() => { supabase.from("categories").select("id,name").order("name").then(({data})=>setCats(data??[])); }, []);

  const startEdit = (p: any) => {
    setEditing(p);
    setForm({ ...p, sale_price: p.sale_price ?? null });
    setOpen(true);
  };
  const startNew = () => { setEditing(null); setForm(empty); setOpen(true); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const payload: any = { ...form, slug, price: Number(form.price), sale_price: form.sale_price?Number(form.sale_price):null, stock: Number(form.stock), category_id: form.category_id || null };
    delete payload.categories;
    const { error } = editing ? await supabase.from("products").update(payload).eq("id", editing.id) : await supabase.from("products").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(editing ? "Updated" : "Created");
    setOpen(false); load();
  };

  const del = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); load(); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4 gap-3">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button onClick={startNew}><Plus className="w-4 h-4 mr-1"/>New Product</Button>
      </div>
      <Input placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)} className="max-w-sm mb-4"/>
      <div className="bg-card border rounded overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted"><tr><th className="p-3 text-left">Product</th><th className="text-left">Category</th><th className="text-right">Price</th><th className="text-right">Stock</th><th>Status</th><th></th></tr></thead>
          <tbody>{products.map(p => (
            <tr key={p.id} className="border-t">
              <td className="p-3 flex items-center gap-2"><div className="w-10 h-10 bg-muted rounded overflow-hidden shrink-0">{p.image_url && <img src={p.image_url} className="w-full h-full object-cover" alt=""/>}</div><div className="min-w-0"><div className="font-medium truncate max-w-xs">{p.name}</div><div className="text-xs text-muted-foreground">{p.sku}</div></div></td>
              <td>{p.categories?.name ?? "-"}</td>
              <td className="text-right">{formatPKR(p.sale_price ?? p.price)}</td>
              <td className={`text-right ${p.stock<10?'text-destructive font-bold':''}`}>{p.stock}</td>
              <td className="text-center"><span className="text-xs bg-muted px-2 py-0.5 rounded">{p.status}</span></td>
              <td className="text-right pr-3"><Button variant="ghost" size="icon" onClick={()=>startEdit(p)}><Edit className="w-4 h-4"/></Button><Button variant="ghost" size="icon" onClick={()=>del(p.id)}><Trash2 className="w-4 h-4 text-destructive"/></Button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Product" : "New Product"}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><Label>Name *</Label><Input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
              <div><Label>Slug</Label><Input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} placeholder="auto"/></div>
              <div><Label>SKU</Label><Input value={form.sku??""} onChange={e=>setForm({...form,sku:e.target.value})}/></div>
              <div><Label>Category</Label>
                <Select value={form.category_id??""} onValueChange={v=>setForm({...form,category_id:v})}><SelectTrigger><SelectValue placeholder="Select"/></SelectTrigger>
                  <SelectContent>{cats.map(c=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select>
              </div>
              <div><Label>Badge</Label><Input value={form.badge??""} onChange={e=>setForm({...form,badge:e.target.value})} placeholder="NEW / HOT"/></div>
              <div><Label>Price (Rs.) *</Label><Input type="number" step="0.01" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required/></div>
              <div><Label>Sale Price (Rs.)</Label><Input type="number" step="0.01" value={form.sale_price??""} onChange={e=>setForm({...form,sale_price:e.target.value||null})}/></div>
              <div><Label>Stock *</Label><Input type="number" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} required/></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v=>setForm({...form,status:v})}><SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="draft">Draft</SelectItem></SelectContent></Select>
              </div>
              <div className="col-span-2"><Label>Image URL</Label><Input value={form.image_url??""} onChange={e=>setForm({...form,image_url:e.target.value})}/>{form.image_url && <img src={form.image_url} className="mt-2 w-24 h-24 object-cover rounded border"/>}</div>
              <div className="col-span-2"><Label>Short Description</Label><Input value={form.short_description??""} onChange={e=>setForm({...form,short_description:e.target.value})}/></div>
              <div className="col-span-2"><Label>Full Description</Label><Textarea rows={4} value={form.description??""} onChange={e=>setForm({...form,description:e.target.value})}/></div>
              <div className="col-span-2 flex flex-wrap gap-4">
                <label className="flex items-center gap-2"><Checkbox checked={form.featured} onCheckedChange={v=>setForm({...form,featured:!!v})}/> Featured</label>
                <label className="flex items-center gap-2"><Checkbox checked={form.best_seller} onCheckedChange={v=>setForm({...form,best_seller:!!v})}/> Best Seller</label>
                <label className="flex items-center gap-2"><Checkbox checked={form.new_arrival} onCheckedChange={v=>setForm({...form,new_arrival:!!v})}/> New Arrival</label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancel</Button><Button type="submit">Save</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
