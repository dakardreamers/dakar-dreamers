"use client";
import { useCart } from "@/lib/cart-store";
import { fcfa } from "@/lib/format";
import Link from "next/link";

export default function Panier() {
  const { items, remove, setQty, total } = useCart();
  const t = total();

  return (
    <main className="pt-32 pb-32 max-w-6xl mx-auto px-6 bg-cream min-h-screen font-sans">
      <h1 className="font-display text-5xl md:text-7xl text-choco mb-12">Panier</h1>
      
      {items.length === 0 ? (
        <div>
          <p className="text-choco/60 mb-6">Ton panier est vide.</p>
          <Link href="/boutique" className="btn-primary">
            Découvrir la boutique
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-12">
          {/* Liste des articles (Gauche) */}
          <div className="md:col-span-2 space-y-8">
            {items.map((i) => (
              <div
                key={`${i.id}-${i.size}-${i.color}`}
                className="flex gap-6 border-b border-choco/10 pb-6"
              >
                <img
                  src={i.image || "/images/placeholder.jpg"}
                  alt={i.name}
                  className="w-24 h-32 object-cover bg-cream/50"
                />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-display text-xl text-choco">{i.name}</h3>
                      <p className="text-xs text-choco/50 mt-1 uppercase tracking-widest">
                        {i.size} {i.color && `· ${i.color}`}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-choco">{fcfa(i.price_fcfa)}</p>
                  </div>
                  
                  <div className="flex items-center gap-3 mt-4">
                    <div className="flex items-center border border-choco/20">
                      <button onClick={() => setQty(i.id, i.size, i.color, i.qty - 1)} className="w-8 h-8 text-choco/60 hover:text-choco">−</button>
                      <span className="text-sm w-8 text-center">{i.qty}</span>
                      <button onClick={() => setQty(i.id, i.size, i.color, i.qty + 1)} className="w-8 h-8 text-choco/60 hover:text-choco">+</button>
                    </div>
                    <button
                      onClick={() => remove(i.id, i.size, i.color)}
                      className="text-[10px] uppercase tracking-widest text-choco/40 hover:text-choco ml-auto"
                    >
                      Retirer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Récapitulatif (Droite) */}
          <div className="bg-cream p-8 border border-choco/10 self-start sticky top-28">
            <h2 className="font-display text-2xl mb-6 text-choco">Récapitulatif</h2>
            <div className="space-y-3 text-sm border-b border-choco/10 pb-6 mb-6">
              <div className="flex justify-between">
                <span className="text-choco/60">Sous-total</span>
                <span>{fcfa(t)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-choco/60">Livraison</span>
                <span>Calculée à l'étape suivante</span>
              </div>
            </div>
            <div className="flex justify-between font-medium text-lg mb-8 text-choco">
              <span>Total</span>
              <span>{fcfa(t)}</span>
            </div>
            <Link href="/checkout" className="btn-primary w-full justify-center">
              Passer commande
            </Link>
            <Link href="/boutique" className="block text-center text-[10px] uppercase tracking-widest text-choco/50 underline mt-6">
              Continuer mes achats
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}