import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.subtitle}`,
    short_name: SITE_CONFIG.brandName,
    description:
      "Farmácia de manipulação, dermocosméticos e suplementos em Caieiras - SP. Atendimento personalizado e envio de receitas.",
    start_url: "/",
    display: "standalone",
    background_color: "#fdfbf9",
    theme_color: "#b01050",
    lang: "pt-BR",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
