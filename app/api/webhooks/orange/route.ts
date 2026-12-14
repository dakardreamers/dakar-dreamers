import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { syncOnlinePayment } from "@/lib/orders";

export const dynamic = "force-dynamic";

/** Notification Orange Money : retrouvée par notif_token, puis re-vérifiée auprès d'Orange. */
export async function POST(req: NextRequest) {
  let body: any = null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: true });
  }
  const notifToken = body?.notif_token;
  if (typeof notifToken !== "string") return NextResponse.json({ ok: true });

  const { data: order } = await supabaseAdmin()
    .from("orders")
    .select("*")
    .eq("payment_notif_token", notifToken)
    .maybeSingle();
  if (order) await syncOnlinePayment(order);
  return NextResponse.json({ ok: true });
}
