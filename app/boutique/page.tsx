import { supabase } from "@/lib/supabase";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";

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

  // 1. Construction de la requête
  let query = supabase.from("products").select("*").eq("is_active", true);

  // 2. Filtre par catégorie
  if (cat) query = query.eq("category", cat);

  // 3. Filtre par recherche (nom du produit)
  if (q) query = query.ilike("name", `%${q}%`);

  // 4. Tri
  if (sort === "price_asc") query = query.order("price_fcfa", { ascending: true });
  else if (sort === "price_desc") query = query.order("price_fcfa", { ascending: false });
  else query = query.order("created_at", { ascending: false }); // Par défaut : nouveautés

  const { data: products } = await query;

  return (
    <main className="pt-32 pb-32 max-w-7xl mx-auto px-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <h1 className="section-title">Boutique</h1>

        {/* Barre de recherche */}
        <form className="w-full md:w-64" action="/boutique" method="GET">
          <input
            type="text"
            name="q"
            defaultValue={q || ""}
            placeholder="Rechercher..."
            className="w-full border-b border-choco/30 bg-transparent py-2 text-sm outline-none focus:border-choco placeholder:text-choco/40"
          />
        </form>
      </div>

      {/* Filtres et Tri */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16 border-b border-choco/10 pb-6">
        {/* Catégories */}
        <div className="flex flex-wrap gap-3">
          {cats.map((c) => (
            <Link
              key={c.value}
              href={`/boutique?${c.value ? `cat=${c.value}` : ""}${q ? `&q=${q}` : ""}${sort ? `&sort=${sort}` : ""}`}
              className={`px-4 py-2 text-[11px] uppercase tracking-widest2 border transition ${
                (cat ?? "") === c.value
                  ? "bg-choco text-ivory border-choco"
                  : "border-choco/30 text-choco hover:border-choco"
              }`}
            >
              {c.label}
            </Link>
          ))}
        </div>

        {/* Tri */}
        <div className="flex items-center gap-4 text-xs">
          <span className="text-choco/50 uppercase tracking-widest">Trier par :</span>
          <div className="flex gap-2">
            <Link
              href={`/boutique?${cat ? `cat=${cat}` : ""}${q ? `&q=${q}` : ""}&sort=recent`}
              className={`hover:underline ${sort === "recent" || !sort ? "text-choco font-medium" : "text-choco/50"}`}
            >
              Nouveautés
            </Link>
            <Link
              href={`/boutique?${cat ? `cat=${cat}` : ""}${q ? `&q=${q}` : ""}&sort=price_asc`}
              className={`hover:underline ${sort === "price_asc" ? "text-choco font-medium" : "text-choco/50"}`}
            >
              Prix ↑
            </Link>
            <Link
              href={`/boutique?${cat ? `cat=${cat}` : ""}${q ? `&q=${q}` : ""}&sort=price_desc`}
              className={`hover:underline ${sort === "price_desc" ? "text-choco font-medium" : "text-choco/50"}`}
            >
              Prix ↓
            </Link>
          </div>
        </div>
      </div>

      {/* Grille de produits */}
      {products && products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-16">
          {products.map((p: any) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-choco/60 text-lg mb-4">Aucun produit trouvé.</p>
          <Link href="/boutique" className="btn-ghost">Réinitialiser les filtres</Link>
        </div>
      )}
    </main>
  );
}