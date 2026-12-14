const CATEGORIES = ["tshirts", "hoodies", "bonnets", "accessoires", "nouveautes"];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const urlOk = (u: string) => /^https:\/\/\S+$/i.test(u) || /^\/\S+$/.test(u);

/** Valide et nettoie un produit envoyé par l'admin. partial=true pour une modification. */
export function parseProduct(
  b: any,
  partial = false
): { ok: true; data: Record<string, any> } | { ok: false; error: string } {
  const out: Record<string, any> = {};
  const has = (k: string) => b && b[k] !== undefined;

  if (!partial || has("name")) {
    const v = typeof b?.name === "string" ? b.name.trim() : "";
    if (v.length < 2 || v.length > 120) return { ok: false, error: "Nom invalide." };
    out.name = v;
  }
  if (!partial || has("slug")) {
    const v = typeof b?.slug === "string" ? b.slug.trim().toLowerCase() : "";
    if (!SLUG.test(v) || v.length > 80)
      return { ok: false, error: "Slug invalide (lettres minuscules, chiffres et tirets, ex : hoodie-noir)." };
    out.slug = v;
  }
  if (!partial || has("price_fcfa")) {
    const v = Number(b?.price_fcfa);
    if (!Number.isInteger(v) || v < 100 || v > 10_000_000)
      return { ok: false, error: "Prix invalide : un produit ne peut pas être à 0 FCFA." };
    out.price_fcfa = v;
  }
  if (!partial || has("category")) {
    if (!CATEGORIES.includes(b?.category)) return { ok: false, error: "Catégorie invalide." };
    out.category = b.category;
  }
  if (!partial || has("stock")) {
    const v = Number(b?.stock);
    if (!Number.isInteger(v) || v < 0 || v > 100000) return { ok: false, error: "Stock invalide." };
    out.stock = v;
  }
  if (has("description")) out.description = String(b.description ?? "").slice(0, 4000);
  if (has("is_active")) out.is_active = !!b.is_active;

  if (!partial || has("sizes")) {
    const arr = Array.isArray(b?.sizes) ? b.sizes : [];
    const sizes = arr.map((s: any) => String(s).trim()).filter(Boolean);
    if (sizes.some((s: string) => s.length > 12)) return { ok: false, error: "Taille trop longue." };
    out.sizes = sizes;
  }
  if (has("variants")) {
    if (!Array.isArray(b.variants)) return { ok: false, error: "Couleurs invalides." };
    const variants = [];
    for (const v of b.variants) {
      const color = String(v?.color ?? "").trim().slice(0, 40);
      const images = (Array.isArray(v?.images) ? v.images : []).map((u: any) => String(u).trim()).filter(Boolean);
      if (images.some((u: string) => !urlOk(u)))
        return { ok: false, error: "Une URL d'image est invalide (https://… ou /images/…)." };
      variants.push({ color: color || "Standard", images });
    }
    out.variants = variants;
    out.images = variants[0]?.images ?? [];
  }
  return { ok: true, data: out };
}
