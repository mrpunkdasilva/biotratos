import type { Metadata } from "next";
import { BiotratosPrescriptionPage } from "@/components/biotratos-prescription-page";

export const metadata: Metadata = {
  title: "Enviar Receita",
  description:
    "Envie sua receita médica ou odontológica para orçamento rápido com nossa equipe farmacêutica em Caieiras - SP.",
  alternates: {
    canonical: "/receita",
  },
};

export default function ReceitaPage() {
  return <BiotratosPrescriptionPage />;
}
