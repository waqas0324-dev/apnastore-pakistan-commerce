import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { DollarSign, ShoppingBag, Users, Package, AlertTriangle } from "lucide-react";
import { formatPKR, formatDate } from "@/lib/format";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ["#ff7900", "#091015", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ revenue: 0, orders: 0, customers: 0, products: 0, lowStock: 0 });
  const [recent, setRecent] = useState<any[]>([]);
  const [trend, setTrend] = useState<{ date: string; total: number }[]>([]);
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([]);
  const [topProducts, setTopProducts] = useState<{ name: string; qty: number }[]>([]);

  useEffect(() => {
    (async () => {
      const [orders, products, profiles] = await Promise.all([
        supabase.from("orders").select("total,status,created_at"),
        supabase.from("products").select("id,name,stock"),
        supabase.from("profiles").select("id"),
      ]);
      const allOrders = orders.data ?? [];
      const allProds = products.data ?? [];
      const revenue = allOrders.filter(o=>o.status!=="cancelled").reduce((a,b)=>a+Number(b.total),0);
      setStats({
        revenue,
        orders: allOrders.length,
        customers: profiles.data?.length ?? 0,
        products: allProds.length,
        lowStock: allProds.filter(p=>p.stock<10).length,
      });

      // Status data
      const sm: Record<string, number> = {};
      allOrders.forEach(o => { sm[o.status] = (sm[o.status]||0)+1; });
      setStatusData(Object.entries(sm).map(([name, value]) => ({ name, value })));

      // Trend (last 7 days)
      const days: Record<string, number> = {};
      for (let i=6;i>=0;i--){ const d=new Date();d.setDate(d.getDate()-i); days[d.toISOString().slice(0,10)]=0; }
      allOrders.forEach(o=>{ const d=o.created_at.slice(0,10); if(d in days) days[d]+=Number(o.total); });
      setTrend(Object.entries(days).map(([date,total])=>({date:date.slice(5),total})));

      // Recent orders
      const { data: rec } = await supabase.from("orders").select("order_number,full_name,total,status,created_at").order("created_at",{ascending:false}).limit(8);
      setRecent(rec ?? []);

      // Top products
      const { data: items } = await supabase.from("order_items").select("name,quantity");
      const tp: Record<string, number> = {};
      (items??[]).forEach((i:any)=>{ tp[i.name]=(tp[i.name]||0)+i.quantity; });
      setTopProducts(Object.entries(tp).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([name,qty])=>({name,qty})));
    })();
  }, []);

  const cards = [
    { label: "Total Revenue", value: formatPKR(stats.revenue), icon: DollarSign, color: "text-primary" },
    { label: "Total Orders", value: stats.orders, icon: ShoppingBag, color: "text-blue-600" },
    { label: "Customers", value: stats.customers, icon: Users, color: "text-green-600" },
    { label: "Products", value: stats.products, icon: Package, color: "text-purple-600" },
    { label: "Low Stock", value: stats.lowStock, icon: AlertTriangle, color: "text-destructive" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {cards.map(c => (
          <Card key={c.label} className="p-4">
            <div className="flex justify-between items-start"><c.icon className={`w-5 h-5 ${c.color}`}/></div>
            <div className="text-2xl font-bold mt-2">{c.value}</div>
            <div className="text-xs text-muted-foreground">{c.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Sales (last 7 days)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={trend}>
              <XAxis dataKey="date" fontSize={12}/><YAxis fontSize={12}/><Tooltip formatter={(v)=>formatPKR(v as number)}/>
              <Bar dataKey="total" fill="#ff7900" radius={4}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Orders by Status</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={80} label>
                {statusData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Pie>
              <Tooltip/><Legend/>
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-4">
          <div className="flex justify-between mb-3"><h3 className="font-semibold">Recent Orders</h3><Link to="/admin/orders" className="text-sm text-primary">View all</Link></div>
          <table className="w-full text-sm">
            <thead className="text-muted-foreground text-left"><tr><th className="py-2">Order</th><th>Customer</th><th>Status</th><th className="text-right">Total</th></tr></thead>
            <tbody>{recent.map(o => (
              <tr key={o.order_number} className="border-t"><td className="py-2 font-medium text-primary">{o.order_number}</td><td>{o.full_name}</td><td><span className="capitalize text-xs bg-muted px-2 py-0.5 rounded">{o.status}</span></td><td className="text-right font-medium">{formatPKR(o.total)}</td></tr>
            ))}</tbody>
          </table>
        </Card>
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Top Products</h3>
          {topProducts.length === 0 ? <p className="text-sm text-muted-foreground">No sales yet.</p> : (
            <ul className="space-y-2 text-sm">{topProducts.map((p,i)=>(<li key={i} className="flex justify-between border-b pb-2"><span className="truncate">{i+1}. {p.name}</span><span className="font-bold text-primary">{p.qty} sold</span></li>))}</ul>
          )}
        </Card>
      </div>
    </div>
  );
}
