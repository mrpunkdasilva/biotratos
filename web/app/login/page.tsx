import type { Metadata } from "next";
import { BiotratosLoginPage } from "@/components/biotratos-login-page";

export const metadata: Metadata = {
  title: "Entrar ou Criar Conta",
  description: "Acesse sua conta ou crie seu cadastro na Biotratos.",
};

export default function LoginPage() {
  return <BiotratosLoginPage />;
}
