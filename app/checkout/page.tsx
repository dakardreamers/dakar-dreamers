"use client";
import { useState, useEffect } from "react";
import { useCart } from "@/lib/cart-store";
import { fcfa } from "@/lib/format";
import { shippingFor } from "@/lib/shop";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

export default function Checkout() {
  const { items, total } = useCart();
  const [payment, setPayment] = useState<"wave" | "orange" | "cod" | "">("");
  const [available, setAvailable] = useState<{ wave: boolean; orange: boolean; cod: boolean } | null>(null);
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
  const shipping = shippingFor(subtotal);
  const grandTotal = subtotal + shipping;

  useEffect(() => {
    fetch("/api/payment-methods", { cache: "no-store" })
      .then((r) => r.json())
      .then((m) => {
        setAvailable(m);
        setPayment((cur) => cur || (m.cod ? "cod" : m.wave ? "wave" : m.orange ? "orange" : ""));
      })
      .catch(() => setAvailable({ wave: false, orange: false, cod: false }));
  }, []);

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
    if (!payment) {
      setError("Choisis un mode de paiement.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      // On n'envoie PAS les prix : le serveur relit les prix et le stock dans la base.
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: items.map((i) => ({ id: i.id, size: i.size, color: i.color, qty: i.qty })),
          paymentMethod: payment,
          expectedTotal: grandTotal,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Erreur lors de la commande");

      // Le panier n'est vidé que sur la page de confirmation, une fois la commande/le paiement confirmé.
      window.location.href = data.redirect;
    } catch (err: any) {
      setError(err.message);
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
            {available === null ? (
              <p className="text-sm text-choco/60">Chargement…</p>
            ) : !available.wave && !available.orange && !available.cod ? (
              <p className="text-sm text-choco/70 border border-choco/20 p-4">
                Aucun mode de paiement n'est disponible pour le moment. Écris-nous sur WhatsApp pour commander.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { v: "wave", l: "Wave" },
                  { v: "orange", l: "Orange Money" },
                  { v: "cod", l: "À la livraison" },
                ]
                  .filter((opt) => available[opt.v as "wave" | "orange" | "cod"])
                  .map((opt) => (
                    <label key={opt.v} className={`flex items-center justify-center p-4 border cursor-pointer transition text-sm ${payment === opt.v ? "border-choco bg-choco text-cream" : "border-choco/20 text-choco hover:border-choco"}`}>
                      <input type="radio" name="payment" checked={payment === opt.v} onChange={() => setPayment(opt.v as any)} className="hidden" />
                      {opt.l}
                    </label>
                  ))}
              </div>
            )}
          </section>

          {error && <div className="bg-choco/5 text-choco p-4 text-sm border border-choco/20">{error}</div>}

          <button disabled={loading || !payment} className="btn-primary w-full justify-center py-5">
            {loading ? "Traitement..." : payment === "cod" ? `Commander · ${fcfa(grandTotal)}` : `Payer ${fcfa(grandTotal)}`}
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