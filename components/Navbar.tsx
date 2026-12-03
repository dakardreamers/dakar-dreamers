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
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const count = useCart((s) => s.items.reduce((t, i) => t + i.qty, 0));
  const supabase = createClient();
  const isAdmin = user?.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  // Couleurs dynamiques selon le scroll
  const textColor = scrolled ? "text-choco" : "text-ivory";
  const hoverColor = scrolled ? "hover:text-choco/60" : "hover:text-ivory/60";
  const bgColor = scrolled ? "bg-ivory/95 backdrop-blur-md shadow-sm" : "bg-transparent";
  const borderColor = scrolled ? "border-choco/20" : "border-ivory/30";
  const inputTextColor = scrolled ? "text-choco placeholder:text-choco/40" : "text-ivory placeholder:text-ivory/50";

  return (
    <>
      {/* Bandeau d'annonce (fixe, toujours visible) */}
      <div className="bg-choco text-ivory text-[10px] uppercase tracking-widest2 py-2 text-center relative z-50">
        Livraison offerte à Dakar dès 50 000 FCFA
      </div>

      {/* Barre de navigation principale */}
      <header className={`fixed top-[33px] inset-x-0 z-40 transition-all duration-500 ${bgColor}`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Logo (Gauche) */}
          <Link href="/" className={`font-sans font-bold text-xl tracking-tighter transition-colors ${textColor}`}>
            DAKAR DREAMERS
          </Link>
          
          {/* Liens (Centre - Cachés sur mobile) */}
          <nav className="hidden md:flex gap-8">
            {links.map((l) => (
              <Link 
                key={l.href} 
                href={l.href} 
                className={`text-[13px] font-medium transition-colors ${textColor} ${hoverColor}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          
          {/* Icônes (Droite) */}
          <div className="flex items-center gap-6">
            
            {/* Barre de recherche (style Daily Paper) */}
            <div className={`hidden lg:flex items-center border rounded-full px-4 py-2 bg-transparent transition-colors ${borderColor}`}>
              <input 
                type="text" 
                placeholder="Recherche..." 
                className={`bg-transparent border-none outline-none text-xs w-24 transition-colors ${inputTextColor}`}
              />
              <svg className={`w-4 h-4 transition-colors ${textColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Compte / Admin */}
            {isAdmin && (
              <Link href="/admin" className={`text-[11px] uppercase tracking-widest2 font-bold hover:underline transition-colors ${scrolled ? "text-olive" : "text-ivory"}`}>
                Admin
              </Link>
            )}
            <Link href={user ? "/compte" : "/connexion"} className={`transition-colors ${textColor} ${hoverColor}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </Link>
            
            {/* Panier */}
            <button onClick={() => setIsCartOpen(true)} className={`relative transition-colors ${textColor} ${hoverColor}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-choco text-ivory text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </button>

            {/* Burger Menu (Mobile) */}
            <button className={`md:hidden transition-colors ${textColor}`} onClick={() => setOpen(true)} aria-label="Menu">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Menu Mobile (plein écran) */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
            transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
            className="fixed inset-0 z-[60] bg-choco text-ivory p-8 flex flex-col"
          >
            <button onClick={() => setOpen(false)} className="self-end text-2xl">✕</button>
            <nav className="mt-20 flex flex-col gap-8">
              {links.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="font-display text-4xl">
                  {l.label}
                </Link>
              ))}
              <Link href={user ? "/compte" : "/connexion"} onClick={() => setOpen(false)} className="font-display text-4xl text-olive">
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