"use client";

import { motion } from "framer-motion";
import { ClientePortfolio } from "@/lib/types";

interface ContactSectionProps {
  client: ClientePortfolio;
}

export function ContactSection({ client }: ContactSectionProps) {
  return (
    <motion.section
      id="contato"
      className="border-b border-[#26262e] bg-[#0b0b0d] px-6 pb-16 pt-10"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="mx-auto max-w-5xl">
        <h2 className="text-2xl font-semibold text-slate-50">Contato</h2>
        <p className="mt-2 text-sm text-slate-400">
          Solicite um orçamento ou tire dúvidas sobre serviços de eletrotécnica,
          climatização e automação residencial.
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-[2fr,3fr]">
          <div className="space-y-3 text-sm text-slate-300">
            {client.linkWhatsapp && (
              <a
                href={`https://wa.me/${(client.linkWhatsapp).replace(/[^0-9]/g, '')}`}
                target="_blank"
                className="block rounded-lg bg-[#7f1d32] px-4 py-3 text-sm font-medium text-white hover:bg-[#a52642]"
              >
                Falar no WhatsApp
              </a>
            )}
            {client.emailContato && (
              <p>
                E-mail:{" "}
                <a
                  href={`mailto:${client.emailContato}`}
                  className="text-[#fca5a5] hover:underline"
                >
                  {client.emailContato}
                </a>
              </p>
            )}
            <p>
              Atendendo em {client.cidade} – {client.estado} e região.
            </p>
            <p className="text-xs text-slate-500">
              Projetos sob responsabilidade técnica e foco em segurança,
              eficiência e durabilidade.
            </p>
          </div>

          {/* <form className="space-y-3 text-xs text-slate-300">
            <div>
              <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                Nome
              </label>
              <input
                type="text"
                className="mt-1 w-full rounded-md border border-[#26262e] bg-[#141418] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                E-mail
              </label>
              <input
                type="email"
                className="mt-1 w-full rounded-md border border-[#26262e] bg-[#141418] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                Assunto
              </label>
              <input
                type="text"
                className="mt-1 w-full rounded-md border border-[#26262e] bg-[#141418] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
                placeholder="Instalação elétrica, ar-condicionado, automação..."
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                Mensagem
              </label>
              <textarea
                rows={4}
                className="mt-1 w-full rounded-md border border-[#26262e] bg-[#141418] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
              />
            </div>
            <button
              type="button"
              className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-[#141418] hover:bg-white"
            >
              Enviar mensagem (mock)
            </button>
          </form> */}
        </div>
      </div>
    </motion.section>
  );
}
