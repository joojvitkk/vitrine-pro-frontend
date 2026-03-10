export interface CategoriaGaleria {
  id: string;
  nome: string;
  slug: string;
}

export interface FotoGaleria {
  id: string;
  titulo?: string;
  url: string;
  categoriaId: string;
}

export interface Depoimento {
  id: string;
  nome: string;
  relacao: "cliente" | "parceiro" | "fornecedor" | "outro";
  mensagem: string;
  nota: number; // 1–5
  aprovado: boolean;
  criadoEm: string;
}

export interface ClientePortfolio {
  slug: string;
  nome: string;
  slogan: string;
  bioCurta: string;
  cidade: string;
  estado: string;
  especialidades: string[];
  linkWhatsapp?: string;
  emailContato?: string;
}

export interface PortfolioProfile {
  id: number;
  business_name: string;
  slug: string;
  headline: string;
  bio_short: string;
  city: string;
  state: string;
  whatsapp: string | null;
  email_contact: string | null;
  region: string | null;
}

export interface Specialty {
  id: number;
  name: string;
  sort_order: number;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "ronaldo";
}

export interface Specialty {
  id: number;
  name: string;
  sort_order: number;
}
