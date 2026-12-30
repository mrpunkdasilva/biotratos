import type { Metadata } from "next";
import { BiotratosLanding } from "@/components/biotratos-landing";
import { listProducts } from "@/lib/catalog-service";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const { products } = await listProducts();
  const featured = products.filter((p) => p.featured && !p.requiresPrescription);
  const displayProducts =
    featured.length >= 4
      ? featured
      : products.filter((p) => !p.requiresPrescription);

  return <BiotratosLanding featuredProducts={displayProducts} />;
}
