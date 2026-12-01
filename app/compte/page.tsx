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
  const [activeTab, setActiveTab] = useState<"commandes" | "favoris">("commandes");
  
  const router = useRouter();
  const supabase = createClient();
  const { items: wishlist, remove: removeFromWishlist } = useWishlist();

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

      <div className="grid md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="space-y-4 md:col-span-1">
          <div className="bg-ivory p-6 border border-choco/10">
            <p className="font-display text-lg mb-2">Informations</p>
            <p className="text-xs text-choco/70 mb-1">{user?.email}</p>
            <p className="text-xs text-choco/50">Membre depuis le {new Date(user?.created_at).toLocaleDateString('fr-FR')}</p>
            <Link href="/compte/profil" className="text-xs underline mt-4 block text-choco">Modifier mon profil</Link>
          </div>
          
          <nav className="flex flex-col">
            <button onClick={() => setActiveTab("commandes")} className={`text-left p-4 text-sm border-b border-choco/10 transition ${activeTab === "commandes" ? "bg-choco text-ivory" : "hover:bg-cream"}`}>Mes Commandes</button>
            <button onClick={() => setActiveTab("favoris")} className={`text-left p-4 text-sm border-b border-choco/10 transition ${activeTab === "favoris" ? "bg-choco text-ivory" : "hover:bg-cream"}`}>Mes Favoris ({wishlist.length})</button>
          </nav>
          
          <Link href="/boutique" className="btn-ghost block text-center mt-4">Continuer mes achats</Link>
        </aside>

        {/* Contenu */}
        <div className="md:col-span-3">
          {/* ONGLET COMMANDES */}
          {activeTab === "commandes" && (
            <div>
              <h2 className="font-display text-2xl mb-6">Historique des commandes</h2>
              {orders.length === 0 ? (
                <p className="text-choco/60 text-sm">Tu n'as pas encore passé de commande.</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((o) => (
                    <Link key={o.id} href={`/compte/commandes/${o.id}`} className="block bg-ivory p-4 border border-choco/10 hover:bg-cream transition">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-choco">{o.reference}</p>
                          <p className="text-xs text-choco/50">{new Date(o.created_at).toLocaleDateString('fr-FR')}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{fcfa(o.total_fcfa)}</p>
                          <p className="text-[10px] uppercase tracking-widest bg-olive/10 text-olive px-2 py-1 mt-1">{o.status}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ONGLET FAVORIS */}
          {activeTab === "favoris" && (
            <div>
              <h2 className="font-display text-2xl mb-6">Ma Wishlist</h2>
              {wishlist.length === 0 ? (
                <div className="text-center py-12 bg-ivory border border-choco/10">
                  <p className="text-choco/60 mb-4">Ta liste de favoris est vide.</p>
                  <Link href="/boutique" className="btn-primary">Découvrir la boutique</Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {wishlist.map((item) => (
                    <div key={item.id} className="bg-ivory border border-choco/10 p-4">
                      <div className="aspect-[3/4] overflow-hidden mb-4">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-sm text-choco/60">{fcfa(item.price_fcfa)}</p>
                      <div className="flex gap-2 mt-4">
                        <Link href={`/boutique/${item.slug}`} className="flex-1 text-center bg-choco text-ivory py-2 text-xs uppercase tracking-widest">Voir le produit</Link>
                        <button onClick={() => removeFromWishlist(item.id)} className="px-3 border border-choco/30 text-choco/50 hover:text-choco">✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}