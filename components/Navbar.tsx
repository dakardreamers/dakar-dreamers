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

  // On change la couleur du texte et du fond selon si on a scrollé
  const textColor = scrolled ? "text-choco" : "text-ivory";
  const bgColor = scrolled ? "bg-ivory/90 backdrop-blur-md py-3 border-b border-choco/10" : "bg-transparent py-6";

  return (
    <>
      <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${bgColor}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <button className="md:hidden" onClick={() => setOpen(true)} aria-label="Menu">
            <span className={`block w-6 h-px mb-1.5 ${scrolled ? "bg-choco" : "bg-ivory"}`} />
            <span className={`block w-6 h-px ${scrolled ? "bg-choco" : "bg-ivory"}`} />
          </button>
          
          <Link href="/" className={`font-display text-xl md:text-2xl tracking-[0.25em] transition-colors ${textColor}`}>
            DAKAR DREAMERS
          </Link>
          
          <nav className="hidden md:flex gap-10">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={`link-underline text-[11px] uppercase tracking-widest2 transition-colors ${textColor}`}>
                {l.label}
              </Link>
            ))}
          </nav>
          
          <div className="flex items-center gap-6">
            {isAdmin && (
              <Link href="/admin" className="text-[11px] uppercase tracking-widest2 text-olive font-bold hover:underline transition-colors">
                Panel Admin
              </Link>
            )}
            <Link href={user ? "/compte" : "/connexion"} className={`hidden md:block text-[11px] uppercase tracking-widest2 transition-colors hover:text-olive ${textColor}`}>
              {user ? "Mon Compte" : "Connexion"}
            </Link>
            <button onClick={() => setIsCartOpen(true)} className={`text-[11px] uppercase tracking-widest2 transition-colors hover:text-olive ${textColor}`}>
              Panier ({count})
            </button>
          </div>
        </div>
      </header>

      {/* Menu Mobile */}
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