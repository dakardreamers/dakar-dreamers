import { NextRequest, NextResponse } from "next/server";
import { parseCheckout } from "@/lib/validation";
import { getCurrentUser } from "@/lib/auth";
import {
  placeOrder,
  setPaymentRefs,
  cancelAndRelease,
  notifyCodOrder,
  OrderError,
} from "@/lib/orders";
import { createWaveCheckout, waveEnabled } from "@/lib/payments/wave";
import { createOrangeCheckout, orangeEnabled } from "@/lib/payments/orange";

export const dynamic = "force-dynamic";

const siteUrl = () =>
  (process.env.NEXT_PUBLIC_SITE_URL || new URL(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000").origin).replace(/\/$/, "");

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = parseCheckout(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const input = parsed.data;

  // Un moyen de paiement non configuré n'est jamais "simulé" : on refuse.
  if (input.paymentMethod === "wave" && !waveEnabled())
    return NextResponse.json({ error: "Le paiement Wave n'est pas encore disponible." }, { status: 400 });
  if (input.paymentMethod === "orange" && !orangeEnabled())
    return NextResponse.json({ error: "Le paiement Orange Money n'est pas encore disponible." }, { status: 400 });
  if (input.paymentMethod === "cod" && process.env.COD_ENABLED === "false")
    return NextResponse.json({ error: "Le paiement à la livraison est désactivé." }, { status: 400 });

  const user = await getCurrentUser(); // identité lue côté serveur, jamais envoyée par le navigateur

  let order: any;
  try {
    order = await placeOrder(input, user?.id ?? null);
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message, code: e.code }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }

  const base = siteUrl();
  const confirmUrl = `${base}/checkout/confirmation?ref=${order.reference}&t=${order.public_token}`;
  const failUrl = `${base}/checkout/confirmation?ref=${order.reference}&t=${order.public_token}&cancelled=1`;

  if (input.paymentMethod === "cod") {
    await notifyCodOrder(order);
    return NextResponse.json({ reference: order.reference, redirect: confirmUrl });
  }

  if (input.paymentMethod === "wave") {
    const r = await createWaveCheckout({
      amount: order.total_fcfa,
      successUrl: confirmUrl,
      errorUrl: failUrl,
      reference: order.reference,
    });
    if (!r.ok) {
      await cancelAndRelease(order.id);
      return NextResponse.json({ error: "Wave est indisponible pour le moment. Réessaie ou choisis un autre mode de paiement." }, { status: 502 });
    }
    await setPaymentRefs(order.id, { payment_ref: r.sessionId });
    return NextResponse.json({ reference: order.reference, redirect: r.url });
  }

  // Orange Money
  const r = await createOrangeCheckout({
    amount: order.total_fcfa,
    reference: order.reference,
    returnUrl: confirmUrl,
    cancelUrl: failUrl,
    notifUrl: `${base}/api/webhooks/orange`,
  });
  if (!r.ok) {
    await cancelAndRelease(order.id);
    return NextResponse.json({ error: "Orange Money est indisponible pour le moment. Réessaie ou choisis un autre mode de paiement." }, { status: 502 });
  }
  await setPaymentRefs(order.id, { payment_token: r.payToken, payment_notif_token: r.notifToken });
  return NextResponse.json({ reference: order.reference, redirect: r.url });
}
