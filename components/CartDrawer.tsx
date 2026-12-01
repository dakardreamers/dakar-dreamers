"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/cart-store";
import { fcfa } from "@/lib/format";
import Link from "next/link";

export default function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { items, remove, setQty, total } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay sombre */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-[100]"
          />

          {/* Tiroir */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-ivory z-[101] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-choco/10">
              <h2 className="font-display text-2xl">Panier ({items.length})</h2>
              <button onClick={onClose} className="text-2xl text-choco/50 hover:text-choco">✕</button>
            </div>

            {/* Contenu */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <p className="text-choco/60 text-center mt-12">Ton panier est vide.</p>
              ) : (
                items.map((item) => (
                  <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-4 border-b border-choco/5 pb-4">
                    <img src={item.image || "/images/placeholder.jpg"} alt={item.name} className="w-20 h-24 object-cover bg-sand/30" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-choco">{item.name}</p>
                      <p className="text-xs text-choco/50 mt-1">{item.size} {item.color && `· ${item.color}`}</p>
                      <p className="text-sm mt-2">{fcfa(item.price_fcfa)}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <button onClick={() => setQty(item.id, item.size, item.color, item.qty - 1)} className="w-6 h-6 border border-choco/30 flex items-center justify-center text-xs">−</button>
                        <span className="text-sm">{item.qty}</span>
                        <button onClick={() => setQty(item.id, item.size, item.color, item.qty + 1)} className="w-6 h-6 border border-choco/30 flex items-center justify-center text-xs">+</button>
                        <button onClick={() => remove(item.id, item.size, item.color)} className="ml-auto text-[10px] uppercase tracking-widest text-choco/40 hover:text-choco">Retirer</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-choco/10 bg-cream/50">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs uppercase tracking-widest2">Total</span>
                  <span className="text-xl font-display">{fcfa(total())}</span>
                </div>
                <Link href="/checkout" onClick={onClose} className="btn-primary w-full justify-center">
                  Passer commande
                </Link>
                <Link href="/panier" onClick={onClose} className="block text-center text-xs uppercase tracking-widest2 text-choco/50 mt-4 underline">
                  Voir le panier
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}