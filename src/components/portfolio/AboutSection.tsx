"use client";

import { motion } from "framer-motion";
import { ClientePortfolio } from "@/lib/types";

interface AboutSectionProps {
  client: ClientePortfolio;
}

export function AboutSection({ client }: AboutSectionProps) {
  return (
    <motion.section
      id="sobre"
      className="border-b border-[#26262e] bg-[#0b0b0d] px-6 py-16"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="mx-auto max-w-5xl">
        <h2 className="text-2xl font-semibold text-slate-50">
          Sobre a R Service
        </h2>
        <p className="mt-3 max-w-3xl text-sm text-slate-300">
          {client.bioCurta}
        </p>

        {client.especialidades?.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Especialidades
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {client.especialidades.map((esp) => (
                <span
                  key={esp}
                  className="rounded-full border border-[#26262e] bg-[#141418] px-3 py-1 text-xs text-slate-200"
                >
                  {esp}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
            <p className="text-xs font-semibold tracking-wide text-slate-400">
              CLIMATIZAÇÃO
            </p>
            <p className="mt-2 text-sm text-slate-200">
              Instalação e manutenção de sistemas de climatização para residências
              e empresas, com foco em performance e economia de energia.
            </p>
          </div>
          <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
            <p className="text-xs font-semibold tracking-wide text-slate-400">
              AUTOMAÇÃO RESIDENCIAL
            </p>
            <p className="mt-2 text-sm text-slate-200">
              Soluções de automação para conforto, segurança e controle inteligente
              dos ambientes.
            </p>
          </div>
          <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
            <p className="text-xs font-semibold tracking-wide text-slate-400">
              ELETROTÉCNICA
            </p>
            <p className="mt-2 text-sm text-slate-200">
              Projetos e serviços elétricos seguros, dimensionados e executados
              com responsabilidade técnica.
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
