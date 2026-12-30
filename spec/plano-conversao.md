# Plano de Conversão — Biotratos Farmácia de Manipulação

- **Data:** 2026-12-29
- **Lead:** Biotratos (`Caieiras – SP`)

---

## 1. Qualificação e Matriz 0–6

| Critério | Avaliação | Evidência |
|---|---|---|
| Aderência ao ICP | **Alta** | Farmácia de manipulação local com alta recorrência (fórmulas de 30–60 dias), atendimento via WhatsApp e dor clara no canal digital. |
| Necessidade digital | **Site ruim / incompleto** | Domínio próprio existe (`biotratos.com.br`), mas várias categorias aparecem sem produtos cadastrados ou indisponíveis `[fato]`. |
| Decisor acessível | **A confirmar** | Negócio local com WhatsApp direto `(11) 97497-4976` `[fato]`, nome do sócio ainda não confirmado. |
| Capacidade de pagar | **Compatível** | Empresa ativa desde CNPJ `05.492.361/0001-16`, boa reputação local. |

### Pontuação na Matriz 0–6

| Sinal | Pontos | Motivo |
|---|---|---|
| Site próprio existe, porém incompleto/desatualizado | +0 (regra estrita sem-site) | Tem domínio próprio (`site-ruim`) |
| Nota ≥ 4,2 com ≥ 50 avaliações | +1 (parcial: nota ~4,8 com ~44–45 avaliações; ≥ 3,8 garante +1) | Nota 4,8 no Google Maps |
| Telefone com WhatsApp válido (11 dígitos, 9 na 11ª posição) | +1 | `(11) 97497-4976` |
| **Total Matriz 0–6** | **2–3 (P2)** | **Veredito: GO** (lead já tem e-commerce quebrado, dor explícita e protótipo pronto gera conversão imediata) |

> **Veredito:** **GO** — Abordar com demonstração navegável do novo e-commerce recriado para a Biotratos.

---

## 2. Oferta e Preço

- **Oferta em 1 frase:** Recriamos o e-commerce da Biotratos com catálogo completo das 9 linhas, envio guiado de receitas e pedido direto para retirada na Av. Quatorze de Dezembro ou entrega, sem mensalidade de plataforma engessada.
- **Faixa de ticket recomendada:** **R$ 3.500,00** (dentro da faixa `R$ 1.500–3.500` / entrada de `R$ 3.500–6.000` da Opala para e-commerce + banco MongoDB).
- **Condição sugerida:** 50% na aprovação + 50% na publicação no domínio `biotratos.com.br`.
- **Justificativa de ROI:** Com ticket médio estimado de R$ 120–180 em manipulados/dermocosméticos (`[hipótese]`), recuperar 20 a 30 pedidos/mês perdidos nas categorias vazias do site atual paga o projeto no primeiro mês.

---

## 3. Abordagem e Cadência (WhatsApp)

- **Canal:** WhatsApp `(11) 97497-4976`
- **1ª mensagem (D0 — ≤ 300 caracteres):**
  > Olá! Tudo bem? Vi que a Biotratos tem 4,8 estrelas aqui em Caieiras, mas algumas categorias do site estão aparecendo sem produtos. Montei um protótipo rápido do novo e-commerce de vocês com catálogo e pedido no WhatsApp. Posso te mandar o link para dar uma olhada? Se não fizer sentido agora, sem problema.

### Cadência D0 / D1 / D3 / D7

| Dia | Canal | Ação |
|---|---|---|
| **D0** | WhatsApp | Enviar mensagem curta + pedir permissão para mandar o link da prévia. |
| **D1** | WhatsApp | Se não respondeu, enviar print/link direto da home da Biotratos recriada (destacando Cabelo, Rosto e Envio de Receita). |
| **D3** | Ligação / WhatsApp | Toque rápido no `(11) 4442-4976` ou áudio curto de 20s perguntando quem cuida do site hoje. |
| **D7** | WhatsApp | Encerramento educado com saída fácil ("Fico à disposição se quiserem atualizar o catálogo este trimestre"). |

---

## 4. Objeções prováveis e respostas

1. **"Já temos site."**
   → "Sim, eu vi o `biotratos.com.br`! O ponto é que hoje várias categorias como Cabelo aparecem sem produtos disponíveis no catálogo, e o cliente acaba desistindo antes de chamar no WhatsApp. A proposta é justamente destravar essas vendas mantendo o mesmo domínio."
2. **"Não temos tempo para cadastrar tudo."**
   → "Nós já estruturamos as 9 linhas principais da Biotratos no novo catálogo e deixamos o fluxo preparado tanto para itens prontos quanto para orçamento rápido de receita no WhatsApp."
3. **"Quanto custa manter?"**
   → "O projeto tem valor fechado de implantação (R$ 3.500) e hospedagem enxuta, sem comissão por venda como acontece em marketplaces."

---

## 5. Agenda da call de diagnóstico (30 min)

1. Confirmar decisor e fluxo atual de orçamentos no WhatsApp (5 min).
2. Navegar juntos no protótipo do e-commerce Biotratos (10 min).
3. Validar top 15–20 produtos de maior saída + regras de receita e entrega (10 min).
4. Alinhar prazo de publicação e fechamento (5 min).

---

## 6. Próximos 3 passos

| # | Ação | Responsável | Prazo |
|---|---|---|---|
| 1 | Subir prévia funcional em `projects/biotratos/web` e testar localmente | Opala | D0 |
| 2 | Enviar primeira abordagem consultiva no WhatsApp `(11) 97497-4976` | Comercial Opala | D1 |
| 3 | Registrar resposta no Opala CRM (`payload-crm.json`) e agendar call de 30 min | Comercial Opala | D1–D3 |
