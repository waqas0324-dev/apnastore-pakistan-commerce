import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Edit, Plus, Trash2 } from "lucide-react";

const empty = { name:"", slug:"", sort_order:0, image_url:"" };

export default function AdminCategories() {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);

  const load = () => supabase.from("categories").select("*").order("sort_order").then(({data})=>setItems(data??[]));
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const payload = { ...form, slug, sort_order: Number(form.sort_order) };
    const { error } = editing ? await supabase.from("categories").update(payload).eq("id", editing.id) : await supabase.from("categories").insert(payload);
    if (error) toast.error(error.message); else { toast.success("Saved"); setOpen(false); load(); }
  };
  const del = async (id: string) => { if (confirm("Delete?")) { await supabase.from("categories").delete().eq("id", id); load(); } };

  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="text-2xl font-bold">Categories</h1><Button onClick={()=>{setEditing(null);setForm(empty);setOpen(true);}}><Plus className="w-4 h-4 mr-1"/>New</Button></div>
      <div className="bg-card border rounded">
        <table className="w-full text-sm">
          <thead className="bg-muted"><tr><th className="p-3 text-left">Name</th><th className="text-left">Slug</th><th>Order</th><th></th></tr></thead>
          <tbody>{items.map(c => (
            <tr key={c.id} className="border-t"><td className="p-3 font-medium">{c.name}</td><td>{c.slug}</td><td className="text-center">{c.sort_order}</td>
              <td className="text-right pr-3"><Button variant="ghost" size="icon" onClick={()=>{setEditing(c);setForm(c);setOpen(true);}}><Edit className="w-4 h-4"/></Button><Button variant="ghost" size="icon" onClick={()=>del(c.id)}><Trash2 className="w-4 h-4 text-destructive"/></Button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?"Edit":"New"} Category</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-3">
            <div><Label>Name</Label><Input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
            <div><Label>Slug</Label><Input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} placeholder="auto"/></div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e=>setForm({...form,sort_order:e.target.value})}/></div>
            <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancel</Button><Button type="submit">Save</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
