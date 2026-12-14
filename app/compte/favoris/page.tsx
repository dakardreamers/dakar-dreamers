"use client";
import Link from "next/link";
import { useWishlist } from "@/lib/wishlist-store";
import { fcfa } from "@/lib/format";

export default function Favoris() {
  const { items, remove } = useWishlist();
  return (
    <main className="pt-32 pb-32 max-w-5xl mx-auto px-6 min-h-screen">
      <Link href="/compte" className="text-sm underline text-choco/60 hover:text-choco mb-8 block">← Retour à mon compte</Link>
      <h1 className="section-title mb-12">Mes favoris</h1>
      {items.length === 0 ? (
        <div className="border border-choco/10 p-8 text-center">
          <p className="text-choco/60 text-sm mb-6">Aucun favori pour l'instant. Touche le cœur sur une fiche produit pour en ajouter.</p>
          <Link href="/boutique" className="btn-primary">Voir la boutique</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map((i) => (
            <div key={i.id}>
              <Link href={`/boutique/${i.slug}`} className="block aspect-[3/4] bg-sand/10 overflow-hidden mb-3">
                <img src={i.image || "/images/placeholder.jpg"} alt={i.name} className="w-full h-full object-cover" />
              </Link>
              <p className="text-sm font-medium text-choco truncate">{i.name}</p>
              <p className="text-xs text-choco/60 mb-2">{fcfa(i.price_fcfa)}</p>
              <button onClick={() => remove(i.id)} className="text-[10px] uppercase tracking-widest text-choco/50 underline">Retirer</button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
