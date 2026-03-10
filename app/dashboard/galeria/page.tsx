"use client";

import { useEffect, useState } from "react";
import {
  getCategoriasGaleria,
  getFotosGaleria,
  createGalleryCategory,
  deleteGalleryCategory,
  uploadGalleryPhoto,
  deleteGalleryPhoto,
} from "@/lib/api";
import type { CategoriaGaleria, FotoGaleria } from "@/lib/types";

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export default function GaleriaPage() {
  const [categorias, setCategorias] = useState<CategoriaGaleria[]>([]);
  const [fotos, setFotos] = useState<FotoGaleria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [creatingCategory, setCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const [showPhotoForm, setShowPhotoForm] = useState(false);
  const [newPhotoCategoryId, setNewPhotoCategoryId] = useState<string>("");
  const [newPhotoTitle, setNewPhotoTitle] = useState("");
  const [newPhotoFile, setNewPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const [cats, pics] = await Promise.all([
          getCategoriasGaleria(),
          getFotosGaleria(),
        ]);

        if (cancelled) return;
        setCategorias(cats);
        setFotos(pics);
      } catch (err) {
        console.error(err);
        if (!cancelled) setError("Não foi possível carregar a galeria.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreateCategory() {
    const name = newCategoryName.trim();
    if (!name) return;

    try {
      setCreatingCategory(true);
      setError(null);

      const slug = slugify(name);
      const sortOrder = categorias.length + 1;

      const res = await createGalleryCategory(name, slug, sortOrder);

      setCategorias((prev) => [
        ...prev,
        { id: String(res.id), nome: name, slug },
      ]);

      setNewCategoryName("");
    } catch (err) {
      console.error(err);
      setError("Erro ao adicionar categoria. Verifique se está logado.");
    } finally {
      setCreatingCategory(false);
    }
  }

  async function handleDeleteCategory(id: string) {
    if (
      !window.confirm(
        "Remover essa categoria? As fotos ligadas a ela também serão removidas."
      )
    ) {
      return;
    }

    try {
      setError(null);
      await deleteGalleryCategory(Number(id));
      setCategorias((prev) => prev.filter((c) => c.id !== id));
      setFotos((prev) => prev.filter((f) => f.categoriaId !== id));
    } catch (err) {
      console.error(err);
      setError("Não foi possível remover a categoria.");
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setNewPhotoFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  }

  async function handleCreatePhoto() {
    const categoryId = Number(newPhotoCategoryId);
    if (!categoryId || !newPhotoFile) {
      setError("Selecione a categoria e uma imagem para enviar.");
      return;
    }

    try {
      setError(null);

      const res = await uploadGalleryPhoto({
        categoryId,
        file: newPhotoFile,
        title: newPhotoTitle.trim() || undefined,
        sortOrder: fotos.length + 1,
      });

      setFotos((prev) => [
        ...prev,
        {
          id: String(res.id),
          url: res.url,
          categoriaId: String(categoryId),
          titulo: newPhotoTitle.trim(),
        },
      ]);

      // limpar form
      setShowPhotoForm(false);
      setNewPhotoCategoryId("");
      setNewPhotoTitle("");
      setNewPhotoFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
    } catch (err) {
      console.error(err);
      setError(
        "Não foi possível cadastrar a foto. Verifique se está logado e se a imagem é válida."
      );
    }
  }

  async function handleDeletePhoto(id: string) {
    if (!window.confirm("Remover essa foto da galeria?")) return;

    try {
      setError(null);
      await deleteGalleryPhoto(Number(id));
      setFotos((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      console.error(err);
      setError("Não foi possível remover a foto.");
    }
  }

  const fotosComCategoria = fotos.map((foto) => ({
    ...foto,
    categoriaNome:
      categorias.find((c) => c.id === foto.categoriaId)?.nome ?? "Sem categoria",
  }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-slate-50">
          Galeria de fotos
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Organize as fotos dos serviços realizados pela R Service.
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* CATEGORIAS */}
      <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Categorias
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Use categorias para separar serviços (ex.: Split, Elétrica,
              Automação).
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <input
              className="w-40 rounded-md border border-[#26262e] bg-[#0b0b0d] px-3 py-2 text-xs text-slate-100 outline-none focus:border-[#7f1d32]"
              placeholder="Nova categoria"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
            />
            <button
              onClick={handleCreateCategory}
              disabled={creatingCategory}
              className="rounded-md border border-[#7f1d32] bg-[#7f1d32]/10 px-3 py-2 text-xs font-medium text-[#f9fafb] hover:bg-[#7f1d32]/40 disabled:opacity-60"
            >
              {creatingCategory ? "Adicionando..." : "+ adicionar"}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {loading && categorias.length === 0 && (
            <span className="text-slate-500 text-xs">
              Carregando categorias...
            </span>
          )}

          {!loading && categorias.length === 0 && (
            <span className="text-slate-500 text-xs">
              Nenhuma categoria cadastrada ainda.
            </span>
          )}

          {categorias.map((cat) => (
            <span
              key={cat.id}
              className="inline-flex items-center gap-2 rounded-full border border-[#26262e] bg-[#0b0b0d] px-3 py-1 text-slate-200"
            >
              {cat.nome}
              <button
                onClick={() => handleDeleteCategory(cat.id)}
                className="text-[10px] text-slate-500 hover:text-red-400"
              >
                remover
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* FOTOS */}
      <div className="rounded-xl border border-[#26262e] bg-[#141418] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Fotos</h2>
            <p className="mt-1 text-xs text-slate-400">
              Envie novas fotos e organize sua vitrine visual.
            </p>
          </div>
          <button
            onClick={() => setShowPhotoForm((v) => !v)}
            className="rounded-md bg-slate-100 px-3 py-2 text-xs font-medium text-[#141418] hover:bg-white"
          >
            {showPhotoForm ? "Fechar formulário" : "+ enviar nova foto"}
          </button>
        </div>

        {showPhotoForm && (
          <div className="mt-4 grid gap-3 rounded-lg border border-[#26262e] bg-[#0b0b0d] p-3 text-xs md:grid-cols-4">
            <div className="md:col-span-1">
              <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
                Categoria
              </label>
              <select
                className="w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-2 py-2 text-xs text-slate-100 outline-none focus:border-[#7f1d32]"
                value={newPhotoCategoryId}
                onChange={(e) => setNewPhotoCategoryId(e.target.value)}
              >
                <option value="">Selecione...</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1">
              <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
                Título (opcional)
              </label>
              <input
                className="w-full rounded-md border border-[#26262e] bg-[#0b0b0d] px-2 py-2 text-xs text-slate-100 outline-none focus:border-[#7f1d32]"
                value={newPhotoTitle}
                onChange={(e) => setNewPhotoTitle(e.target.value)}
                placeholder="Ex.: Instalação de split 24k"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
                Imagem
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="w-full text-xs text-slate-200 file:mr-3 file:rounded-md file:border-0 file:bg-[#7f1d32] file:px-3 file:py-2 file:text-xs file:font-medium file:text-white hover:file:bg-[#a52642]"
              />
              {previewUrl && (
                <div className="mt-2 h-24 w-40 overflow-hidden rounded border border-[#26262e]">
                  <img
                    src={previewUrl}
                    alt="Pré-visualização"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            <div className="md:col-span-4 flex justify-end">
              <button
                onClick={handleCreatePhoto}
                className="rounded-md bg-[#7f1d32] px-4 py-2 text-xs font-medium text-white hover:bg-[#a52642]"
              >
                Salvar foto na galeria
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {loading && fotos.length === 0 && (
            <>
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-32 animate-pulse items-center justify-center rounded-lg border border-[#26262e] bg-[#0b0b0d]"
                >
                  <div className="h-20 w-24 rounded bg-[#26262e]" />
                </div>
              ))}
            </>
          )}

          {!loading && fotosComCategoria.length === 0 && (
            <div className="col-span-full text-xs text-slate-500">
              Nenhuma foto cadastrada ainda. Comece adicionando uma nova foto.
            </div>
          )}

          {fotosComCategoria.map((foto) => (
            <div
              key={foto.id}
              className="group relative overflow-hidden rounded-lg border border-[#26262e] bg-[#0b0b0d]"
            >
              <div className="relative h-32 w-full">
                <img
                  src={foto.url}
                  alt={foto.titulo || "Foto de serviço"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-start justify-between p-2 text-[11px]">
                <div>
                  <p className="font-medium text-slate-100">
                    {foto.titulo || "Serviço realizado"}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {foto.categoriaNome}
                  </p>
                </div>
                <button
                  onClick={() => handleDeletePhoto(foto.id)}
                  className="text-[10px] text-slate-500 hover:text-red-400"
                >
                  remover
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
