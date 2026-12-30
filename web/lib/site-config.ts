export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const SITE_CONFIG = {
  brandName: "Biotratos",
  subtitle: "Farmácia de Manipulação & Dermocosméticos",
  legalName: "Bioquimic Indústria e Comércio de Cosméticos Ltda.",
  cnpj: "05.492.361/0001-16",
  phone: "(11) 4442-4976",
  whatsapp: "(11) 97497-4976",
  whatsappSecondary: "(11) 99932-5999",
  whatsappDigits: "5511974974976",
  telegram: "(11) 97497-4976",
  email: "contato@biotratos.com.br",
  googleRating: 4.8,
  googleReviewCount: 45,
  address: {
    street: "Av. Quatorze de Dezembro, 226",
    neighborhood: "Centro / Loteamento Cresciúma",
    city: "Caieiras",
    state: "SP",
    zip: "07700-170",
    full: "Av. Quatorze de Dezembro, 226 – Centro, Caieiras - SP, CEP 07700-170",
  },
  hours: "Seg a Sex: 08h30 às 18h30 | Sáb: 08h30 às 13h00",
  pillars: [
    {
      title: "Atendimento Personalizado",
      description:
        "Avaliação individualizada por farmacêuticos qualificados para cada fórmula e necessidade.",
    },
    {
      title: "Controle e Qualidade",
      description:
        "Laboratórios licenciados com rigorosas boas práticas de manipulação e matéria-prima certificada.",
    },
    {
      title: "Preço Justo",
      description:
        "Equilíbrio entre alta eficácia terapêutica e acessibilidade para tratamentos contínuos.",
    },
  ],
  departments: [
    { id: "todos", label: "Todos" },
    { id: "cabelo", label: "Cabelo" },
    { id: "rosto", label: "Rosto" },
    { id: "pes-e-unhas", label: "Pés e Unhas" },
    { id: "dores-e-articulacoes", label: "Dores e Articulações" },
    { id: "emagrecedores", label: "Controle de peso" },
    { id: "estimulantes-e-energeticos", label: "Energia e disposição" },
    { id: "imunidade", label: "Imunidade" },
    { id: "saude-e-bem-estar", label: "Saúde e Bem-Estar" },
    { id: "manipulacao", label: "Manipulação" },
  ],
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
