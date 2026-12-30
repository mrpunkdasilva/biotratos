# 4P de Engenharia de Software — Biotratos Farmácia de Manipulação

- **Lead:** Biotratos (`Bioquimic Indústria e Comércio de Cosméticos Ltda.`)
- **Praça:** Caieiras – SP (`Av. Quatorze de Dezembro, 226`)
- **Data:** 2026-12-29
- **Regra:** Um MVP por proposta, alinhado ao ticket oficial da Opala (`R$ 500–6.000`).

---

## P1 — Produto (O que construir)

### Visão do MVP
Recriar o e-commerce da **Biotratos** com vitrine rápida, catálogo organizado pelas 9 linhas da farmácia, carrinho persistente, checkout híbrido (pedido direto para linha pronta/manipulados sem retenção + envio guiado de receita para fórmulas sob prescrição via WhatsApp/MongoDB) e painel administrativo leve para manter preços e estoque sincronizados — eliminando o problema atual de categorias vazias no site legado.

### Objetivos de negócio e indicadores

| Objetivo | Indicador | Meta inicial (90 dias) `[hipótese]` |
|---|---|---|
| Eliminar perda de tráfego por categorias sem produtos | Taxa de páginas de categoria com ≥ 4 produtos ativos | 100% das 9 categorias populadas |
| Reduzir atrito no orçamento de manipulados | Pedidos e receitas iniciados pelo fluxo web | ≥ 30 solicitações/mês |
| Aumentar ticket médio por combinação de linhas | Itens médios por carrinho | ≥ 1,8 itens/pedido |
| Melhorar experiência mobile local | Lighthouse Performance & Accessibility (mobile) | ≥ 90 |

### Histórias de usuário priorizadas

| ID | Prioridade | História |
|---|---|---|
| `US-01` | Must | Como cliente, quero filtrar produtos por categoria (Cabelo, Rosto, Imunidade, etc.) e buscar por nome/ativo para encontrar o que preciso em segundos. |
| `US-02` | Must | Como cliente, quero visualizar detalhes do produto (apresentação, posologia, necessidade de receita e preço) antes de adicionar ao carrinho. |
| `US-03` | Must | Como cliente, quero adicionar/remover itens no carrinho lateral (drawer), ajustar quantidades e ver o subtotal atualizado. |
| `US-04` | Must | Como cliente, quero escolher entre retirada na loja (Caieiras Centro) ou entrega local e finalizar o pedido com confirmação registrada no banco e resumo para WhatsApp. |
| `US-05` | Should | Como cliente com receita médica, quero informar meu pedido manipulado e enviar os dados da receita no fluxo de orçamento sem sair da página. |
| `US-06` | Could | Como gestor da Biotratos, quero consultar os pedidos e orçamentos gravados no MongoDB e atualizar disponibilidade/preço do catálogo via API. |

### Escopo fora do MVP (Fase 2+)
- Integração direta com gateway de pagamento bancário com split ou emissão automática de NF-e.
- Integração bidirecional com ERP magistral (Fórmula Certa / similar).
- Área logada complexa com histórico médico sensível (LGPD).

---

## P2 — Processo (Como construir)

- **Ciclo:** Sprints curtas de 1 semana (Entrega MVP em 2 semanas).
- **Fluxo de trabalho:**
  1. Spec e modelagem de dados (`Product`, `Order`, `PrescriptionQuote`).
  2. Infraestrutura local reproduzível (`docker-compose.yml` com MongoDB 7 + seed automático).
  3. Camada de dados (`mongodb` driver oficial no Next.js App Router + Route Handlers REST).
  4. Interface com Design System `@opalacorp/ametista` (componentes de e-commerce e farmácia acessíveis).
  5. Verificação automatizada (`typecheck`, `vitest`, `next build`, teste de API com MongoDB).

---

## P3 — Pessoas (Quem opera e quem usa)

| Papel | Responsabilidade |
|---|---|
| **Opala Consultoria** | Arquitetura, UI com Ametista, backend Next.js + MongoDB, Docker e deploy |
| **Decisor Biotratos** `[a confirmar]` | Validação de catálogo inicial, preços, regras de entrega e receitas |
| **Atendimento / Farmacêutico** | Recebe pedidos/receitas no WhatsApp `(11) 97497-4976` e confere retenção de receita quando aplicável |
| **Cliente final** | Compra produtos de linha pronta e envia solicitações de manipulação |

---

## P4 — Projeto (Arquitetura, NFRs, Fases e Riscos)

### Stack técnica
- **Frontend & BFF:** Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **Design System:** `@opalacorp/ametista` (seções de e-commerce e farmácia, tokens customizados da Biotratos)
- **Banco de Dados:** MongoDB 7 via driver oficial `mongodb`
- **Ambiente local:** Docker Compose (`mongo:7` com volume persistente e healthcheck)
- **Testes:** Vitest + Testing Library + TypeScript strict

### Requisitos Não Funcionais (NFRs)

| ID | Categoria | Requisito |
|---|---|---|
| `NF-01` | LGPD & Privacidade | Coletar apenas nome, telefone/WhatsApp, endereço de entrega quando aplicável e observação; não armazenar imagem de receita ou CPF/dados clínicos sensíveis sem termo explícito. |
| `NF-02` | Acessibilidade | Contraste mínimo WCAG AA, navegação por teclado em drawers/modais e labels semânticos via `@opalacorp/ametista`. |
| `NF-03` | Segurança | Headers de segurança no `next.config.ts` (`nosniff`, `DENY`, `Referrer-Policy`), validação de payload nas rotas `/api/*` e zero segredos versionados. |
| `NF-04` | Portabilidade | Subida completa do banco em 1 comando (`docker compose up -d`) e seed idempotente. |
| `NF-05` | Conformidade Sanitária | Produtos manipulados sujeitos à prescrição exibem selo informativo explícito ("Sob prescrição / orientação farmacêutica") sem prometer cura ou resultado garantido. |

### Fases de entrega

| Fase | Escopo | Prazo estimado |
|---|---|---|
| **Fase 1 — MVP Vitrine + Pedido + MongoDB** | Catálogo completo das 9 linhas, busca/filtros, carrinho, checkout retirada/entrega, persistência em MongoDB e handoff WhatsApp | 7–10 dias |
| **Fase 2 — Gestão & Pagamento** | Painel admin autenticado para CRUD de produtos/preços e integração Pix/link de pagamento | +7 dias (opcional) |

### Riscos e mitigação

| ID | Risco | Probabilidade | Mitigação |
|---|---|---|---|
| `R1` | Catálogo inicial sem preços públicos no site atual | Alta | Subir MVP com preços de referência editáveis e opção "Consultar / Orçar fórmula" para manipulados sob receita. |
| `R2` | Venda indevida de item tarjado sem conferência | Média | Bloquear checkout direto em itens marcados como `requiresPrescription` e exigir conferência farmacêutica no atendimento. |
| `R3` | Concorrente local (SyntoFórmula) na mesma avenida | Média | Destacar prova social (4,8 estrelas), atendimento farmacêutico e retirada rápida no Centro. |
