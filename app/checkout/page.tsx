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

  const subtotal = total();
  const shipping = subtotal >= 50000 ? 0 : 2000;
  const grandTotal = subtotal + shipping;

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
        setForm((f) => ({ ...f, email: data.user.email || "" }));
      }
    });
  }, [supabase]);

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
          discount: 0,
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
      <main className="pt-32 pb-32 max-w-5xl mx-auto px-6 text-center font-sans min-h-screen bg-cream">
        <h1 className="font-display text-5xl mb-8 text-choco">Panier vide</h1>
        <Link href="/boutique" className="btn-primary">Retour à la boutique</Link>
      </main>
    );
  }

  return (
    <main className="pt-32 pb-32 max-w-6xl mx-auto px-6 bg-cream min-h-screen font-sans">
      <h1 className="font-display text-5xl md:text-7xl text-choco mb-12">Checkout</h1>
      
      <div className="grid md:grid-cols-2 gap-16">
        {/* Formulaire (Gauche) */}
        <form onSubmit={submit} className="space-y-10">
          <section>
            <h2 className="text-xs uppercase tracking-widest2 border-b border-choco/20 pb-2 mb-6 font-medium text-choco">1. Livraison</h2>
            <div className="space-y-4">
              <input required placeholder="Nom complet" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-choco/20 p-4 text-sm outline-none focus:border-choco bg-transparent text-choco placeholder:text-choco/40" />
              <input required placeholder="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full border border-choco/20 p-4 text-sm outline-none focus:border-choco bg-transparent text-choco placeholder:text-choco/40" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-choco/20 p-4 text-sm outline-none focus:border-choco bg-transparent text-choco placeholder:text-choco/40" disabled={!!user} />
              <input required placeholder="Adresse complète" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full border border-choco/20 p-4 text-sm outline-none focus:border-choco bg-transparent text-choco placeholder:text-choco/40" />
              <input required placeholder="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full border border-choco/20 p-4 text-sm outline-none focus:border-choco bg-transparent text-choco placeholder:text-choco/40" />
            </div>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-widest2 border-b border-choco/20 pb-2 mb-6 font-medium text-choco">2. Paiement</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { v: "wave", l: "Wave" },
                { v: "orange", l: "Orange Money" },
                { v: "cod", l: "À la livraison" },
              ].map((opt) => (
                <label key={opt.v} className={`flex items-center justify-center p-4 border cursor-pointer transition text-sm ${payment === opt.v ? "border-choco bg-choco text-cream" : "border-choco/20 text-choco hover:border-choco"}`}>
                  <input type="radio" name="payment" checked={payment === opt.v} onChange={() => setPayment(opt.v as any)} className="hidden" />
                  {opt.l}
                </label>
              ))}
            </div>
          </section>

          {error && <div className="bg-choco/5 text-choco p-4 text-sm border border-choco/20">{error}</div>}

          <button disabled={loading} className="btn-primary w-full justify-center py-5">
            {loading ? "Traitement..." : `Payer ${fcfa(grandTotal)}`}
          </button>
        </form>

        {/* Récapitulatif (Droite) */}
        <aside className="bg-cream p-8 border border-choco/10 self-start sticky top-28">
          <h2 className="font-display text-2xl mb-6 text-choco">Récapitulatif</h2>
          
          <div className="space-y-4 mb-6">
            {items.map((i) => (
              <div key={`${i.id}-${i.size}-${i.color}`} className="flex gap-4">
                <img src={i.image || "/images/placeholder.jpg"} alt={i.name} className="w-16 h-20 object-cover bg-cream/50" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-choco">{i.name}</p>
                  <p className="text-xs text-choco/50">{i.size} {i.color && `· ${i.color}`}</p>
                  <p className="text-xs text-choco/50 mt-1">Qté: {i.qty}</p>
                </div>
                <p className="text-sm text-choco">{fcfa(i.price_fcfa * i.qty)}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-choco/20 pt-4 space-y-3 text-sm mb-6 text-choco">
            <div className="flex justify-between"><span className="text-choco/60">Sous-total</span><span>{fcfa(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-choco/60">Livraison</span><span>{shipping === 0 ? "Gratuite" : fcfa(shipping)}</span></div>
            <div className="flex justify-between font-medium text-lg pt-3 border-t border-choco/20"><span>Total</span><span>{fcfa(grandTotal)}</span></div>
          </div>
        </aside>
      </div>
    </main>
  );
}