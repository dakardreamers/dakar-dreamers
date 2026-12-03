"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "./supabase-browser";

const AdminContext = createContext({ isAdmin: false, loading: true });

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsAdmin(data.user?.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL);
      setLoading(false);
    });
  }, [supabase]);

  return (
    <AdminContext.Provider value={{ isAdmin, loading }}>
      {children}
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);