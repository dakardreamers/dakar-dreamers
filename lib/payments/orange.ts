import "server-only";
import type { PaymentVerdict } from "./wave";

/**
 * ⚠️ Orange Money : à valider avec la documentation fournie par Orange à l'ouverture
 * de ton compte marchand (les URL et la devise changent entre test et production).
 *   ORANGE_MONEY_ENV=dev  -> devise "OUV", chemin /orange-money-webpay/dev/v1  (bac à sable)
 *   ORANGE_MONEY_ENV=prod -> devise "XOF", chemin /orange-money-webpay/sn/v1   (production Sénégal)
 * Tant que ORANGE_MONEY_ENABLED n'est pas "true", ce moyen de paiement n'est PAS proposé aux clients.
 */
const env = () => (process.env.ORANGE_MONEY_ENV === "prod" ? "prod" : "dev");
const base = () =>
  `https://api.orange.com/orange-money-webpay/${env() === "prod" ? "sn" : "dev"}/v1`;
const currency = () => (env() === "prod" ? "XOF" : "OUV");

export const orangeEnabled = () =>
  process.env.ORANGE_MONEY_ENABLED === "true" &&
  !!process.env.ORANGE_MONEY_CLIENT_ID &&
  !!process.env.ORANGE_MONEY_CLIENT_SECRET &&
  !!process.env.ORANGE_MONEY_MERCHANT_KEY;

async function accessToken(): Promise<string | null> {
  const { ORANGE_MONEY_CLIENT_ID: id, ORANGE_MONEY_CLIENT_SECRET: secret } = process.env;
  const res = await fetch("https://api.orange.com/oauth/v3/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) return null;
  return (await res.json()).access_token ?? null;
}

export async function createOrangeCheckout(p: {
  amount: number;
  reference: string;
  returnUrl: string;
  cancelUrl: string;
  notifUrl: string;
}): Promise<
  { ok: true; payToken: string; notifToken: string; url: string } | { ok: false; reason: string }
> {
  if (!orangeEnabled()) return { ok: false, reason: "ORANGE_NOT_CONFIGURED" };
  try {
    const token = await accessToken();
    if (!token) return { ok: false, reason: "ORANGE_AUTH_ERROR" };
    const res = await fetch(`${base()}/webpayment`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        merchant_key: process.env.ORANGE_MONEY_MERCHANT_KEY,
        currency: currency(),
        order_id: p.reference,
        amount: p.amount,
        return_url: p.returnUrl,
        cancel_url: p.cancelUrl,
        notif_url: p.notifUrl,
        lang: "fr",
        reference: "DAKAR DREAMERS",
      }),
    });
    if (!res.ok) {
      console.error("[orange] création refusée", res.status, await res.text().catch(() => ""));
      return { ok: false, reason: "ORANGE_API_ERROR" };
    }
    const d = await res.json();
    if (!d?.payment_url || !d?.pay_token || !d?.notif_token)
      return { ok: false, reason: "ORANGE_BAD_RESPONSE" };
    return { ok: true, payToken: d.pay_token, notifToken: d.notif_token, url: d.payment_url };
  } catch (e) {
    console.error("[orange] réseau", e);
    return { ok: false, reason: "ORANGE_NETWORK_ERROR" };
  }
}

export async function verifyOrangePayment(o: {
  reference: string;
  total_fcfa: number;
  payment_token: string;
}): Promise<PaymentVerdict> {
  if (!orangeEnabled()) return "unknown";
  try {
    const token = await accessToken();
    if (!token) return "unknown";
    const res = await fetch(`${base()}/transactionstatus`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: o.reference, amount: o.total_fcfa, pay_token: o.payment_token }),
      cache: "no-store",
    });
    if (!res.ok) return "unknown";
    const d = await res.json();
    const status = String(d.status || "").toUpperCase();
    if (status === "SUCCESS") return "paid";
    if (status === "FAILED" || status === "EXPIRED" || status === "CANCELLED") return "failed";
    if (status === "INITIATED" || status === "PENDING") return "pending";
    return "unknown";
  } catch {
    return "unknown";
  }
}
