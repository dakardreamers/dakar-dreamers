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

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden bg-choco">
      {/* Image de fond avec parallaxe */}
      <motion.div
        style={{ y }}
        className="absolute inset-0"
      >
        <div 
          className="w-full h-full bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero.jpg')" }} 
        />
      </motion.div>

      {/* Overlay sombre pour le contraste */}
      <div className="absolute inset-0 bg-choco/60" />

      {/* Contenu (padding-top pour ne pas chevaucher la navbar) */}
      <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-6 pt-20">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.9 }}
          className="text-cream/80 text-[11px] uppercase tracking-widest2 mb-6 font-sans"
        >
          Nouvelle Collection — Dakar
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1.2, ease: [0.2, 0.7, 0.2, 1] }}
          className="font-display text-cream text-[clamp(3rem,8vw,8rem)] leading-[0.9] tracking-tighter uppercase max-w-5xl"
        >
          Rêver<br />
          Plus<br />
          Grand.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="text-cream/70 text-sm mt-6 max-w-md mx-auto font-sans"
        >
          S'habiller comme tel. La nouvelle collection streetwear née à Dakar.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.8 }}
          className="mt-10 flex gap-4 flex-wrap justify-center"
        >
          <Link href="/boutique" className="btn-primary !bg-cream !text-choco hover:!bg-choco hover:!text-cream border border-cream">
            Shop The Collection
          </Link>
          <Link href="/a-propos" className="btn-ghost !border-cream !text-cream hover:!bg-cream hover:!text-choco">
            Notre histoire
          </Link>
        </motion.div>
      </div>
    </section>
  );
}