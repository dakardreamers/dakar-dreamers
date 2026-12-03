"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/cart-store";
import { createClient } from "@/lib/supabase-browser";
import CartDrawer from "./CartDrawer";

const links = [
  { href: "/boutique", label: "Boutique" },
  { href: "/collections", label: "Collections" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const count = useCart((s) => s.items.reduce((t, i) => t + i.qty, 0));
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  // VÉRIFICATION STRICTE : L'email doit être défini ET correspondre
  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
  const isAdmin = !!(adminEmail && user?.email && user.email === adminEmail);

  const textColor = "text-choco";
  const bgColor = "bg-cream border-b border-choco/10";
  const borderColor = "border-choco/20";

  return (
    <>
      <header className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${bgColor}`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          <Link href="/" className="font-sans font-bold text-xl tracking-tighter text-choco">
            DAKAR DREAMERS
          </Link>
          
          <nav className="hidden md:flex gap-8">
            {links.map((l) => (
              <Link 
                key={l.href} 
                href={l.href} 
                className="text-[13px] font-medium text-choco hover:text-choco/60 transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          
          <div className="flex items-center gap-6">
            <div className={`hidden lg:flex items-center border rounded-full px-4 py-2 bg-transparent ${borderColor}`}>
              <input 
                type="text" 
                placeholder="Recherche..." 
                className="bg-transparent border-none outline-none text-xs w-24 text-choco placeholder:text-choco/40"
              />
              <svg className="w-4 h-4 text-choco" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Bouton Admin visible UNIQUEMENT si la vérification stricte passe */}
            {isAdmin && (
              <Link href="/admin" className="text-[11px] uppercase tracking-widest2 font-bold text-choco hover:underline">
                Mode Admin
              </Link>
            )}

            <Link href={user ? "/compte" : "/connexion"} className="text-choco hover:text-choco/60 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </Link>
            
            <button onClick={() => setIsCartOpen(true)} className="relative text-choco hover:text-choco/60 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-choco text-cream text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </button>

            <button className="md:hidden text-choco" onClick={() => setOpen(true)} aria-label="Menu">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
            transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
            className="fixed inset-0 z-[60] bg-choco text-cream p-8 flex flex-col"
          >
            <button onClick={() => setOpen(false)} className="self-end text-2xl">✕</button>
            <nav className="mt-20 flex flex-col gap-8">
              {links.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="font-display text-4xl text-cream">
                  {l.label}
                </Link>
              ))}
              <Link href={user ? "/compte" : "/connexion"} onClick={() => setOpen(false)} className="font-display text-4xl text-cream">
                {user ? "Mon Compte" : "Connexion"}
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}