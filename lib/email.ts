import "server-only";
import { Resend } from "resend";
import { fcfa } from "./format";
import { escapeHtml as h } from "./validation";
import { adminEmail } from "./auth";

/**
 * Variables : RESEND_API_KEY, EMAIL_FROM (ex. "Dakar Dreamers <commandes@ton-domaine.com>").
 * Sans domaine vérifié chez Resend, seuls les e-mails vers TON adresse fonctionnent :
 * l'e-mail au client échouera (c'est loggé) tant que le domaine n'est pas configuré.
 */
const from = () => process.env.EMAIL_FROM || "Dakar Dreamers <onboarding@resend.dev>";
const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

async function send(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("[email] RESEND_API_KEY absente : e-mail non envoyé ->", subject);
    return;
  }
  const { error } = await new Resend(key).emails.send({ from: from(), to: [to], subject, html });
  if (error) console.error("[email] échec d'envoi à", to, error);
}

const lines = (o: any) =>
  (o.items || [])
    .map(
      (i: any) =>
        `<tr><td style="padding:4px 12px 4px 0">${h(i.name)} — ${h(i.size)}${i.color ? " · " + h(i.color) : ""} × ${h(i.qty)}</td><td align="right">${fcfa(i.price_fcfa * i.qty)}</td></tr>`
    )
    .join("");

export async function sendOrderEmails(o: any) {
  const paidLabel =
    o.payment_method === "cod" ? "Paiement à la livraison" : o.payment_status === "paid" ? "Payée" : "En attente";
  const summary = `<table style="font-size:14px">${lines(o)}</table>
    <p>Sous-total : ${fcfa(o.subtotal_fcfa)}<br/>Livraison : ${fcfa(o.shipping_fcfa)}<br/><strong>Total : ${fcfa(o.total_fcfa)}</strong></p>`;

  const trackUrl = `${siteUrl()}/checkout/confirmation?ref=${encodeURIComponent(o.reference)}&t=${encodeURIComponent(o.public_token)}`;

  await Promise.allSettled([
    send(
      o.customer_email,
      `Dakar Dreamers — commande ${o.reference}`,
      `<h2>Merci ${h(o.customer_name)} !</h2><p>Ta commande <strong>${h(o.reference)}</strong> est enregistrée (${h(paidLabel)}).</p>${summary}
       <p>Livraison : ${h(o.address)}, ${h(o.city)}</p><p><a href="${trackUrl}">Suivre ma commande</a></p>`
    ),
    send(
      process.env.ADMIN_NOTIFY_EMAIL || adminEmail(),
      `Nouvelle commande ${o.reference} — ${fcfa(o.total_fcfa)}`,
      `<h2>Nouvelle commande</h2><p><strong>${h(o.reference)}</strong> — ${h(paidLabel)} (${h(o.payment_method)})</p>
       <p>${h(o.customer_name)} · ${h(o.customer_phone)} · ${h(o.customer_email)}<br/>${h(o.address)}, ${h(o.city)}</p>${summary}
       <p><a href="${siteUrl()}/admin/commandes/${h(o.id)}">Ouvrir dans l'admin</a></p>`
    ),
  ]);
}
