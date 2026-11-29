import Hero from "@/components/Hero";
import Newsletter from "@/components/Newsletter";
import ProductCard from "@/components/ProductCard";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { motion } from "framer-motion";

export const revalidate = 60;

export default async function Home() {
  // On récupère les 4 derniers produits
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(4);

  return (
    <main>
      <Hero />

      {/* SECTION NOUVEAUTÉS */}
      <section className="max-w-7xl mx-auto px-6 py-32">
        <div className="flex justify-between items-end mb-16">
          <h2 className="section-title">Nouveautés</h2>
          <Link href="/boutique" className="link-underline text-xs uppercase tracking-widest2 text-choco">
            Tout voir →
          </Link>
        </div>
        
        {products && products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {products.map((p: any, index: number) => (
              <div key={p.id} className={`${index % 2 === 0 ? "md:mt-12" : ""}`}>
                <ProductCard p={p} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-choco/60 text-sm">
            Aucun produit pour l'instant. Ajoute-en via <Link href="/admin/produits" className="underline">/admin/produits</Link>.
          </p>
        )}
      </section>

      {/* SECTION COLLECTIONS (Visuels XXL) */}
      <section className="bg-cream py-32">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-8">
          <Link href="/boutique" className="group relative aspect-[4/5] overflow-hidden">
            <img src="/images/collection-1.jpg" alt="Collection 1" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-ink/20 group-hover:bg-ink/40 transition" />
            <div className="absolute bottom-8 left-8 text-ivory">
              <p className="text-[11px] uppercase tracking-widest2 mb-2">Collection</p>
              <h3 className="font-display text-3xl">Automne / Hiver</h3>
            </div>
          </Link>
          <Link href="/boutique" className="group relative aspect-[4/5] overflow-hidden md:mt-16">
            <img src="/images/collection-2.jpg" alt="Collection 2" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-ink/20 group-hover:bg-ink/40 transition" />
            <div className="absolute bottom-8 left-8 text-ivory">
              <p className="text-[11px] uppercase tracking-widest2 mb-2">Collection</p>
              <h3 className="font-display text-3xl">Capsule</h3>
            </div>
          </Link>
        </div>
      </section>

      {/* SECTION HISTOIRE */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div className="aspect-[4/5] overflow-hidden">
            <img src="/images/about.jpg" alt="Notre histoire" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-widest2 text-olive mb-6">Notre Histoire</p>
            <h2 className="section-title mb-8">Née à Dakar.<br />Faite pour le monde.</h2>
            <p className="text-choco/70 leading-relaxed mb-8">
              Dakar Dreamers est une déclaration. Celle d'une génération qui ose rêver grand,
              qui transforme l'ambition en vêtements, et l'élégance en attitude.
            </p>
            <Link href="/a-propos" className="btn-ghost">Lire la suite</Link>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <Newsletter />
    </main>
  );
}