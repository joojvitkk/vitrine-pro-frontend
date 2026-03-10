"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CategoriaGaleria, FotoGaleria } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";

interface GallerySectionProps {
  categorias: CategoriaGaleria[];
  fotos: FotoGaleria[];
}

const INITIAL_ITEMS = 6;
const LOAD_MORE_STEP = 6;

export function GallerySection({ categorias, fotos }: GallerySectionProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<string | "todas">(
    "todas"
  );
  const [visibleCount, setVisibleCount] = useState(INITIAL_ITEMS);

  // Lightbox / modal
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  // Sentinela para infinite scroll
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const categoriasComTotal = useMemo(() => {
    const countByCat: Record<string, number> = {};
    for (const foto of fotos) {
      countByCat[foto.categoriaId] = (countByCat[foto.categoriaId] ?? 0) + 1;
    }

    return categorias.map((cat) => ({
      ...cat,
      total: countByCat[cat.id] ?? 0,
    }));
  }, [categorias, fotos]);

  const fotosFiltradas = useMemo(() => {
    if (activeCategoryId === "todas") return fotos;
    return fotos.filter((f) => f.categoriaId === activeCategoryId);
  }, [fotos, activeCategoryId]);

  // Sempre que muda a categoria, reseta o número de fotos visíveis e o modal
  useEffect(() => {
    setVisibleCount(INITIAL_ITEMS);
    setActivePhotoId(null);
    setZoom(1);
  }, [activeCategoryId]);

  const fotosVisiveis = useMemo(
    () => fotosFiltradas.slice(0, visibleCount),
    [fotosFiltradas, visibleCount]
  );

  // Foto atual no modal
  const currentIndex = useMemo(() => {
    if (!activePhotoId) return -1;
    return fotosFiltradas.findIndex((f) => f.id === activePhotoId);
  }, [activePhotoId, fotosFiltradas]);

  const currentPhoto =
    currentIndex >= 0 ? fotosFiltradas[currentIndex] : null;

  // Navegação do modal
  const handleOpenPhoto = (fotoId: string) => {
    setActivePhotoId(fotoId);
    setZoom(1);
  };

  const handleCloseModal = () => {
    setActivePhotoId(null);
    setZoom(1);
  };

  const handleNextPhoto = () => {
    if (currentIndex < 0 || fotosFiltradas.length === 0) return;
    const nextIndex = (currentIndex + 1) % fotosFiltradas.length;
    setActivePhotoId(fotosFiltradas[nextIndex].id);
    setZoom(1);
  };

  const handlePrevPhoto = () => {
    if (currentIndex < 0 || fotosFiltradas.length === 0) return;
    const prevIndex =
      (currentIndex - 1 + fotosFiltradas.length) % fotosFiltradas.length;
    setActivePhotoId(fotosFiltradas[prevIndex].id);
    setZoom(1);
  };

  const handleZoomIn = () => {
    setZoom((z) => Math.min(z + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom((z) => Math.max(z - 0.25, 1));
  };

  const handleResetZoom = () => setZoom(1);

  // Atalhos de teclado (ESC, setas)
  useEffect(() => {
    if (!activePhotoId) return;

    const listener = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseModal();
      } else if (e.key === "ArrowRight") {
        handleNextPhoto();
      } else if (e.key === "ArrowLeft") {
        handlePrevPhoto();
      }
    };

    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePhotoId, currentIndex, fotosFiltradas.length]);

  // IntersectionObserver para infinite scroll
  useEffect(() => {
    if (!sentinelRef.current) return;
    if (fotosFiltradas.length <= visibleCount) return; // nada pra carregar

    const el = sentinelRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(prev + LOAD_MORE_STEP, fotosFiltradas.length)
          );
        }
      },
      {
        root: null,
        rootMargin: "200px", // começa a carregar um pouco antes de chegar no fim
        threshold: 0.1,
      }
    );

    observer.observe(el);

    return () => {
      observer.unobserve(el);
      observer.disconnect();
    };
  }, [fotosFiltradas.length, visibleCount]);

  return (
    <motion.section
      id="galeria"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="bg-[#0b0b0d] py-10 px-4"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-50">
              Galeria de serviços
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Um pouco do que já foi entregue em climatização, elétrica e
              automação.
            </p>
          </div>
        </div>

        {/* filtros */}
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => setActiveCategoryId("todas")}
            className={`rounded-full border px-3 py-1 ${
              activeCategoryId === "todas"
                ? "border-[#7f1d32] bg-[#7f1d32]/30 text-slate-50"
                : "border-[#26262e] bg-[#141418] text-slate-300 hover:border-[#7f1d32]/60"
            }`}
          >
            Todas
            {fotos.length > 0 && (
              <span className="ml-1 text-[10px] text-slate-400">
                ({fotos.length})
              </span>
            )}
          </button>

          {categoriasComTotal.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategoryId(cat.id)}
              className={`rounded-full border px-3 py-1 ${
                activeCategoryId === cat.id
                  ? "border-[#7f1d32] bg-[#7f1d32]/30 text-slate-50"
                  : "border-[#26262e] bg-[#141418] text-slate-300 hover:border-[#7f1d32]/60"
              }`}
            >
              {cat.nome}
              {cat.total > 0 && (
                <span className="ml-1 text-[10px] text-slate-400">
                  ({cat.total})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* grid de fotos */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {fotosFiltradas.length === 0 && (
            <p className="col-span-full text-xs text-slate-500">
              Em breve, fotos de serviços realizados serão exibidas aqui.
            </p>
          )}

          {fotosVisiveis.map((foto) => (
            <button
              key={foto.id}
              type="button"
              onClick={() => handleOpenPhoto(foto.id)}
              className="group relative overflow-hidden rounded-xl border border-[#26262e] bg-[#141418] text-left"
            >
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src={foto.url}
                  alt={foto.titulo || "Serviço realizado"}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
              <div className="flex items-center justify-between gap-2 p-2 text-[11px]">
                <div>
                  <p className="font-medium text-slate-100">
                    {foto.titulo || "Serviço realizado"}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {categorias.find((c) => c.id === foto.categoriaId)?.nome ??
                      "Sem categoria"}
                  </p>
                </div>
                <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] text-slate-300">
                  Ver maior
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Sentinela para infinite scroll */}
        <div ref={sentinelRef} className="h-6 w-full" />

      </div>

      {/* MODAL / LIGHTBOX */}
      <AnimatePresence>
        {currentPhoto && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseModal}
          >
            <motion.div
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl bg-[#050507] p-3 md:p-4"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* header modal */}
              <div className="mb-2 flex items-center justify-between gap-3 text-xs text-slate-200">
                <div className="flex flex-col">
                  <span className="font-medium">
                    {currentPhoto.titulo || "Serviço realizado"}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {categorias.find((c) => c.id === currentPhoto.categoriaId)
                      ?.nome ?? "Sem categoria"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleZoomOut}
                    className="rounded-full border border-[#26262e] px-2 py-1 text-[11px] text-slate-200 hover:border-[#7f1d32]"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={handleResetZoom}
                    className="rounded-full border border-[#26262e] px-2 py-1 text-[11px] text-slate-200 hover:border-[#7f1d32]"
                  >
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={handleZoomIn}
                    className="rounded-full border border-[#26262e] px-2 py-1 text-[11px] text-slate-200 hover:border-[#7f1d32]"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="ml-2 rounded-full bg-white/5 px-3 py-1 text-[11px] text-slate-200 hover:bg-white/10"
                  >
                    Fechar
                  </button>
                </div>
              </div>

              {/* imagem com zoom */}
              <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-[#26262e] bg-black/60">
                <motion.img
                  key={currentPhoto.id}
                  src={currentPhoto.url}
                  alt={currentPhoto.titulo || "Serviço realizado"}
                  loading="lazy"
                  className="max-h-[80vh] max-w-full cursor-grab object-contain"
                  style={{ transform: `scale(${zoom})` }}
                  drag={zoom > 1}
                  dragConstraints={{
                    left: -200,
                    right: 200,
                    top: -200,
                    bottom: 200,
                  }}
                  onDoubleClick={() =>
                    setZoom((z) => (z === 1 ? 1.8 : 1))
                  }
                />

                {/* botões de navegação */}
                {fotosFiltradas.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevPhoto}
                      className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-2 py-1 text-xs text-slate-100 hover:bg-black/80"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      onClick={handleNextPhoto}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-2 py-1 text-xs text-slate-100 hover:bg-black/80"
                    >
                      ▶
                    </button>
                  </>
                )}
              </div>

              {/* info de posição */}
              <div className="mt-2 text-center text-[10px] text-slate-400">
                {currentIndex + 1} de {fotosFiltradas.length}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
