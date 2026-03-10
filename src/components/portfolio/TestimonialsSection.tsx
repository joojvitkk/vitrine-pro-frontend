"use client";

import { useMemo, useState } from "react";
import type { Depoimento } from "@/lib/types";
import { createPublicTestimonial } from "@/lib/api";
import { motion } from "framer-motion";

interface TestimonialsSectionProps {
  depoimentos: Depoimento[];
}

export function TestimonialsSection({ depoimentos }: TestimonialsSectionProps) {
  const [nome, setNome] = useState("");
  const [relacao, setRelacao] = useState("cliente");
  const [mensagem, setMensagem] = useState("");
  const [nota, setNota] = useState<number | null>(5);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const media = useMemo(() => {
    const comNota = depoimentos.filter((d) => d.nota && d.nota > 0);
    if (!comNota.length) return null;
    const soma = comNota.reduce((acc, d) => acc + (d.nota ?? 0), 0);
    return soma / comNota.length;
  }, [depoimentos]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !mensagem.trim()) {
      setError("Preencha pelo menos seu nome e o depoimento.");
      return;
    }

    try {
      setSending(true);
      setError(null);
      setFeedback(null);

      await createPublicTestimonial({
        nome: nome.trim(),
        relacao: relacao.trim(),
        mensagem: mensagem.trim(),
        nota,
      });

      setFeedback(
        "Depoimento enviado com sucesso. Ele será exibido após aprovação."
      );
      setNome("");
      setMensagem("");
      setNota(5);
    } catch (err) {
      console.error(err);
      setError("Não foi possível enviar agora. Tente novamente mais tarde.");
    } finally {
      setSending(false);
    }
  }

  return (
    <motion.section initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, ease: "easeOut" }} id="depoimentos" className="bg-[#0b0b0d] py-10 px-4">
      <div className="mx-auto max-w-6xl space-y-6 md:grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-8 md:space-y-0">
        {/* lista */}
        <div>
          <h2 className="text-xl font-semibold text-slate-50">
            Quem já confiou na R Service
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Depoimentos de clientes e parceiros que priorizam prazo, acabamento
            e confiança.
          </p>

          {media && (
            <p className="mt-2 text-xs text-slate-300">
              Avaliação média:{" "}
              <span className="font-semibold text-amber-300">
                {media.toFixed(1)} / 5
              </span>{" "}
              com base em {depoimentos.length} depoimento
              {depoimentos.length !== 1 && "s"}.
            </p>
          )}

          <div className="mt-4 space-y-3">
            {depoimentos.length === 0 && (
              <p className="text-xs text-slate-500">
                Assim que os primeiros clientes deixarem depoimentos, eles
                aparecerão aqui.
              </p>
            )}

            {depoimentos.map((dep) => (
              <div
                key={dep.id}
                className="rounded-lg border border-[#26262e] bg-[#141418] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-50">
                      {dep.nome}
                    </p>
                    <p className="capitalize text-[11px] text-slate-500">
                      {dep.relacao}
                    </p>
                  </div>
                  {dep.nota && dep.nota > 0 && (
                    <span className="rounded-full bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-300">
                      {dep.nota.toFixed(1)} / 5
                    </span>
                  )}
                </div>
                <p className="mt-3 text-slate-200">“{dep.mensagem}”</p>
              </div>
            ))}
          </div>
        </div>

        {/* form */}
        <div className="mt-6 rounded-xl border border-[#26262e] bg-[#141418] p-4 text-xs md:mt-0">
          <h3 className="text-sm font-semibold text-slate-100">
            Avalie o trabalho da R Service
          </h3>
          <p className="mt-1 text-[11px] text-slate-400">
            Seu feedback ajuda outros clientes que também buscam serviço
            técnico bem feito, dentro do prazo e com acabamento caprichado.
          </p>

          {error && (
            <div className="mt-2 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
              {error}
            </div>
          )}
          {feedback && (
            <div className="mt-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
              {feedback}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
                Seu nome
              </label>
              <input
                className="w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-xs text-slate-100 outline-none focus:border-[#7f1d32]"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
                Você é
              </label>
              <select
                className="w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-xs text-slate-100 outline-none focus:border-[#7f1d32]"
                value={relacao}
                onChange={(e) => setRelacao(e.target.value)}
              >
                <option value="cliente">Cliente</option>
                <option value="parceiro">Parceiro</option>
                <option value="engenheiro">Engenheiro(a)</option>
                <option value="arquiteto">Arquiteto(a)</option>
                <option value="outro">Outro</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
                Nota geral
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNota(n)}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] ${
                      nota === n
                        ? "border-amber-400 bg-amber-400/20 text-amber-200"
                        : "border-[#26262e] bg-[#0b0b0d] text-slate-300 hover:border-amber-400/70"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
                Depoimento
              </label>
              <textarea
                rows={4}
                className="w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-xs text-slate-100 outline-none focus:border-[#7f1d32]"
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Conte como foi sua experiência com instalação, prazo e acabamento."
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-md bg-[#7f1d32] px-4 py-2 text-sm font-medium text-white hover:bg-[#a52642] disabled:opacity-60"
            >
              {sending ? "Enviando..." : "Enviar depoimento para avaliação"}
            </button>
          </form>
        </div>
      </div>
    </motion.section>
  );
}
