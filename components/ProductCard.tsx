"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { fcfa } from "@/lib/format";

export default function ProductCard({ p }: { p: any }) {
  const isOutOfStock = p.stock !== null && p.stock <= 0;

  return (
    <motion.div whileHover="hover" initial="rest" animate="rest" className="group">
      <Link href={`/boutique/${p.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-sand/20">
          <motion.img
            src={p.images?.[0] || "/images/placeholder.jpg"}
            alt={p.name}
            variants={{ rest: { scale: 1 }, hover: { scale: 1.03 } }}
            transition={{ duration: 1, ease: [0.2, 0.7, 0.2, 1] }}
            className={`w-full h-full object-cover ${isOutOfStock ? "opacity-50 grayscale" : ""}`}
          />
          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="bg-choco text-ivory text-[10px] uppercase tracking-widest2 px-4 py-2">
                Épuisé
              </span>
            </div>
          )}
        </div>
        <div className="mt-6 flex flex-col gap-1">
          <h3 className="font-display text-xl text-choco">{p.name}</h3>
          <p className="text-[11px] uppercase tracking-widest text-choco/50">{p.category}</p>
          <p className="text-sm text-choco mt-2">{fcfa(p.price_fcfa)}</p>
        </div>
      </Link>
    </motion.div>
  );
}