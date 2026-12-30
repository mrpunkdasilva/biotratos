"use client";

import { useState } from "react";
import {
  Article,
  Badge,
  Box,
  Button,
  Card,
  Heading,
  Inline,
  Rating,
  Span,
  Stack,
  Text,
  useCart,
} from "@opalacorp/ametista";
import { ArrowLeftRight, Eye, FileText, Heart, ShoppingBag } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { formatBrl } from "@/lib/format";
import type { BiotratosProduct } from "@/lib/types";
import { SkeletonImage } from "@/components/skeleton-image";

interface BiotratosProductCardProps {
  product: BiotratosProduct;
  layout?: "list" | "grid";
  isCompared?: boolean;
  trackAddToCart?: boolean;
  onAddToCart?: (product: BiotratosProduct) => void;
  onQuickView?: (product: BiotratosProduct) => void;
  onCompare?: (product: BiotratosProduct) => void;
}

export function BiotratosProductCard({
  product,
  layout = "list",
  isCompared = false,
  trackAddToCart = true,
  onAddToCart,
  onQuickView,
  onCompare,
}: BiotratosProductCardProps) {
  const cart = useCart();
  const [wishlisted, setWishlisted] = useState(false);

  const installments = product.installmentCount ?? 1;
  const installmentValue =
    installments > 0 ? product.installmentPrice / installments : 0;

  const handlePrimaryAction = () => {
    if (!product.requiresPrescription) {
      cart?.addItem(
        {
          id: product.id,
          name: product.title,
          price: product.pixPrice,
          subtitle: product.presentation,
        },
        1,
      );
      if (trackAddToCart) {
        trackEvent("add_to_cart", {
          productId: product.id,
          category: product.categorySlug,
          price: product.pixPrice,
        });
      }
    } else {
      trackEvent("view_product", {
        productId: product.id,
        category: product.categorySlug,
        modality: "prescricao",
        action: "quote_redirect",
      });
    }
    onAddToCart?.(product);
  };

  const handleQuickView = () => {
    trackEvent("view_product", {
      productId: product.id,
      category: product.categorySlug,
      price: product.pixPrice,
      modality: product.requiresPrescription ? "prescricao" : "pronta",
    });
    onQuickView?.(product);
  };

  const handleCompareClick = () => {
    trackEvent("compare_product", {
      productId: product.id,
      category: product.categorySlug,
      action: isCompared ? "remove" : "add",
    });
    onCompare?.(product);
  };

  if (layout === "list") {
    return (
      <Article aria-label={product.title} className="w-full">
        <Card className="border-am-border bg-am-surface p-4 transition-shadow hover:shadow-md sm:p-5">
          <Box className="flex flex-col items-stretch gap-4 md:flex-row md:items-center md:gap-5">
            {/* Esquerda: imagem proporcional fixa com skeleton de carregamento e fallback */}
            <SkeletonImage
              src={product.imageUrl}
              alt={product.imageAlt}
              fit="cover"
              width={160}
              height={160}
              containerClassName="h-48 w-full shrink-0 md:h-40 md:w-40"
              roundedClassName="rounded-xl"
            />

            {/* Centro: categoria, título, avaliações e badges sem colisão */}
            <Box className="min-w-0 flex-1">
              <Stack space={2}>
                <Text className="text-xs font-medium tracking-wide text-am-muted uppercase">
                  {product.categoryLabel}
                </Text>

                <Heading
                  level={3}
                  className="text-lg leading-snug font-semibold text-am-foreground"
                >
                  {product.title}
                </Heading>

                {typeof product.rating === "number" ? (
                  <Inline space={2} align="center" wrap>
                    <Rating
                      label={`Avaliação de ${product.title}`}
                      hideLabel
                      value={Math.round(product.rating)}
                      readOnly
                    />
                    {typeof product.reviewCount === "number" ? (
                      <Text className="text-xs text-am-muted">
                        ({product.reviewCount} avaliações)
                      </Text>
                    ) : null}
                  </Inline>
                ) : null}

                {product.badges && product.badges.length > 0 ? (
                  <Inline space={2} align="center" wrap className="pt-1">
                    {product.badges.map((badge) => (
                      <Badge key={badge} tone="primary" appearance="soft">
                        {badge}
                      </Badge>
                    ))}
                  </Inline>
                ) : null}

                {product.presentation ? (
                  <Text className="text-sm text-am-muted">
                    {product.presentation}
                  </Text>
                ) : null}
              </Stack>
            </Box>

            {/* Direita: favoritar no topo direito, preço, botão principal proporcional e secundários discretos */}
            <Box className="flex w-full shrink-0 flex-col justify-between gap-3 border-t border-am-border pt-4 md:w-52 md:border-t-0 md:border-l md:pt-0 md:pl-5 lg:w-56">
              <Stack direction="row" justify="between" align="start" space={2}>
                <Stack space={0}>
                  {product.requiresPrescription ? (
                    <>
                      <Text className="text-lg font-bold text-am-primary">
                        Sob orçamento
                      </Text>
                      <Text className="text-xs text-am-muted">
                        Análise farmacêutica
                      </Text>
                    </>
                  ) : (
                    <>
                      {product.originalPrice ? (
                        <Text className="text-xs text-am-muted line-through">
                          {formatBrl(product.originalPrice)}
                        </Text>
                      ) : null}
                      <Inline space={2} align="center" wrap>
                        <Span className="text-xl font-bold text-am-primary">
                          {formatBrl(product.pixPrice)}
                        </Span>
                        <Badge tone="success" appearance="soft">
                          no Pix
                        </Badge>
                      </Inline>
                      <Text className="text-xs text-am-muted">
                        ou {installments}x de {formatBrl(installmentValue)} sem
                        juros
                      </Text>
                    </>
                  )}
                </Stack>

                <Button
                  type="button"
                  variant="tertiary"
                  size="sm"
                  aria-label={
                    wishlisted
                      ? `Remover ${product.title} dos favoritos`
                      : `Favoritar ${product.title}`
                  }
                  aria-pressed={wishlisted}
                  onClick={() => setWishlisted((prev) => !prev)}
                  className="shrink-0"
                >
                  <Heart
                    aria-hidden="true"
                    className={`size-4 ${wishlisted ? "fill-current text-am-primary" : ""}`}
                  />
                </Button>
              </Stack>

              <Stack space={2}>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handlePrimaryAction}
                  className="w-full"
                >
                  {product.requiresPrescription ? (
                    <>
                      <FileText className="size-4" aria-hidden="true" />
                      Orçar receita
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="size-4" aria-hidden="true" />
                      Adicionar à sacola
                    </>
                  )}
                </Button>

                {onQuickView || onCompare ? (
                  <Inline space={2} align="center" wrap>
                    {onQuickView ? (
                      <Button
                        type="button"
                        variant="tertiary"
                        size="sm"
                        onClick={handleQuickView}
                        className="flex-1"
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        Ver detalhes
                      </Button>
                    ) : null}
                    {onCompare ? (
                      <Button
                        type="button"
                        variant={isCompared ? "secondary" : "tertiary"}
                        size="sm"
                        onClick={handleCompareClick}
                        className="flex-1"
                      >
                        <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                        {isCompared ? "Comparando" : "Comparar"}
                      </Button>
                    ) : null}
                  </Inline>
                ) : null}
              </Stack>
            </Box>
          </Box>
        </Card>
      </Article>
    );
  }

  return (
    <Article aria-label={product.title} className="h-full">
      <Card className="flex h-full flex-col overflow-hidden border-am-border bg-am-surface transition-shadow hover:shadow-md">
        {/* Topo da mídia: imagem com skeleton de carregamento e fallback */}
        <SkeletonImage
          src={product.imageUrl}
          alt={product.imageAlt}
          fit="cover"
          width={400}
          height={300}
          containerClassName="aspect-4/3 w-full"
          roundedClassName="rounded-none"
        />

        <Box className="flex flex-1 flex-col justify-between gap-4 p-4">
          <Stack space={2}>
            <Stack direction="row" justify="between" align="center" space={2}>
              <Text className="text-xs font-medium tracking-wide text-am-muted uppercase">
                {product.categoryLabel}
              </Text>
              <Button
                type="button"
                variant="tertiary"
                size="sm"
                aria-label={
                  wishlisted
                    ? `Remover ${product.title} dos favoritos`
                    : `Favoritar ${product.title}`
                }
                aria-pressed={wishlisted}
                onClick={() => setWishlisted((prev) => !prev)}
                className="shrink-0"
              >
                <Heart
                  aria-hidden="true"
                  className={`size-4 ${wishlisted ? "fill-current text-am-primary" : ""}`}
                />
              </Button>
            </Stack>

            <Heading
              level={3}
              className="text-base leading-snug font-semibold text-am-foreground"
            >
              {product.title}
            </Heading>

            {typeof product.rating === "number" ? (
              <Inline space={2} align="center" wrap>
                <Rating
                  label={`Avaliação de ${product.title}`}
                  hideLabel
                  value={Math.round(product.rating)}
                  readOnly
                />
                {typeof product.reviewCount === "number" ? (
                  <Text className="text-xs text-am-muted">
                    ({product.reviewCount})
                  </Text>
                ) : null}
              </Inline>
            ) : null}

            {product.badges && product.badges.length > 0 ? (
              <Inline space={1} align="center" wrap className="pt-1">
                {product.badges.map((badge) => (
                  <Badge key={badge} tone="primary" appearance="soft">
                    {badge}
                  </Badge>
                ))}
              </Inline>
            ) : null}
          </Stack>

          <Stack space={3} className="border-t border-am-border pt-3">
            <Stack space={0}>
              {product.requiresPrescription ? (
                <>
                  <Text className="text-lg font-bold text-am-primary">
                    Sob orçamento
                  </Text>
                  <Text className="text-xs text-am-muted">
                    Análise farmacêutica
                  </Text>
                </>
              ) : (
                <>
                  {product.originalPrice ? (
                    <Text className="text-xs text-am-muted line-through">
                      {formatBrl(product.originalPrice)}
                    </Text>
                  ) : null}
                  <Inline space={2} align="center" wrap>
                    <Span className="text-lg font-bold text-am-primary">
                      {formatBrl(product.pixPrice)}
                    </Span>
                    <Badge tone="success" appearance="soft">
                      no Pix
                    </Badge>
                  </Inline>
                  <Text className="text-xs text-am-muted">
                    ou {installments}x de {formatBrl(installmentValue)} sem
                    juros
                  </Text>
                </>
              )}
            </Stack>

            <Stack space={2}>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handlePrimaryAction}
                className="w-full"
              >
                {product.requiresPrescription ? (
                  <>
                    <FileText className="size-4" aria-hidden="true" />
                    Orçar receita
                  </>
                ) : (
                  <>
                    <ShoppingBag className="size-4" aria-hidden="true" />
                    Adicionar à sacola
                  </>
                )}
              </Button>

              {onQuickView || onCompare ? (
                <Inline space={2} align="center" wrap>
                  {onQuickView ? (
                    <Button
                      type="button"
                      variant="tertiary"
                      size="sm"
                      onClick={handleQuickView}
                      className="flex-1"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      Ver detalhes
                    </Button>
                  ) : null}
                  {onCompare ? (
                    <Button
                      type="button"
                      variant={isCompared ? "secondary" : "tertiary"}
                      size="sm"
                      onClick={handleCompareClick}
                      className="flex-1"
                    >
                      <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                      {isCompared ? "Comparando" : "Comparar"}
                    </Button>
                  ) : null}
                </Inline>
              ) : null}
            </Stack>
          </Stack>
        </Box>
      </Card>
    </Article>
  );
}
