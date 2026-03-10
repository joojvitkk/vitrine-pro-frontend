import {
  CategoriaGaleria,
  ClientePortfolio,
  Depoimento,
  FotoGaleria,
  PortfolioProfile,
  Specialty,
} from "@/lib/types";

import type { AuthUser } from "@/lib/types";

// Caminho base da rota interna do Next que faz proxy pro PHP
const API_PATH = "/api/vitrinepro";

// Base interna que o servidor Next vai usar pra chamar a si mesmo
function getServerBaseUrl() {
  // Se quiser, pode criar INTERNAL_FRONT_BASE_URL no .env depois
  return process.env.INTERNAL_FRONT_BASE_URL ?? "http://127.0.0.1:3000";
}

function buildApiUrl(path: string) {
  // No browser: pode usar URL relativa tranquilamente
  if (typeof window !== "undefined") {
    return `${API_PATH}${path}`;
  }

  // No servidor (Node): precisa de URL absoluta
  const base = getServerBaseUrl();
  return `${base}${API_PATH}${path}`;
}

// Base para arquivos estáticos vindos do PHP (imagens, etc.)
// Isso é só string que vai pro browser, não é fetch: pode ser relativo.
const FILES_BASE = API_PATH;


async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(buildApiUrl(path), {
    method: "GET",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`GET ${path} failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}


async function apiAuth<T>(
  path: string,
  options: RequestInit
): Promise<T> {
  const res = await fetch(buildApiUrl(path), {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    cache: "no-store",
    ...options,
  });

  if (!res.ok) {
    throw new Error(`Auth request ${path} failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

/**
 * ============================
 * PÚBLICO (PORTFÓLIO)
 * ============================
 */

export async function getCliente(): Promise<ClientePortfolio> {
  const data = await apiGet<{ profile: PortfolioProfile; specialties: Specialty[] }>(
    "/profile.php"
  );

  const { profile, specialties } = data;

  return {
    slug: profile.slug,
    nome: profile.business_name,
    slogan: profile.headline,
    bioCurta: profile.bio_short,
    cidade: profile.city,
    estado: profile.state,
    especialidades: specialties.map((s) => s.name),
    linkWhatsapp: profile.whatsapp ?? "",
    emailContato: profile.email_contact ?? "",
  };
}

export async function getCategoriasGaleria(): Promise<CategoriaGaleria[]> {
  const data = await apiGet<{ categories: any[] }>("/gallery_categories.php");

  return data.categories.map((c) => ({
    id: String(c.id),
    nome: c.name,
    slug: c.slug,
  }));
}

export async function getFotosGaleria(): Promise<FotoGaleria[]> {
  const data = await apiGet<{ photos: any[] }>("/gallery_photos.php");

  return data.photos.map((p) => {
    const imagePath: string = p.image_path ?? "";
    const url = imagePath.startsWith("http")
      ? imagePath
      : `${FILES_BASE}${imagePath}`;

    return {
      id: String(p.id),
      url,
      categoriaId: String(p.category_id),
      titulo: p.title,
    };
  });
}

export async function createGalleryCategory(
  name: string,
  slug: string,
  sortOrder = 0
) {
  return apiAuth<{ success: boolean; id: number }>("/gallery_categories.php", {
    method: "POST",
    body: JSON.stringify({ name, slug, sort_order: sortOrder }),
  });
}

export async function deleteGalleryCategory(id: number) {
  const res = await fetch(buildApiUrl(`/gallery_categories.php?id=${id}`), {
    method: "DELETE",
    credentials: "include",
  });

  const text = await res.text();

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Resposta inválida do servidor");
  }

  if (!data.success) {
    throw new Error(data?.error ?? "delete_failed");
  }

  return data;
}

export async function createGalleryPhoto(input: {
  category_id: number;
  title?: string;
  description?: string;
  image_path: string;
  sort_order?: number;
}) {
  return apiAuth<{ success: boolean; id: number }>("/gallery_photos.php", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function deleteGalleryPhoto(id: number) {
  const res = await fetch(buildApiUrl(`/gallery_photos.php?id=${id}`), {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(`DELETE gallery_photos failed: ${res.status}`);
  }

  return res.json() as Promise<{ success: boolean }>;
}

export async function uploadGalleryPhoto(params: {
  categoryId: number;
  file: File;
  title?: string;
  description?: string;
  sortOrder?: number;
}) {
  const form = new FormData();
  form.append("category_id", String(params.categoryId));
  if (params.title) form.append("title", params.title);
  if (params.description) form.append("description", params.description);
  if (typeof params.sortOrder === "number") {
    form.append("sort_order", String(params.sortOrder));
  }
  form.append("image", params.file);

  const res = await fetch(buildApiUrl(`/gallery_upload.php`), {
    method: "POST",
    credentials: "include",
    body: form,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data.success) {
    throw new Error(
      data?.error || `Upload failed: ${res.status}`
    );
  }

  const imagePath: string = data.image_path ?? "";
  const url = imagePath.startsWith("http")
    ? imagePath
    : `${FILES_BASE}${imagePath}`;

  return {
    success: true as const,
    id: data.id as number,
    image_path: imagePath,
    url,
  };
}

export async function createPublicTestimonial(input: {
  nome: string;
  relacao: string;
  mensagem: string;
  nota: number | null;
}) {
  const res = await fetch(buildApiUrl(`/testimonials_public.php`), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: input.nome,
      relation: input.relacao,
      message: input.mensagem,
      rating: input.nota,
    }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data.error) {
    throw new Error(
      data.error || `Falha ao enviar depoimento: ${res.status}`
    );
  }

  return { success: true as const };
}


export async function getDepoimentos(): Promise<Depoimento[]> {
  const data = await apiGet<{ testimonials: any[] }>(
    "/testimonials_public.php"
  );

  return data.testimonials.map((t) => ({
    id: String(t.id),
    nome: t.name,
    relacao: t.relation,
    mensagem: t.message,
    nota: t.rating,
    aprovado: true,
    criadoEm: t.created_at,
  }));
}

type RawTestimonial = {
  id: number;
  name: string;
  relation: string;
  message: string;
  rating: number | null;
  status: "pendente" | "aprovado" | "rejeitado";
  created_at: string;
};

export async function getDashboardTestimonials(): Promise<RawTestimonial[]> {
  const res = await fetch(buildApiUrl(`/testimonials.php`), {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`GET /testimonials.php failed: ${res.status}`);
  }

  const data = (await res.json()) as { testimonials: RawTestimonial[] };
  return data.testimonials;
}

export async function updateTestimonialStatus(
  id: number,
  status: "aprovado" | "rejeitado"
): Promise<{ success: boolean }> {
  return apiAuth<{ success: boolean }>("/testimonials.php", {
    method: "PUT",
    body: JSON.stringify({ id, status }),
  });
}

export async function deleteTestimonial(
  id: number
): Promise<{ success: boolean }> {
  const res = await fetch(buildApiUrl(`/testimonials.php?id=${id}`), {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(`DELETE /testimonials.php failed: ${res.status}`);
  }

  return (await res.json()) as { success: boolean };
}


/**
 * ============================
 * DASHBOARD (AUTENTICADO)
 * ============================
 */

export async function getDashboardProfile() {
  // GET não exige login → podemos usar apiGet sem credentials
  return apiGet<{ profile: PortfolioProfile; specialties: Specialty[] }>(
    "/profile.php"
  );
}

export async function updateDashboardProfile(data: Partial<PortfolioProfile>) {
  return apiAuth<{ success: boolean }>("/profile.php", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function getSpecialties() {
  return apiGet<{ specialties: Specialty[] }>("/specialties.php");
}


export async function createSpecialty(name: string, sortOrder = 0) {
  return apiAuth<{ success: boolean; id: number }>("/specialties.php", {
    method: "POST",
    body: JSON.stringify({ name, sort_order: sortOrder }),
  });
}

export async function deleteSpecialty(id: number) {
  const res = await fetch(buildApiUrl(`/specialties.php?id=${id}`), {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(`DELETE specialty failed: ${res.status}`);
  }

  return res.json() as Promise<{ success: boolean }>;
}

// ============ AUTH ============

export async function login(
  email: string,
  password: string
): Promise<{ success: boolean; user: AuthUser }> {
  const res = await fetch(buildApiUrl(`/login.php`), {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      (data && (data.error as string)) || "Falha ao fazer login.";
    throw new Error(message);
  }

  return data as { success: boolean; user: AuthUser };
}

export async function logout(): Promise<{ success: boolean }> {
  const res = await fetch(buildApiUrl(`/logout.php`), {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Falha ao sair.");
  }

  return res.json();
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const res = await fetch(buildApiUrl(`/me.php`), {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    return null;
  }

  const data = await res.json();
  return data.user as AuthUser;
}

export async function getPublicProfile() {
  return apiGet<{ profile: PortfolioProfile; specialties: any[] }>(
    "/profile.php"
  );
}