import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-config";

const baseUrl = SITE_URL.replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${baseUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/loja`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/receita`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacidade`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
