"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Profil() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [addresses, setAddresses] = useState<any[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ name: "", phone: "", address: "", city: "Dakar" });
  
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/connexion");
        return;
      }
      setUser(user);

      const { data: addrs } = await supabase.from("addresses").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setAddresses(addrs || []);

      setLoading(false);
    }
    load();
  }, [router, supabase]);

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessage({ type: "error", text: "Les mots de passe ne correspondent pas." });
      return;
    }
    if (password.length < 6) {
      setMessage({ type: "error", text: "Le mot de passe doit faire au moins 6 caractères." });
      return;
    }

    setUpdating(true);
    setMessage({ type: "", text: "" });

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setMessage({ type: "error", text: error.message });
    } else {
      setMessage({ type: "success", text: "Mot de passe mis à jour avec succès." });
      setPassword("");
      setConfirmPassword("");
    }
    setUpdating(false);
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("addresses").insert({
      ...newAddress,
      user_id: user.id,
      is_default: addresses.length === 0 // La première adresse devient par défaut
    });

    if (!error) {
      const { data: addrs } = await supabase.from("addresses").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setAddresses(addrs || []);
      setShowAddressForm(false);
      setNewAddress({ name: "", phone: "", address: "", city: "Dakar" });
    }
  }

  async function deleteAddress(id: string) {
    if (!confirm("Supprimer cette adresse ?")) return;
    await supabase.from("addresses").delete().eq("id", id);
    setAddresses(addresses.filter(a => a.id !== id));
  }

  if (loading) return <div className="pt-32 text-center text-choco">Chargement...</div>;

  return (
    <main className="pt-32 pb-32 max-w-3xl mx-auto px-6">
      <Link href="/compte" className="text-sm underline text-choco/60 hover:text-choco mb-8 block">
        ← Retour à mon compte
      </Link>

      <h1 className="section-title mb-12">Mon Profil</h1>

      <div className="grid gap-8">
        {/* Informations générales */}
        <div className="bg-ivory p-6 border border-choco/10">
          <h2 className="font-display text-xl mb-4">Informations générales</h2>
          <div className="space-y-2 text-sm text-choco/80">
            <p><strong className="text-choco">Email :</strong> {user?.email}</p>
            <p><strong className="text-choco">Membre depuis :</strong> {new Date(user?.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
        </div>

        {/* Adresses de livraison */}
        <div className="bg-ivory p-6 border border-choco/10">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-display text-xl">Adresses de livraison</h2>
            <button onClick={() => setShowAddressForm(!showAddressForm)} className="text-xs uppercase tracking-widest2 text-olive underline">
              {showAddressForm ? "Annuler" : "+ Ajouter"}
            </button>
          </div>

          {showAddressForm && (
            <form onSubmit={handleAddAddress} className="space-y-3 mb-6 p-4 bg-cream/50 border border-choco/10">
              <input required placeholder="Nom complet" value={newAddress.name} onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })} className="w-full border border-choco/30 p-2 text-sm" />
              <input required placeholder="Téléphone" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} className="w-full border border-choco/30 p-2 text-sm" />
              <input required placeholder="Adresse complète" value={newAddress.address} onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })} className="w-full border border-choco/30 p-2 text-sm" />
              <input required placeholder="Ville" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} className="w-full border border-choco/30 p-2 text-sm" />
              <button className="btn-primary w-full justify-center py-2 text-xs">Enregistrer l'adresse</button>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="text-sm text-choco/60">Aucune adresse enregistrée.</p>
          ) : (
            <div className="space-y-4">
              {addresses.map((addr) => (
                <div key={addr.id} className="flex justify-between items-start p-4 border border-choco/10">
                  <div className="text-sm text-choco/80">
                    <p className="font-medium text-choco">{addr.name} {addr.is_default && <span className="text-[10px] bg-olive/10 text-olive px-2 py-0.5 ml-2 uppercase">Par défaut</span>}</p>
                    <p>{addr.phone}</p>
                    <p>{addr.address}, {addr.city}</p>
                  </div>
                  <button onClick={() => deleteAddress(addr.id)} className="text-xs text-red-600 hover:underline">Supprimer</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mot de passe */}
        <div className="bg-ivory p-6 border border-choco/10">
          <h2 className="font-display text-xl mb-4">Changer de mot de passe</h2>
          
          {message.text && (
            <div className={`p-3 mb-4 text-sm ${message.type === "error" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
            <div>
              <label className="text-[11px] uppercase tracking-widest2 text-choco/70 block mb-2">Nouveau mot de passe</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco" />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-widest2 text-choco/70 block mb-2">Confirmer</label>
              <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco" />
            </div>
            <button disabled={updating} className="btn-primary w-full justify-center">
              {updating ? "Mise à jour..." : "Mettre à jour"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}