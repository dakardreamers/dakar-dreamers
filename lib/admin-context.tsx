"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "./supabase-browser";

const AdminContext = createContext({ isAdmin: false, loading: true });

// Sert uniquement à AFFICHER le lien "Admin". L'accès réel est vérifié par le serveur.
export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let alive = true;
    const refresh = () =>
      fetch("/api/me", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => alive && setIsAdmin(d.role === "ADMIN"))
        .catch(() => alive && setIsAdmin(false))
        .finally(() => alive && setLoading(false));
    refresh();
    const { data: sub } = supabase.auth.onAuthStateChange(() => refresh());
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return <AdminContext.Provider value={{ isAdmin, loading }}>{children}</AdminContext.Provider>;
}

export const useAdmin = () => useContext(AdminContext);
