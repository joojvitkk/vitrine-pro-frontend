"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";

const TITLES_BY_ROUTE: Record<string, string> = {
  "/dashboard": "Resumo do portfólio",
  "/dashboard/site": "Textos e identidade",
  "/dashboard/galeria": "Galeria de fotos",
  "/dashboard/depoimentos": "Depoimentos",
};

export function DashboardTopbar() {
  const pathname = usePathname();

  const basePath =
    Object.keys(TITLES_BY_ROUTE).find((key) =>
      pathname.startsWith(key)
    ) ?? "/dashboard";

  const title = TITLES_BY_ROUTE[basePath];

  return (
    <header className="flex items-center justify-between border-b border-[#26262e] bg-[#0b0b0d]/95 px-4 py-2.5 text-xs backdrop-blur md:px-6 md:py-3">
      <div>
        <p className="text-[10px] uppercase tracking-[0.32em] text-slate-500">
          Painel do portfólio
        </p>
        <p className="text-[13px] font-medium text-slate-100 md:text-sm">
          {title}
        </p>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-300">
        <div className="relative h-7 w-7 overflow-hidden rounded-full border border-[#26262e] bg-[#141418]">
          <Image
            src="/logos/RSERVICELOGO3.webp"
            alt="R Service Climatização"
            fill
            className="object-contain"
          />
        </div>
        <div className="hidden leading-tight sm:block">
          <p className="font-medium text-slate-100">R Service</p>
        </div>
      </div>
    </header>
  );
}
