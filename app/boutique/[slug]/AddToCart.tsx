"use client";
import { useState } from "react";
import { useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";

export default function AddToCart({ product }: { product: any }) {
  const [size, setSize] = useState(product.sizes?.[0] ?? "M");
  const color = product.colorOptions?.[0] ?? "Standard"; 
  
  const add = useCart((s) => s.add);
  const { toggle, isInWishlist } = useWishlist();
  const [added, setAdded] = useState(false);
  
  const isOutOfStock = product.stock !== null && product.stock <= 0;
  const isFavorite = isInWishlist(product.id);

  function handleAdd() {
    if (isOutOfStock) return;
    add({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price_fcfa: product.price_fcfa,
      image: product.images?.[0] ?? "",
      size,
      color,
      qty: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function handleWishlist() {
    toggle({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price_fcfa: product.price_fcfa,
      image: product.images?.[0] ?? "",
    });
  }

  return (
    <div className="space-y-6">
      {product.sizes?.length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-widest2 mb-3">Taille</p>
          <div className="flex gap-2 flex-wrap">
            {product.sizes.map((s: string) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                disabled={isOutOfStock}
                className={`w-12 h-12 text-sm border transition ${
                  size === s
                    ? "bg-choco text-ivory border-choco"
                    : "border-choco/30 text-choco hover:border-choco disabled:opacity-50"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button 
          onClick={handleAdd} 
          disabled={isOutOfStock}
          className={`flex-1 justify-center btn-primary ${isOutOfStock ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isOutOfStock ? "Épuisé" : added ? "Ajouté ✦" : "Ajouter au panier"}
        </button>
        <button 
          onClick={handleWishlist}
          className={`w-14 h-14 border flex items-center justify-center transition ${
            isFavorite 
              ? "border-choco bg-choco text-ivory" 
              : "border-choco/30 text-choco hover:border-choco"
          }`}
          title={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <svg className="w-5 h-5" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>
    </div>
  );
}