import { NextResponse } from "next/server";
import { getCurrentUser, getRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Sert uniquement à AFFICHER ou non le lien "Admin". La vraie protection est côté serveur.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null, role: null });
  return NextResponse.json({ user: { id: user.id, email: user.email }, role: await getRole(user) });
}
