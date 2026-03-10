"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { login, getCurrentUser } from "@/lib/api";

export default function DashboardLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("ronaldo@rservice.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const user = await getCurrentUser();
        if (!cancelled && user) {
          router.replace("/dashboard");
        }
      } catch {
      } finally {
        if (!cancelled) {
          setCheckingSession(false);
        }
      }
    }

    check();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err: any) {
      console.error(err);
      setError(err.message ?? "Falha ao fazer login.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-300">
        Verificando sessão...
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-[#26262e] bg-[#141418] p-6 shadow-[0_18px_45px_rgba(0,0,0,0.65)]">
        <div className="mb-4 text-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-slate-500">
            VitrinePro
          </p>
          <h1 className="mt-2 text-lg font-semibold text-slate-50">
            Acessar painel da R Service
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Use seu e-mail e senha para gerenciar o portfólio.
          </p>
        </div>

        {error && (
          <div className="mb-3 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
              E-mail
            </label>
            <input
              type="email"
              className="w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
              Senha
            </label>
            <input
              type="password"
              className="w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-[#7f1d32]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center rounded-md bg-[#7f1d32] px-3 py-2 text-sm font-medium text-white hover:bg-[#a52642] disabled:opacity-60"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>

          <p className="mt-2 text-[10px] text-center text-slate-500">
            Ronaldo: ronaldo@rservice.com  
            (use a senha que você definiu no banco)
          </p>
        </form>
      </div>
    </div>
  );
}
