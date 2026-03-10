"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getDashboardProfile,
  getCategoriasGaleria,
  getFotosGaleria,
  getDepoimentos,
} from "@/lib/api";
import type { PortfolioProfile } from "@/lib/types";

const PORTFOLIO_BASE_URL =
  process.env.NEXT_PUBLIC_PORTFOLIO_BASE_URL ?? "http://localhost:3000";

interface Stats {
  projetos: number;
  fotos: number;
  depoimentos: number;
}

export default function DashboardHome() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [profile, setProfile] = useState<PortfolioProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [copyLabel, setCopyLabel] = useState("Copiar");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const [profileRes, categorias, fotos, depoimentos] = await Promise.all([
          getDashboardProfile(),
          getCategoriasGaleria(),
          getFotosGaleria(),
          getDepoimentos(),
        ]);

        if (cancelled) return;

        setProfile(profileRes.profile);

        setStats({
          projetos: categorias.length,
          fotos: fotos.length,
          depoimentos: depoimentos.length,
        });
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError("Não foi possível carregar o resumo. Tente novamente.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const quickLinks = [
    { label: "Atualizar textos do site", href: "/dashboard/site" },
    { label: "Adicionar novas fotos", href: "/dashboard/galeria" },
    { label: "Revisar depoimentos", href: "/dashboard/depoimentos" },
  ];

  const portfolioUrl =
    profile?.slug && PORTFOLIO_BASE_URL
      ? `${PORTFOLIO_BASE_URL.replace(/\/$/, "")}/${profile.slug}`
      : `${PORTFOLIO_BASE_URL.replace(/\/$/, "")}/`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(portfolioUrl);
      setCopyLabel("Copiado!");
      setTimeout(() => setCopyLabel("Copiar"), 2000);
    } catch (err) {
      console.error(err);
      setCopyLabel("Erro");
      setTimeout(() => setCopyLabel("Copiar"), 2000);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-50">
          Resumo do seu portfólio
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Veja um panorama rápido e acesse os pontos que mais impactam a
          apresentação da R Service.
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Cards de métricas */}
      <section className="grid gap-4 md:grid-cols-3">
        {loading && (
          <>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-[#26262e] bg-[#141418] p-4 animate-pulse"
              >
                <div className="h-3 w-24 rounded bg-[#26262e]" />
                <div className="mt-4 h-8 w-16 rounded bg-[#26262e]" />
              </div>
            ))}
          </>
        )}

        {!loading && stats && (
          <>
            <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Projetos na galeria
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-50">
                {stats.projetos}
              </p>
            </div>

            <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Fotos publicadas
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-50">
                {stats.fotos}
              </p>
            </div>

            <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Depoimentos aprovados
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-50">
                {stats.depoimentos}
              </p>
            </div>
          </>
        )}
      </section>

      {/* Atalhos + status do link */}
      <section className="grid gap-4 md:grid-cols-[minmax(0,1.4fr),minmax(0,1fr)]">
        <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
          <h2 className="text-sm font-semibold text-slate-100">
            Atalhos rápidos
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Acesse direto o que você mais usa no dia a dia.
          </p>

          <div className="mt-4 flex flex-wrap gap-3 text-xs">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full border border-[#7f1d32] bg-[#7f1d32]/10 px-4 py-2 font-medium text-[#f9fafb] hover:bg-[#7f1d32]/40"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
          <h2 className="text-sm font-semibold text-slate-100">
            Link do seu portfólio
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Esse é o endereço que você pode enviar para clientes visualizarem
            seus serviços, fotos e depoimentos.
          </p>

          <div className="mt-3 flex items-center gap-2 text-xs">
            <input
              className="flex-1 rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-slate-100 outline-none"
              value={portfolioUrl}
              readOnly
            />
            <button
              onClick={handleCopy}
              className="rounded-md bg-slate-100 px-3 py-2 font-medium text-[#141418] hover:bg-white"
            >
              {copyLabel}
            </button>
          </div>

          <p className="mt-2 text-[11px] text-slate-500">
            Dica: envie esse link junto com o orçamento para aumentar a
            confiança do cliente.
          </p>
        </div>
      </section>
    </div>
  );
}
