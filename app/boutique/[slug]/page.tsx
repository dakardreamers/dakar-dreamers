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

        // Récupérer les produits similaires (même catégorie, sauf celui-ci)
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

  if (!product) return <div className="pt-32 text-center text-choco">Chargement...</div>;

  const safeVariants = product.variants && product.variants.length > 0 
    ? product.variants 
    : [{ color: "Standard", images: product.images || [] }];

  return (
    <main className="pb-32">
      <div className="pt-28 max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16">
        {/* Galerie */}
        <ProductGallery 
          variants={safeVariants} 
          alt={product.name} 
          activeColor={activeColor} 
          onColorChange={setActiveColor} 
        />
        
        {/* Infos Produit */}
        <div className="md:sticky md:top-28 self-start">
          <p className="text-[11px] uppercase tracking-widest2 text-choco/50 mb-3">{product.category}</p>
          <h1 className="font-display text-4xl md:text-5xl text-choco mb-4">{product.name}</h1>
          <p className="text-xl text-choco mb-8">{fcfa(product.price_fcfa)}</p>
          <p className="text-sm text-choco/70 leading-relaxed mb-6">{product.description}</p>
          
          <div className="mb-6">
            <SizeGuide />
          </div>

          <AddToCart product={{ ...product, selectedColor: activeColor }} />
        </div>
      </div>

      {/* Produits similaires */}
      {similar.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 mt-32 border-t border-choco/10 pt-16">
          <h2 className="section-title mb-12">Vous aimerez aussi</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {similar.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}