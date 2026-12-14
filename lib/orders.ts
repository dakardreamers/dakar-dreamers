import "server-only";
import { randomBytes, randomInt } from "crypto";
import { supabaseAdmin } from "./supabase-admin";
import { sendOrderEmails } from "./email";
import { verifyWavePayment } from "./payments/wave";
import { verifyOrangePayment } from "./payments/orange";
import { FREE_SHIPPING_FROM, SHIPPING_FEE, UNPAID_ORDER_TTL_MINUTES } from "./shop";
import type { CheckoutInput } from "./validation";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0/O/1/I

/** Référence non devinable (ex. DD-7K3XQ9MA). */
export function newReference() {
  let s = "";
  for (let i = 0; i < 8; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `DD-${s}`;
}
export const newPublicToken = () => randomBytes(18).toString("base64url");

export class OrderError extends Error {
  constructor(public code: string, message: string, public status = 400) {
    super(message);
  }
}

/**
 * Crée la commande ET réserve le stock en une seule transaction (fonction SQL place_order).
 * Les prix viennent de la base, jamais du navigateur.
 */
export async function placeOrder(input: CheckoutInput, userId: string | null) {
  const reference = newReference();
  const publicToken = newPublicToken();
  const { data, error } = await supabaseAdmin().rpc("place_order", {
    p_user_id: userId,
    p_customer: input.customer,
    p_items: input.items,
    p_payment_method: input.paymentMethod,
    p_reference: reference,
    p_public_token: publicToken,
    p_expected_total: input.expectedTotal,
    p_free_from: FREE_SHIPPING_FROM,
    p_shipping_fee: SHIPPING_FEE,
  });

  if (error) {
    const msg = error.message || "";
    if (msg.includes("OUT_OF_STOCK")) {
      const name = msg.split("OUT_OF_STOCK:")[1]?.trim() || "Un article";
      throw new OrderError("OUT_OF_STOCK", `${name} n'est plus disponible en quantité suffisante.`, 409);
    }
    if (msg.includes("PRODUCT_UNAVAILABLE"))
      throw new OrderError("PRODUCT_UNAVAILABLE", "Un article de ton panier n'est plus en vente.", 409);
    if (msg.includes("BAD_SIZE"))
      throw new OrderError("BAD_SIZE", "Une taille choisie n'existe pas pour cet article.", 400);
    if (msg.includes("PRICE_CHANGED"))
      throw new OrderError("PRICE_CHANGED", "Les prix ou la livraison ont changé. Vérifie ton panier puis réessaie.", 409);
    console.error("[place_order]", error);
    throw new OrderError("SERVER", "Impossible d'enregistrer la commande pour le moment.", 500);
  }
  return data as any;
}

export async function setPaymentRefs(
  orderId: string,
  refs: { payment_ref?: string; payment_token?: string; payment_notif_token?: string }
) {
  await supabaseAdmin().from("orders").update(refs).eq("id", orderId);
}

/** Annule la commande et remet le stock (une seule fois, même si appelé plusieurs fois). */
export async function cancelAndRelease(orderId: string, payment: "failed" | "pending" = "failed") {
  const db = supabaseAdmin();
  const { error } = await db.rpc("release_order_stock", { p_order_id: orderId });
  if (error) console.error("[release_order_stock]", error);
  await db
    .from("orders")
    .update({ status: "cancelled", ...(payment === "failed" ? { payment_status: "failed" } : {}) })
    .eq("id", orderId)
    .neq("payment_status", "paid");
}

/** Marque payée (idempotent) et n'envoie les e-mails qu'une seule fois. */
export async function markOrderPaid(orderId: string) {
  const db = supabaseAdmin();
  const { data } = await db
    .from("orders")
    .update({ payment_status: "paid", paid_at: new Date().toISOString(), status: "confirmed" })
    .eq("id", orderId)
    .neq("payment_status", "paid")
    .eq("status", "pending")
    .select()
    .maybeSingle();
  if (data) await sendOrderEmails(data);
  return !!data;
}

/** Commande à la livraison : e-mails envoyés dès la création. */
export const notifyCodOrder = (order: any) => sendOrderEmails(order);

/**
 * Pour une commande en ligne encore "pending" : interroge le prestataire et met à jour.
 * Renvoie la commande à jour.
 */
export async function syncOnlinePayment(order: any) {
  if (order.payment_method === "cod" || order.payment_status !== "pending" || order.status !== "pending")
    return order;

  let verdict: "paid" | "failed" | "pending" | "unknown" = "unknown";
  if (order.payment_method === "wave" && order.payment_ref)
    verdict = await verifyWavePayment(order);
  if (order.payment_method === "orange" && order.payment_token)
    verdict = await verifyOrangePayment(order);

  if (verdict === "paid") await markOrderPaid(order.id);
  else if (verdict === "failed") await cancelAndRelease(order.id, "failed");

  const { data } = await supabaseAdmin().from("orders").select("*").eq("id", order.id).single();
  return data ?? order;
}

/** Commandes en ligne jamais payées : on libère le stock après un délai. */
export async function expireUnpaidOrders() {
  const db = supabaseAdmin();
  const cutoff = new Date(Date.now() - UNPAID_ORDER_TTL_MINUTES * 60_000).toISOString();
  const { data } = await db
    .from("orders")
    .select("*")
    .in("payment_method", ["wave", "orange"])
    .eq("payment_status", "pending")
    .eq("status", "pending")
    .lt("created_at", cutoff)
    .limit(100);
  let expired = 0;
  for (const o of data ?? []) {
    const fresh = await syncOnlinePayment(o); // un paiement tardif est validé plutôt qu'annulé
    if (fresh.status === "pending" && fresh.payment_status === "pending") {
      await cancelAndRelease(o.id, "failed");
      expired++;
    }
  }
  return expired;
}
