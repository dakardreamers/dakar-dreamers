"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fcfa } from "@/lib/format";

const label: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export default function MesCommandes() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push("/connexion");
      const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setOrders(data || []);
      setLoading(false);
    })();
  }, [router]);

  if (loading) return <div className="pt-32 text-center text-choco min-h-screen">Chargement...</div>;

  return (
    <main className="pt-32 pb-32 max-w-3xl mx-auto px-6 min-h-screen">
      <Link href="/compte" className="text-sm underline text-choco/60 hover:text-choco mb-8 block">← Retour à mon compte</Link>
      <h1 className="section-title mb-12">Mes commandes</h1>
      {orders.length === 0 ? (
        <div className="border border-choco/10 p-8 text-center">
          <p className="text-choco/60 text-sm mb-6">Tu n'as pas encore passé de commande.</p>
          <Link href="/boutique" className="btn-primary">Découvrir la boutique</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link key={o.id} href={`/compte/commandes/${o.id}`} className="block border border-choco/10 p-6 hover:border-choco/30 transition">
              <div className="flex flex-col md:flex-row justify-between gap-3">
                <div>
                  <p className="font-medium text-choco">{o.reference}</p>
                  <p className="text-xs text-choco/50 mt-1">{new Date(o.created_at).toLocaleDateString("fr-FR")} · {o.items?.length || 0} article(s)</p>
                </div>
                <div className="flex items-center gap-6">
                  <p className="text-sm font-medium">{fcfa(o.total_fcfa)}</p>
                  <span className="text-[10px] uppercase tracking-widest px-3 py-1 bg-choco/10">{label[o.status] ?? o.status}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
