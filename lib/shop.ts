// Règles commerciales partagées (serveur + affichage).
export const FREE_SHIPPING_FROM = 50000; // FCFA
export const SHIPPING_FEE = 2000; // FCFA
export const MAX_QTY_PER_LINE = 10;
export const MAX_LINES = 20;
export const UNPAID_ORDER_TTL_MINUTES = 45;

export const shippingFor = (subtotal: number) =>
  subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;

export type PaymentMethod = "wave" | "orange" | "cod";
export const PAYMENT_METHODS: PaymentMethod[] = ["wave", "orange", "cod"];
