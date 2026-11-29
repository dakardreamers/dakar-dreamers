"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Compte() {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/connexion");
        return;
      }
      setUser(user);

      const { data } = await supabase
        .from("orders")
        .select("*")
        .eq("customer_email", user.email)
        .order("created_at", { ascending: false });
      
      setOrders(data || []);
      setLoading(false);
    }
    load();
  }, [router, supabase]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (loading) return <div className="pt-32 text-center text-choco">Chargement...</div>;

  return (
    <main className="pt-32 pb-32 max-w-5xl mx-auto px-6">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="section-title">Mon Compte</h1>
          <p className="text-choco/60 mt-2">{user?.email}</p>
        </div>
        <button onClick={handleLogout} className="text-xs uppercase tracking-widest2 underline text-choco/60 hover:text-choco">
          Déconnexion
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <aside className="space-y-4">
          <div className="bg-ivory p-6 border border-choco/10">
            <p className="font-display text-xl mb-4">Mes infos</p>
            <p className="text-sm text-choco/70 mb-2">Email : {user?.email}</p>
            <p className="text-sm text-choco/70">Membre depuis : {new Date(user?.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
          <Link href="/boutique" className="btn-ghost block text-center">Continuer mes achats</Link>
        </aside>

        <div className="md:col-span-2">
          <h2 className="font-display text-2xl mb-6">Mes commandes</h2>
          {orders.length === 0 ? (
            <p className="text-choco/60 text-sm">Tu n'as pas encore passé de commande.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <Link key={o.id} href={`/compte/commandes/${o.id}`} className="bg-ivory p-4 border border-choco/10 flex justify-between items-center hover:bg-cream transition">
                  <div>
                    <p className="font-medium text-choco">{o.reference}</p>
                    <p className="text-xs text-choco/50">{new Date(o.created_at).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{o.total_fcfa} FCFA</p>
                    <p className="text-[10px] uppercase tracking-widest bg-olive/10 text-olive px-2 py-1 mt-1">{o.status}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}