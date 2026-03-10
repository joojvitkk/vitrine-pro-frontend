"use client";

import { useEffect, useState } from "react";
import {
  getDashboardProfile,
  updateDashboardProfile,
  getSpecialties,
  createSpecialty,
  deleteSpecialty,
} from "@/lib/api";
import { PortfolioProfile, Specialty } from "@/lib/types";

export default function SitePage() {
  const [profile, setProfile] = useState<PortfolioProfile | null>(null);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [newSpecialty, setNewSpecialty] = useState("");
  
  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setSuccess(null), 2500);
    return () => clearTimeout(t);
  }, [success]);

  // Carregar dados ao abrir
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const [profileRes, specRes] = await Promise.all([
          getDashboardProfile(),
          getSpecialties(),
        ]);

        if (!cancelled) {
          setProfile(profileRes.profile);
          setSpecialties(specRes.specialties);
        }
      } catch (err: any) {
        console.error(err);
        if (!cancelled) {
          setError("Falha ao carregar dados. Verifique se está logado.");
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

  async function handleSaveProfile() {
    if (!profile) return;
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      await updateDashboardProfile(profile);

      setSuccess("Informações salvas com sucesso.");
    } catch (err: any) {
      console.error(err);
      setError("Não foi possível salvar. Verifique o login ou tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddSpecialty() {
    const name = newSpecialty.trim();
    if (!name) return;

    try {
      setError(null);
      const res = await createSpecialty(name, specialties.length + 1);

      setSpecialties((prev) => [
        ...prev,
        { id: res.id, name, sort_order: prev.length + 1 },
      ]);

      setNewSpecialty("");
    } catch (err: any) {
      console.error(err);
      setError("Não foi possível adicionar a especialidade.");
    }
  }

  async function handleDeleteSpecialty(id: number) {
    try {
      setError(null);
      await deleteSpecialty(id);
      setSpecialties((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      console.error(err);
      setError("Não foi possível remover a especialidade.");
    }
  }

  function handleChange(field: keyof PortfolioProfile, value: string) {
    setProfile((prev) => (prev ? { ...prev, [field]: value } : prev));
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-slate-50">
          Textos e identidade
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Ajuste como a R Service Climatização se apresenta no portfólio:
          textos principais e áreas de atuação.
        </p>
      </header>

      {loading && (
        <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4 text-sm text-slate-300">
          Carregando informações do portfólio...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {!loading && profile && (
        <>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr),minmax(0,1fr)]">
            {/* Perfil principal */}
            <div className="space-y-4">
              <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
                <h2 className="text-sm font-semibold text-slate-100">
                  Identidade do portfólio
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Nome de exibição, headline e texto usado no site público.
                </p>

                <div className="mt-3 space-y-3 text-xs">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                      Nome do negócio
                    </label>
                    <input
                      className="mt-1 w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
                      value={profile.business_name}
                      onChange={(e) =>
                        handleChange("business_name", e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                      Headline (chamada principal)
                    </label>
                    <textarea
                      rows={2}
                      className="mt-1 w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
                      value={profile.headline}
                      onChange={(e) =>
                        handleChange("headline", e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                      Descrição curta (sobre)
                    </label>
                    <textarea
                      rows={4}
                      className="mt-1 w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
                      value={profile.bio_short}
                      onChange={(e) =>
                        handleChange("bio_short", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
                <h2 className="text-sm font-semibold text-slate-100">
                  Localização e contato
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Essas informações são usadas no rodapé e na seção de contato.
                </p>

                <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                      Cidade
                    </label>
                    <input
                      className="mt-1 w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
                      value={profile.city}
                      onChange={(e) => handleChange("city", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                      Estado (UF)
                    </label>
                    <input
                      className="mt-1 w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm uppercase text-slate-100 outline-none focus:border-[#7f1d32]"
                      value={profile.state}
                      onChange={(e) => handleChange("state", e.target.value)}
                    />
                  </div>
                </div>

                <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                      WhatsApp
                    </label>
                    <input
                      className="mt-1 w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
                      value={profile.whatsapp ?? ""}
                      onChange={(e) =>
                        handleChange("whatsapp", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                      E-mail de contato
                    </label>
                    <input
                      className="mt-1 w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
                      value={profile.email_contact ?? ""}
                      onChange={(e) =>
                        handleChange("email_contact", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="mt-3 text-xs">
                  <label className="block text-[11px] uppercase tracking-wide text-slate-500">
                    Região de atendimento
                  </label>
                  <input
                    className="mt-1 w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
                    value={profile.region ?? ""}
                    onChange={(e) => handleChange("region", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Especialidades */}
            <div className="space-y-4">
              <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
                <h2 className="text-sm font-semibold text-slate-100">
                  Áreas de atuação (especialidades)
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Itens exibidos como chips na página inicial do portfólio.
                </p>

                <div className="mt-3 space-y-2 text-xs">
                  {specialties.map((esp) => (
                    <div
                      key={esp.id}
                      className="flex items-center justify-between rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2"
                    >
                      <span className="text-slate-200">{esp.name}</span>
                      <button
                        onClick={() => handleDeleteSpecialty(esp.id)}
                        className="text-[11px] text-slate-500 hover:text-red-400"
                      >
                        remover
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex gap-2 text-xs">
                  <input
                    className="flex-1 rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
                    placeholder="Nova área de atuação (ex: Climatização residencial de alto padrão)"
                    value={newSpecialty}
                    onChange={(e) => setNewSpecialty(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={handleAddSpecialty}
                    className="rounded-md border border-dashed border-[#7f1d32] bg-[#7f1d32]/10 px-3 py-2 text-[11px] text-[#fca5a5] hover:bg-[#7f1d32]/40"
                  >
                    + adicionar
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* barra de feedback + botão salvar */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="text-xs text-slate-400">
              As alterações impactam diretamente o site público da R Service
              Climatização.
            </div>
            <div className="flex items-center gap-3">
              {success && (
                <span className="text-xs text-emerald-300">{success}</span>
              )}
              {saving ? (
                <button
                  disabled
                  className="rounded-md bg-[#7f1d32]/70 px-5 py-2 text-sm font-medium text-white"
                >
                  Salvando...
                </button>
              ) : (
                <button
                  onClick={handleSaveProfile}
                  className="rounded-md bg-[#7f1d32] px-5 py-2 text-sm font-medium text-white hover:bg-[#a52642]"
                >
                  Salvar alterações
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
