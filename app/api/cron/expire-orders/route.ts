import { NextRequest, NextResponse } from "next/server";
import { expireUnpaidOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";

// Appelée par Vercel Cron (voir vercel.json) : libère le stock des paiements abandonnés.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  return NextResponse.json({ expired: await expireUnpaidOrders() });
}
