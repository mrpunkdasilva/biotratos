import type { Metadata } from "next";
import { BiotratosCheckoutPage } from "@/components/biotratos-checkout-page";

export const metadata: Metadata = {
  title: "Finalizar Pedido",
  description:
    "Revise seu carrinho e finalize seu pedido na Biotratos Farmácia de Manipulação com entrega ou retirada na loja.",
  alternates: {
    canonical: "/checkout",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutPage() {
  return <BiotratosCheckoutPage />;
}
