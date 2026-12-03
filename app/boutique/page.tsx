import { supabase } from "@/lib/supabase";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";
import { motion } from "framer-motion";

export const revalidate = 60;

const cats = [
  { value: "", label: "Tout" },
  { value: "tshirts", label: "T-shirts" },
  { value: "hoodies", label: "Hoodies" },
  { value: "bonnets", label: "Bonnets" },
  { value: "accessoires", label: "Accessoires" },
  { value: "nouveautes", label: "Nouveautés" },
];

export default async function Boutique({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; sort?: string; q?: string }>;
}) {
  const { cat, sort, q } = await searchParams;

  let query = supabase.from("products").select("*").eq("is_active", true);

  if (cat) query = query.eq("category", cat);
  if (q) query = query.ilike("name", `%${q}%`);

  if (sort === "price_asc") query = query.order("price_fcfa", { ascending: true });
  else if (sort === "price_desc") query = query.order("price_fcfa", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data: products } = await query;

  return (
    <main className="bg-cream">
      {/* En-tête de boutique avec grande image */}
      <section className="relative h-[60vh] w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/collection-1.jpg')" }} 
        />
        <div className="absolute inset-0 bg-ink/50" />
        <div className="relative z-10 h-full flex flex-col justify-end max-w-7xl mx-auto px-6 pb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="font-display text-ivory text-6xl md:text-8xl uppercase"
          >
            Shop
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-ivory/80 text-sm mt-4 max-w-md"
          >
            Découvre la nouvelle collection. Des pièces conçues pour durer, pensées pour ceux qui osent.
          </motion.p>
        </div>
      </section>

      {/* Barre de filtres sticky */}
      <section className="border-b border-choco/10 bg-cream sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          
          {/* Catégories */}
          <div className="flex flex-wrap gap-6">
            {cats.map((c) => (
              <Link
                key={c.value}
                href={`/boutique?${c.value ? `cat=${c.value}` : ""}${q ? `&q=${q}` : ""}${sort ? `&sort=${sort}` : ""}`}
                className={`text-[11px] uppercase tracking-widest2 border-b pb-1 transition ${
                  (cat ?? "") === c.value
                    ? "border-choco text-choco font-medium"
                    : "border-transparent text-choco/50 hover:text-choco"
                }`}
              >
                {c.label}
              </Link>
            ))}
          </div>

          {/* Tri & Recherche */}
          <div className="flex items-center gap-6 text-[10px] uppercase tracking-widest text-choco/50">
            <div className="flex gap-3">
              <Link href={`/boutique?${cat ? `cat=${cat}` : ""}${q ? `&q=${q}` : ""}&sort=recent`} className={`hover:text-choco ${sort === "recent" || !sort ? "text-choco underline" : ""}`}>Nouveautés</Link>
              <Link href={`/boutique?${cat ? `cat=${cat}` : ""}${q ? `&q=${q}` : ""}&sort=price_asc`} className={`hover:text-choco ${sort === "price_asc" ? "text-choco underline" : ""}`}>Prix ↑</Link>
              <Link href={`/boutique?${cat ? `cat=${cat}` : ""}${q ? `&q=${q}` : ""}&sort=price_desc`} className={`hover:text-choco ${sort === "price_desc" ? "text-choco underline" : ""}`}>Prix ↓</Link>
            </div>
            <form className="hidden md:block" action="/boutique" method="GET">
              <input
                type="text"
                name="q"
                defaultValue={q || ""}
                placeholder="Rechercher..."
                className="border-b border-choco/30 bg-transparent py-1 text-xs outline-none focus:border-choco placeholder:text-choco/40 w-32"
              />
            </form>
          </div>
        </div>
      </section>

      {/* Grille de produits */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        {products && products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-20">
            {products.map((p: any, index: number) => (
              <div key={p.id} className={`${index % 2 === 0 ? "lg:mt-12" : ""}`}>
                <ProductCard p={p} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-choco/60 text-lg mb-4">Aucun produit trouvé.</p>
            <Link href="/boutique" className="btn-ghost">Réinitialiser les filtres</Link>
          </div>
        )}
      </section>
    </main>
  );
}