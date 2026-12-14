import "server-only";

const WAVE_BASE = "https://api.wave.com/v1";

export const waveEnabled = () => !!process.env.WAVE_API_KEY;

/** Crée une session de paiement Wave. Renvoie l'identifiant de session + le lien de paiement. */
export async function createWaveCheckout(p: {
  amount: number;
  successUrl: string;
  errorUrl: string;
  reference: string;
}): Promise<{ ok: true; sessionId: string; url: string } | { ok: false; reason: string }> {
  const key = process.env.WAVE_API_KEY;
  if (!key) return { ok: false, reason: "WAVE_NOT_CONFIGURED" };
  try {
    const res = await fetch(`${WAVE_BASE}/checkout/sessions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: String(p.amount),
        currency: "XOF",
        success_url: p.successUrl,
        error_url: p.errorUrl,
        client_reference: p.reference,
      }),
    });
    if (!res.ok) {
      console.error("[wave] création refusée", res.status, await res.text().catch(() => ""));
      return { ok: false, reason: "WAVE_API_ERROR" };
    }
    const d = await res.json();
    if (!d?.id || !d?.wave_launch_url) return { ok: false, reason: "WAVE_BAD_RESPONSE" };
    return { ok: true, sessionId: d.id, url: d.wave_launch_url };
  } catch (e) {
    console.error("[wave] réseau", e);
    return { ok: false, reason: "WAVE_NETWORK_ERROR" };
  }
}

export type PaymentVerdict = "paid" | "failed" | "pending" | "unknown";

/**
 * Vérifie auprès de Wave (jamais en croyant le navigateur) :
 * session payée ET montant ET référence identiques à la commande.
 */
export async function verifyWavePayment(o: {
  payment_ref: string;
  reference: string;
  total_fcfa: number;
}): Promise<PaymentVerdict> {
  const key = process.env.WAVE_API_KEY;
  if (!key) return "unknown";
  try {
    const res = await fetch(`${WAVE_BASE}/checkout/sessions/${encodeURIComponent(o.payment_ref)}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!res.ok) return "unknown";
    const s = await res.json();
    if (s.client_reference !== o.reference) return "unknown";
    if (s.payment_status === "succeeded") {
      const sameAmount = Number(s.amount) === o.total_fcfa && s.currency === "XOF";
      return sameAmount ? "paid" : "unknown"; // montant différent => on ne valide pas
    }
    if (s.payment_status === "cancelled" || s.checkout_status === "expired") return "failed";
    return "pending";
  } catch {
    return "unknown";
  }
}
