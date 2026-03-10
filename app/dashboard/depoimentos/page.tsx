"use client";

import { useEffect, useState } from "react";
import {
  getDashboardTestimonials,
  updateTestimonialStatus,
  deleteTestimonial,
} from "@/lib/api";

type DashboardTestimonial = {
  id: number;
  name: string;
  relation: string;
  message: string;
  rating: number | null;
  status: "pendente" | "aprovado" | "rejeitado";
  created_at: string;
};

type Filter = "todos" | "pendentes" | "aprovados" | "rejeitados";

export default function DepoimentosPage() {
  const [items, setItems] = useState<DashboardTestimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("pendentes");
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await getDashboardTestimonials();
        if (cancelled) return;
        setItems(data);
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError(
            "Não foi possível carregar os depoimentos. Verifique se está logado."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredItems = items.filter((t) => {
    if (filter === "todos") return true;
    if (filter === "pendentes") return t.status === "pendente";
    if (filter === "aprovados") return t.status === "aprovado";
    if (filter === "rejeitados") return t.status === "rejeitado";
    return true;
  });

  async function handleStatusChange(
    id: number,
    status: "aprovado" | "rejeitado"
  ) {
    try {
      setActionLoadingId(id);
      setError(null);
      await updateTestimonialStatus(id, status);

      setItems((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
    } catch (err) {
      console.error(err);
      setError("Não foi possível atualizar o status do depoimento.");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Tem certeza que deseja remover este depoimento?")) {
      return;
    }

    try {
      setActionLoadingId(id);
      setError(null);
      await deleteTestimonial(id);
      setItems((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
      setError("Não foi possível remover o depoimento.");
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-slate-50">Depoimentos</h1>
        <p className="mt-1 text-sm text-slate-400">
          Aprove ou rejeite o que os clientes escreveram sobre a R Service.
        </p>
      </header>

      {/* filtros / status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs">
          {(
            [
              ["pendentes", "Pendentes"],
              ["aprovados", "Aprovados"],
              ["rejeitados", "Rejeitados"],
              ["todos", "Todos"],
            ] as [Filter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-full border px-3 py-1 ${
                filter === value
                  ? "border-[#7f1d32] bg-[#7f1d32]/20 text-slate-50"
                  : "border-[#26262e] bg-[#141418] text-slate-300 hover:border-[#7f1d32]/60"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="text-[11px] text-slate-500">
          Apenas depoimentos{" "}
          <span className="font-semibold text-emerald-300">aprovados</span>{" "}
          aparecem no portfólio público.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
        <h2 className="text-sm font-semibold text-slate-100">
          Depoimentos recebidos
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Use esses depoimentos para fortalecer a confiança dos próximos
          clientes.
        </p>

        {loading && (
          <div className="mt-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-lg border border-[#26262e] bg-[#0b0b0d]"
              />
            ))}
          </div>
        )}

        {!loading && filteredItems.length === 0 && (
          <p className="mt-4 text-xs text-slate-500">
            Nenhum depoimento encontrado para esse filtro.
          </p>
        )}

        {!loading && filteredItems.length > 0 && (
          <div className="mt-4 space-y-3">
            {filteredItems.map((dep) => (
              <div
                key={dep.id}
                className="rounded-lg border border-[#26262e] bg-[#0b0b0d] p-3 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-100">
                      {dep.name}
                    </p>
                    <p className="capitalize text-[11px] text-slate-500">
                      {dep.relation}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {new Date(dep.created_at).toLocaleString("pt-BR")}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={
                        dep.status === "aprovado"
                          ? "rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold uppercase text-emerald-300"
                          : dep.status === "pendente"
                          ? "rounded-full bg-amber-500/10 px-2 py-1 text-[10px] font-semibold uppercase text-amber-300"
                          : "rounded-full bg-red-500/10 px-2 py-1 text-[10px] font-semibold uppercase text-red-300"
                      }
                    >
                      {dep.status}
                    </span>
                    {typeof dep.rating === "number" && dep.rating > 0 && (
                      <span className="text-[11px] text-slate-400">
                        Nota:{" "}
                        <span className="font-semibold text-slate-100">
                          {dep.rating.toFixed(1)} / 5
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-slate-200">“{dep.message}”</p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    disabled={actionLoadingId === dep.id}
                    onClick={() => handleStatusChange(dep.id, "aprovado")}
                    className="rounded-md bg-[#7f1d32] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#a52642] disabled:opacity-60"
                  >
                    {actionLoadingId === dep.id &&
                    filter === "pendentes" ? "Processando..." : "Aprovar"}
                  </button>
                  <button
                    disabled={actionLoadingId === dep.id}
                    onClick={() => handleStatusChange(dep.id, "rejeitado")}
                    className="rounded-md border border-[#26262e] bg-transparent px-3 py-1 text-[11px] text-slate-300 hover:bg-[#141418] disabled:opacity-60"
                  >
                    Rejeitar
                  </button>
                  <button
                    disabled={actionLoadingId === dep.id}
                    onClick={() => handleDelete(dep.id)}
                    className="rounded-md border border-red-500/40 bg-transparent px-3 py-1 text-[11px] text-red-300 hover:bg-red-500/10 disabled:opacity-60"
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
