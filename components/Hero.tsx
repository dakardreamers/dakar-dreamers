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

  // Effet de parallaxe : l'image descend un peu quand on scrolle
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.3]);

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden">
      {/* Image de fond avec parallaxe */}
      <motion.div
        style={{ y, opacity }}
        className="absolute inset-0 bg-cover bg-center"
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2, ease: [0.2, 0.7, 0.2, 1] }}
        // ⚠️ Remplace par ton image
        // style={{ backgroundImage: "url('/images/hero.jpg')" }} 
      >
        <div 
          className="w-full h-full bg-cover bg-center" 
          style={{ backgroundImage: "url('/images/hero.jpg')" }} 
        />
      </motion.div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/20 via-transparent to-ink/60" />

      {/* Contenu */}
      <div className="relative z-10 h-full flex flex-col justify-end max-w-7xl mx-auto px-6 pb-24">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.9 }}
          className="text-ivory/80 text-[11px] uppercase tracking-widest2 mb-6"
        >
          Nouvelle Collection — Dakar, Sénégal
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="font-display text-ivory text-[clamp(3rem,10vw,9rem)] leading-[0.85] tracking-tight max-w-6xl"
        >
          Rêver plus grand.
          <br />
          S'habiller comme tel.
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="mt-12 flex gap-4 flex-wrap"
        >
          <Link href="/boutique" className="btn-primary !bg-ivory !text-choco hover:!bg-olive hover:!text-ivory">
            Shop The Collection →
          </Link>
          <Link href="/a-propos" className="btn-ghost !border-ivory/50 !text-ivory hover:!bg-ivory hover:!text-choco">
            Notre histoire
          </Link>
        </motion.div>
      </div>
    </section>
  );
}