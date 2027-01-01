"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AnnouncementBar,
  Box,
  Button,
  CartButton,
  Divider,
  Drawer,
  Header,
  IconButton,
  Img,
  Inline,
  Link,
  Nav,
  Span,
  Stack,
  useCart,
} from "@opalacorp/ametista";
import { FileText, LogIn, LogOut, Menu, MessageCircle, User } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { formatBrl } from "@/lib/format";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/site-config";

interface SiteHeaderProps {
  /** Kept optional for compatibility; Ametista CartButton manages its own popover state. */
  onOpenCart?: () => void;
}

const NAV_LINKS = [
  { href: "/", label: "Início" },
  { href: "/loja", label: "Loja" },
  { href: "/receita", label: "Enviar Receita" },
  { href: "/#diferenciais", label: "Diferenciais" },
  { href: "/#faq", label: "Dúvidas" },
] as const;

export function SiteHeader({ onOpenCart: _onOpenCart }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const cart = useCart();
  const auth = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCartAction = () => {
    router.push("/checkout");
  };

  return (
    <Header
      sticky
      variant="glass"
      bordered
      size="md"
      announcement={
        <AnnouncementBar
          tone="primary"
          action={
            <Link
              href="/receita"
              variant="inherit"
              underline="always"
              size="sm"
            >
              Orçar agora
            </Link>
          }
        >
          <Span className="hidden sm:inline">
            Retirada no Centro de Caieiras (Av. Quatorze de Dezembro, 226) •{" "}
          </Span>
          WhatsApp {SITE_CONFIG.whatsapp}
        </AnnouncementBar>
      }
      brand={
        <Link
          href="/"
          underline="none"
          variant="inherit"
          aria-label={SITE_CONFIG.brandName}
        >
          <Img
            src="/logo-biotratos.png"
            alt={`${SITE_CONFIG.brandName} — Farmácia de Manipulação`}
            width={400}
            height={116}
            decoding="async"
            className="h-8 w-auto object-contain sm:h-10"
          />
        </Link>
      }
      navigation={
        <Nav aria-label="Navegação principal" className="hidden md:block">
          <Inline space={4} align="center">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  variant={isActive ? "primary" : "subtle"}
                  underline="none"
                  size="sm"
                  className={isActive ? "font-semibold" : "font-medium"}
                >
                  {item.label}
                </Link>
              );
            })}
          </Inline>
        </Nav>
      }
      mobileMenu={
        <Drawer
          open={mobileMenuOpen}
          onOpenChange={setMobileMenuOpen}
          side="right"
          title="Menu"
          description="Navegue pela Biotratos"
          trigger={
            <IconButton
              label="Abrir menu de navegação"
              variant="tertiary"
              size="sm"
              icon={<Menu className="size-5" aria-hidden="true" />}
              className="md:hidden"
            />
          }
        >
          <Stack space={4}>
            <Nav aria-label="Navegação mobile">
              <Stack space={1}>
                {NAV_LINKS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      variant={isActive ? "primary" : "subtle"}
                      underline="none"
                      size="md"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`rounded-lg px-3 py-2.5 transition-colors hover:bg-am-surface-muted ${
                        isActive ? "bg-am-secondary/50 font-semibold" : ""
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </Stack>
            </Nav>

            <Divider />

            <Stack space={2}>
              {auth?.user ? (
                <Button
                  variant="tertiary"
                  className="w-full"
                  onClick={async () => {
                    await auth.logout();
                    setMobileMenuOpen(false);
                  }}
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Sair ({auth.user.name.split(" ")[0]})
                </Button>
              ) : (
                <Button
                  variant="tertiary"
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    router.push("/login");
                  }}
                >
                  <LogIn className="size-4" aria-hidden="true" />
                  Entrar / Criar conta
                </Button>
              )}
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  router.push("/receita");
                }}
              >
                <FileText className="size-4" aria-hidden="true" />
                Orçar receita
              </Button>
              <Button
                variant="primary"
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.open(
                    buildWhatsAppUrl(
                      "Olá Biotratos! Vim pelo site e gostaria de atendimento farmacêutico.",
                    ),
                    "_blank",
                    "noopener,noreferrer",
                  );
                }}
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Falar no WhatsApp
              </Button>
            </Stack>

            <Box className="rounded-xl border border-am-border bg-am-surface-muted p-3 text-xs text-am-muted">
              {SITE_CONFIG.address.full}
            </Box>
          </Stack>
        </Drawer>
      }
      actions={
        <Inline space={2} align="center">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push("/receita")}
            className="hidden sm:inline-flex"
          >
            <FileText className="size-4" aria-hidden="true" />
            Orçar receita
          </Button>
          <Button
            variant="tertiary"
            size="sm"
            aria-label="Falar no WhatsApp"
            onClick={() =>
              window.open(
                buildWhatsAppUrl(
                  "Olá Biotratos! Vim pelo site e gostaria de atendimento farmacêutico.",
                ),
                "_blank",
                "noopener,noreferrer",
              )
            }
            className="hidden lg:inline-flex"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            WhatsApp
          </Button>
          {auth?.user ? (
            <Button
              variant="tertiary"
              size="sm"
              onClick={() => void auth.logout()}
              className="hidden md:inline-flex"
            >
              <User className="size-4" aria-hidden="true" />
              {auth.user.name.split(" ")[0]}
              <LogOut className="size-3.5" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              variant="tertiary"
              size="sm"
              onClick={() => router.push("/login")}
              className="hidden md:inline-flex"
            >
              <LogIn className="size-4" aria-hidden="true" />
              Entrar
            </Button>
          )}
          <CartButton
            items={(cart?.items ?? []).map((item) => ({
              ...item,
              price: formatBrl(item.price),
            }))}
            onCheckout={handleCartAction}
            label="Abrir carrinho"
          />
        </Inline>
      }
    />
  );
}
