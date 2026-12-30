"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Animate,
  Avatar,
  Badge,
  Box,
  Button,
  CTABanner,
  Card,
  CardContent,
  CartDrawer,
  Container,
  FAQSection,
  FeatureCard,
  FeatureGrid,
  Grid,
  Heading,
  Hero,
  Inline,
  Link,
  Main,
  MarqueeTicker,
  Rating,
  Region,
  Stack,
  Stagger,
  StatsSection,
  Text,
  useToast,
} from "@opalacorp/ametista";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Droplets,
  FileText,
  HeartPulse,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { BiotratosProductCard } from "@/components/biotratos-product-card";
import {
  ParallaxBox,
  RevealOnScroll,
  ScrollProgressBar,
} from "@/components/motion-effects";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { trackEvent } from "@/lib/analytics";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/site-config";
import { SkeletonImage } from "@/components/skeleton-image";
import type { BiotratosProduct } from "@/lib/types";

interface BiotratosLandingProps {
  featuredProducts: BiotratosProduct[];
}

const CATEGORY_CARDS = [
  {
    slug: "cabelo",
    eyebrow: "Linha Capilar",
    title: "Cabelo",
    description:
      "Tônicos antiqueda, shampoos funcionais e suplementos com biotina e silício orgânico.",
    icon: <Droplets className="size-5" aria-hidden="true" />,
    highlights: ["Fortalecimento do folículo", "Fórmulas masculinas e femininas"],
  },
  {
    slug: "rosto",
    eyebrow: "Dermocosméticos",
    title: "Rosto",
    description:
      "Séruns antioxidantes, vitamina C, clareadores suaves e hidratantes de toque seco.",
    icon: <Sparkles className="size-5" aria-hidden="true" />,
    highlights: ["Controle de manchas", "Texturas leves para uso diário"],
  },
  {
    slug: "imunidade",
    eyebrow: "Suplementação",
    title: "Imunidade",
    description:
      "Associações de vitamina C, D3, zinco quelato e própolis verde para defesa diária.",
    icon: <ShieldCheck className="size-5" aria-hidden="true" />,
    highlights: ["Alta biodisponibilidade", "Doses personalizadas"],
  },
  {
    slug: "dores-e-articulacoes",
    eyebrow: "Mobilidade",
    title: "Dores e Articulações",
    description:
      "Colágeno tipo II, magnésio dimalato e fitoterápicos voltados ao conforto articular.",
    icon: <HeartPulse className="size-5" aria-hidden="true" />,
    highlights: ["Uso contínuo seguro", "Suporte às cartilagens"],
  },
  {
    slug: "pes-e-unhas",
    eyebrow: "Cuidados Especiais",
    title: "Pés e Unhas",
    description:
      "Soluções antifúngicas com melaleuca e cremes reparadores de ureia 20%.",
    icon: <PackageCheck className="size-5" aria-hidden="true" />,
    highlights: ["Ação reparadora", "Aplicação prática"],
  },
  {
    slug: "saude-e-bem-estar",
    eyebrow: "Equilíbrio Diário",
    title: "Saúde e Bem-Estar",
    description:
      "Magnésio L-treonato, L-teanina, compostos para sono, foco, energia e metabolismo.",
    icon: <CheckCircle2 className="size-5" aria-hidden="true" />,
    highlights: ["Sono e relaxamento", "Energia sem picos"],
  },
] as const;

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Escolha na loja ou envie sua receita",
    description:
      "Adicione itens da linha pronta direto no carrinho ou preencha o pedido de orçamento para fórmulas manipuladas sob prescrição.",
    icon: <FileText className="size-5 text-am-primary" aria-hidden="true" />,
  },
  {
    step: "02",
    title: "Conferência farmacêutica dedicada",
    description:
      "Nossa equipe em Caieiras revisa cada ativo, dosagem e orientação de uso, garantindo segurança e o melhor custo-benefício.",
    icon: <ClipboardCheck className="size-5 text-am-primary" aria-hidden="true" />,
  },
  {
    step: "03",
    title: "Retire no Centro ou receba em casa",
    description:
      "Acompanhe pelo WhatsApp e retire na Av. Quatorze de Dezembro, 226 ou opte pela entrega local em Caieiras e região.",
    icon: <Truck className="size-5 text-am-primary" aria-hidden="true" />,
  },
] as const;

