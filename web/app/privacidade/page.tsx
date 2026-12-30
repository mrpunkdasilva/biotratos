import type { Metadata } from "next";
import { BiotratosPrivacyPage } from "@/components/biotratos-privacy-page";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Política de Privacidade (LGPD)",
  description: `Saiba como a ${SITE_CONFIG.brandName} trata dados pessoais em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).`,
  alternates: {
    canonical: "/privacidade",
  },
};

export default function PrivacidadePage() {
  return <BiotratosPrivacyPage />;
}
