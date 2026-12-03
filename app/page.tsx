"use client";
import Hero from "@/components/Hero";
import Newsletter from "@/components/Newsletter";
import ProductCard from "@/components/ProductCard";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(4);
      setProducts(data || []);
    }
    load();
  }, []);

  return (
    <main>
      <Hero />

      {/* SECTION COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-6 py-32 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex justify-between items-end mb-16 border-b border-choco/20 pb-6"
        >
          <h2 className="font-display text-4xl md:text-6xl text-choco">Collections</h2>
          <Link href="/collections" className="text-[11px] uppercase tracking-widest2 text-choco underline hover:text-olive transition">
            Tout voir
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="md:mt-16"
          >
            <Link href="/boutique" className="group relative block aspect-[4/5] overflow-hidden">
              <img src="/images/collection-1.jpg" alt="Collection 1" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-ink/20 group-hover:bg-ink/40 transition" />
              <div className="absolute bottom-8 left-8 text-ivory">
                <p className="text-[11px] uppercase tracking-widest2 mb-2">Collection</p>
                <h3 className="font-display text-3xl">Automne / Hiver</h3>
              </div>
            </Link>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <Link href="/boutique" className="group relative block aspect-[4/5] overflow-hidden">
              <img src="/images/collection-2.jpg" alt="Collection 2" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-ink/20 group-hover:bg-ink/40 transition" />
              <div className="absolute bottom-8 left-8 text-ivory">
                <p className="text-[11px] uppercase tracking-widest2 mb-2">Collection</p>
                <h3 className="font-display text-3xl">Capsule</h3>
              </div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* SECTION NOUVEAUTÉS */}
      <section className="max-w-7xl mx-auto px-6 py-32 overflow-hidden border-t border-choco/10">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex justify-between items-end mb-16 border-b border-choco/20 pb-6"
        >
          <h2 className="font-display text-4xl md:text-6xl text-choco">Nouveautés</h2>
          <Link href="/boutique" className="text-[11px] uppercase tracking-widest2 text-choco underline hover:text-olive transition">
            Voir toute la collection
          </Link>
        </motion.div>
        
        {products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-16">
            {products.map((p: any, index: number) => (
              <motion.div 
                key={p.id} 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`${index % 2 === 0 ? "lg:mt-12" : ""}`}
              >
                <ProductCard p={p} />
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-choco/60 text-sm">Aucun produit pour l'instant.</p>
        )}
      </section>

      {/* SECTION MANIFESTE */}
      <section className="bg-choco text-ivory py-40">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-[11px] uppercase tracking-widest2 text-ivory/50 mb-8"
          >
            Notre Manifeste
          </motion.p>
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="font-display text-4xl md:text-6xl leading-tight"
          >
            Nous ne vendons pas des vêtements.<br />
            Nous habillons une génération<br />
            qui refuse de se limiter.
          </motion.h2>
        </div>
      </section>

      <Newsletter />
    </main>
  );
}