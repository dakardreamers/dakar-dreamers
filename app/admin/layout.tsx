import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-choco text-cream p-8 flex flex-col gap-8 fixed h-full z-50">
        <Link href="/" className="font-display text-2xl tracking-[0.2em] text-cream">
          DAKAR DREAMERS
        </Link>
        
        <nav className="flex flex-col gap-2 mt-8">
          <Link href="/admin" className="px-4 py-3 text-[11px] uppercase tracking-widest2 hover:bg-cream/10 transition text-cream/80 hover:text-cream">Dashboard</Link>
          <Link href="/admin/produits" className="px-4 py-3 text-[11px] uppercase tracking-widest2 hover:bg-cream/10 transition text-cream/80 hover:text-cream">Produits</Link>
          <Link href="/admin/commandes" className="px-4 py-3 text-[11px] uppercase tracking-widest2 hover:bg-cream/10 transition text-cream/80 hover:text-cream">Commandes</Link>
          <Link href="/admin/clients" className="px-4 py-3 text-[11px] uppercase tracking-widest2 hover:bg-cream/10 transition text-cream/80 hover:text-cream">Clients</Link>
        </nav>

        <div className="mt-auto pt-8 border-t border-cream/20">
          <Link href="/" className="text-[10px] uppercase tracking-widest text-cream/60 hover:text-cream transition">
            ← Retour au site
          </Link>
        </div>
      </aside>

      {/* Contenu principal */}
      <main className="ml-64 flex-1 p-10">
        {children}
      </main>
    </div>
  );
}