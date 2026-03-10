import {
  HeroSection,
  AboutSection,
  GallerySection,
  TestimonialsSection,
  ContactSection,
} from "@/components/portfolio"; // se não tiver esse index, já te explico abaixo
import {
  getPublicProfile,
  getCategoriasGaleria,
  getFotosGaleria,
  getDepoimentos,
} from "@/lib/api";

export const revalidate = 60;

interface PageProps {
  params: { slug: string };
}

export default async function PortfolioPage({ params }: PageProps) {
  const [profileRes, categorias, fotos, depoimentos] = await Promise.all([
    getPublicProfile(),
    getCategoriasGaleria(),
    getFotosGaleria(),
    getDepoimentos(),
  ]);

  const profile = profileRes.profile;

  const client = {
    slug: profile.slug,
    nome: profile.business_name,
    slogan: profile.headline,
    bioCurta: profile.bio_short,
    cidade: profile.city,
    estado: profile.state,
    especialidades: profileRes.specialties?.map((s: any) => s.name) ?? [],
    linkWhatsapp: profile.whatsapp ?? "",
    emailContato: profile.email_contact ?? "",
    regiao: profile.region ?? "",
  };

  return (
    <main className="min-h-screen bg-[#0b0b0d] text-slate-50">
      <HeroSection client={client} />
      <GallerySection categorias={categorias} fotos={fotos} />
      <AboutSection client={client} />
      <TestimonialsSection depoimentos={depoimentos} />
      <ContactSection client={client} />
    </main>
  );
}
