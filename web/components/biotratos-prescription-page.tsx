"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Box,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  Container,
  Form,
  FormSection,
  Grid,
  Heading,
  Inline,
  Input,
  Main,
  MaskedInput,
  PharmacyAlert,
  PickupVsDeliverySelector,
  Region,
  Stack,
  Text,
  Textarea,
  useToast,
  type FulfillmentMethod,
} from "@opalacorp/ametista";
import {
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  User,
} from "lucide-react";
import {
  CepAddressFields,
  EMPTY_ADDRESS,
  formatFullAddress,
  type CepAddressValue,
} from "@/components/cep-address-fields";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { trackEvent } from "@/lib/analytics";
import { SITE_CONFIG } from "@/lib/site-config";

export function BiotratosPrescriptionPage() {
  const router = useRouter();
  const toast = useToast();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [formulaDescription, setFormulaDescription] = useState("");
  const [fulfillmentMethod, setFulfillmentMethod] =
    useState<FulfillmentMethod>("pickup");
  const [deliveryAddress, setDeliveryAddress] =
    useState<CepAddressValue>(EMPTY_ADDRESS);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    protocol: string;
    whatsappUrl: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !formulaDescription.trim()
    ) {
      toast.toast({
        message: "Preencha seu nome, WhatsApp e a descrição da fórmula.",
        tone: "warning",
      });
      return;
    }

    setSubmitting(true);
    try {
      const composedNotes = [
        fulfillmentMethod === "delivery"
          ? `Endereço de entrega: ${formatFullAddress(deliveryAddress)}`
          : "",
        notes.trim(),
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: customerEmail || undefined,
          formulaDescription,
          fulfillmentMethod,
          notes: composedNotes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.toast({
          message:
            data.error || "Preencha nome, WhatsApp e descrição da fórmula.",
          tone: "warning",
        });
        return;
      }

      setResult({
        protocol: data.quote.protocol,
        whatsappUrl: data.whatsappUrl,
      });
      trackEvent("quote_created", {
        protocol: data.quote.protocol,
        fulfillmentMethod,
      });
      toast.toast({
        message: `Protocolo ${data.quote.protocol} registrado com sucesso!`,
        tone: "success",
      });
    } catch {
      toast.toast({
        message: "Erro de conexão. Tente novamente em instantes.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box className="flex min-h-dvh flex-col overflow-x-clip bg-am-background text-am-foreground">
      <SiteHeader />

      <Main className="flex-1">
        <Region
          aria-label="Cabeçalho de envio de receita"
          className="border-b border-am-border bg-am-surface-muted py-10"
        >
          <Container
            maxWidth="full"
            className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"
          >
            <Stack space={4} className="max-w-3xl">
              <Breadcrumb
                label="Navegação de orçamento"
                variant="slash"
                items={[
                  { id: "home", label: "Início", href: "/" },
                  { id: "receita", label: "Enviar Receita", current: true },
                ]}
              />
              <Badge tone="success" appearance="soft">
                <Star className="mr-1 inline size-3.5" aria-hidden="true" />
                Atendimento farmacêutico personalizado •{" "}
                {SITE_CONFIG.googleRating} no Google
              </Badge>
              <Heading
                level={1}
                className="text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Orçamento rápido da sua receita manipulada
              </Heading>
              <Text className="text-am-muted">
                Descreva os itens da sua prescrição para montarmos sua mensagem.
                Você anexa a foto e conclui o envio direto no WhatsApp oficial
                da Biotratos para receber seu protocolo.
              </Text>
            </Stack>
          </Container>
        </Region>

        <Container
          maxWidth="full"
          className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10"
        >
          <Grid
            columns={{ mobile: 1, desktop: 12 }}
            space={6}
            className="items-start"
          >
            {/* Form Column */}
            <Box className="lg:col-span-8">
              <Card className="border-am-border bg-am-surface shadow-sm">
                <CardContent className="p-4 sm:p-6 lg:p-8">
                  {result ? (
                    <Stack space={6}>
                      <PharmacyAlert
                        type="pharmacist"
                        title={`Protocolo ${result.protocol} registrado!`}
                        description="Sua solicitação foi salva com sucesso. Clique abaixo para abrir o WhatsApp oficial com seu protocolo preenchido e anexar a foto da receita."
                      />
                      <Inline space={3} wrap>
                        <Button
                          size="lg"
                          onClick={() => {
                            trackEvent("whatsapp_click", {
                              source: "prescription_success",
                              protocol: result.protocol,
                            });
                            window.open(
                              result.whatsappUrl,
                              "_blank",
                              "noopener,noreferrer",
                            );
                          }}
                        >
                          <MessageCircle
                            className="size-4"
                            aria-hidden="true"
                          />
                          Enviar foto da receita no WhatsApp
                        </Button>
                        <Button
                          variant="secondary"
                          size="lg"
                          onClick={() => router.push("/loja")}
                        >
                          Voltar para a loja
                        </Button>
                        <Button
                          variant="tertiary"
                          size="lg"
                          onClick={() => {
                            setResult(null);
                            setFormulaDescription("");
                            setNotes("");
                          }}
                        >
                          Nova solicitação
                        </Button>
                      </Inline>
                    </Stack>
                  ) : (
                    <Form
                      onSubmit={handleSubmit}
                      layout="stack"
                      spacing="lg"
                      fullWidth
                    >
                      <Stack space={1}>
                        <Inline space={2} align="center">
                          <FileText
                            className="size-5 text-am-primary"
                            aria-hidden="true"
                          />
                          <Heading level={2} className="text-xl font-semibold">
                            Dados da solicitação
                          </Heading>
                        </Inline>
                        <Text className="text-sm text-am-muted">
                          Por segurança e LGPD, não salvamos a imagem da sua
                          receita aqui. Ao continuar, montamos sua mensagem para
                          você anexar a foto e concluir o pedido direto no nosso
                          WhatsApp oficial.
                        </Text>
                      </Stack>

                      <FormSection
                        title="1. Seus dados de contato"
                        description="Usados apenas para identificarmos sua solicitação no atendimento."
                        variant="plain"
                        columns={2}
                      >
                        <Input
                          label="Seu nome"
                          required
                          size="lg"
                          variant="filled"
                          placeholder="Ex.: Ana Paula Oliveira"
                          style={{ paddingLeft: "2.75rem" }}
                          prefix={
                            <User
                              className="size-4 text-am-muted"
                              aria-hidden="true"
                            />
                          }
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                        />
                        <MaskedInput
                          mask="phone"
                          label="WhatsApp"
                          required
                          size="lg"
                          variant="filled"
                          placeholder="(11) 99999-9999"
                          style={{ paddingLeft: "2.75rem" }}
                          prefix={
                            <Phone
                              className="size-4 text-am-muted"
                              aria-hidden="true"
                            />
                          }
                          hint="Número onde você receberá o orçamento."
                          value={customerPhone}
                          onValueChange={(masked) => setCustomerPhone(masked)}
                        />
                        <Box className="sm:col-span-2">
                          <Input
                            label="E-mail (opcional)"
                            type="email"
                            size="lg"
                            variant="filled"
                            placeholder="voce@exemplo.com"
                            style={{ paddingLeft: "2.75rem" }}
                            prefix={
                              <Mail
                                className="size-4 text-am-muted"
                                aria-hidden="true"
                              />
                            }
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                          />
                        </Box>
                      </FormSection>

                      <FormSection
                        title="2. Fórmula e forma de recebimento"
                        description="Conte resumidamente o que está na sua receita e como prefere receber."
                        variant="plain"
                        columns={1}
                      >
                        <Textarea
                          label="Descrição da fórmula ou itens da receita"
                          required
                          rows={4}
                          maxLength={600}
                          showCount
                          hint="Você anexará a foto legível direto no WhatsApp."
                          placeholder="Ex.: Minoxidil 5% 100ml + Biotina 5mg 60 cápsulas + Vitamina D3 2000UI..."
                          value={formulaDescription}
                          onChange={(e) =>
                            setFormulaDescription(e.target.value)
                          }
                        />

                        <PickupVsDeliverySelector
                          value={fulfillmentMethod}
                          onChange={setFulfillmentMethod}
                          pickupInfo={{
                            storeName: "Biotratos — Centro de Caieiras",
                            address: `${SITE_CONFIG.address.full} • Prazo confirmado após análise farmacêutica.`,
                            readyIn: "Retirada sem taxa",
                          }}
                          deliveryInfo={{
                            eta: "Caieiras e região",
                            fee: "R$ 12,00 (a confirmar)",
                          }}
                        />

                        {fulfillmentMethod === "delivery" ? (
                          <CepAddressFields
                            value={deliveryAddress}
                            onChange={setDeliveryAddress}
                            required
                          />
                        ) : null}

                        <Textarea
                          label="Observações (opcional)"
                          rows={3}
                          maxLength={300}
                          showCount
                          placeholder="Alergias, preferência de cápsula vegetal, melhor horário para contato..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </FormSection>

                      <Stack
                        direction="row"
                        justify="end"
                        space={2}
                        className="flex-col-reverse gap-2 sm:flex-row"
                      >
                        <Button
                          type="button"
                          variant="tertiary"
                          onClick={() => router.push("/loja")}
                          className="w-full sm:w-auto"
                        >
                          Ver loja
                        </Button>
                        <Button
                          type="submit"
                          size="lg"
                          disabled={submitting}
                          className="w-full sm:w-auto"
                        >
                          <MessageCircle
                            className="size-4"
                            aria-hidden="true"
                          />
                          {submitting
                            ? "Registrando pedido..."
                            : "Confirmar e continuar no WhatsApp"}
                        </Button>
                      </Stack>
                    </Form>
                  )}
                </CardContent>
              </Card>
            </Box>

            {/* Sidebar Info Column */}
            <Stack space={4} className="lg:col-span-4">
              <Card className="border-am-border bg-am-surface-muted">
                <CardContent className="p-6">
                  <Stack space={4}>
                    <Heading level={3} className="text-lg font-semibold">
                      O que acontece depois?
                    </Heading>
                    <Stack space={3}>
                      {[
                        "Registramos sua solicitação na hora com número de protocolo.",
                        "Você abre o WhatsApp oficial e anexa a foto da receita.",
                        "Nossa equipe confirma valor, prazo e entrega.",
                      ].map((step) => (
                        <Stack
                          key={step}
                          direction="row"
                          space={2}
                          align="start"
                          className="flex-nowrap"
                        >
                          <CheckCircle2
                            className="mt-0.5 size-4 shrink-0 text-am-primary"
                            aria-hidden="true"
                          />
                          <Text className="text-sm text-am-muted">{step}</Text>
                        </Stack>
                      ))}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>

              <Card id="unidade" className="border-am-border bg-am-surface">
                <CardContent className="p-6">
                  <Stack space={3}>
                    <Heading level={3} className="text-lg font-semibold">
                      Canais diretos
                    </Heading>
                    <Stack
                      id="endereco"
                      direction="row"
                      space={2}
                      align="start"
                      className="flex-nowrap"
                    >
                      <MapPin
                        className="mt-0.5 size-4 shrink-0 text-am-primary"
                        aria-hidden="true"
                      />
                      <Text className="text-sm text-am-muted">
                        {SITE_CONFIG.address.full}
                      </Text>
                    </Stack>
                    <Stack
                      id="horarios"
                      direction="row"
                      space={2}
                      align="start"
                      className="flex-nowrap"
                    >
                      <Clock
                        className="mt-0.5 size-4 shrink-0 text-am-primary"
                        aria-hidden="true"
                      />
                      <Text className="text-sm text-am-muted">
                        {SITE_CONFIG.hours}
                      </Text>
                    </Stack>
                    <Stack
                      direction="row"
                      space={2}
                      align="center"
                      className="flex-nowrap"
                    >
                      <Phone
                        className="size-4 shrink-0 text-am-primary"
                        aria-hidden="true"
                      />
                      <Text className="text-sm text-am-muted">
                        Fixo: {SITE_CONFIG.phone}
                      </Text>
                    </Stack>
                    <Stack
                      direction="row"
                      space={2}
                      align="center"
                      className="flex-nowrap"
                    >
                      <MessageCircle
                        className="size-4 shrink-0 text-am-primary"
                        aria-hidden="true"
                      />
                      <Text className="text-sm text-am-muted">
                        WhatsApp: {SITE_CONFIG.whatsapp}
                      </Text>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>

              <PharmacyAlert
                type="pharmacist"
                title="Privacidade e segurança"
                description="Seus dados são usados exclusivamente para elaborar seu orçamento farmacêutico, em conformidade com a LGPD."
              />

              <Card className="border-am-border bg-am-surface">
                <CardContent className="p-4">
                  <Stack direction="row" space={2} align="center" className="flex-nowrap">
                    <ShieldCheck
                      className="size-5 shrink-0 text-am-primary"
                      aria-hidden="true"
                    />
                    <Text className="text-xs text-am-muted">
                      CNPJ {SITE_CONFIG.cnpj} • Laboratório licenciado em
                      Caieiras – SP.
                    </Text>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Container>
      </Main>

      <SiteFooter />
    </Box>
  );
}
