"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Box,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CartDrawer,
  Container,
  Divider,
  Drawer,
  FacetedFilterSidebar,
  Grid,
  Heading,
  Inline,
  Main,
  ProductComparator,
  ProductQuickViewModal,
  Region,
  SearchBar,
  Select,
  Span,
  Stack,
  Text,
  useCart,
  useToast,
  type ActiveCatalogChip,
  type ComparedProduct,
  type FacetFilterGroup,
  type QuickViewProduct,
  type StorefrontSortOption,
} from "@opalacorp/ametista";
import {
  FileText,
  LayoutGrid,
  List as ListIcon,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { BiotratosProductCard } from "@/components/biotratos-product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { trackEvent } from "@/lib/analytics";
import { formatBrl } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site-config";
import type { BiotratosProduct } from "@/lib/types";

interface BiotratosShopProps {
  initialProducts: BiotratosProduct[];
  initialCategory?: string;
  initialSearch?: string;
  initialCartOpen?: boolean;
}

const SORT_OPTIONS = [
  { value: "relevance", label: "Relevância" },
  { value: "price-asc", label: "Menor preço" },
  { value: "bestsellers", label: "Mais vendidos" },
  { value: "top-rated", label: "Melhor avaliados" },
];

function getPriceBucket(price: number): string {
  if (price === 0) return "sob-orcamento";
  if (price <= 60) return "ate-60";
  if (price <= 100) return "60-a-100";
  return "acima-100";
}

export function BiotratosShop({
  initialProducts,
  initialCategory,
  initialSearch = "",
  initialCartOpen = false,
}: BiotratosShopProps) {
  const router = useRouter();
  const cart = useCart();
  const toast = useToast();

  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >(() =>
    initialCategory && initialCategory !== "todos"
      ? { category: [initialCategory] }
      : ({} as Record<string, string[]>),
  );
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<StorefrontSortOption>("relevance");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");

  const [cartOpen, setCartOpen] = useState(initialCartOpen);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] =
    useState<BiotratosProduct | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const productMap = useMemo(() => {
    const map = new Map<string, BiotratosProduct>();
    for (const product of initialProducts) {
      map.set(product.id, product);
    }
    return map;
  }, [initialProducts]);

  const filterGroups = useMemo<FacetFilterGroup[]>(() => {
    const categoryCounts = new Map<string, number>();
    let readyCount = 0;
    let prescriptionCount = 0;
    const priceCounts = {
      "ate-60": 0,
      "60-a-100": 0,
      "acima-100": 0,
      "sob-orcamento": 0,
    };

    for (const product of initialProducts) {
      categoryCounts.set(
        product.categorySlug,
        (categoryCounts.get(product.categorySlug) ?? 0) + 1,
      );
      if (product.requiresPrescription) prescriptionCount += 1;
      else readyCount += 1;

      const bucket = getPriceBucket(
        product.pixPrice,
      ) as keyof typeof priceCounts;
      priceCounts[bucket] += 1;
    }

    return [
      {
        id: "category",
        label: "Categorias",
        options: SITE_CONFIG.departments
          .filter((d) => d.id !== "todos")
          .map((d) => ({
            value: d.id,
            label: d.label,
            count: categoryCounts.get(d.id) ?? 0,
          })),
      },
      {
        id: "modality",
        label: "Modalidade",
        options: [
          { value: "pronta", label: "Linha pronta", count: readyCount },
          {
            value: "prescricao",
            label: "Sob prescrição",
            count: prescriptionCount,
          },
        ],
      },
      {
        id: "price",
        label: "Faixa de preço",
        options: [
          { value: "ate-60", label: "Até R$ 60", count: priceCounts["ate-60"] },
          {
            value: "60-a-100",
            label: "R$ 60 a R$ 100",
            count: priceCounts["60-a-100"],
          },
          {
            value: "acima-100",
            label: "Acima de R$ 100",
            count: priceCounts["acima-100"],
          },
          {
            value: "sob-orcamento",
            label: "Sob orçamento",
            count: priceCounts["sob-orcamento"],
          },
        ],
      },
    ];
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    let list = initialProducts;

    const categoryValues = selectedFilters.category ?? [];
    if (categoryValues.length > 0) {
      list = list.filter((p) => categoryValues.includes(p.categorySlug));
    }

    const modalityValues = selectedFilters.modality ?? [];
    if (modalityValues.length > 0) {
      list = list.filter((p) =>
        p.requiresPrescription
          ? modalityValues.includes("prescricao")
          : modalityValues.includes("pronta"),
      );
    }

    const priceValues = selectedFilters.price ?? [];
    if (priceValues.length > 0) {
      list = list.filter((p) =>
        priceValues.includes(getPriceBucket(p.pixPrice)),
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.activeIngredients.some((ing) => ing.toLowerCase().includes(q)),
      );
    }

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.pixPrice - b.pixPrice);
    }
    if (sortBy === "top-rated") {
      return [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    }
    if (sortBy === "bestsellers") {
      return [...list].sort(
        (a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0),
      );
    }

    return list;
  }, [initialProducts, selectedFilters, searchQuery, sortBy]);

  const activeFilters = useMemo<ActiveCatalogChip[]>(() => {
    const chips: ActiveCatalogChip[] = [];
    for (const [groupId, values] of Object.entries(selectedFilters)) {
      for (const value of values) {
        const group = filterGroups.find((g) => g.id === groupId);
        const option = group?.options.find((o) => o.value === value);
        chips.push({
          id: `${groupId}:${value}`,
          label: option?.label ?? value,
        });
      }
    }
    if (searchQuery.trim()) {
      chips.push({ id: "search", label: `Busca: "${searchQuery.trim()}"` });
    }
    return chips;
  }, [selectedFilters, filterGroups, searchQuery]);

  const comparedProducts = useMemo<ComparedProduct[]>(() => {
    return compareIds
      .map((id) => productMap.get(id))
      .filter((p): p is BiotratosProduct => Boolean(p))
      .map((p) => ({
        id: p.id,
        title: p.title,
        price: p.pixPrice > 0 ? formatBrl(p.pixPrice) : "Sob orçamento",
        originalPrice: p.originalPrice ? formatBrl(p.originalPrice) : undefined,
        rating: p.rating,
        reviewCount: p.reviewCount,
        imageUrl: p.imageUrl,
        imageAlt: p.imageAlt,
        badge: p.badges?.[0],
        recommended: Boolean(p.featured),
        features: {
          Categoria: p.categoryLabel,
          Apresentação: p.presentation,
          "Principais ativos": p.activeIngredients.join(", "),
          "Exige receita": p.requiresPrescription,
        },
      }));
  }, [compareIds, productMap]);

  const quickViewData = useMemo<QuickViewProduct | null>(() => {
    if (!quickViewProduct) return null;
    return {
      id: quickViewProduct.id,
      title: quickViewProduct.title,
      price:
        quickViewProduct.pixPrice > 0
          ? formatBrl(quickViewProduct.pixPrice)
          : "Sob orçamento",
      unitPrice: quickViewProduct.pixPrice,
      originalPrice: quickViewProduct.originalPrice
        ? formatBrl(quickViewProduct.originalPrice)
        : undefined,
      badge: quickViewProduct.requiresPrescription
        ? "Sob prescrição"
        : quickViewProduct.badges?.[0],
      description: `${quickViewProduct.description} Apresentação: ${quickViewProduct.presentation}. Posologia: ${quickViewProduct.dosage}. Ativos: ${quickViewProduct.activeIngredients.join(", ")}.`,
      images: [
        { src: quickViewProduct.imageUrl, alt: quickViewProduct.imageAlt },
      ],
      variants: [{ id: "padrao", label: quickViewProduct.presentation }],
    };
  }, [quickViewProduct]);

  const handleFiltersChange = (nextFilters: Record<string, string[]>) => {
    setSelectedFilters(nextFilters);
    const activeGroups = Object.entries(nextFilters).filter(
      ([, values]) => values.length > 0,
    );
    if (activeGroups.length > 0) {
      const totalSelected = activeGroups.reduce(
        (sum, [, values]) => sum + values.length,
        0,
      );
      trackEvent("filter_catalog", {
        categories: (nextFilters.category ?? []).join(","),
        modality: (nextFilters.modality ?? []).join(","),
        price: (nextFilters.price ?? []).join(","),
        activeFilterCount: totalSelected,
      });
    }
  };

  const handleRemoveFilter = (chipId: string) => {
    if (chipId === "search") {
      setSearchQuery("");
      return;
    }
    const [groupId, value] = chipId.split(":");
    setSelectedFilters((prev) => ({
      ...prev,
      [groupId]: (prev[groupId] ?? []).filter((v) => v !== value),
    }));
  };

  const handleClearFilters = () => {
    setSelectedFilters({});
    setSearchQuery("");
  };

  const handleAddToCart = (product: BiotratosProduct) => {
    if (product.requiresPrescription) {
      toast.toast({
        message: "Fórmula sob prescrição: vamos abrir o envio de receita.",
        tone: "default",
      });
      router.push("/receita");
      return;
    }
    toast.toast({
      message: `Adicionado à sacola: ${product.title}`,
      tone: "success",
    });
  };

  const handleCompare = (product: BiotratosProduct) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 3) {
        toast.toast({
          message: "Você pode comparar até 3 produtos por vez.",
          tone: "warning",
        });
        return prev;
      }
      toast.toast({
        message: `${product.title} adicionado ao comparador.`,
        tone: "default",
      });
      return [...prev, product.id];
    });
  };

  return (
    <Box className="flex min-h-dvh flex-col overflow-x-clip bg-am-background text-am-foreground">
      <SiteHeader onOpenCart={() => setCartOpen(true)} />

      <Main className="flex-1">
        {/* Storefront Banner */}
        <Region
          aria-label="Cabeçalho da loja Biotratos"
          className="border-b border-am-border bg-am-surface-muted py-10"
        >
          <Container
            maxWidth="full"
            className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"
          >
            <Stack space={4}>
              <Breadcrumb
                label="Navegação da loja"
                variant="slash"
                items={[
                  { id: "home", label: "Início", href: "/" },
                  { id: "loja", label: "Loja Online", current: true },
                ]}
              />
              <Stack
                direction="row"
                justify="between"
                align="end"
                wrap
                className="gap-6"
              >
                <Stack space={2} className="max-w-2xl">
                  <Inline space={2} wrap align="center">
                    <Badge tone="primary" appearance="soft">
                      <ShieldCheck
                        className="mr-1 inline size-3.5"
                        aria-hidden="true"
                      />
                      9 linhas completas
                    </Badge>
                  </Inline>
                  <Heading
                    level={1}
                    className="text-3xl font-bold tracking-tight sm:text-4xl"
                  >
                    E-commerce Biotratos
                  </Heading>
                  <Text className="text-am-muted">
                    Filtre por objetivo, compare ativos lado a lado e peça para
                    retirada no Centro de Caieiras ou entrega local.
                  </Text>
                </Stack>

                <Inline space={2} wrap align="center">
                  <Button
                    variant="secondary"
                    onClick={() => router.push("/receita")}
                  >
                    <FileText className="size-4" aria-hidden="true" />
                    Tenho uma receita
                  </Button>
                </Inline>
              </Stack>

              <Box className="max-w-2xl">
                <SearchBar
                  label="Buscar no catálogo"
                  placeholder="Ex.: biotina, vitamina C, colágeno, imunidade..."
                  clearLabel="Limpar busca"
                  submitLabel="Buscar"
                  showSubmitButton
                  size="lg"
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSearch={(query) => {
                    setSearchQuery(query);
                    const trimmed = query.trim();
                    if (trimmed) {
                      trackEvent("search_catalog", {
                        query: trimmed.slice(0, 80),
                        queryLength: trimmed.length,
                      });
                    }
                  }}
                  onClear={() => setSearchQuery("")}
                  statusMessage={`${filteredProducts.length} produtos encontrados`}
                />
              </Box>
            </Stack>
          </Container>
        </Region>

        <Container
          maxWidth="full"
          className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10"
        >
          <Stack space={6}>
            {/* Mobile / Tablet filter trigger */}
            <Box className="lg:hidden">
              <Drawer
                open={mobileFiltersOpen}
                onOpenChange={setMobileFiltersOpen}
                side="right"
                title="Filtrar produtos"
                description="Refine por categoria, modalidade ou faixa de preço."
                trigger={
                  <Button variant="secondary" className="w-full sm:w-auto">
                    <SlidersHorizontal
                      className="size-4"
                      aria-hidden="true"
                    />
                    Filtrar produtos
                    {activeFilters.length > 0 ? (
                      <Badge tone="primary" appearance="solid">
                        {activeFilters.length}
                      </Badge>
                    ) : null}
                  </Button>
                }
              >
                <Stack space={4}>
                  <FacetedFilterSidebar
                    title="Filtros"
                    ariaLabel="Filtros do catálogo Biotratos (mobile)"
                    clearLabel="Limpar filtros"
                    groups={filterGroups}
                    selectedFilters={selectedFilters}
                    onFiltersChange={handleFiltersChange}
                  />
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => setMobileFiltersOpen(false)}
                  >
                    Ver {filteredProducts.length} produtos
                  </Button>
                </Stack>
              </Drawer>
            </Box>

            {/* 2-Column Catalog Layout */}
            <Grid
              columns={{ mobile: 1, desktop: 12 }}
              space={6}
              className="items-start"
            >
              <Box className="hidden lg:sticky lg:top-24 lg:col-span-3 lg:block">
                <FacetedFilterSidebar
                  title="Filtrar produtos"
                  ariaLabel="Filtros do catálogo Biotratos"
                  clearLabel="Limpar filtros"
                  groups={filterGroups}
                  selectedFilters={selectedFilters}
                  onFiltersChange={handleFiltersChange}
                />
              </Box>

              <Box className="lg:col-span-9">
                <Stack space={4}>
                  {/* Toolbar */}
                  <Card className="border-am-border bg-am-surface p-4">
                    <Stack space={3}>
                      <Stack
                        direction="row"
                        justify="between"
                        align="center"
                        wrap
                        className="gap-3"
                      >
                        <Stack space={0}>
                          <Heading level={2} className="text-xl font-semibold">
                            Catálogo ({filteredProducts.length} produtos)
                          </Heading>
                          <Text className="text-xs text-am-muted">
                            {filteredProducts.length} produtos encontrados
                          </Text>
                        </Stack>

                        <Inline space={3} align="center" wrap className="w-full sm:w-auto">
                          <Box className="w-full sm:w-48">
                            <Select
                              label="Ordenar por"
                              options={SORT_OPTIONS}
                              value={sortBy}
                              onValueChange={(next) => {
                                if (next) {
                                  setSortBy(next as StorefrontSortOption);
                                  trackEvent("filter_catalog", {
                                    sortBy: next,
                                  });
                                }
                              }}
                            />
                          </Box>

                          <Inline space={1} align="center" className="pt-0 sm:pt-5">
                            <Button
                              type="button"
                              aria-label="Visualização em grade"
                              aria-pressed={viewMode === "grid"}
                              variant={
                                viewMode === "grid" ? "primary" : "secondary"
                              }
                              size="sm"
                              onClick={() => setViewMode("grid")}
                            >
                              <LayoutGrid
                                aria-hidden="true"
                                className="size-4"
                              />
                            </Button>
                            <Button
                              type="button"
                              aria-label="Visualização em lista"
                              aria-pressed={viewMode === "list"}
                              variant={
                                viewMode === "list" ? "primary" : "secondary"
                              }
                              size="sm"
                              onClick={() => setViewMode("list")}
                            >
                              <ListIcon aria-hidden="true" className="size-4" />
                            </Button>
                          </Inline>
                        </Inline>
                      </Stack>

                      {activeFilters.length > 0 ? (
                        <>
                          <Divider />
                          <Inline space={2} align="center" wrap>
                            <Text className="text-xs text-am-muted">
                              Filtros ativos:
                            </Text>
                            {activeFilters.map((chip) => (
                              <Button
                                key={chip.id}
                                type="button"
                                size="sm"
                                variant="secondary"
                                aria-label={`Remover filtro ${chip.label}`}
                                onClick={() => handleRemoveFilter(chip.id)}
                                className="h-7 rounded-full px-2.5 text-xs"
                              >
                                <Span>{chip.label}</Span>
                                <X aria-hidden="true" className="size-3.5" />
                              </Button>
                            ))}
                            <Button
                              type="button"
                              size="sm"
                              variant="link"
                              onClick={handleClearFilters}
                            >
                              Limpar todos
                            </Button>
                          </Inline>
                        </>
                      ) : null}
                    </Stack>
                  </Card>

                  {/* Product List or Grid */}
                  {viewMode === "list" ? (
                    <Stack space={4}>
                      {filteredProducts.map((product) => (
                        <BiotratosProductCard
                          key={product.id}
                          product={product}
                          layout="list"
                          isCompared={compareIds.includes(product.id)}
                          onAddToCart={handleAddToCart}
                          onQuickView={setQuickViewProduct}
                          onCompare={handleCompare}
                        />
                      ))}
                    </Stack>
                  ) : (
                    <Grid
                      columns={{ mobile: 1, tablet: 2, desktop: 3 }}
                      space={4}
                    >
                      {filteredProducts.map((product) => (
                        <BiotratosProductCard
                          key={product.id}
                          product={product}
                          layout="grid"
                          isCompared={compareIds.includes(product.id)}
                          onAddToCart={handleAddToCart}
                          onQuickView={setQuickViewProduct}
                          onCompare={handleCompare}
                        />
                      ))}
                    </Grid>
                  )}
                </Stack>
              </Box>
            </Grid>

            {/* Product Comparator */}
            {comparedProducts.length > 0 ? (
              <Card className="border-am-border bg-am-surface">
                <CardContent className="p-6">
                  <Stack space={4}>
                    <Stack
                      direction="row"
                      justify="between"
                      align="center"
                      wrap
                      className="gap-3"
                    >
                      <Inline space={2} align="center">
                        <Scale
                          className="size-5 text-am-primary"
                          aria-hidden="true"
                        />
                        <Heading level={2} className="text-xl font-semibold">
                          Comparador de fórmulas ({comparedProducts.length}/3)
                        </Heading>
                      </Inline>
                      <Button
                        variant="tertiary"
                        size="sm"
                        onClick={() => setCompareIds([])}
                      >
                        Limpar comparação
                      </Button>
                    </Stack>
                    <ProductComparator
                      products={comparedProducts}
                      ariaLabel="Comparação de produtos Biotratos"
                      addToCartLabel="Adicionar à sacola"
                      onRemoveProduct={(id) =>
                        setCompareIds((prev) =>
                          prev.filter((item) => item !== id),
                        )
                      }
                      onAddToCart={(product) => {
                        const full = productMap.get(product.id);
                        if (!full) return;
                        if (full.requiresPrescription) {
                          router.push("/receita");
                          return;
                        }
                        cart?.addItem(
                          {
                            id: full.id,
                            name: full.title,
                            price: full.pixPrice,
                            subtitle: full.presentation,
                          },
                          1,
                        );
                        setCartOpen(true);
                      }}
                    />
                  </Stack>
                </CardContent>
              </Card>
            ) : null}
          </Stack>
        </Container>
      </Main>

      <SiteFooter />

      {/* Quick View Modal */}
      <ProductQuickViewModal
        product={quickViewData}
        open={Boolean(quickViewProduct)}
        onOpenChange={(open) => {
          if (!open) setQuickViewProduct(null);
        }}
        addToCartLabel={
          quickViewProduct?.requiresPrescription
            ? "Orçar fórmula com receita"
            : "Adicionar à sacola"
        }
        onAddToCart={({ product }) => {
          const full = productMap.get(product.id);
          setQuickViewProduct(null);
          if (full?.requiresPrescription) {
            router.push("/receita");
            return;
          }
          toast.toast({
            message: `Adicionado à sacola: ${product.title}`,
            tone: "success",
          });
          setCartOpen(true);
        }}
      />

      {/* Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        title="Sua sacola Biotratos"
        description="Confira os itens e siga para finalizar seu pedido."
        checkoutLabel="Finalizar pedido"
        onCheckout={() => {
          trackEvent("begin_checkout", {
            itemCount: cart?.totalCount ?? 0,
            subtotal: Number((cart?.subtotal ?? 0).toFixed(2)),
          });
          setCartOpen(false);
          router.push("/checkout");
        }}
      />
    </Box>
  );
}
