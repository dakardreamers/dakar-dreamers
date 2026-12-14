import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { syncOnlinePayment } from "@/lib/orders";
import { fcfa } from "@/lib/format";
import ClearCart from "@/components/ClearCart";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ta commande", robots: { index: false } };

export default async function Confirmation({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; t?: string; cancelled?: string }>;
}) {
  const { ref, t } = await searchParams;

  // La commande n'est visible qu'avec sa référence ET son jeton secret (reçu par e-mail / dans le lien).
  let order: any = null;
  if (ref && t) {
    const { data } = await supabaseAdmin().from("orders").select("*").eq("reference", ref).eq("public_token", t).maybeSingle();
    order = data;
  }

  if (!order) {
    return (
      <main className="pt-32 pb-32 max-w-3xl mx-auto px-6 text-center min-h-screen">
        <h1 className="section-title mb-6">Commande introuvable</h1>
        <p className="text-choco/70 mb-10">Ce lien n'est pas valide. Vérifie l'e-mail de confirmation reçu après ta commande.</p>
        <Link href="/boutique" className="btn-primary">Retour à la boutique</Link>
      </main>
    );
  }

  // Pour Wave / Orange : on demande au prestataire l'état RÉEL du paiement (jamais le navigateur).
  order = await syncOnlinePayment(order);

  const isCod = order.payment_method === "cod";
  const paid = order.payment_status === "paid";
  const failed = order.status === "cancelled" || order.payment_status === "failed";
  const waiting = !isCod && !paid && !failed;

  const head = failed
    ? { k: "Paiement non abouti", t: "Commande annulée", p: "Aucun montant n'a été débité pour cette commande. Tu peux réessayer depuis ton panier." }
    : waiting
    ? { k: "Paiement en cours de vérification", t: "Presque fini", p: "Nous attendons la confirmation de ton paiement. Cette page se met à jour quand tu la recharges." }
    : { k: "Commande confirmée", t: "Merci ✦", p: isCod ? "Ta commande est enregistrée. Tu paieras à la livraison." : "Ton paiement est confirmé." };

  return (
    <main className="pt-32 pb-32 max-w-3xl mx-auto px-6 text-center min-h-screen">
      {!failed && (isCod || paid) && <ClearCart />}
      <p className="text-[11px] uppercase tracking-widest2 text-olive mb-4">{head.k}</p>
      <h1 className="section-title mb-8">{head.t}</h1>
      <p className="text-choco/70 mb-4">{head.p}</p>
      <p className="text-choco mb-2">Référence : <strong>{order.reference}</strong></p>
      <p className="text-choco mb-10">Total : <strong>{fcfa(order.total_fcfa)}</strong></p>
      {!failed && (
        <p className="text-sm text-choco/60 mb-10">
          Un e-mail de confirmation est envoyé à {order.customer_email}. Garde cette référence pour suivre ta commande.
        </p>
      )}
      <div className="flex gap-4 justify-center flex-wrap">
        {failed && <Link href="/checkout" className="btn-primary">Réessayer</Link>}
        <Link href="/boutique" className={failed ? "btn-ghost" : "btn-primary"}>Retour à la boutique</Link>
      </div>
    </main>
  );
}
