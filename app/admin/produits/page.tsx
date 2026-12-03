"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    price_fcfa: 0,
    category: "tshirts",
    description: "",
    stock: 0,
    sizes: "S,M,L,XL",
    variants: [{ color: "", images: "" }],
  });

  const supabase = createClient();

  async function load() {
    const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    setProducts(data ?? []);
  }

  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const formattedVariants = form.variants.map(v => ({
      color: v.color,
      images: v.images.split(",").map(s => s.trim()).filter(Boolean)
    }));

    const payload = {
      name: form.name,
      slug: form.slug,
      price_fcfa: form.price_fcfa,
      category: form.category,
      description: form.description,
      stock: form.stock,
      sizes: form.sizes.split(",").map(s => s.trim()).filter(Boolean),
      variants: formattedVariants,
      images: formattedVariants[0]?.images || [],
    };

    const { error } = await supabase.from("products").insert(payload);
    if (error) return alert(error.message);
    
    setForm({ name: "", slug: "", price_fcfa: 0, category: "tshirts", description: "", stock: 0, sizes: "S,M,L,XL", variants: [{ color: "", images: "" }] });
    load();
  }

  async function toggle(id: string, active: boolean) {
    await supabase.from("products").update({ is_active: active }).eq("id", id);
    load();
  }
  
  async function del(id: string) {
    if (!confirm("Supprimer ce produit ?")) return;
    await supabase.from("products").delete().eq("id", id);
    load();
  }

  const addVariant = () => setForm({ ...form, variants: [...form.variants, { color: "", images: "" }] });
  const removeVariant = (index: number) => {
    const newVariants = [...form.variants];
    newVariants.splice(index, 1);
    setForm({ ...form, variants: newVariants });
  };
  const updateVariant = (index: number, key: string, value: string) => {
    const newVariants = [...form.variants];
    newVariants[index] = { ...newVariants[index], [key]: value };
    setForm({ ...form, variants: newVariants });
  };

  return (
    <div className="space-y-10 font-sans">
      <h1 className="font-display text-5xl text-choco">Produits</h1>
      
      <form onSubmit={create} className="grid grid-cols-2 gap-4 bg-ivory p-8 border border-choco/10">
        <input required placeholder="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <input required placeholder="Slug (ex: hoodie-noir)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <input required type="number" placeholder="Prix FCFA" value={form.price_fcfa} onChange={(e) => setForm({ ...form, price_fcfa: +e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent">
          <option value="tshirts">T-shirts</option>
          <option value="hoodies">Hoodies</option>
          <option value="bonnets">Bonnets</option>
          <option value="accessoires">Accessoires</option>
          <option value="nouveautes">Nouveautés</option>
        </select>
        <input placeholder="Tailles (S,M,L,XL)" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <input required type="number" placeholder="Stock total" value={form.stock} onChange={(e) => setForm({ ...form, stock: +e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent col-span-2" rows={3} />

        <div className="col-span-2 mt-4 p-4 border border-choco/10 bg-cream/30">
          <p className="font-display text-lg mb-4">Couleurs et Images</p>
          {form.variants.map((v, i) => (
            <div key={i} className="flex gap-4 mb-4 items-start">
              <div className="w-1/3">
                <label className="text-[10px] uppercase tracking-widest text-choco/60 mb-1 block">Couleur</label>
                <input placeholder="Ex: Noir" value={v.color} onChange={(e) => updateVariant(i, "color", e.target.value)} className="w-full border border-choco/20 p-2 text-sm bg-transparent" />
              </div>
              <div className="flex-1">
                <label className="text-[10px] uppercase tracking-widest text-choco/60 mb-1 block">URLs Images (séparées par virgule)</label>
                <input placeholder="url_face.jpg, url_dos.jpg" value={v.images} onChange={(e) => updateVariant(i, "images", e.target.value)} className="w-full border border-choco/20 p-2 text-sm bg-transparent" />
              </div>
              {form.variants.length > 1 && (
                <button type="button" onClick={() => removeVariant(i)} className="mt-6 text-red-600 text-xs">Suppr.</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addVariant} className="text-[10px] uppercase tracking-widest2 text-olive underline">+ Ajouter une couleur</button>
        </div>

        <button className="btn-primary col-span-2 justify-center mt-4">Créer le produit</button>
      </form>

      <div className="bg-ivory border border-choco/10">
        {products.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-4 p-4 border-b border-choco/10 last:border-0">
            <div>
              <p className="text-sm font-medium">{p.name}</p>
              <p className="text-xs text-choco/50">{p.price_fcfa} FCFA · {p.stock} en stock</p>
            </div>
            <div className="flex gap-4 text-[10px] uppercase tracking-widest2">
              <button onClick={() => toggle(p.id, !p.is_active)} className="hover:text-olive">{p.is_active ? "Désactiver" : "Activer"}</button>
              <button onClick={() => del(p.id)} className="text-red-600 hover:text-red-800">Suppr.</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}