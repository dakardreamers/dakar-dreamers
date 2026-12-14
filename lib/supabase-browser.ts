import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
// Le rôle (CUSTOMER / ADMIN) n'est JAMAIS décidé ici : voir /api/me et lib/auth.ts (serveur).
