"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard", label: "Resumo" },
  { href: "/dashboard/site", label: "Textos" },
  { href: "/dashboard/galeria", label: "Galeria" },
  { href: "/dashboard/depoimentos", label: "Depoimentos" },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="
        w-full border-b border-[#26262e] bg-[#0b0b0d] px-4 py-3
        md:h-screen md:w-64 md:border-b-0 md:border-r md:px-4 md:py-6
      "
    >
      {/* HEADER SIDEBAR */}
      <div className="mb-3 md:mb-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-slate-500">
          VitrinePro
        </p>
        <h2 className="mt-1 text-sm font-semibold text-slate-50 md:text-base">
          Painel R Service
        </h2>
        <p className="mt-0.5 text-[11px] text-slate-500 hidden md:block">
          Gerencie seu portfólio online
        </p>
      </div>

      {/* NAV – MOBILE: HORIZONTAL SCROLL / DESKTOP: VERTICAL */}
      <nav
        className="
          flex gap-2 overflow-x-auto pb-1 text-xs
          md:flex-col md:space-y-1 md:overflow-visible md:text-sm
        "
      >
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "whitespace-nowrap rounded-full px-3 py-2 transition-colors md:rounded-md",
                active
                  ? "bg-[#7f1d32] text-slate-50"
                  : "bg-transparent text-slate-400 hover:bg-[#141418] hover:text-slate-100",
              ].join(" ")}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* BOX DICA – escondido no mobile pra não poluir */}
      <div className="mt-4 hidden rounded-lg border border-[#26262e] bg-[#141418] px-3 py-3 text-[11px] text-slate-400 md:mt-auto md:block">
        <p className="font-semibold uppercase tracking-wide text-slate-400">
          Dica rápida
        </p>
        <p className="mt-1">
          Fotos atualizadas e depoimentos recentes aumentam a confiança de quem
          visita seu portfólio.
        </p>
      </div>
    </aside>
  );
}
