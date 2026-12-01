"use client";
import { useState, useEffect } from "react";
import { useCart } from "@/lib/cart-store";
import { fcfa } from "@/lib/format";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

export default function Checkout() {
  const { items, total, clear } = useCart();
  const [payment, setPayment] = useState<"wave" | "orange" | "cod">("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const supabase = createClient();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "Dakar",
  });

  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [promoError, setPromoError] = useState("");

  const subtotal = total();
  const shipping = subtotal >= 50000 ? 0 : 2000;
  const grandTotal = Math.max(0, subtotal + shipping - discount);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
        setForm((f) => ({ ...f, email: data.user.email || "" }));
      }
    });
  }, [supabase]);

  // Appliquer un code promo (Simulation simple pour l'instant)
  function applyPromo(e: React.FormEvent) {
    e.preventDefault();
    setPromoError("");
    if (promoCode.toUpperCase() === "DAKAR10") {
      setDiscount(Math.round(subtotal * 0.1));
    } else if (promoCode.toUpperCase() === "BIENVENUE") {
      setDiscount(2000);
    } else {
      setPromoError("Code invalide ou expiré.");
      setDiscount(0);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items,
          paymentMethod: payment,
          discount: discount,
          total: grandTotal,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur lors de la commande");

      clear();
      if (data.redirect) window.location.href = data.redirect;
      else router.push("/checkout/confirmation?ref=" + data.order.reference);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="pt-32 pb-32 max-w-5xl mx-auto px-6 text-center">
        <h1 className="section-title mb-8">Panier vide</h1>
        <Link href="/boutique" className="btn-primary">Retour à la boutique</Link>
      </main>
    );
  }

  return (
    <main className="pt-28 pb-32 max-w-6xl mx-auto px-6 grid md:grid-cols-5 gap-16">
      {/* Formulaire (gauche) */}
      <form onSubmit={submit} className="md:col-span-3 space-y-8">
        <h1 className="section-title">Paiement</h1>
        
        {/* Infos Livraison */}
        <div className="space-y-4">
          <h2 className="text-xs uppercase tracking-widest2 border-b border-choco/20 pb-2 mb-4">1. Livraison</h2>
          <input required placeholder="Nom complet" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-choco/30 p-4 text-sm outline-none focus:border-choco transition" />
          <input required placeholder="Téléphone (ex: 77 000 00 00)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full border border-choco/30 p-4 text-sm outline-none focus:border-choco transition" />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-choco/30 p-4 text-sm outline-none focus:border-choco transition" disabled={!!user} />
          <input required placeholder="Adresse complète" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full border border-choco/30 p-4 text-sm outline-none focus:border-choco transition" />
          <input required placeholder="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full border border-choco/30 p-4 text-sm outline-none focus:border-choco transition" />
        </div>

        {/* Paiement */}
        <div className="space-y-4">
          <h2 className="text-xs uppercase tracking-widest2 border-b border-choco/20 pb-2 mb-4">2. Paiement</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { v: "wave", l: "Wave" },
              { v: "orange", l: "Orange Money" },
              { v: "cod", l: "À la livraison" },
            ].map((opt) => (
              <label key={opt.v} className={`flex items-center justify-center p-4 border cursor-pointer transition text-sm ${payment === opt.v ? "border-choco bg-cream font-medium" : "border-choco/30 hover:border-choco"}`}>
                <input type="radio" name="payment" checked={payment === opt.v} onChange={() => setPayment(opt.v as any)} className="hidden" />
                {opt.l}
              </label>
            ))}
          </div>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-4 text-sm">{error}</div>}

        <button disabled={loading} className="btn-primary w-full justify-center text-lg py-5">
          {loading ? "Traitement..." : `Payer ${fcfa(grandTotal)}`}
        </button>
      </form>

      {/* Récapitulatif (droite) */}
      <aside className="md:col-span-2 bg-cream p-8 self-start sticky top-28">
        <h2 className="font-display text-2xl mb-6">Récapitulatif</h2>
        
        <div className="space-y-4 mb-6">
          {items.map((i) => (
            <div key={`${i.id}-${i.size}-${i.color}`} className="flex gap-4">
              <img src={i.image || "/images/placeholder.jpg"} alt={i.name} className="w-16 h-20 object-cover bg-sand/30" />
              <div className="flex-1">
                <p className="text-sm font-medium">{i.name}</p>
                <p className="text-xs text-choco/50">{i.size} {i.color && `· ${i.color}`}</p>
                <p className="text-xs text-choco/50 mt-1">Qté: {i.qty}</p>
              </div>
              <p className="text-sm">{fcfa(i.price_fcfa * i.qty)}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-choco/20 pt-4 space-y-3 text-sm mb-6">
          <div className="flex justify-between"><span>Sous-total</span><span>{fcfa(subtotal)}</span></div>
          <div className="flex justify-between"><span>Livraison</span><span>{shipping === 0 ? "Gratuite" : fcfa(shipping)}</span></div>
          {discount > 0 && <div className="flex justify-between text-olive"><span>Réduction</span><span>-{fcfa(discount)}</span></div>}
          <div className="flex justify-between font-medium text-lg pt-3 border-t border-choco/20"><span>Total</span><span>{fcfa(grandTotal)}</span></div>
        </div>

        {/* Code Promo */}
        <div className="mt-6 pt-6 border-t border-choco/20">
          <p className="text-xs uppercase tracking-widest2 mb-3">Code Promo</p>
          <div className="flex gap-2">
            <input placeholder="Ex: DAKAR10" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} className="flex-1 border border-choco/30 p-2 text-sm outline-none focus:border-choco" />
            <button onClick={applyPromo} type="button" className="bg-choco text-ivory px-4 text-xs uppercase tracking-widest">Appliquer</button>
          </div>
          {promoError && <p className="text-red-500 text-xs mt-2">{promoError}</p>}
          {discount > 0 && <p className="text-olive text-xs mt-2">Code appliqué avec succès !</p>}
        </div>
      </aside>
    </main>
  );
}