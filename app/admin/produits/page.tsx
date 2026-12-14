"use client";
import { useEffect, useState } from "react";
import { fcfa } from "@/lib/format";

const emptyForm = {
  name: "",
  slug: "",
  price_fcfa: "",
  category: "tshirts",
  description: "",
  stock: "",
  sizes: "S,M,L,XL",
  variants: [{ color: "", images: "" }],
};

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [form, setForm] = useState<any>(emptyForm);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [edits, setEdits] = useState<Record<string, { price?: string; stock?: string }>>({});

  async function load() {
    const res = await fetch("/api/admin/products");
    if (res.ok) setProducts((await res.json()).products ?? []);
    else setMsg({ type: "err", text: "Impossible de charger les produits (session expirée ?)." });
  }
  useEffect(() => { load(); }, []);

  async function call(url: string, method: string, body?: any) {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg({ type: "err", text: data.error || "Erreur." }); return false; }
    return true;
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: form.name,
      slug: form.slug,
      price_fcfa: Number(form.price_fcfa),
      category: form.category,
      description: form.description,
      stock: Number(form.stock),
      sizes: form.sizes.split(",").map((s: string) => s.trim()).filter(Boolean),
      variants: form.variants.map((v: any) => ({
        color: v.color,
        images: v.images.split(",").map((s: string) => s.trim()).filter(Boolean),
      })),
    };
    if (await call("/api/admin/products", "POST", payload)) {
      setMsg({ type: "ok", text: "Produit créé." });
      setForm(emptyForm);
      load();
    }
  }

  async function toggle(id: string, active: boolean) {
    if (await call(`/api/admin/products/${id}`, "PATCH", { is_active: active })) load();
  }
  async function del(id: string, name: string) {
    if (!confirm(`Supprimer « ${name} » définitivement ?`)) return;
    if (await call(`/api/admin/products/${id}`, "DELETE")) { setMsg({ type: "ok", text: "Produit supprimé." }); load(); }
  }
  async function saveEdit(p: any) {
    const e = edits[p.id];
    if (!e) return;
    const body: any = {};
    if (e.price !== undefined) body.price_fcfa = Number(e.price);
    if (e.stock !== undefined) body.stock = Number(e.stock);
    if (await call(`/api/admin/products/${p.id}`, "PATCH", body)) {
      setMsg({ type: "ok", text: "Modifications enregistrées." });
      setEdits((s) => { const n = { ...s }; delete n[p.id]; return n; });
      load();
    }
  }

  const setEdit = (id: string, k: "price" | "stock", v: string) =>
    setEdits((s) => ({ ...s, [id]: { ...s[id], [k]: v } }));
  const addVariant = () => setForm({ ...form, variants: [...form.variants, { color: "", images: "" }] });
  const removeVariant = (i: number) => setForm({ ...form, variants: form.variants.filter((_: any, idx: number) => idx !== i) });
  const updateVariant = (i: number, key: string, value: string) => {
    const v = [...form.variants];
    v[i] = { ...v[i], [key]: value };
    setForm({ ...form, variants: v });
  };

  return (
    <div className="space-y-10 font-sans">
      <h1 className="font-display text-5xl text-choco">Produits</h1>

      {msg && (
        <div className={`p-3 text-sm border ${msg.type === "ok" ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-700"}`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={create} className="grid grid-cols-2 gap-4 bg-ivory p-8 border border-choco/10">
        <input required placeholder="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <input required placeholder="Slug (ex: hoodie-noir)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <input required type="number" min={100} placeholder="Prix FCFA" value={form.price_fcfa} onChange={(e) => setForm({ ...form, price_fcfa: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent">
          <option value="tshirts">T-shirts</option>
          <option value="hoodies">Hoodies</option>
          <option value="bonnets">Bonnets</option>
          <option value="accessoires">Accessoires</option>
          <option value="nouveautes">Nouveautés</option>
        </select>
        <input placeholder="Tailles (S,M,L,XL)" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <input required type="number" min={0} placeholder="Stock total" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent" />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border border-choco/20 p-3 text-sm bg-transparent col-span-2" rows={3} />

        <div className="col-span-2 mt-4 p-4 border border-choco/10 bg-cream/30">
          <p className="font-display text-lg mb-4">Couleurs et Images</p>
          {form.variants.map((v: any, i: number) => (
            <div key={i} className="flex gap-4 mb-4 items-start">
              <div className="w-1/3">
                <label className="text-[10px] uppercase tracking-widest text-choco/60 mb-1 block">Couleur</label>
                <input placeholder="Ex: Noir" value={v.color} onChange={(e) => updateVariant(i, "color", e.target.value)} className="w-full border border-choco/20 p-2 text-sm bg-transparent" />
              </div>
              <div className="flex-1">
                <label className="text-[10px] uppercase tracking-widest text-choco/60 mb-1 block">URLs Images (séparées par virgule)</label>
                <input placeholder="https://…/face.jpg, https://…/dos.jpg" value={v.images} onChange={(e) => updateVariant(i, "images", e.target.value)} className="w-full border border-choco/20 p-2 text-sm bg-transparent" />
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
        {products.length === 0 && <p className="p-6 text-sm text-choco/50">Aucun produit.</p>}
        {products.map((p) => {
          const e = edits[p.id];
          return (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 p-4 border-b border-choco/10 last:border-0">
              <div className="min-w-[180px]">
                <p className="text-sm font-medium">{p.name} {!p.is_active && <span className="text-[10px] uppercase bg-choco/10 px-2 py-0.5 ml-1">Hors ligne</span>}</p>
                <p className="text-xs text-choco/50">{fcfa(p.price_fcfa)} · {p.stock <= 0 ? "épuisé" : `${p.stock} en stock`}</p>
              </div>
              <div className="flex items-end gap-2 text-xs">
                <label>Prix<input type="number" min={100} defaultValue={p.price_fcfa} onChange={(ev) => setEdit(p.id, "price", ev.target.value)} className="block w-28 border border-choco/20 p-1 bg-transparent" /></label>
                <label>Stock<input type="number" min={0} defaultValue={p.stock} onChange={(ev) => setEdit(p.id, "stock", ev.target.value)} className="block w-20 border border-choco/20 p-1 bg-transparent" /></label>
                <button disabled={!e} onClick={() => saveEdit(p)} className="px-3 py-1.5 border border-choco text-[10px] uppercase tracking-widest2 disabled:opacity-30">Enregistrer</button>
              </div>
              <div className="flex gap-4 text-[10px] uppercase tracking-widest2">
                <button onClick={() => toggle(p.id, !p.is_active)} className="hover:text-olive">{p.is_active ? "Mettre hors ligne" : "Mettre en ligne"}</button>
                <button onClick={() => del(p.id, p.name)} className="text-red-600 hover:text-red-800">Suppr.</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
