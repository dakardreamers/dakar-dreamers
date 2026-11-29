"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Connexion() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError("Email ou mot de passe incorrect.");
      setLoading(false);
    } else {
      router.push("/compte");
      router.refresh();
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-cream px-6 pt-20">
      <div className="bg-ivory p-8 md:p-12 border border-choco/10 w-full max-w-md shadow-xl">
        <h1 className="font-display text-3xl text-choco mb-2 text-center">Connexion</h1>
        <p className="text-sm text-choco/50 text-center mb-8">Heureux de te revoir.</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-[11px] uppercase tracking-widest2 text-choco/70 block mb-2">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco transition" />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-widest2 text-choco/70 block mb-2">Mot de passe</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco transition" />
          </div>

          {error && <p className="text-red-600 text-sm text-center">{error}</p>}

          <button disabled={loading} className="btn-primary w-full justify-center mt-4">
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="text-sm text-choco/60 text-center mt-6">
          Pas encore de compte ? <Link href="/inscription" className="underline text-choco">S'inscrire</Link>
        </p>
      </div>
    </main>
  );
}