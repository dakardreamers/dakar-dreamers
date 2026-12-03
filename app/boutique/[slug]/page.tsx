"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";
import { fcfa } from "@/lib/format";
import AddToCart from "./AddToCart";
import ProductGallery from "@/components/ProductGallery";
import SizeGuide from "@/components/SizeGuide";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const [product, setProduct] = useState<any>(null);
  const [similar, setSimilar] = useState<any[]>([]);
  const [activeColor, setActiveColor] = useState<string>("");
  const [openAccordion, setOpenAccordion] = useState<string | null>("description");

  useEffect(() => {
    async function fetchProduct() {
      const { slug } = await params;
      const { data: p, error } = await supabase.from("products").select("*").eq("slug", slug).single();

      if (error || !p) {
        notFound();
      } else {
        setProduct(p);
        if (p.variants && p.variants.length > 0) {
          setActiveColor(p.variants[0].color);
        }

        const { data: sim } = await supabase
          .from("products")
          .select("*")
          .eq("category", p.category)
          .eq("is_active", true)
          .neq("id", p.id)
          .limit(4);
        
        if (sim) setSimilar(sim);
      }
    }
    fetchProduct();
  }, [params]);

  if (!product) return <div className="pt-32 text-center text-choco font-sans bg-cream min-h-screen">Chargement...</div>;

  const safeVariants = product.variants && product.variants.length > 0 
    ? product.variants 
    : [{ color: "Standard", images: product.images || [] }];

  return (
    <main className="pb-32 bg-cream min-h-screen font-sans">
      <div className="pt-28 max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12">
        {/* Galerie */}
        <div>
           <ProductGallery 
            variants={safeVariants} 
            alt={product.name} 
            activeColor={activeColor} 
            onColorChange={setActiveColor} 
          />
        </div>
        
        {/* Infos Produit (Sticky) */}
        <div className="md:sticky md:top-28 self-start">
          <p className="text-[11px] uppercase tracking-widest2 text-choco/50 mb-2 font-sans">{product.category}</p>
          <h1 className="font-display text-4xl md:text-5xl text-choco mb-2">{product.name}</h1>
          <p className="text-xl text-choco mb-6 font-sans">{fcfa(product.price_fcfa)}</p>
          
          <div className="mb-6">
            <p className="text-sm text-choco/70 leading-relaxed font-sans">{product.description}</p>
          </div>

          <div className="mb-6">
            <SizeGuide />
          </div>

          <AddToCart product={{ ...product, selectedColor: activeColor }} />

          {/* Accordéons */}
          <div className="mt-12 border-t border-choco/20 font-sans">
            {[
              { id: "description", title: "Description", content: product.description },
              { id: "composition", title: "Composition & Entretien", content: "100% Coton. Lavage en machine à 30°C." },
              { id: "livraison", title: "Livraison & Retours", content: "Livraison offerte à Dakar dès 50 000 FCFA. Retours sous 7 jours." }
            ].map((acc) => (
              <div key={acc.id} className="border-b border-choco/20">
                <button 
                  onClick={() => setOpenAccordion(openAccordion === acc.id ? null : acc.id)}
                  className="w-full py-4 flex justify-between items-center text-sm font-medium text-choco"
                >
                  {acc.title}
                  <span className="text-xl">{openAccordion === acc.id ? "−" : "+"}</span>
                </button>
                {openAccordion === acc.id && (
                  <div className="pb-4 text-sm text-choco/70">
                    {acc.content}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Produits similaires */}
      {similar.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 mt-32 border-t border-choco/10 pt-16">
          <h2 className="font-display text-3xl mb-12 text-choco">Vous aimerez aussi</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {similar.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}