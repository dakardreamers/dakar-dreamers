import { supabaseAdmin } from "@/lib/supabase-admin";
import { fcfa } from "@/lib/format";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminClients() {
  // Récupérer toutes les commandes pour en extraire les clients uniques
  const { data: orders } = await supabaseAdmin()
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  // Créer une liste de clients uniques basée sur l'email
  const clientsMap = new Map();
  
  (orders || []).forEach((order) => {
    const email = order.customer_email || order.customer_phone;
    if (!clientsMap.has(email)) {
      clientsMap.set(email, {
        email: order.customer_email,
        name: order.customer_name,
        phone: order.customer_phone,
        city: order.city,
        totalOrders: 0,
        totalSpent: 0,
        lastOrder: order.created_at,
      });
    }
    const client = clientsMap.get(email);
    client.totalOrders += 1;
    client.totalSpent += order.total_fcfa;
    if (new Date(order.created_at) > new Date(client.lastOrder)) {
      client.lastOrder = order.created_at;
    }
  });

  const clients = Array.from(clientsMap.values()).sort((a, b) => b.totalSpent - a.totalSpent);

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <h1 className="section-title">Clients</h1>
        <p className="text-sm text-choco/50">{clients.length} client(s) enregistré(s)</p>
      </div>

      <div className="bg-ivory border border-choco/10 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-[10px] uppercase tracking-widest2 text-choco/50 border-b border-choco/10">
            <tr>
              <th className="p-4 font-normal">Client</th>
              <th className="p-4 font-normal">Contact</th>
              <th className="p-4 font-normal">Ville</th>
              <th className="p-4 font-normal text-right">Commandes</th>
              <th className="p-4 font-normal text-right">Total dépensé</th>
              <th className="p-4 font-normal text-right">Dernière commande</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-choco/5">
            {clients.map((client, index) => (
              <tr key={index} className="hover:bg-cream/50 transition">
                <td className="p-4">
                  <p className="font-medium text-choco">{client.name}</p>
                  {client.email && <p className="text-xs text-choco/50">{client.email}</p>}
                </td>
                <td className="p-4 text-choco/70">{client.phone}</td>
                <td className="p-4 text-choco/70">{client.city}</td>
                <td className="p-4 text-right font-medium">{client.totalOrders}</td>
                <td className="p-4 text-right font-medium">{fcfa(client.totalSpent)}</td>
                <td className="p-4 text-right text-xs text-choco/50">
                  {new Date(client.lastOrder).toLocaleDateString('fr-FR')}
                </td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-choco/50">
                  Aucun client pour l'instant.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}