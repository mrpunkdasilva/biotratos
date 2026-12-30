"use client";

import { Footer, Img } from "@opalacorp/ametista";
import { SITE_CONFIG } from "@/lib/site-config";

const CURRENT_YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <Footer
      variant="muted"
      bordered
      layout="columns"
      brand={
        <Img
          src="/logo-biotratos.png"
          alt={`${SITE_CONFIG.brandName} — Farmácia de Manipulação`}
          width={400}
          height={116}
          loading="lazy"
          decoding="async"
          className="h-10 w-auto object-contain"
        />
      }
      description={`${SITE_CONFIG.legalName} • CNPJ ${SITE_CONFIG.cnpj}. Manipulação personalizada, dermocosméticos e suplementos em Caieiras – SP.`}
      columns={[
        {
          title: "Loja Online",
          links: [
            { label: "Ver todos os produtos", href: "/loja" },
            { label: "Cabelo", href: "/loja?categoria=cabelo" },
            { label: "Rosto", href: "/loja?categoria=rosto" },
            { label: "Pés e Unhas", href: "/loja?categoria=pes-e-unhas" },
            { label: "Imunidade", href: "/loja?categoria=imunidade" },
          ],
        },
        {
          title: "Atendimento",
          links: [
            { label: "Enviar receita", href: "/receita" },
            { label: "Nossos diferenciais", href: "/#diferenciais" },
            { label: "Como funciona", href: "/#como-funciona" },
            { label: "Dúvidas frequentes", href: "/#faq" },
            {
              label: `WhatsApp ${SITE_CONFIG.whatsapp}`,
              href: `https://wa.me/${SITE_CONFIG.whatsappDigits}`,
              external: true,
            },
          ],
        },
        {
          title: "Unidade Caieiras",
          links: [
            { label: SITE_CONFIG.address.street, href: "/receita#endereco" },
            {
              label: `${SITE_CONFIG.address.city} - ${SITE_CONFIG.address.state}, CEP ${SITE_CONFIG.address.zip}`,
              href: "/receita#unidade",
            },
            { label: `Tel: ${SITE_CONFIG.phone}`, href: "tel:+551144424976" },
            { label: SITE_CONFIG.email, href: `mailto:${SITE_CONFIG.email}` },
            { label: SITE_CONFIG.hours, href: "/receita#horarios" },
          ],
        },
      ]}
      copyright={`© ${CURRENT_YEAR} ${SITE_CONFIG.brandName} Farmácia de Manipulação. Todos os direitos reservados.`}
      bottomLinks={[
        { label: "Política de Privacidade (LGPD)", href: "/privacidade" },
        { label: "Orientações Farmacêuticas", href: "/#faq" },
      ]}
    />
  );
}
