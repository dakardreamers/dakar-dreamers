import { createClient } from "@supabase/supabase-js";

// Client PUBLIC (clé anon) : utilisable dans le navigateur.
// Il est limité par les règles de sécurité (RLS) de Supabase.
// Le client "service role" est dans lib/supabase-admin.ts (serveur uniquement).
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
