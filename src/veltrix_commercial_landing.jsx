import React, { useState } from "react";
import { createClient } from "@supabase/supabase-js";

// 🔑 Sustituye por tus credenciales de Supabase
const supabase = createClient(
  "https://wxoonpoqtigauqbxltwn.supabase.co",
  "sb_publishable_E5oUi10_zsGvYBcd_9yVUQ_ITU4Uy8n"
);

export default function VeltrixLanding() {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || loading) return;
    setLoading(true);

    const { error } = await supabase
      .from("leads")
      .insert([{ email }]);

    if (!error) {
      setSuccess(true);
      setEmail("");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#05070d] text-white font-sans">

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-5xl md:text-6xl font-bold leading-tight">
            Entrena sin pensar.
            <span className="text-blue-400 block">Mejora sin parar.</span>
          </h1>
          <p className="mt-6 text-lg text-gray-300">
            Veltrix analiza tus datos, planifica tu semana y te dice exactamente qué hacer para rendir mejor.
          </p>

          {/* FORMULARIO REAL */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Tu email"
              className="px-4 py-3 rounded-xl bg-black border border-gray-700 w-full"
            />

            <button
              onClick={handleSubmit}
              className="bg-blue-500 hover:bg-blue-400 text-black px-6 py-3 rounded-xl font-semibold"
            >
              {loading ? "Guardando..." : "Empieza gratis"}
            </button>
          </div>

          {success && (
            <p className="text-green-400 mt-4">
              🚀 Estás dentro. Te avisaremos pronto.
            </p>
          )}
        </div>

        {/* MOCKUP */}
        <div className="bg-gradient-to-br from-blue-500/20 to-green-500/10 rounded-3xl p-6 shadow-2xl">
          <div className="bg-[#0b0f1a] rounded-2xl p-6">
            <p className="text-sm text-gray-400">Hoy te toca</p>
            <h3 className="text-xl font-semibold mt-2">Umbral 4x8’ en subida</h3>
            <div className="grid grid-cols-3 gap-4 mt-6 text-sm">
              <div>
                <p className="text-gray-400">TSS</p>
                <p className="font-bold">84</p>
              </div>
              <div>
                <p className="text-gray-400">Objetivo</p>
                <p className="font-bold">Z4</p>
              </div>
              <div>
                <p className="text-gray-400">Estado</p>
                <p className="font-bold text-green-400">Óptimo</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="text-center py-24">
        <h2 className="text-4xl font-bold">Deja de adivinar.</h2>
        <p className="text-blue-400 text-xl mt-2">Empieza a mejorar.</p>
      </section>

    </div>
  );
}
