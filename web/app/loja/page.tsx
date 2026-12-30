import type { Metadata } from "next";
import { BiotratosShop } from "@/components/biotratos-shop";
import { listProducts } from "@/lib/catalog-service";

export const metadata: Metadata = {
  title: "Loja Online",
  description:
    "Explore dermocosméticos, suplementos e produtos para cabelo, rosto, imunidade e bem-estar da Biotratos com retirada em Caieiras ou entrega.",
  alternates: {
    canonical: "/loja",
  },
};

interface LojaPageProps {
  searchParams: Promise<{
    categoria?: string;
    busca?: string;
    carrinho?: string;
  }>;
}

export default async function LojaPage({ searchParams }: LojaPageProps) {
  const params = await searchParams;
  const { products } = await listProducts();

  return (
    <BiotratosShop
      initialProducts={products}
      initialCategory={params.categoria}
      initialSearch={params.busca ?? ""}
      initialCartOpen={params.carrinho === "1"}
    />
  );
}
