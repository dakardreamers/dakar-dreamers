"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useWishlist } from "@/lib/wishlist-store";
import { fcfa } from "@/lib/format";

export default function Compte() {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const router = useRouter();
  const supabase = createClient();
  const { items: wishlist } = useWishlist();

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

  if (loading) return <div className="pt-32 text-center text-choco font-sans min-h-screen bg-cream">Chargement...</div>;

  return (
    <main className="pt-32 pb-32 max-w-7xl mx-auto px-6 bg-cream min-h-screen font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 border-b border-choco/20 pb-6 gap-4">
        <div>
          <h1 className="font-display text-5xl md:text-7xl text-choco">Mon Compte</h1>
          <p className="text-choco/60 mt-2">{user?.email}</p>
        </div>
        <button onClick={handleLogout} className="text-[11px] uppercase tracking-widest2 underline text-choco/60 hover:text-choco transition">
          Déconnexion
        </button>
      </div>

      <div className="grid md:grid-cols-4 gap-12">
        {/* Sidebar (Navigation) */}
        <aside className="md:col-span-1 space-y-6">
          <nav className="flex flex-col gap-4">
            <Link href="/compte" className="text-sm font-medium text-choco underline decoration-choco/30 underline-offset-4">Tableau de bord</Link>
            <Link href="/compte/profil" className="text-sm text-choco/60 hover:text-choco transition">Mon Profil</Link>
            <Link href="/compte/commandes" className="text-sm text-choco/60 hover:text-choco transition">Mes Commandes</Link>
            <Link href="/compte/favoris" className="text-sm text-choco/60 hover:text-choco transition">Mes Favoris ({wishlist.length})</Link>
            <Link href="/compte/adresses" className="text-sm text-choco/60 hover:text-choco transition">Mes Adresses</Link>
          </nav>
          <div className="pt-6 border-t border-choco/10">
            <Link href="/boutique" className="text-[11px] uppercase tracking-widest2 text-choco flex items-center gap-2 hover:text-olive transition">
              Continuer mes achats →
            </Link>
          </div>
        </aside>

        {/* Contenu principal */}
        <div className="md:col-span-3 space-y-12">
          
          {/* Message de bienvenue */}
          <div>
            <h2 className="font-display text-3xl text-choco mb-2">Bienvenue,</h2>
            <p className="text-choco/70">Heureux de te revoir dans l'univers Dakar Dreamers.</p>
          </div>

          {/* Dernières commandes */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-2xl text-choco">Dernières commandes</h3>
              <Link href="/compte/commandes" className="text-[10px] uppercase tracking-widest text-choco/50 underline">Voir tout</Link>
            </div>
            
            {orders.length === 0 ? (
              <div className="bg-ivory p-8 border border-choco/10 text-center">
                <p className="text-choco/60 text-sm mb-6">Tu n'as pas encore passé de commande.</p>
                <Link href="/boutique" className="btn-primary">Découvrir la boutique</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.slice(0, 3).map((o) => (
                  <Link key={o.id} href={`/compte/commandes/${o.id}`} className="block bg-ivory p-6 border border-choco/10 hover:border-choco/30 transition">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                      <div>
                        <p className="font-medium text-choco">{o.reference}</p>
                        <p className="text-xs text-choco/50 mt-1">{new Date(o.created_at).toLocaleDateString('fr-FR')}</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <p className="text-sm font-medium">{fcfa(o.total_fcfa)}</p>
                        <span className={`text-[10px] uppercase tracking-widest px-3 py-1 ${
                          o.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                          o.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          'bg-choco/10 text-choco'
                        }`}>
                          {o.status}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Favoris récents */}
          {wishlist.length > 0 && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-display text-2xl text-choco">Vos favoris</h3>
                <Link href="/compte/favoris" className="text-[10px] uppercase tracking-widest text-choco/50 underline">Voir tout</Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {wishlist.slice(0, 4).map((item) => (
                  <Link key={item.id} href={`/boutique/${item.slug}`} className="group block">
                    <div className="aspect-[3/4] overflow-hidden bg-sand/10 mb-3">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <p className="text-sm font-medium text-choco truncate">{item.name}</p>
                    <p className="text-xs text-choco/60 mt-1">{fcfa(item.price_fcfa)}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}