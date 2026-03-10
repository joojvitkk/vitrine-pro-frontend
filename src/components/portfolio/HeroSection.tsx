"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ClientePortfolio } from "@/lib/types";

interface HeroSectionProps {
  client: ClientePortfolio;
}

export function HeroSection({ client }: HeroSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative overflow-hidden bg-gradient-to-br from-[#7f1d32] via-[#15151a] to-[#0b0b0d] text-white"
    >
      <div className="mx-auto flex min-h-[60vh] max-w-6xl flex-col justify-center px-6 py-16">
        <div className="grid items-center gap-10 md:grid-cols-[1.1fr_minmax(0,1fr)]">
{/* LOGOS */}
<div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-start">

  {/* LOGO PRINCIPAL */}
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.6, delay: 0.1 }}
    className="relative flex h-40 w-full max-w-md items-center justify-center rounded-3xl border border-[#3a3a44] bg-[#0b0b0d]/70 shadow-[0_0_40px_rgba(127,29,50,0.35)]"
  >
    <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-tr from-[#7f1d32]/15 via-transparent to-transparent" />

    <div className="relative h-24 w-64 md:h-28 md:w-80">
      <Image
        src="/logos/RSERVICELOGO3.webp"
        alt="R Service Climatização"
        fill
        className="object-contain"
        priority
      />
    </div>
  </motion.div>

  {/* SUA MARCA AQUI */}
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{
      opacity: [0.7, 1, 0.7],
      scale: [1, 1.04, 1],
    }}
    transition={{
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
      delay: 0.3,
    }}
    className="relative flex h-40 w-full max-w-md items-center justify-center rounded-3xl border border-dashed border-[#7f1d32] bg-[#0b0b0d]/40 shadow-[0_0_25px_rgba(127,29,50,0.25)]"
  >
    <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-tr from-[#7f1d32]/10 via-transparent to-transparent" />

    <span className="text-sm md:text-base font-semibold tracking-widest text-[#7f1d32]/80">
      SUA MARCA AQUI
    </span>
  </motion.div>

</div>  

          {/* TEXTO */}
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-white/60">
              CLIMATIZAÇÃO · AUTOMAÇÃO RESIDENCIAL · CONFORTO · ALTO PADRÃO · QUALIDADE 
            </p>

            <h1 className="mt-4 text-2xl font-semibold md:text-4xl lg:text-[2.5rem]">
              Climatização planejada para quem valoriza prazo, acabamento e
              confiança.
            </h1>

            {/* Texto mais curto, detalhezinho só no desktop */}
            <p className="mt-3 max-w-xl text-sm text-slate-200 md:block">
              {client.slogan}
            </p>
            <p className="mt-1 hidden max-w-xl text-xs text-slate-400 md:block">
              Atendendo {client.cidade} – {client.estado} e região, com foco em
              ambientes de alto padrão, sem improvisos nem surpresa de obra.
            </p>

            {/* Chips só no desktop pra não poluir o mobile */}
            <div className="mt-5 hidden flex-wrap gap-2 text-[11px] text-slate-200 md:flex">
              {client.especialidades?.map((esp) => (
                <span
                  key={esp}
                  className="rounded-full border border-[#3a3a44] bg-[#15151a] px-3 py-1"
                >
                  {esp}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              {client.linkWhatsapp && (
                <a
                  href="#contato"
                  className="rounded-full bg-[#7f1d32] px-6 py-3 font-medium text-white shadow-md hover:bg-[#a52642]"
                >
                  Agendar avaliação técnica
                </a>
              )}
              <a
                href="#galeria"
                className="rounded-full border border-white/30 px-6 py-3 font-medium text-white/90 hover:bg-white/5"
              >
                Ver meus trabalhos
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* detalhes de fundo */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/5" />
      <div className="pointer-events-none absolute -right-28 top-24 h-64 w-64 rounded-full border border-white/3" />
      <div className="pointer-events-none absolute left-[-60px] bottom-[-60px] h-40 w-40 rounded-full border border-[#7f1d32]/30" />
    </motion.section>
  );
}
