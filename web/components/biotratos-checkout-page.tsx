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
  Divider,
  EmptyState,
  Form,
  FormSection,
  Grid,
  Heading,
  IconButton,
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
  useCart,
  useToast,
  type FulfillmentMethod,
} from "@opalacorp/ametista";
import {
  ArrowLeft,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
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
import { formatBrl } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site-config";

export function BiotratosCheckoutPage() {
  const router = useRouter();
  const cart = useCart();
  const toast = useToast();

  const [fulfillmentMethod, setFulfillmentMethod] =
    useState<FulfillmentMethod>("pickup");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] =
    useState<CepAddressValue>(EMPTY_ADDRESS);
  const [orderNotes, setOrderNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState<{
    orderNumber: string;
    total: number;
    whatsappUrl: string;
  } | null>(null);

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const deliveryFee = fulfillmentMethod === "delivery" ? 12 : 0;
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || items.length === 0) return;

    if (!customerName.trim() || !customerPhone.trim()) {
      toast.toast({
        message: "Informe seu nome e WhatsApp para concluir o pedido.",
        tone: "warning",
      });
      return;
    }

    if (
      fulfillmentMethod === "delivery" &&
      (!deliveryAddress.street.trim() || !deliveryAddress.number.trim())
    ) {
      toast.toast({
        message: "Informe o CEP/endereço e o número para entrega.",
        tone: "warning",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          fulfillmentMethod,
          deliveryAddress:
            fulfillmentMethod === "delivery"
              ? formatFullAddress(deliveryAddress)
              : undefined,
          requiresPrescription: false,
          prescriptionNotes: orderNotes || undefined,
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            price: Number(item.price),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.toast({
          message: data.error || "Não foi possível registrar o pedido.",
          tone: "warning",
        });
        return;
      }

      setOrderResult({
        orderNumber: data.order.orderNumber,
        total: data.order.total,
        whatsappUrl: data.whatsappUrl,
      });
      trackEvent("order_created", {
        orderNumber: data.order.orderNumber,
        fulfillmentMethod,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        total: Number(data.order.total),
      });
      cart.clearCart();
      toast.toast({
        message: `Pedido ${data.order.orderNumber} registrado com sucesso!`,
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
          aria-label="Cabeçalho de finalização do pedido"
          className="border-b border-am-border bg-am-surface-muted py-10"
        >
          <Container
            maxWidth="full"
            className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10"
          >
            <Stack space={4}>
              <Breadcrumb
                label="Navegação do checkout"
                variant="slash"
                items={[
                  { id: "home", label: "Início", href: "/" },
                  { id: "loja", label: "Loja Online", href: "/loja" },
                  { id: "checkout", label: "Finalizar Pedido", current: true },
                ]}
              />
              <Stack space={2} className="max-w-2xl">
                <Heading
                  level={1}
                  className="text-3xl font-bold tracking-tight sm:text-4xl"
                >
                  Finalizar pedido
                </Heading>
                <Text className="text-am-muted">
                  Registramos seu pedido na hora e direcionamos para o WhatsApp
                  oficial da Biotratos para confirmar pagamento e entrega.
                </Text>
              </Stack>
            </Stack>
          </Container>
        </Region>

        <Container
          maxWidth="full"
          className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10"
        >
          {orderResult ? (
            <Card className="mx-auto max-w-2xl border-am-border bg-am-surface shadow-sm">
              <CardContent className="p-6 sm:p-8">
                <Stack space={6}>
                  <PharmacyAlert
                    type="pharmacist"
                    title={`Pedido ${orderResult.orderNumber} registrado com sucesso!`}
                    description={`Total estimado: ${formatBrl(orderResult.total)}. Clique abaixo para enviar o resumo direto no WhatsApp da Biotratos e combinar pagamento e entrega.`}
                  />
                  <Inline space={3} wrap>
                    <Button
                      size="lg"
                      onClick={() => {
                        trackEvent("whatsapp_click", {
                          source: "checkout_success",
                          orderNumber: orderResult.orderNumber,
                        });
                        window.open(
                          orderResult.whatsappUrl,
                          "_blank",
                          "noopener,noreferrer",
                        );
                      }}
                    >
                      <MessageCircle className="size-4" aria-hidden="true" />
                      Enviar pedido no WhatsApp
                    </Button>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => router.push("/loja")}
                    >
                      Continuar na loja
                    </Button>
                  </Inline>
                </Stack>
              </CardContent>
            </Card>
          ) : items.length === 0 ? (
            <Card className="mx-auto max-w-2xl border-am-border bg-am-surface">
              <CardContent className="p-8">
                <EmptyState
                  icon={
                    <ShoppingBag
                      className="size-8 text-am-muted"
                      aria-hidden="true"
                    />
                  }
                  title="Sua sacola está vazia"
                  description="Adicione produtos na loja online para finalizar seu pedido ou envie sua receita para orçamento."
                  action={
                    <Inline space={3} wrap>
                      <Button onClick={() => router.push("/loja")}>
                        Ir para a loja online
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => router.push("/receita")}
                      >
                        Enviar receita
                      </Button>
                    </Inline>
                  }
                />
              </CardContent>
            </Card>
          ) : (
            <Grid
              columns={{ mobile: 1, desktop: 12 }}
              space={8}
              className="items-start"
            >
              {/* Form Column */}
              <Box className="lg:col-span-7">
                <Card className="border-am-border bg-am-surface shadow-sm">
                  <CardContent className="p-4 sm:p-6 lg:p-8">
                    <Form
                      onSubmit={handleSubmit}
                      layout="stack"
                      spacing="lg"
                      fullWidth
                    >
                      <FormSection
                        title="1. Como você prefere receber?"
                        description="Retire gratuitamente no Centro de Caieiras ou escolha entrega local."
                        variant="plain"
                        columns={1}
                      >
                        <PickupVsDeliverySelector
                          value={fulfillmentMethod}
                          onChange={setFulfillmentMethod}
                          pickupInfo={{
                            storeName: "Biotratos — Centro de Caieiras",
                            address: SITE_CONFIG.address.full,
                            readyIn: "Retirada sem taxa",
                          }}
                          deliveryInfo={{
                            eta: "Mesmo dia em Caieiras e região",
                            fee: "R$ 12,00",
                          }}
                        />

                        {fulfillmentMethod === "delivery" ? (
                          <CepAddressFields
                            value={deliveryAddress}
                            onChange={setDeliveryAddress}
                            required
                          />
                        ) : null}
                      </FormSection>

                      <Divider />

                      <FormSection
                        title="2. Seus dados de contato"
                        description="Usados para registrar o pedido e enviar a confirmação no WhatsApp."
                        variant="plain"
                        columns={2}
                      >
                        <Input
                          label="Seu nome"
                          required
                          size="lg"
                          variant="filled"
                          placeholder="Ex.: Maria Silva"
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
                          value={customerPhone}
                          onValueChange={(masked) => setCustomerPhone(masked)}
                        />
                      </FormSection>

                      <Textarea
                        label="Observações (opcional)"
                        rows={3}
                        maxLength={300}
                        showCount
                        placeholder="Alguma orientação para o farmacêutico ou entrega?"
                        value={orderNotes}
                        onChange={(e) => setOrderNotes(e.target.value)}
                      />

                      <Stack
                        direction="row"
                        justify="between"
                        align="center"
                        wrap
                        className="flex-col-reverse gap-3 pt-2 sm:flex-row"
                      >
                        <Button
                          type="button"
                          variant="tertiary"
                          onClick={() => router.push("/loja")}
                          className="w-full sm:w-auto"
                        >
                          <ArrowLeft className="size-4" aria-hidden="true" />
                          Voltar para a loja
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
                            : "Confirmar e ir para o WhatsApp"}
                        </Button>
                      </Stack>
                    </Form>
                  </CardContent>
                </Card>
              </Box>

              {/* Order Summary Column */}
              <Stack space={4} className="lg:sticky lg:top-24 lg:col-span-5">
                <Card className="border-am-border bg-am-surface shadow-sm">
                  <CardContent className="p-6">
                    <Stack space={4}>
                      <Stack
                        direction="row"
                        justify="between"
                        align="center"
                        space={2}
                        className="flex-nowrap"
                      >
                        <Heading level={2} className="text-lg font-semibold">
                          Resumo da sacola
                        </Heading>
                        <Badge tone="neutral" appearance="soft">
                          {cart?.totalCount ?? 0}{" "}
                          {(cart?.totalCount ?? 0) === 1 ? "item" : "itens"}
                        </Badge>
                      </Stack>

                      <Divider />

                      <Stack space={3}>
                        {items.map((item) => (
                          <Stack
                            key={item.id}
                            direction="row"
                            justify="between"
                            align="start"
                            space={3}
                            className="flex-nowrap"
                          >
                            <Stack space={0} className="min-w-0 flex-1">
                              <Text className="text-sm font-medium text-am-foreground">
                                {item.name}
                              </Text>
                              {item.subtitle ? (
                                <Text className="text-xs text-am-muted">
                                  {item.subtitle}
                                </Text>
                              ) : null}
                              <Inline space={1} align="center" className="pt-2">
                                <IconButton
                                  label={`Diminuir quantidade de ${item.name}`}
                                  size="sm"
                                  variant="secondary"
                                  icon={<Minus className="size-3.5" />}
                                  onClick={() =>
                                    cart?.updateQuantity(
                                      item.id,
                                      item.quantity - 1,
                                    )
                                  }
                                />
                                <Text className="w-7 text-center text-sm font-medium">
                                  {item.quantity}
                                </Text>
                                <IconButton
                                  label={`Aumentar quantidade de ${item.name}`}
                                  size="sm"
                                  variant="secondary"
                                  icon={<Plus className="size-3.5" />}
                                  onClick={() =>
                                    cart?.updateQuantity(
                                      item.id,
                                      item.quantity + 1,
                                    )
                                  }
                                />
                                <IconButton
                                  label={`Remover ${item.name}`}
                                  size="sm"
                                  variant="tertiary"
                                  icon={<Trash2 className="size-3.5" />}
                                  onClick={() => cart?.removeItem(item.id)}
                                />
                              </Inline>
                            </Stack>
                            <Text className="shrink-0 text-sm font-semibold text-am-primary">
                              {formatBrl(item.price * item.quantity)}
                            </Text>
                          </Stack>
                        ))}
                      </Stack>

                      <Divider />

                      <Stack space={2}>
                        <Stack
                          direction="row"
                          justify="between"
                          align="center"
                          className="flex-nowrap"
                        >
                          <Text className="text-sm text-am-muted">Subtotal</Text>
                          <Text className="text-sm font-medium">
                            {formatBrl(subtotal)}
                          </Text>
                        </Stack>
                        <Stack
                          direction="row"
                          justify="between"
                          align="center"
                          className="flex-nowrap"
                        >
                          <Text className="text-sm text-am-muted">
                            {fulfillmentMethod === "pickup"
                              ? "Retirada na loja"
                              : "Entrega local"}
                          </Text>
                          <Text className="text-sm font-medium">
                            {deliveryFee === 0
                              ? "Grátis"
                              : formatBrl(deliveryFee)}
                          </Text>
                        </Stack>
                        <Divider />
                        <Stack
                          direction="row"
                          justify="between"
                          align="center"
                          className="flex-nowrap"
                        >
                          <Text className="text-base font-semibold">
                            Total estimado
                          </Text>
                          <Text className="text-xl font-bold text-am-primary">
                            {formatBrl(total)}
                          </Text>
                        </Stack>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>

                <Card className="border-am-border bg-am-surface-muted">
                  <CardContent className="p-4">
                    <Stack
                      direction="row"
                      space={2}
                      align="start"
                      className="flex-nowrap"
                    >
                      <ShieldCheck
                        className="mt-0.5 size-5 shrink-0 text-am-primary"
                        aria-hidden="true"
                      />
                      <Text className="text-xs text-am-muted">
                        Sem cobrança antecipada neste site. Você combina Pix,
                        cartão ou pagamento na retirada/entrega diretamente no
                        WhatsApp oficial da Biotratos.
                      </Text>
                    </Stack>
                  </CardContent>
                </Card>
              </Stack>
            </Grid>
          )}
        </Container>
      </Main>

      <SiteFooter />
    </Box>
  );
}
