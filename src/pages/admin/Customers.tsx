import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { formatPKR, formatDate } from "@/lib/format";

export default function AdminCustomers() {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      let q = supabase.from("profiles").select("*");
      if (search) q = q.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`);
      const { data } = await q.order("created_at", { ascending: false });
      const profiles = data ?? [];
      // Aggregate orders
      const ids = profiles.map(p=>p.id);
      const { data: orders } = await supabase.from("orders").select("user_id,total,status").in("user_id", ids.length?ids:["00000000-0000-0000-0000-000000000000"]);
      const stats: Record<string,{count:number;spent:number}> = {};
      (orders??[]).forEach(o=>{
        if(!o.user_id) return;
        if(!stats[o.user_id]) stats[o.user_id] = {count:0, spent:0};
        stats[o.user_id].count++;
        if(o.status!=="cancelled") stats[o.user_id].spent += Number(o.total);
      });
      setList(profiles.map(p=>({...p, orderCount: stats[p.id]?.count ?? 0, totalSpent: stats[p.id]?.spent ?? 0})));
    })();
  }, [search]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Customers</h1>
      <Input placeholder="Search name, email, phone..." value={search} onChange={e=>setSearch(e.target.value)} className="max-w-sm mb-4"/>
      <div className="bg-card border rounded overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted"><tr><th className="p-3 text-left">Name</th><th className="text-left">Email</th><th className="text-left">Phone</th><th>Joined</th><th>Orders</th><th className="text-right pr-3">Total Spent</th></tr></thead>
          <tbody>{list.map(c => (
            <tr key={c.id} className="border-t">
              <td className="p-3 font-medium">{c.full_name ?? "-"}</td>
              <td className="text-muted-foreground">{c.email}</td>
              <td>{c.phone ?? "-"}</td>
              <td className="text-center">{formatDate(c.created_at)}</td>
              <td className="text-center">{c.orderCount}</td>
              <td className="text-right pr-3 font-medium">{formatPKR(c.totalSpent)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
