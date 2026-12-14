import "server-only";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServer } from "./supabase-server";
import { supabaseAdmin } from "./supabase-admin";

export type Role = "CUSTOMER" | "ADMIN";

/** Adresse admin principale, configurée dans les variables d'environnement. */
export function adminEmail() {
  return (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
}

export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser(); // vérifie le jeton auprès de Supabase
  return data.user ?? null;
}

/**
 * Rôle d'un utilisateur, décidé UNIQUEMENT côté serveur.
 * 1) table profiles.role (source de vérité)
 * 2) amorçage : l'e-mail ADMIN_EMAIL, une fois CONFIRMÉ, devient ADMIN
 *    (utile avant d'avoir exécuté le script SQL ; une adresse non confirmée ne suffit jamais).
 */
export async function getRole(user: User): Promise<Role> {
  const db = supabaseAdmin();
  const { data, error } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!error && data?.role === "ADMIN") return "ADMIN";

  const configured = adminEmail();
  const confirmed = !!user.email_confirmed_at;
  if (configured && confirmed && user.email?.toLowerCase() === configured) {
    if (!error) {
      await db
        .from("profiles")
        .upsert({ id: user.id, email: user.email, role: "ADMIN" }, { onConflict: "id" });
    }
    return "ADMIN";
  }
  return "CUSTOMER";
}

/** Pour les routes API admin : renvoie l'utilisateur admin, ou une réponse 401/403. */
export async function requireAdminApi(): Promise<{ user: User } | { error: NextResponse }> {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Non connecté" }, { status: 401 }) };
  if ((await getRole(user)) !== "ADMIN")
    return { error: NextResponse.json({ error: "Accès refusé" }, { status: 403 }) };
  return { user };
}

/** Pour les pages admin (composants serveur). */
export async function requireAdminPage(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  if ((await getRole(user)) !== "ADMIN") redirect("/");
  return user;
}
