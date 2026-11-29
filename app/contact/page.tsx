"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.from("messages").insert(form);

    if (error) {
      setError("Une erreur est survenue. Réessaie.");
    } else {
      setSuccess(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    }
    setLoading(false);
  }

  return (
    <main className="pt-32 pb-32 max-w-3xl mx-auto px-6">
      <h1 className="section-title mb-8">Contact</h1>
      <p className="text-choco/70 mb-12">Une question, une collaboration ? Écris-nous.</p>

      <div className="grid md:grid-cols-2 gap-16">
        {/* Infos de contact */}
        <div>
          <ul className="space-y-4 text-choco text-sm">
            <li>
              <p className="font-medium mb-1">Email</p>
              <a href="mailto:dakardreamers@gmail.com" className="underline text-choco/70 hover:text-choco">dakardreamers@gmail.com</a>
            </li>
            <li>
              <p className="font-medium mb-1">WhatsApp</p>
              <a href="https://wa.me/221785420621" target="_blank" rel="noopener noreferrer" className="underline text-choco/70 hover:text-choco">+221 78 542 06 21</a>
            </li>
            <li>
              <p className="font-medium mb-1">Instagram</p>
              <a href="https://instagram.com/dakardreamers" target="_blank" rel="noopener noreferrer" className="underline text-choco/70 hover:text-choco">@dakardreamers</a>
            </li>
          </ul>
        </div>

        {/* Formulaire */}
        <div>
          {success ? (
            <div className="bg-olive/10 border border-olive/30 p-6 text-center">
              <p className="text-olive font-medium mb-2">Message envoyé !</p>
              <p className="text-sm text-choco/60">Nous te répondrons dans les plus brefs délais.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Ton nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco transition" />
              <input required type="email" placeholder="Ton email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco transition" />
              <input placeholder="Sujet" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco transition" />
              <textarea required placeholder="Ton message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full border border-choco/30 p-3 text-sm outline-none focus:border-choco transition" />
              {error && <p className="text-red-600 text-sm">{error}</p>}
              <button disabled={loading} className="btn-primary w-full justify-center">
                {loading ? "Envoi..." : "Envoyer"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}