const REVIEW_THEMES = [
  {
    initials: "CA",
    title: "Atendimento atencioso e rápido",
    quote:
      "Clientes destacam o cuidado individualizado da equipe no WhatsApp e no balcão, tirando dúvidas antes de manipular cada fórmula.",
    tag: "Tema recorrente no Google",
  },
  {
    initials: "QR",
    title: "Qualidade comprovada nas fórmulas",
    quote:
      "Elogios frequentes ao acabamento, procedência das matérias-primas e pontualidade na entrega dos tratamentos contínuos.",
    tag: "4,8 de 5 estrelas",
  },
  {
    initials: "PJ",
    title: "Preço justo para tratamentos recorrentes",
    quote:
      "Reconhecimento pelo equilíbrio entre eficácia farmacêutica e valores acessíveis para quem precisa manter receitas mensais.",
    tag: "Caieiras – SP",
  },
] as const;

const FAQ_ITEMS = [
  {
    value: "receita",
    title: "Como faço para enviar uma receita médica ou nutricional?",
    content:
      "Acesse a página Enviar Receita, informe seu nome, WhatsApp e um breve resumo dos itens. Geramos um protocolo imediato e abrimos o WhatsApp oficial (11) 97497-4976 para você anexar a foto com segurança.",
  },
  {
    value: "diferenca",
    title: "Qual a diferença entre linha pronta e fórmula manipulada?",
    content:
      "Produtos da linha pronta (como dermocosméticos e suplementos de uso comum) podem ir direto ao carrinho. Já fórmulas sob prescrição passam obrigatoriamente por análise farmacêutica antes da confirmação.",
  },
  {
    value: "retirada",
    title: "Onde fica a unidade para retirada e qual o horário?",
    content:
      `Estamos na ${SITE_CONFIG.address.full}. Atendimento: ${SITE_CONFIG.hours}.`,
  },
  {
    value: "entrega",
    title: "Vocês fazem entrega em Caieiras e região?",
    content:
      "Sim! No fechamento do pedido ou orçamento você pode escolher entre retirada no balcão (sem taxa) ou entrega local (taxa estimada de R$ 12,00, confirmada no atendimento conforme o bairro).",
  },
  {
    value: "pagamento",
    title: "Quais são as formas de pagamento?",
    content:
      "Você registra seu pedido ou orçamento no site sem pagar nada antecipado e combina Pix, cartão ou pagamento na retirada/entrega diretamente com nossa equipe no WhatsApp.",
  },
] as const;

const TICKER_ITEMS = [
  "Cabelo & Antiqueda",
  "Rosto & Dermocosméticos",
  "Pés e Unhas",
  "Dores e Articulações",
  "Controle de peso",
  "Energia e disposição",
  "Imunidade",
  "Saúde e Bem-Estar",
  "Manipulação Sob Receita",
  "Caieiras – SP",
] as const;

