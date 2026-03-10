"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { DashboardTopbar } from "@/components/layout/DashboardTopbar";
import { getCurrentUser } from "@/lib/api";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
      if (pathname === "/dashboard/login") {
      setChecking(false);
      return;
    }

    let cancelled = false;

    async function verify() {
      try {
        const user = await getCurrentUser();
        if (!user && !cancelled) {
          router.replace("/dashboard/login");
        }
      } catch (e) {
        console.error("Erro checando sessão:", e);
        if (!cancelled) {
          router.replace("/dashboard/login");
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    }

    verify();

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (pathname !== "/dashboard/login" && checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0b0d] text-slate-200">
        Verificando acesso...
      </div>
    );
  }

  if (pathname === "/dashboard/login") {
    return (
      <div className="min-h-screen bg-[#0b0b0d] text-slate-50">
        <main className="flex min-h-screen items-center justify-center px-4 py-8">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-slate-50">
      <div className="flex flex-col md:flex-row">
        <DashboardSidebar />
        <div className="flex min-h-screen flex-1 flex-col">
          <DashboardTopbar />
          <main className="flex-1 bg-[#0b0b0d] px-4 py-4 md:px-6 md:py-5">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
