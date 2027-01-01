"use client";

import type { ReactNode } from "react";
import {
  AmetistaProvider,
  CartProvider,
  type ThemeTokens,
  ToastProvider,
} from "@opalacorp/ametista";

import { AuthProvider } from "@/components/auth-provider";

/**
 * Biotratos theme tokens derived from public/logo-biotratos.png
 * using Golden Ratio (phi = 1.618) proportion: 61.8% warm neutrals,
 * 23.6% primary magenta & botanical green, 14.6% lime & bronze accents.
 */
const BIOTRATOS_THEME_TOKENS: ThemeTokens = {
  background: "#fdfbf9",
  surface: "#ffffff",
  surfaceMuted: "#f7f1f3",
  foreground: "#23181c",
  muted: "#5e4b42",
  border: "#e5dbd4",
  primary: "#b01050",
  primaryHover: "#8f0c41",
  primaryActive: "#6f0832",
  primaryFg: "#ffffff",
  secondary: "#eaf5ee",
  secondaryHover: "#d3eadb",
  secondaryFg: "#0a6638",
  success: "#0a6638",
  successSurface: "#eaf5ee",
  focus: "#b01050",
};

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AmetistaProvider tokens={BIOTRATOS_THEME_TOKENS} lang="pt-BR">
      <AuthProvider>
        <CartProvider>
          <ToastProvider>{children}</ToastProvider>
        </CartProvider>
      </AuthProvider>
    </AmetistaProvider>
  );
}
