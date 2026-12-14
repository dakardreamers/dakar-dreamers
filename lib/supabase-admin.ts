import "server-only";
import { createClient } from "@supabase/supabase-js";

// Client "service role" : contourne la sécurité RLS. NE JAMAIS l'importer
// dans un composant "use client". Utilisé uniquement dans les routes API,
// les pages serveur de l'admin et la logique de commande/paiement.
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquante");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
