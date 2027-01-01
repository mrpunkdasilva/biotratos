"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  Container,
  Form,
  Heading,
  Input,
  Main,
  Stack,
  Tabs,
  Text,
  useToast,
} from "@opalacorp/ametista";
import { Lock, LogIn, Mail, User, UserPlus } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function BiotratosLoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const toast = useToast();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regError, setRegError] = useState<string | null>(null);
  const [regSubmitting, setRegSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoginError(null);
    setLoginSubmitting(true);

    const result = await auth.login(loginEmail, loginPassword);
    setLoginSubmitting(false);

    if (!result.ok) {
      setLoginError(result.error ?? "E-mail ou senha inválidos.");
      return;
    }

    toast.toast({
      message: "Login realizado com sucesso!",
      tone: "success",
    });
    router.push("/loja");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setRegError(null);
    setRegSubmitting(true);

    const result = await auth.register(regName, regEmail, regPassword);
    setRegSubmitting(false);

    if (!result.ok) {
      setRegError(result.error ?? "Não foi possível criar a conta.");
      return;
    }

    toast.toast({
      message: "Conta criada com sucesso! Bem-vindo à Biotratos.",
      tone: "success",
    });
    router.push("/loja");
  };

  return (
    <Box className="flex min-h-dvh flex-col overflow-x-clip bg-am-background text-am-foreground">
      <SiteHeader />

      <Main className="flex flex-1 items-center py-10 sm:py-16">
        <Container
          maxWidth="full"
          className="mx-auto max-w-lg px-4 sm:px-6"
        >
          <Stack space={6}>
            <Breadcrumb
              label="Navegação da conta"
              variant="slash"
              items={[
                { id: "home", label: "Início", href: "/" },
                { id: "login", label: "Minha Conta", current: true },
              ]}
            />

            <Stack space={2} align="center" className="text-center">
              <Badge tone="primary" appearance="soft">
                Acesso Biotratos
              </Badge>
              <Heading
                level={1}
                className="text-3xl font-bold tracking-tight"
              >
                Acesse sua conta
              </Heading>
              <Text className="text-sm text-am-muted">
                Entre ou crie seu cadastro rápido para agilizar seus pedidos.
              </Text>
            </Stack>

            <Card className="border-am-border bg-am-surface shadow-sm">
              <CardContent className="p-5 sm:p-8">
                {auth?.user ? (
                  <Stack space={4} align="center" className="text-center">
                    <Alert
                      tone="success"
                      title={`Você já está conectado como ${auth.user.name}`}
                    >
                      {auth.user.email}
                    </Alert>
                    <Stack
                      direction="row"
                      justify="center"
                      space={3}
                      wrap
                      className="w-full"
                    >
                      <Button onClick={() => router.push("/loja")}>
                        Ir para a loja
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={async () => {
                          await auth.logout();
                          toast.toast({
                            message: "Você saiu da sua conta.",
                            tone: "default",
                          });
                        }}
                      >
                        Sair da conta
                      </Button>
                    </Stack>
                  </Stack>
                ) : (
                  <Tabs
                    label="Opções de acesso"
                    defaultValue="entrar"
                    items={[
                      {
                        value: "entrar",
                        label: "Entrar",
                        content: (
                          <Form
                            onSubmit={handleLogin}
                            layout="stack"
                            spacing="md"
                            fullWidth
                            className="pt-4"
                          >
                            {loginError ? (
                              <Alert tone="danger" title={loginError} />
                            ) : null}

                            <Input
                              label="E-mail"
                              type="email"
                              required
                              size="lg"
                              variant="filled"
                              placeholder="voce@exemplo.com"
                              prefix={
                                <Mail
                                  className="size-4 text-am-muted"
                                  aria-hidden="true"
                                />
                              }
                              value={loginEmail}
                              onChange={(e) => setLoginEmail(e.target.value)}
                            />

                            <Input
                              label="Senha"
                              type="password"
                              required
                              size="lg"
                              variant="filled"
                              placeholder="Sua senha"
                              prefix={
                                <Lock
                                  className="size-4 text-am-muted"
                                  aria-hidden="true"
                                />
                              }
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                            />

                            <Button
                              type="submit"
                              size="lg"
                              disabled={loginSubmitting}
                              className="mt-2 w-full"
                            >
                              <LogIn className="size-4" aria-hidden="true" />
                              {loginSubmitting ? "Entrando..." : "Entrar"}
                            </Button>
                          </Form>
                        ),
                      },
                      {
                        value: "cadastro",
                        label: "Criar conta",
                        content: (
                          <Form
                            onSubmit={handleRegister}
                            layout="stack"
                            spacing="md"
                            fullWidth
                            className="pt-4"
                          >
                            {regError ? (
                              <Alert tone="danger" title={regError} />
                            ) : null}

                            <Input
                              label="Nome completo"
                              required
                              size="lg"
                              variant="filled"
                              placeholder="Ex.: Maria Silva"
                              prefix={
                                <User
                                  className="size-4 text-am-muted"
                                  aria-hidden="true"
                                />
                              }
                              value={regName}
                              onChange={(e) => setRegName(e.target.value)}
                            />

                            <Input
                              label="E-mail"
                              type="email"
                              required
                              size="lg"
                              variant="filled"
                              placeholder="voce@exemplo.com"
                              prefix={
                                <Mail
                                  className="size-4 text-am-muted"
                                  aria-hidden="true"
                                />
                              }
                              value={regEmail}
                              onChange={(e) => setRegEmail(e.target.value)}
                            />

                            <Input
                              label="Senha"
                              type="password"
                              required
                              minLength={6}
                              size="lg"
                              variant="filled"
                              placeholder="Mínimo de 6 caracteres"
                              hint="Use pelo menos 6 caracteres."
                              prefix={
                                <Lock
                                  className="size-4 text-am-muted"
                                  aria-hidden="true"
                                />
                              }
                              value={regPassword}
                              onChange={(e) => setRegPassword(e.target.value)}
                            />

                            <Button
                              type="submit"
                              size="lg"
                              disabled={regSubmitting}
                              className="mt-2 w-full"
                            >
                              <UserPlus
                                className="size-4"
                                aria-hidden="true"
                              />
                              {regSubmitting
                                ? "Criando conta..."
                                : "Criar conta"}
                            </Button>
                          </Form>
                        ),
                      },
                    ]}
                  />
                )}
              </CardContent>
            </Card>
          </Stack>
        </Container>
      </Main>

      <SiteFooter />
    </Box>
  );
}