export function BiotratosLanding({ featuredProducts }: BiotratosLandingProps) {
  const router = useRouter();
  const toast = useToast();
  const [cartOpen, setCartOpen] = useState(false);

  const handleAddToCart = (product: BiotratosProduct) => {
    if (product.requiresPrescription) {
      router.push("/receita");
      return;
    }
    trackEvent("add_to_cart", {
      productId: product.id,
      category: product.categorySlug,
      price: product.pixPrice,
      source: "landing",
    });
    toast.toast({
      message: `Adicionado à sacola: ${product.title}`,
      tone: "success",
    });
    setCartOpen(true);
  };

  return (
    <Box className="flex min-h-dvh flex-col overflow-x-clip bg-am-background text-am-foreground">
      <ScrollProgressBar />
      <SiteHeader onOpenCart={() => setCartOpen(true)} />

      <Main className="flex-1">
        {/* Hero */}
        <Hero layout="split" surface="muted" spacing="spacious">
          <Hero.Content>
            <Animate preset="slideUp" duration={600}>
              <Stack space={4}>
            <Hero.Announcement
              href="/loja"
              badge={
                <Badge tone="primary" appearance="solid">
                  Novo
                </Badge>
              }
            >
              Catálogo digital renovado — compre online ou peça seu orçamento
            </Hero.Announcement>

            <Hero.Eyebrow>
              <Badge tone="success" appearance="soft">
                <Star className="mr-1 inline size-3.5" aria-hidden="true" />
                {SITE_CONFIG.googleRating} no Google •{" "}
                {SITE_CONFIG.googleReviewCount} avaliações em Caieiras
              </Badge>
            </Hero.Eyebrow>

            <Hero.Title>
              Fórmulas manipuladas com rigor, acolhimento e preço justo.
            </Hero.Title>

            <Hero.Description>
              Laboratório licenciado no Centro de Caieiras com acompanhamento
              farmacêutico próximo. Encontre dermocosméticos e suplementos
              prontos na nossa loja ou envie sua receita para orçamento rápido
              no WhatsApp.
            </Hero.Description>

            <Hero.Actions>
              <Button
                size="lg"
                onClick={() => router.push("/loja")}
                className="w-full sm:w-auto"
              >
                Explorar loja online
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => router.push("/receita")}
                className="w-full sm:w-auto"
              >
                <FileText className="size-4" aria-hidden="true" />
                Enviar minha receita
              </Button>
            </Hero.Actions>

            <Hero.Checklist
              items={[
                "Matéria-prima certificada e boas práticas de manipulação",
                "Retirada na Av. Quatorze de Dezembro ou entrega local",
                "Atendimento direto com nossos farmacêuticos",
              ]}
            />
              </Stack>
            </Animate>
          </Hero.Content>

          <Hero.Media>
            <Animate preset="scaleIn" duration={700} delay={120} className="w-full">
              <Stack space={4} className="w-full">
                <ParallaxBox speed={-0.08} maxOffset={36}>
                  <SkeletonImage
                    src="/hero-biotratos.webp"
                    alt="Composição 3D dos frascos e cápsulas manipuladas da Biotratos"
                    fit="cover"
                    priority
                    width={1152}
                    height={864}
                    containerClassName="aspect-[4/3] w-full shadow-lg"
                    roundedClassName="rounded-2xl"
                  />
                </ParallaxBox>
                <ParallaxBox speed={0.04} maxOffset={20}>
                  <Card className="border-am-border bg-am-surface shadow-sm">
                    <CardContent className="p-4">
                      <Stack direction="row" justify="between" align="center" wrap className="gap-3">
                        <Inline space={3} align="center">
                          <Box className="flex size-10 items-center justify-center rounded-xl bg-am-surface-muted text-am-primary">
                            <Store className="size-5" aria-hidden="true" />
                          </Box>
                          <Stack space={0}>
                            <Text className="text-sm font-semibold text-am-foreground">
                              Unidade Centro • Caieiras/SP
                            </Text>
                            <Text className="text-xs text-am-muted">
                              {SITE_CONFIG.hours}
                            </Text>
                          </Stack>
                        </Inline>
                        <Button
                          variant="tertiary"
                          size="sm"
                          onClick={() => {
                            trackEvent("whatsapp_click", {
                              source: "landing_hero",
                            });
                            window.open(
                              buildWhatsAppUrl(
                                "Olá Biotratos! Vim pela página inicial e gostaria de um orçamento.",
                              ),
                              "_blank",
                              "noopener,noreferrer",
                            );
                          }}
                        >
                          <MessageCircle className="size-4" aria-hidden="true" />
                          Falar agora
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                </ParallaxBox>
              </Stack>
            </Animate>
          </Hero.Media>
        </Hero>

        {/* Smooth Marquee Ribbon */}
        <Box className="border-y border-am-border bg-am-surface py-3">
          <MarqueeTicker
            ariaLabel="Linhas e especialidades da Biotratos"
            speed="slow"
            pauseOnHover
            fadeEdges
            showControls
            pauseLabel="Pausar lista"
            playLabel="Retomar lista"
            items={TICKER_ITEMS.map((label) => (
              <Badge key={label} tone="neutral" appearance="soft">
                {label}
              </Badge>
            ))}
          />
        </Box>

        {/* Key Trust Stats */}
        <StatsSection
          title="Por que Caieiras escolhe a Biotratos"
          description="Compromisso com qualidade laboratorial, orientação clara e acessibilidade."
          items={[
            {
              value: "4,8 / 5",
              label: "Avaliação no Google",
              description: "Destaque em atendimento e qualidade na região.",
            },
            {
              value: "9 linhas",
              label: "Catálogo completo",
              description: "De dermocosméticos a fórmulas sob prescrição.",
            },
            {
              value: "100%",
              label: "Boas práticas",
              description: "Laboratório licenciado com rigor farmacêutico.",
            },
            {
              value: "Direto",
              label: "Canal WhatsApp",
              description: "Orçamento sem burocracia com a equipe local.",
            },
          ]}
        />

        {/* Category Showcase */}
        <Region
          aria-label="Linhas da Biotratos"
          className="border-y border-am-border bg-am-surface-muted py-10 sm:py-16"
        >
          <Container maxWidth="full" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <Stack space={8}>
              <Stack direction="row" justify="between" align="end" wrap className="gap-4">
                <Stack space={2} className="max-w-2xl">
                  <Badge tone="primary" appearance="soft">
                    Explore por objetivo
                  </Badge>
                  <Heading level={2} className="text-3xl font-bold tracking-tight">
                    Cuidado completo para cada fase da sua rotina
                  </Heading>
                  <Text className="text-am-muted">
                    Todas as linhas da Biotratos organizadas para você encontrar
                    o que precisa em segundos.
                  </Text>
                </Stack>
                <Button
                  variant="secondary"
                  onClick={() => router.push("/loja")}
                >
                  Ver catálogo completo
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </Stack>

              <RevealOnScroll>
                <Stagger preset="slideUp" staggerMs={70}>
                  <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={6}>
                    {CATEGORY_CARDS.map((category) => (
                      <FeatureCard
                        key={category.slug}
                        variant="elevated"
                        eyebrow={category.eyebrow}
                        title={category.title}
                        description={category.description}
                        icon={category.icon}
                        highlights={category.highlights}
                        href={`/loja?categoria=${category.slug}`}
                        ctaLabel={`Ver ${category.title}`}
                      />
                    ))}
                  </Grid>
                </Stagger>
              </RevealOnScroll>
            </Stack>
          </Container>
        </Region>

        {/* Featured Best-Sellers */}
        <Region aria-label="Produtos em destaque" className="py-10 sm:py-16">
          <Container maxWidth="full" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <Stack space={8}>
              <Stack direction="row" justify="between" align="end" wrap className="gap-4">
                <Stack space={2}>
                  <Badge tone="success" appearance="soft">
                    Mais procurados
                  </Badge>
                  <Heading level={2} className="text-3xl font-bold tracking-tight">
                    Destaques prontos para pedir
                  </Heading>
                  <Text className="text-am-muted">
                    Adicione direto ao carrinho ou visite a loja para filtrar e
                    comparar fórmulas.
                  </Text>
                </Stack>
                <Link href="/loja" variant="primary" size="sm">
                  Abrir e-commerce completo
                </Link>
              </Stack>

              <RevealOnScroll>
                <Stack space={4}>
                  {featuredProducts.slice(0, 4).map((product) => (
                    <BiotratosProductCard
                      key={product.id}
                      product={product}
                      layout="list"
                      trackAddToCart={false}
                      onAddToCart={handleAddToCart}
                      onQuickView={() =>
                        router.push(
                          `/loja?busca=${encodeURIComponent(product.title)}`,
                        )
                      }
                    />
                  ))}
                </Stack>
              </RevealOnScroll>
            </Stack>
          </Container>
        </Region>

        {/* Pillars */}
        <Box id="diferenciais" className="border-y border-am-border bg-am-surface-muted">
          <FeatureGrid
            eyebrow="Nossos pilares"
            title="Confiança farmacêutica em cada detalhe"
            description="Combinamos a precisão da manipulação magistral com a praticidade de comprar ou orçar pelo celular."
            columns={4}
            items={[
              {
                id: "atendimento",
                title: "Atendimento Personalizado",
                description:
                  "Avaliação individualizada por farmacêuticos para cada fórmula e necessidade.",
                icon: <MessageCircle className="size-5" aria-hidden="true" />,
              },
              {
                id: "qualidade",
                title: "Controle e Qualidade",
                description:
                  "Laboratórios licenciados com boas práticas de manipulação e insumos certificados.",
                icon: <ShieldCheck className="size-5" aria-hidden="true" />,
              },
              {
                id: "preco",
                title: "Preço Justo",
                description:
                  "Equilíbrio entre alta eficácia terapêutica e acessibilidade para uso contínuo.",
                icon: <CheckCircle2 className="size-5" aria-hidden="true" />,
              },
              {
                id: "agilidade",
                title: "Retirada ou Entrega Rápida",
                description:
                  "Retire no Centro de Caieiras ou combine entrega local sem complicação.",
                icon: <Clock className="size-5" aria-hidden="true" />,
              },
            ]}
          />
        </Box>

        {/* How it works */}
        <Region id="como-funciona" aria-label="Como funciona" className="py-10 sm:py-16">
          <Container maxWidth="full" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <Stack space={8}>
              <Stack space={2} align="center" className="mx-auto max-w-2xl text-center">
                <Badge tone="neutral" appearance="soft">
                  Simples e transparente
                </Badge>
                <Heading level={2} className="text-3xl font-bold tracking-tight">
                  Como pedir sua fórmula na Biotratos
                </Heading>
                <Text className="text-am-muted">
                  Do envio da receita à retirada na loja em 3 passos claros.
                </Text>
              </Stack>

              <RevealOnScroll>
                <Stagger preset="slideUp" staggerMs={90}>
                  <Grid columns={{ mobile: 1, tablet: 3, desktop: 3 }} space={6}>
                    {HOW_IT_WORKS.map((item) => (
                      <Card key={item.step} className="border-am-border bg-am-surface transition-transform duration-300 hover:-translate-y-1 hover:shadow-md">
                        <CardContent className="p-6">
                          <Stack space={4}>
                            <Stack direction="row" justify="between" align="center">
                              <Box className="flex size-11 items-center justify-center rounded-xl bg-am-surface-muted">
                                {item.icon}
                              </Box>
                              <Text className="text-2xl font-bold text-am-border">
                                {item.step}
                              </Text>
                            </Stack>
                            <Stack space={1}>
                              <Heading level={3} className="text-lg font-semibold">
                                {item.title}
                              </Heading>
                              <Text className="text-sm text-am-muted">
                                {item.description}
                              </Text>
                            </Stack>
                          </Stack>
                        </CardContent>
                      </Card>
                    ))}
                  </Grid>
                </Stagger>
              </RevealOnScroll>
            </Stack>
          </Container>
        </Region>

        {/* Social proof themes */}
        <Region
          aria-label="Avaliações locais"
          className="border-y border-am-border bg-am-surface-muted py-10 sm:py-16"
        >
          <Container maxWidth="full" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <Stack space={8}>
              <Stack space={2} align="center" className="mx-auto max-w-2xl text-center">
                <Badge tone="success" appearance="soft">
                  Reputação verificada
                </Badge>
                <Heading level={2} className="text-3xl font-bold tracking-tight">
                  O que nossos clientes mais elogiam
                </Heading>
                <Text className="text-am-muted">
                  Síntese dos principais pontos destacados nas avaliações
                  públicas da Biotratos no Google.
                </Text>
              </Stack>

              <RevealOnScroll>
                <Stagger preset="slideUp" staggerMs={90}>
                  <Grid columns={{ mobile: 1, tablet: 3, desktop: 3 }} space={6}>
                    {REVIEW_THEMES.map((review) => (
                      <Card key={review.title} className="border-am-border bg-am-surface transition-transform duration-300 hover:-translate-y-1 hover:shadow-md">
                        <CardContent className="p-6">
                          <Stack space={4}>
                            <Rating label="Avaliação 5 estrelas" hideLabel value={5} readOnly />
                            <Heading level={3} className="text-base font-semibold">
                              {review.title}
                            </Heading>
                            <Text className="text-sm text-am-muted">
                              {review.quote}
                            </Text>
                            <Inline space={2} align="center" className="pt-2">
                              <Avatar alt={review.title} initials={review.initials} size="sm" />
                              <Badge tone="neutral" appearance="outline">
                                {review.tag}
                              </Badge>
                            </Inline>
                          </Stack>
                        </CardContent>
                      </Card>
                    ))}
                  </Grid>
                </Stagger>
              </RevealOnScroll>
            </Stack>
          </Container>
        </Region>

        {/* FAQ */}
        <Box id="faq">
          <FAQSection
            title="Dúvidas frequentes"
            description="Respostas rápidas sobre manipulação, receitas, retirada e entrega em Caieiras."
            searchable
            searchPlaceholder="Buscar dúvida..."
            emptyMessage="Nenhuma pergunta encontrada para essa busca."
            items={[...FAQ_ITEMS]}
          />
        </Box>

        {/* Final Conversion CTA */}
        <CTABanner
          variant="primary"
          align="split"
          title="Pronto para cuidar da sua saúde com uma fórmula feita para você?"
          description="Envie sua receita para orçamento farmacêutico ou explore agora os produtos prontos da nossa loja online."
          primaryAction={
            <Button
              variant="secondary"
              size="lg"
              onClick={() => router.push("/receita")}
            >
              <FileText className="size-4" aria-hidden="true" />
              Enviar receita agora
            </Button>
          }
          secondaryAction={
            <Button
              variant="tertiary"
              size="lg"
              className="bg-white/15 text-white hover:bg-white/25"
              onClick={() => router.push("/loja")}
            >
              Ir para a loja online
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          }
        />
      </Main>

      <SiteFooter />

      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        title="Sua sacola Biotratos"
        description="Revise os itens e siga para finalizar seu pedido."
        checkoutLabel="Finalizar pedido"
        onCheckout={() => {
          setCartOpen(false);
          router.push("/checkout");
        }}
      />
    </Box>
  );
}
