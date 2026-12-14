import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const { status } = (await req.json().catch(() => ({}))) as { status?: string };
  if (!status || !STATUSES.includes(status))
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });

  const db = supabaseAdmin();
  const { data: order } = await db.from("orders").select("*").eq("id", id).maybeSingle();
  if (!order) return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });

  if (order.status === "cancelled" && status !== "cancelled")
    return NextResponse.json(
      { error: "Une commande annulée ne peut pas être rouverte (le stock a été remis en vente). Crée une nouvelle commande." },
      { status: 409 }
    );

  const patch: Record<string, any> = { status };
  if (status === "cancelled") {
    const { error } = await db.rpc("release_order_stock", { p_order_id: id }); // remet le stock (une seule fois)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (status === "delivered" && order.payment_method === "cod" && order.payment_status !== "paid") {
    patch.payment_status = "paid"; // paiement à la livraison encaissé
    patch.paid_at = new Date().toISOString();
  }

  const { data, error } = await db.from("orders").update(patch).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ order: data });
}
