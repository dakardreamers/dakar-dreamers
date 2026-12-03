"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden bg-ink">
      {/* Image de fond plein écran (comme la référence) */}
      <motion.div
        style={{ y }}
        className="absolute inset-0"
      >
        <div 
          className="w-full h-full bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero.jpg')" }} 
        />
      </motion.div>

      {/* Overlay très subtil pour garder la lisibilité tout en gardant l'image visible */}
      <div className="absolute inset-0 bg-ink/40" />

      {/* Contenu : Texte au centre, petit et élégant */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.9 }}
          className="text-cream text-[11px] uppercase tracking-widest2 mb-6"
        >
          Nouvelle Collection
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1.2, ease: [0.2, 0.7, 0.2, 1] }}
          className="font-display text-cream text-[clamp(2rem,5vw,4rem)] leading-[1.1] max-w-4xl mx-auto"
        >
          RÊVER PLUS GRAND.<br />
          S'HABILLER COMME TEL.
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="mt-12 flex gap-6 flex-wrap justify-center"
        >
          <Link href="/boutique" className="btn-primary !bg-cream !text-choco hover:!bg-olive hover:!text-cream">
            SHOP THE COLLECTION
          </Link>
          <Link href="/a-propos" className="btn-ghost !border-cream/50 !text-cream hover:!bg-cream hover:!text-choco">
            NOTRE HISTOIRE
          </Link>
        </motion.div>
      </div>
    </section>
  );
}