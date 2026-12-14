import { supabaseAdmin } from "@/lib/supabase-admin";
import { fcfa } from "@/lib/format";
import Link from "next/link";
import SalesChart from "./SalesChart";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminHome() {
  const db = supabaseAdmin();
  const [
    { count: totalProducts },
    { count: outOfStock },
    { data: allOrders },
  ] = await Promise.all([
    db.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
    db.from("products").select("*", { count: "exact", head: true }).eq("is_active", true).lte("stock", 0),
    db.from("orders").select("id,reference,customer_name,customer_email,customer_phone,total_fcfa,status,payment_status,payment_method,created_at,items").order("created_at", { ascending: false }).limit(1000),
  ]);

  const orders = allOrders ?? [];
  // Chiffre d'affaires = commandes réellement encaissées (payées en ligne, ou à la livraison une fois livrées)
  const isRevenue = (o: any) => o.status !== "cancelled" && o.payment_status === "paid";
  const revenueOrders = orders.filter(isRevenue);
  const totalRevenue = revenueOrders.reduce((t, o) => t + o.total_fcfa, 0);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const doneOrders = orders.filter((o) => o.status === "delivered").length;
  const totalOrders = orders.length;
  const totalCustomers = new Set(orders.map((o) => (o.customer_email || o.customer_phone || "").toLowerCase())).size;

  const salesByDate = revenueOrders.reduce((acc: any, order) => {
    const date = new Date(order.created_at).toLocaleDateString("fr-FR");
    acc[date] = (acc[date] || 0) + order.total_fcfa;
    return acc;
  }, {});
  const chartData = Object.keys(salesByDate).map((date) => ({ date, total: salesByDate[date] })).reverse().slice(-7);

  const soldByProduct: Record<string, { name: string; qty: number }> = {};
  revenueOrders.forEach((o) =>
    (o.items || []).forEach((i: any) => {
      soldByProduct[i.id] = { name: i.name, qty: (soldByProduct[i.id]?.qty || 0) + i.qty };
    })
  );
  const bestSellers = Object.values(soldByProduct).sort((a, b) => b.qty - a.qty).slice(0, 5);

  return (
    <div className="space-y-10 font-sans">
      <div className="flex justify-between items-end border-b border-choco/20 pb-6">
        <h1 className="font-display text-5xl text-choco">Dashboard</h1>
        <p className="text-sm text-choco/50">Vue d'ensemble de ta boutique</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { l: "Chiffre d'affaires encaissé", v: fcfa(totalRevenue) },
          { l: "Commandes", v: totalOrders },
          { l: "En attente", v: pendingOrders, c: "text-orange-600" },
          { l: "Terminées (livrées)", v: doneOrders },
          { l: "Clients", v: totalCustomers },
          { l: "Produits en ligne", v: totalProducts || 0 },
          { l: "Produits épuisés", v: outOfStock || 0, c: (outOfStock || 0) > 0 ? "text-red-600" : "" },
        ].map((k) => (
          <div key={k.l} className="bg-cream p-6 border border-choco/10">
            <p className="text-[10px] uppercase tracking-widest2 text-choco/50 mb-2">{k.l}</p>
            <p className={`text-2xl font-display text-choco ${k.c || ""}`}>{k.v}</p>
          </div>
        ))}
        <div className="bg-cream p-6 border border-choco/10 col-span-2 md:col-span-1">
          <p className="text-[10px] uppercase tracking-widest2 text-choco/50 mb-2">Meilleures ventes</p>
          {bestSellers.length === 0 ? <p className="text-sm text-choco/50">Aucune vente.</p> : bestSellers.map((b) => (
            <p key={b.name} className="text-xs text-choco flex justify-between"><span className="truncate pr-2">{b.name}</span><span>×{b.qty}</span></p>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Graphique */}
        <div className="bg-cream p-6 border border-choco/10">
          <h2 className="font-display text-xl mb-6 text-choco">Ventes encaissées (7 derniers jours)</h2>
          <div className="h-64">
            <SalesChart data={chartData} />
          </div>
        </div>

        {/* Dernières commandes */}
        <div className="bg-cream p-6 border border-choco/10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-display text-xl text-choco">Dernières commandes</h2>
            <Link href="/admin/commandes" className="text-[10px] uppercase tracking-widest2 underline text-choco/60 hover:text-choco">Voir tout</Link>
          </div>
          <div className="space-y-4">
            {(orders || []).slice(0, 5).map((o) => (
              <div key={o.id} className="flex justify-between items-center text-sm border-b border-choco/5 pb-2 last:border-0">
                <div>
                  <p className="font-medium text-choco">{o.reference}</p>
                  <p className="text-xs text-choco/50">{o.customer_name}</p>
                </div>
                <p className="font-medium text-choco">{fcfa(o.total_fcfa)}</p>
              </div>
            ))}
            {(!orders || orders.length === 0) && <p className="text-sm text-choco/50">Aucune commande.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}