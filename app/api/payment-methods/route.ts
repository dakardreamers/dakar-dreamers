import { NextResponse } from "next/server";
import { waveEnabled } from "@/lib/payments/wave";
import { orangeEnabled } from "@/lib/payments/orange";

export const dynamic = "force-dynamic";

// Le checkout n'affiche que les moyens de paiement réellement configurés.
export async function GET() {
  return NextResponse.json({
    wave: waveEnabled(),
    orange: orangeEnabled(),
    cod: process.env.COD_ENABLED !== "false",
  });
}
