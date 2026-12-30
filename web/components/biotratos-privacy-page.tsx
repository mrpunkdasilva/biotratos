"use client";

import {
  Badge,
  Box,
  Breadcrumb,
  Container,
  Divider,
  Heading,
  Link,
  List,
  ListItem,
  Main,
  Region,
  Span,
  Stack,
  Text,
} from "@opalacorp/ametista";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SITE_CONFIG } from "@/lib/site-config";

export function BiotratosPrivacyPage() {
  return (
    <Box className="flex min-h-dvh flex-col overflow-x-clip bg-am-background text-am-foreground">
      <SiteHeader />

      <Main className="flex-1">
        <Container
          maxWidth="full"
          className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8"
        >
          <Stack space={8}>
            <Breadcrumb
              label="Navegação estrutural"
              variant="slash"
              items={[
                { id: "home", label: "Início", href: "/" },
                {
                  id: "privacidade",
                  label: "Política de Privacidade",
                  current: true,
                },
              ]}
            />

            <Stack space={3}>
              <Box>
                <Badge tone="success" appearance="soft">
                  Transparência &amp; LGPD
                </Badge>
              </Box>
              <Heading
                level={1}
                className="text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Política de Privacidade
              </Heading>
              <Text className="text-sm text-am-muted">
                {SITE_CONFIG.legalName} — CNPJ {SITE_CONFIG.cnpj} •{" "}
                {SITE_CONFIG.address.full}
              </Text>
              <Divider />
            </Stack>

            <Stack space={8} className="text-base leading-relaxed">
              <Region aria-label="Quais dados coletamos">
                <Stack space={3}>
                  <Heading level={2} className="text-xl font-semibold">
                    1. Quais dados coletamos
                  </Heading>
                  <Text className="text-am-muted">
                    Coletamos apenas o mínimo necessário para registrar seu
                    pedido de produtos da linha pronta ou encaminhar sua
                    solicitação de orçamento farmacêutico:
                  </Text>
                  <List className="list-disc space-y-1 pl-6 text-am-muted">
                    <ListItem>
                      <Span className="font-semibold text-am-foreground">
                        Pedidos na loja:
                      </Span>{" "}
                      nome, número de WhatsApp, modalidade (retirada ou
                      entrega), endereço completo (apenas em caso de entrega),
                      itens selecionados e observações opcionais.
                    </ListItem>
                    <ListItem>
                      <Span className="font-semibold text-am-foreground">
                        Orçamento de receitas:
                      </Span>{" "}
                      nome, WhatsApp, e-mail opcional, resumo textual dos itens
                      desejados, modalidade de recebimento e observações
                      opcionais.
                    </ListItem>
                  </List>
                </Stack>
              </Region>

              <Region aria-label="Fotos de receita e dados sensíveis">
                <Stack space={3}>
                  <Heading level={2} className="text-xl font-semibold">
                    2. Fotos de receita e dados sensíveis
                  </Heading>
                  <Text className="text-am-muted">
                    <Span className="font-semibold text-am-foreground">
                      Não armazenamos imagens de receitas médicas
                    </Span>{" "}
                    nem prontuários neste site. Quando você solicita um
                    orçamento, geramos apenas um número de protocolo e
                    direcionamos o envio da foto diretamente para o WhatsApp
                    oficial da {SITE_CONFIG.brandName} ({SITE_CONFIG.whatsapp}),
                    onde a análise é feita exclusivamente pela equipe
                    farmacêutica.
                  </Text>
                </Stack>
              </Region>

              <Region aria-label="Finalidade e base legal">
                <Stack space={3}>
                  <Heading level={2} className="text-xl font-semibold">
                    3. Finalidade e base legal
                  </Heading>
                  <Text className="text-am-muted">
                    Os dados são tratados conforme a Lei Geral de Proteção de
                    Dados (Lei nº 13.709/2018) exclusivamente para:
                  </Text>
                  <List className="list-disc space-y-1 pl-6 text-am-muted">
                    <ListItem>
                      elaboração de orçamentos solicitados por você;
                    </ListItem>
                    <ListItem>
                      confirmação, preparação, retirada ou entrega dos pedidos;
                    </ListItem>
                    <ListItem>
                      cumprimento de obrigações legais e sanitárias aplicáveis a
                      farmácias de manipulação.
                    </ListItem>
                  </List>
                  <Text className="text-am-muted">
                    Não vendemos nem compartilhamos seus dados com terceiros
                    para fins publicitários.
                  </Text>
                </Stack>
              </Region>

              <Region aria-label="Serviços de terceiros utilizados">
                <Stack space={3}>
                  <Heading level={2} className="text-xl font-semibold">
                    4. Serviços de terceiros utilizados
                  </Heading>
                  <List className="list-disc space-y-1 pl-6 text-am-muted">
                    <ListItem>
                      <Span className="font-semibold text-am-foreground">
                        Consulta de CEP (ViaCEP):
                      </Span>{" "}
                      apenas os 8 dígitos do CEP informado são consultados para
                      autocompletar o endereço de entrega.
                    </ListItem>
                    <ListItem>
                      <Span className="font-semibold text-am-foreground">
                        WhatsApp:
                      </Span>{" "}
                      o atendimento e o envio opcional de fotos de receita
                      ocorrem diretamente no WhatsApp oficial, sujeitos também
                      às políticas da plataforma.
                    </ListItem>
                  </List>
                </Stack>
              </Region>

              <Region aria-label="Segurança e retenção">
                <Stack space={3}>
                  <Heading level={2} className="text-xl font-semibold">
                    5. Segurança e retenção
                  </Heading>
                  <Text className="text-am-muted">
                    Adotamos boas práticas técnicas de proteção, como acesso
                    administrativo autenticado para consulta de pedidos,
                    validação de dados no servidor e comunicação protegida. Os
                    registros de pedido e orçamento são mantidos apenas pelo
                    tempo necessário para o atendimento e para obrigações legais
                    e fiscais aplicáveis.
                  </Text>
                </Stack>
              </Region>

              <Region aria-label="Seus direitos como titular">
                <Stack space={3}>
                  <Heading level={2} className="text-xl font-semibold">
                    6. Seus direitos como titular
                  </Heading>
                  <Text className="text-am-muted">
                    Nos termos do art. 18 da LGPD, você pode solicitar a
                    confirmação do tratamento, acesso, correção, anonimização ou
                    exclusão dos seus dados pessoais (quando não houver
                    obrigação legal de retenção) pelos canais oficiais da{" "}
                    {SITE_CONFIG.brandName}:
                  </Text>
                  <List className="list-disc space-y-1 pl-6 text-am-muted">
                    <ListItem>
                      E-mail:{" "}
                      <Link
                        href={`mailto:${SITE_CONFIG.email}`}
                        variant="primary"
                        underline="hover"
                      >
                        {SITE_CONFIG.email}
                      </Link>
                    </ListItem>
                    <ListItem>Telefone: {SITE_CONFIG.phone}</ListItem>
                    <ListItem>WhatsApp: {SITE_CONFIG.whatsapp}</ListItem>
                    <ListItem>
                      Atendimento presencial: {SITE_CONFIG.address.full}
                    </ListItem>
                  </List>
                </Stack>
              </Region>

              <Box className="pt-2">
                <Link
                  href="/receita"
                  variant="primary"
                  underline="always"
                  size="md"
                  className="font-semibold"
                >
                  Ir para envio de receita
                </Link>
              </Box>
            </Stack>
          </Stack>
        </Container>
      </Main>

      <SiteFooter />
    </Box>
  );
}
