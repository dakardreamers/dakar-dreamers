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

        {/* Adresses de livraison */}
        <div className="bg-ivory p-6 border border-choco/10">
          <h2 className="font-display text-xl mb-4">Adresses de livraison</h2>
          <p className="text-sm text-choco/60 mb-4">Tes adresses enregistrées apparaîtront ici lors de tes prochaines commandes.</p>
          <button className="btn-ghost text-xs">+ Ajouter une adresse</button>
        </div>
      </div>
    </main>
  );
}