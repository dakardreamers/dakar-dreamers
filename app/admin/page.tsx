import { supabaseAdmin } from "@/lib/supabase";
import { fcfa } from "@/lib/format";
import Link from "next/link";
import SalesChart from "./SalesChart";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminHome() {
  // Récupérer toutes les données nécessaires
  const [
    { count: totalProducts },
    { count: totalOrders },
    { count: totalCustomers },
    { data: orders },
  ] = await Promise.all([
    supabaseAdmin().from("products").select("*", { count: "exact", head: true }),
    supabaseAdmin().from("orders").select("*", { count: "exact", head: true }),
    supabaseAdmin().from("orders").select("customer_email", { count: "exact", head: true }), // Simplifié pour l'exemple
    supabaseAdmin().from("orders").select("*").order("created_at", { ascending: false }).limit(50),
  ]);

  const pendingOrders = orders?.filter(o => o.status === "pending").length || 0;
  const totalRevenue = orders?.reduce((t, o) => t + o.total_fcfa, 0) || 0;
  
  // Calcul des ventes pour le graphique (par jour)
  const salesByDate = orders?.reduce((acc: any, order) => {
    const date = new Date(order.created_at).toLocaleDateString('fr-FR');
    acc[date] = (acc[date] || 0) + order.total_fcfa;
    return acc;
  }, {});
  
  const chartData = Object.keys(salesByDate || {}).map(date => ({
    date,
    total: salesByDate[date]
  })).reverse().slice(-7); // Les 7 derniers jours

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <h1 className="section-title">Dashboard</h1>
        <p className="text-sm text-choco/50">Vue d'ensemble de ta boutique</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-ivory p-6 border border-choco/10">
          <p className="text-[10px] uppercase tracking-widest2 text-choco/50 mb-2">Chiffre d'affaires</p>
          <p className="text-2xl font-display text-choco">{fcfa(totalRevenue)}</p>
        </div>
        <div className="bg-ivory p-6 border border-choco/10">
          <p className="text-[10px] uppercase tracking-widest2 text-choco/50 mb-2">Commandes en attente</p>
          <p className="text-2xl font-display text-orange-600">{pendingOrders}</p>
        </div>
        <div className="bg-ivory p-6 border border-choco/10">
          <p className="text-[10px] uppercase tracking-widest2 text-choco/50 mb-2">Produits en ligne</p>
          <p className="text-2xl font-display text-choco">{totalProducts || 0}</p>
        </div>
        <div className="bg-ivory p-6 border border-choco/10">
          <p className="text-[10px] uppercase tracking-widest2 text-choco/50 mb-2">Total commandes</p>
          <p className="text-2xl font-display text-choco">{totalOrders || 0}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Graphique */}
        <div className="bg-ivory p-6 border border-choco/10">
          <h2 className="font-display text-xl mb-6">Ventes (7 derniers jours)</h2>
          <div className="h-64">
            <SalesChart data={chartData} />
          </div>
        </div>

        {/* Dernières commandes */}
        <div className="bg-ivory p-6 border border-choco/10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-display text-xl">Dernières commandes</h2>
            <Link href="/admin/commandes" className="text-xs uppercase tracking-widest2 underline">Voir tout</Link>
          </div>
          <div className="space-y-4">
            {(orders || []).slice(0, 5).map((o) => (
              <div key={o.id} className="flex justify-between items-center text-sm border-b border-choco/5 pb-2 last:border-0">
                <div>
                  <p className="font-medium text-choco">{o.reference}</p>
                  <p className="text-xs text-choco/50">{o.customer_name}</p>
                </div>
                <p className="font-medium">{fcfa(o.total_fcfa)}</p>
              </div>
            ))}
            {(!orders || orders.length === 0) && <p className="text-sm text-choco/50">Aucune commande.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}