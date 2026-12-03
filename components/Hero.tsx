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

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.2]);

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden bg-ink">
      {/* Image de fond avec parallaxe */}
      <motion.div
        style={{ y, opacity }}
        className="absolute inset-0"
      >
        <div 
          className="w-full h-full bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero.jpg')" }} 
        />
      </motion.div>

      {/* Overlay très sombre pour faire ressortir le texte ivoire */}
      <div className="absolute inset-0 bg-ink/50" />

      {/* Contenu (Aligné en bas à gauche, comme la référence) */}
      <div className="relative z-10 h-full flex flex-col justify-end max-w-7xl mx-auto px-6 pb-24">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.9 }}
          className="text-ivory/70 text-[11px] uppercase tracking-widest2 mb-6"
        >
          Collection Automne — Dakar, Sénégal
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1.2, ease: [0.2, 0.7, 0.2, 1] }}
          className="font-display text-ivory text-[clamp(4rem,12vw,11rem)] leading-[0.85] tracking-tighter uppercase"
        >
          Rêver<br />
          Plus<br />
          Grand.
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="mt-12 flex gap-4 flex-wrap"
        >
          <Link href="/boutique" className="btn-primary !bg-ivory !text-choco hover:!bg-olive hover:!text-ivory">
            Shop The Collection
          </Link>
          <Link href="/a-propos" className="btn-ghost !border-ivory/40 !text-ivory hover:!bg-ivory hover:!text-choco">
            Notre histoire
          </Link>
        </motion.div>
      </div>
    </section>
  );
}