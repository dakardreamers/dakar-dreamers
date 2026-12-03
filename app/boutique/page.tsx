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

  let query = supabase.from("products").select("*").eq("is_active", true);

  if (cat) query = query.eq("category", cat);
  if (q) query = query.ilike("name", `%${q}%`);

  if (sort === "price_asc") query = query.order("price_fcfa", { ascending: true });
  else if (sort === "price_desc") query = query.order("price_fcfa", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data: products } = await query;

  return (
    <main className="pt-32 pb-32 max-w-7xl mx-auto px-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6 border-b border-choco/20 pb-6">
        <h1 className="font-display text-5xl md:text-7xl text-choco">Boutique</h1>

        <form className="w-full md:w-64" action="/boutique" method="GET">
          <input
            type="text"
            name="q"
            defaultValue={q || ""}
            placeholder="Rechercher..."
            className="w-full border-b border-choco/30 bg-transparent py-2 text-sm outline-none focus:border-choco placeholder:text-choco/40 transition"
          />
        </form>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
        <div className="flex flex-wrap gap-4">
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

        <div className="flex items-center gap-4 text-[10px] uppercase tracking-widest text-choco/50">
          <span>Trier par :</span>
          <div className="flex gap-3">
            <Link href={`/boutique?${cat ? `cat=${cat}` : ""}${q ? `&q=${q}` : ""}&sort=recent`} className={`hover:text-choco ${sort === "recent" || !sort ? "text-choco underline" : ""}`}>Nouveautés</Link>
            <Link href={`/boutique?${cat ? `cat=${cat}` : ""}${q ? `&q=${q}` : ""}&sort=price_asc`} className={`hover:text-choco ${sort === "price_asc" ? "text-choco underline" : ""}`}>Prix ↑</Link>
            <Link href={`/boutique?${cat ? `cat=${cat}` : ""}${q ? `&q=${q}` : ""}&sort=price_desc`} className={`hover:text-choco ${sort === "price_desc" ? "text-choco underline" : ""}`}>Prix ↓</Link>
          </div>
        </div>
      </div>

      {products && products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-20">
          {products.map((p: any, index: number) => (
            <div key={p.id} className={`${index % 2 === 0 ? "lg:mt-16" : ""}`}>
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
    </main>
  );
}