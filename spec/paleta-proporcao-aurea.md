# Paleta de Cores — Biotratos (Proporção Áurea)

Data: `2026-12-29`
Origem: cores extraídas diretamente de `web/public/logo-biotratos.png` e distribuídas pela **proporção áurea** (`φ = 1,618`).

## 1. Distribuição pela proporção áurea

Aplicando a divisão áurea sucessiva (`1 / φ ≈ 61,8%`, e os `38,2%` restantes subdivididos em `23,6%` e `14,6%`):

| Faixa áurea | Proporção | Papel na interface | Cores principais |
|---|---|---|---|
| Base neutra quente | **61,8%** | Fundos, cartões, bordas, texto principal e texto secundário (harmonizados com o bronze da cruz) | `#FDFBF9`, `#FFFFFF`, `#F7F1F3`, `#E5DBD4`, `#23181C`, `#5E4B42` |
| Identidade principal | **23,6%** | CTAs primários, links ativos, estados de foco, selos de confiança e ações secundárias | Magenta `#B01050` + Verde Floresta `#0A6638` |
| Acentos luminosos | **14,6%** | Destaques pontuais, badges promocionais, ícones, filetes e detalhes quentes | Verde Limão `#98C11A` + Bronze `#8C6B4A` |

## 2. Cores-âncora extraídas da logo

| Família | Origem na logo | Hex base | Hover / Profundo | Superfície suave |
|---|---|---|---|---|
| **Magenta / Framboesa** | Texto `BIO` e parte superior da cruz | `#B01050` | `#8F0C41` / `#6F0832` | `#FBF0F4` |
| **Verde Floresta** | Subtítulo `FARMÁCIA DE MANIPULAÇÃO` | `#0A6638` | `#074727` | `#EAF5EE` |
| **Verde Limão** | Texto `TRATOS` e base da cruz | `#98C11A` | `#74960D` | `#F4F9E6` |
| **Bronze / Cacau** | Laterais arredondadas da cruz | `#8C6B4A` | `#624A32` | `#F5EFE9` |

## 3. Tokens aplicados no site

- `web/app/globals.css`: variáveis `--am-color-*` do `@opalacorp/ametista` e tokens estendidos `--bt-*` (incluindo `--bt-phi: 1.618`).
- `web/components/providers.tsx`: objeto `BIOTRATOS_THEME_TOKENS` passado ao `AmetistaProvider`.
- `web/app/layout.tsx`: fundo `#fdfbf9` e texto principal `#23181c`.

> **Observação de acessibilidade:** o Magenta `#B01050` e o Verde Floresta `#0A6638` entregam ótimo contraste com texto branco (`#FFFFFF`). O Verde Limão `#98C11A` deve ser usado sempre como acento decorativo ou fundo com texto escuro (`#23181C` ou `#074727`), nunca com texto branco.
