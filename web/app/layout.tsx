import type { Metadata } from "next";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { Providers } from "@/components/providers";
import { SITE_CONFIG, SITE_URL } from "@/lib/site-config";
import "./globals.css";

const baseUrl = SITE_URL.replace(/\/+$/, "");

const defaultTitle = `${SITE_CONFIG.brandName} — ${SITE_CONFIG.subtitle} | ${SITE_CONFIG.address.city} - ${SITE_CONFIG.address.state}`;
const defaultDescription =
  "Farmácia de manipulação, dermocosméticos e suplementos em Caieiras - SP. Atendimento farmacêutico personalizado, fórmulas sob receita e linha pronta com entrega ou retirada.";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: defaultTitle,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description: defaultDescription,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: baseUrl,
    siteName: SITE_CONFIG.brandName,
    title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.subtitle}`,
    description:
      "Manipulação de fórmulas, cabelo, rosto, imunidade e bem-estar em Caieiras - SP.",
    images: [
      {
        url: "/logo-biotratos.png",
        width: 400,
        height: 116,
        alt: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.subtitle}`,
      },
    ],
  },
  twitter: {
    card: "summary",
    title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.subtitle}`,
    description:
      "Manipulação de fórmulas, cabelo, rosto, imunidade e bem-estar em Caieiras - SP.",
  },
};

const pharmacyJsonLd = {
  "@context": "https://schema.org",
  "@type": "Pharmacy",
  name: SITE_CONFIG.brandName,
  legalName: SITE_CONFIG.legalName,
  taxID: SITE_CONFIG.cnpj,
  url: baseUrl,
  logo: `${baseUrl}/logo-biotratos.png`,
  image: `${baseUrl}/logo-biotratos.png`,
  telephone: `+55${SITE_CONFIG.phone.replace(/\D/g, "")}`,
  email: SITE_CONFIG.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE_CONFIG.address.street,
    addressLocality: SITE_CONFIG.address.city,
    addressRegion: SITE_CONFIG.address.state,
    postalCode: SITE_CONFIG.address.zip,
    addressCountry: "BR",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: SITE_CONFIG.googleRating,
    reviewCount: SITE_CONFIG.googleReviewCount,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:30",
      closes: "18:30",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      opens: "08:30",
      closes: "13:00",
    },
  ],
};

const serializedPharmacyJsonLd = JSON.stringify(pharmacyJsonLd).replace(
  /</g,
  "\\u003c",
);

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh bg-[#fdfbf9] text-[#23181c] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializedPharmacyJsonLd }}
        />
        <Providers>
          <AnalyticsTracker />
          {children}
        </Providers>
      </body>
    </html>
  );
}
