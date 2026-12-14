import { MAX_LINES, MAX_QTY_PER_LINE, PAYMENT_METHODS, type PaymentMethod } from "./shop";

export type CheckoutInput = {
  customer: { name: string; phone: string; email: string; address: string; city: string };
  items: { id: string; size: string; color: string; qty: number }[];
  paymentMethod: PaymentMethod;
  expectedTotal: number | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9 ().-]{8,18}$/;

const str = (v: unknown, min: number, max: number) => {
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/\s+/g, " ");
  return s.length >= min && s.length <= max ? s : null;
};

export function parseCheckout(
  body: any
): { ok: true; data: CheckoutInput } | { ok: false; error: string } {
  const c = body?.customer ?? {};
  const name = str(c.name, 2, 80);
  const phone = typeof c.phone === "string" && PHONE.test(c.phone.trim()) ? c.phone.trim() : null;
  const email = typeof c.email === "string" && EMAIL.test(c.email.trim()) && c.email.length <= 120 ? c.email.trim().toLowerCase() : null;
  const address = str(c.address, 5, 200);
  const city = str(c.city, 2, 60);

  if (!name) return { ok: false, error: "Nom invalide (2 à 80 caractères)." };
  if (!phone) return { ok: false, error: "Numéro de téléphone invalide." };
  if (!email) return { ok: false, error: "Adresse e-mail invalide." };
  if (!address) return { ok: false, error: "Adresse de livraison invalide (5 caractères minimum)." };
  if (!city) return { ok: false, error: "Ville invalide." };

  if (!PAYMENT_METHODS.includes(body?.paymentMethod))
    return { ok: false, error: "Mode de paiement invalide." };

  if (!Array.isArray(body?.items) || body.items.length < 1 || body.items.length > MAX_LINES)
    return { ok: false, error: "Panier vide ou trop grand." };

  const items: CheckoutInput["items"] = [];
  for (const it of body.items) {
    const qty = Number(it?.qty);
    if (typeof it?.id !== "string" || !UUID.test(it.id)) return { ok: false, error: "Article invalide." };
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE)
      return { ok: false, error: `Quantité invalide (1 à ${MAX_QTY_PER_LINE}).` };
    items.push({
      id: it.id,
      size: typeof it.size === "string" ? it.size.trim().slice(0, 12) : "",
      color: typeof it.color === "string" ? it.color.trim().slice(0, 40) : "",
      qty,
    });
  }

  const expected = Number(body?.expectedTotal);
  return {
    ok: true,
    data: {
      customer: { name, phone, email, address, city },
      items,
      paymentMethod: body.paymentMethod,
      expectedTotal: Number.isInteger(expected) && expected > 0 ? expected : null,
    },
  };
}

export const escapeHtml = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]!));
