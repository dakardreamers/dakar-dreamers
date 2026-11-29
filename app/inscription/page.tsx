"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

export default function Inscription() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/compte`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-cream px-6 pt-20">
        <div className="bg-ivory p-8 md:p-12 border border-choco/10 w-full max-w-md text-center">
          <h1 className="font-display text-3xl text-choco mb-4">Vérifie ta boîte mail</h1>
          <p className="text-sm text-choco/70 mb-8">
            Un lien de confirmation t'a été envoyé à <strong>{email}</strong>. Clique dessus pour activer ton compte.
          </p>
          <Link href="/connexion" className="btn-primary">Aller à la connexion</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-cream px-6 pt-20">
      <div className="bg-ivory p-8 md:p-12 border border-choco/10 w-full max-w-md shadow-xl">
        <h1 className="font-display text-3xl text-choco mb-2 text-center">Créer un compte</h1>
        <p className="text-sm text-choco/50 text-center mb-8">Rejoins le cercle Dakar Dreamers.</p>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="text-[11px] uppercase tracking-widest2 text-choco/70 block mb-2">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco transition" />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-widest2 text-choco/70 block mb-2">Mot de passe</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco transition" />
          </div>

          {error && <p className="text-red-600 text-sm text-center">{error}</p>}

          <button disabled={loading} className="btn-primary w-full justify-center mt-4">
            {loading ? "Création..." : "S'inscrire"}
          </button>
        </form>

        <p className="text-sm text-choco/60 text-center mt-6">
          Déjà un compte ? <Link href="/connexion" className="underline text-choco">Se connecter</Link>
        </p>
      </div>
    </main>
  );
}