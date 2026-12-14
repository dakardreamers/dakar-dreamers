"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import { fcfa } from "@/lib/format";
import Link from "next/link";

export default function CommandeClient({ params }: { params: Promise<{ id: string }> }) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { id } = await params;
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/connexion");
        return;
      }

      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id) // + règle de sécurité Supabase : le client ne voit que ses commandes
        .single();

      if (error || !data) {
        router.push("/compte");
      } else {
        setOrder(data);
      }
      setLoading(false);
    }
    load();
  }, [params, router, supabase]);

  if (loading) return <div className="pt-32 text-center text-choco">Chargement...</div>;
  if (!order) return null;

  return (
    <main className="pt-32 pb-32 max-w-3xl mx-auto px-6">
      <Link href="/compte" className="text-sm underline text-choco/60 hover:text-choco mb-8 block">
        ← Retour à mon compte
      </Link>

      <div className="flex justify-between items-start mb-12">
        <div>
          <h1 className="section-title">Commande {order.reference}</h1>
          <p className="text-choco/60 text-sm mt-2">
            Passée le {new Date(order.created_at).toLocaleDateString('fr-FR')} à {new Date(order.created_at).toLocaleTimeString('fr-FR')}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest2 text-choco/50 mb-1">Total</p>
          <p className="text-2xl font-display text-choco">{fcfa(order.total_fcfa)}</p>
        </div>
      </div>

      <div className="bg-ivory border border-choco/10 p-6 mb-8">
        <h2 className="font-display text-xl mb-4">Statut</h2>
        <div className="flex items-center gap-4">
          <div className={`px-4 py-2 text-xs uppercase tracking-widest2 font-medium ${
            order.status === 'pending' ? 'bg-orange-100 text-orange-600' :
            order.status === 'confirmed' ? 'bg-blue-100 text-blue-600' :
            order.status === 'shipped' ? 'bg-purple-100 text-purple-600' :
            order.status === 'delivered' ? 'bg-green-100 text-green-600' :
            'bg-red-100 text-red-600'
          }`}>
            {order.status}
          </div>
          <p className="text-sm text-choco/60">
            {order.status === 'pending' && "Ta commande est en attente de confirmation."}
            {order.status === 'confirmed' && "Ta commande a été confirmée et est en préparation."}
            {order.status === 'shipped' && "Ta commande a été expédiée !"}
            {order.status === 'delivered' && "Ta commande a été livrée. Merci !"}
            {order.status === 'cancelled' && "Cette commande a été annulée."}
          </p>
        </div>
      </div>

      <div className="bg-ivory border border-choco/10">
        <h2 className="font-display text-xl p-6 border-b border-choco/10">Articles</h2>
        <div className="p-6 space-y-4">
          {order.items.map((item: any, index: number) => (
            <div key={index} className="flex gap-4 items-center border-b border-choco/5 pb-4 last:border-0">
              <img src={item.image || "/images/placeholder.jpg"} alt={item.name} className="w-16 h-20 object-cover bg-sand/30" />
              <div className="flex-1">
                <p className="text-sm font-medium text-choco">{item.name}</p>
                <p className="text-xs text-choco/60">Taille : {item.size} · Couleur : {item.color}</p>
                <p className="text-xs text-choco/60">Quantité : {item.qty}</p>
              </div>
              <p className="text-sm font-medium">{fcfa(item.price_fcfa * item.qty)}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}