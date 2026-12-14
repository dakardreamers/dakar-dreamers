"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const statuses = [
  { value: "pending", label: "En attente" },
  { value: "confirmed", label: "Confirmée" },
  { value: "shipped", label: "Expédiée" },
  { value: "delivered", label: "Livrée" },
  { value: "cancelled", label: "Annulée" },
];

export default function StatusSelector({ orderId, currentStatus }: { orderId: string; currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    if (next === "cancelled" && !confirm("Annuler cette commande ? Le stock sera remis en vente et l'annulation est définitive.")) return;
    const previous = status;
    setStatus(next);
    setLoading(true);
    setError("");

    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Erreur lors de la mise à jour.");
      setStatus(previous);
    } else {
      router.refresh();
    }
    setLoading(false);
  }

  const getColor = (s: string) => {
    switch (s) {
      case "pending": return "text-orange-600 bg-orange-100 border-orange-200";
      case "confirmed": return "text-blue-600 bg-blue-100 border-blue-200";
      case "shipped": return "text-purple-600 bg-purple-100 border-purple-200";
      case "delivered": return "text-green-600 bg-green-100 border-green-200";
      case "cancelled": return "text-red-600 bg-red-100 border-red-200";
      default: return "text-choco bg-cream border-choco/20";
    }
  };

  return (
    <div>
      <select
        value={status}
        onChange={handleChange}
        disabled={loading || currentStatus === "cancelled"}
        className={`w-full p-2 text-xs font-medium uppercase tracking-widest border appearance-none cursor-pointer outline-none transition ${getColor(status)}`}
      >
        {statuses.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>
      {error && <p className="text-[11px] text-red-600 mt-1">{error}</p>}
    </div>
  );
}
