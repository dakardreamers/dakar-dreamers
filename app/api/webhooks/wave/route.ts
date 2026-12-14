import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { syncOnlinePayment } from "@/lib/orders";

export const dynamic = "force-dynamic";

/**
 * Wave appelle cette adresse. On NE FAIT PAS confiance au contenu reçu :
 * on retrouve la commande par l'identifiant de session, puis on redemande
 * l'état réel du paiement à Wave (montant + référence contrôlés).
 */
export async function POST(req: NextRequest) {
  let body: any = null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: true });
  }
  const sessionId = body?.data?.id ?? body?.id;
  if (typeof sessionId !== "string") return NextResponse.json({ ok: true });

  const { data: order } = await supabaseAdmin()
    .from("orders")
    .select("*")
    .eq("payment_ref", sessionId)
    .maybeSingle();
  if (order) await syncOnlinePayment(order);
  return NextResponse.json({ ok: true });
}
