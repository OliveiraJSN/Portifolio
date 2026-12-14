# Design do portfólio — parecer e especificação (T-1)

Fonte: `Identidade Visual.pdf` (guia "João Oliveira (@OliveiraJSN)", 2 páginas, gerado com Gemini; autoria do João). O PDF é uma impressão de chat em vetor: contém **texto, sem arquivo de logo**. Valores de hex foram lidos do texto renderizado; confirmar com o João [SUPOSIÇÃO: leitura correta dos hex].

## 1. Parecer

**Resumo da identidade:** conceito "Inteligência Silenciosa" (analítico, lógico, "advogado do diabo"; foco em automação, fluxos e bancos de dados com calma). Monograma **JSN** em espaço negativo, avatar em círculo. Duas paletas (claro "Clínico Clean", escuro "Noturno Orgânico") com acento verde. Tipografia Plus Jakarta Sans (títulos), Inter (texto), JetBrains Mono (tags/código). Layout em grades de 1px, tecnologias em *badges*. Bio padrão: "Sistemas, Automação & Engenharia de Dados".

**Pontos fortes**
- Conceito claro e coerente com o público (recrutadores, times técnicos).
- Paleta curta, sóbria, com modo claro e escuro já pensados.
- Fontes todas com licença livre (SIL OFL) e boa legibilidade.
- Grade fina + badges escalam bem para uma lista crescente de projetos.

**Problemas**
- Não há logo/monograma como arquivo (só descrição). Bloqueia favicon, avatar e Open Graph.
- Acento escuro `#528A64` sobre superfície `#1C2026` dá 4,03:1: reprova AA em texto pequeno.
- Bordas de 1px (`#E2E8F0` claro, `#2B313A` escuro) têm 1,2–1,4:1: servem como decoração, nunca para delimitar campos/botões interativos.
- Sem escala de espaçamento, raios, estados (hover/foco) nem regras de uso do verde (só para link/ação).
- Texto secundário claro `#64748B` passa por pouco (4,56:1 no fundo).
- Inconsistência a confirmar: nome "João Oliveira" × iniciais "JSN".

**Veredito: aproveitável, mas ainda NÃO pronta para web.** Falta o monograma em SVG e os ajustes essenciais abaixo; o resto é direto.

## 2. Melhorias sugeridas

| # | Melhoria | Tipo | Justificativa |
|---|---|---|---|
| 1 | Entregar monograma JSN em SVG (claro/escuro) + favicon + imagem OG 1200×630 | **essencial** | Sem ele não há avatar nem prévia ao compartilhar. Pode ser tipográfico (Plus Jakarta Sans Bold) até haver arte final. |
| 2 | Escurecer/clarear acentos por modo: claro `#2D5A3A`; escuro texto/link `#6FA882`, fundo de botão `#528A64` com texto `#121417` | **essencial** | Corrige contraste (tabela 3.1). |
| 3 | Bordas decorativas ficam como estão; contornos de elementos interativos e foco usam ≥3:1 (`#94A3B8` claro, `#3A424D`→`#5B6573` escuro) | **essencial** | WCAG 1.4.11. |
| 4 | Escala de espaçamento (base 8), raios (4/8/999) e tamanhos de fonte fluidos | **essencial** | Consistência; base dos tokens.css. |
| 5 | Respeitar `prefers-color-scheme` + botão de alternar tema (guardar escolha local) | **essencial** | O guia já tem dois modos. |
| 6 | Texto secundário claro `#566274` (5,9:1) | opcional | Margem de segurança. |
| 7 | Fontes auto-hospedadas (arquivos em `assets/fonts`, WOFF2) em vez do Google Fonts CDN | opcional | Privacidade (sem chamada a terceiros), desempenho; OFL permite. |
| 8 | Capa padrão de projeto (monograma sobre grade) quando não houver imagem | opcional | Cards sem imagem não quebram o visual. |
| 9 | Revelar letras do monograma com animação curta (desligada em `prefers-reduced-motion`) | opcional | Reforça o conceito "espaço negativo". |

## 3. Sistema visual (tokens propostos)

### 3.1 Cores e contraste (WCAG AA ≥ 4,5:1 texto; ≥ 3:1 UI)

| Token | Claro | Escuro |
|---|---|---|
| `--bg` | `#FAFAFA` | `#121417` |
| `--surface` (cards) | `#FFFFFF` | `#1C2026` |
| `--text` | `#1A1D20` | `#E6E1DA` |
| `--text-muted` | `#566274` | `#8C96A3` |
| `--accent` (texto/link) | `#2D5A3A` | `#6FA882` |
| `--accent-fill` (botão) | `#2D5A3A` | `#528A64` |
| `--on-accent` | `#FFFFFF` | `#121417` |
| `--border` (decorativa) | `#E2E8F0` | `#2B313A` |
| `--border-strong` (UI/foco) | `#94A3B8` | `#5B6573` |

Contrastes calculados: texto/bg 16,2 : 1 (claro) e 14,2 : 1 (escuro); texto/surface 16,9 e 12,6; muted/bg 5,9 e 6,2; muted/surface (escuro) 5,5; accent/bg 7,6 e (escuro `#6FA882` sobre surface) 5,9; botão claro branco/`#2D5A3A` 8,0; botão escuro `#121417`/`#528A64` 4,55. Bordas decorativas (1,2–1,4) não carregam informação. Foco: anel 2px `--accent` + offset 2px.

### 3.2 Tipografia (todas SIL OFL 1.1, livres para web)
- Títulos: **Plus Jakarta Sans** 600/700; fallback `system-ui, sans-serif`.
- Corpo: **Inter** 400/500; fallback `system-ui, -apple-system, "Segoe UI", sans-serif`.
- Tags/código: **JetBrains Mono** 400; fallback `ui-monospace, Consolas, monospace`.
- Escala (`clamp`): H1 36→56 px, H2 24→32, H3 18→20, corpo 16→17 (linha 1,6), tags 13 (mínimo; linha 1,4).

### 3.3 Espaçamento, raios, grade
- Espaços: 4, 8, 12, 16, 24, 32, 48, 64, 96 px. Seção: 64 px (mobile) / 96 px (desktop) de padding vertical.
- Raios: 4 (badge), 8 (card, botão), 999 (avatar/pílula). Borda padrão 1px `--border`; sombras ausentes (estética de grade fina).
- Container máx. 1080 px, margens laterais 20 px (mobile) / 32 px (desktop).
- Áreas clicáveis ≥ 44×44 px (botões, links de contato, alternador de tema).

## 4. Fluxo do usuário
1. Chega ao site; vê Hero (nome, bio, CTAs).
2. Rola (ou usa o menu) até Projetos; lê cards.
3. Abre um projeto (página de detalhe) ou o repositório.
4. Volta para a lista (link "Voltar").
5. Vai a Contato e escolhe um link (e-mail/GitHub/LinkedIn).

## 5. Telas (wireframe textual, de cima para baixo)

### 5.1 Cabeçalho (fixo, todas as páginas)
Link "Pular para o conteúdo" (visível no foco) · monograma JSN (link ao topo) · nav: `Sobre` `Projetos` `Contato` · botão de tema (`aria-label` "Alternar tema claro/escuro"). Mobile: nav em linha rolável horizontal ou menu "Menu" (botão 44 px); sem JS o nav permanece visível.

### 5.2 Hero / Sobre
- Linha pequena mono: `Sistemas · Automação · Engenharia de Dados`
- H1: `João Oliveira`
- Subtítulo: `Construo sistemas e automações que funcionam em silêncio.`
- Bio curta (2–3 linhas) [SUPOSIÇÃO: João fornecerá o texto].
- CTAs: primário `Ver projetos` (→ #projetos), secundário `Entrar em contato` (→ #contato).
- Avatar circular com monograma (ou foto, se o João enviar) ao lado (desktop) / acima (mobile).
- Badges de stack: `Python` `SQL` `Power BI` `MongoDB` `Apps Script` (texto, sem logos de terceiros).
- Estados: estático, sem estado de erro.

### 5.3 Projetos (seção e card)
- Título da seção: `Projetos`; apoio: `O que estou construindo e aprendendo.`
- Grade: `repeat(auto-fill, minmax(280px, 1fr))` — 1 coluna mobile, 2 tablet, 3 desktop. Com 1 projeto, o card **não estica**: largura máx. 520 px, alinhado à esquerda; projeto com `destaque: true` ocupa a linha inteira em ≥ 900 px (capa à esquerda, texto à direita).
- Ordem: destaques primeiro, depois por `data` decrescente.
- **Card** (um `<article>`, título é o link; o card inteiro é clicável via link esticado):
  1. Capa 16:9 (ou capa padrão do item 8)
  2. Data (mono, pequena) + selo `Destaque` se aplicável
  3. Título (H3)
  4. Resumo (máx. 3 linhas, corte com reticências)
  5. Tags (até 4 visíveis + `+N`)
  6. Rodapé: `Ver detalhes` e, se houver, `Código` (repositório)
- Hover/foco: borda vira `--accent`, elevação sem sombra (`translateY(-2px)`); foco com anel visível.
- Estados da lista: **carregando** `Carregando projetos…` (`aria-busy`); **vazio** `Nenhum projeto publicado ainda. Volte em breve.`; **erro** `Não foi possível carregar os projetos. Recarregue a página ou veja meu GitHub.` + link ao GitHub. Sem JS: `<noscript>` com link ao GitHub.
- Escalabilidade: o card só consome campos do `projetos.json`; novo projeto = nova entrada; campos opcionais ausentes são omitidos sem deixar vazio. Com muitos projetos (>6) incluir filtro por tag (opcional, fase 2).

### 5.4 Contato
- Título `Contato`; texto: `Prefere conversar? Escolha um canal.`
- Lista de links em linhas de 56 px de altura: `E-mail`, `GitHub`, `LinkedIn` (só o que o João liberar). Cada link com rótulo + valor visível; links externos com `rel="noopener noreferrer"` e aviso `(abre em nova aba)` para leitores de tela.
- Botão `Copiar e-mail` (feedback: `E-mail copiado!`; falha: `Não foi possível copiar. Selecione e copie manualmente.`).
- Sem formulário e sem coleta de dados.

### 5.5 Rodapé
`© 2026 João Oliveira` · `Voltar ao topo` · `Feito com HTML, CSS e JS puro.`

### 5.6 Template de detalhe do projeto (`projetos/<id>.html`)
1. Link `← Voltar aos projetos`
2. Título H1, data, tags
3. Resumo (lead, 1–2 frases) + botões `Ver código` / `Ver online` (só se existirem)
4. Imagem de capa/diagrama (com `alt` descritivo)
5. Blocos de texto: `Contexto`, `O que faz`, `Como foi feito`, `Aprendizados` (cada um opcional)
6. Navegação `Projeto anterior` / `Próximo projeto` (opcional)
Largura de leitura máx. 720 px.

**Página HUB (conteúdo sugerido):** `HUB — um time de agentes de IA` · `Um líder coordena agentes especializados (design, jurídico, dev, testes, segurança) que entregam em etapas, com aprovação humana antes de publicar.` Só conteúdo liberado pelo jurídico/João; sem detalhes internos, chaves, caminhos ou prompts, e sem logos de terceiros.

## 6. Mobile × desktop
- Breakpoints: 600 e 900 px (mobile-first).
- **Mobile (<600):** coluna única; avatar acima do texto; CTAs empilhados em largura total (44 px+); grade de cards 1 coluna; contato em lista vertical.
- **Tablet (600–899):** 2 colunas de cards; Hero ainda empilhado.
- **Desktop (≥900):** Hero em 2 colunas (texto 60% / avatar 40%); 3 colunas de cards; destaque em largura total.
- Tema inicial por `prefers-color-scheme`; escolha do usuário persistida. Zoom até 200% sem rolagem horizontal.

## 7. Acessibilidade (checklist)
Contraste AA (3.1) · navegação completa por teclado, ordem lógica, foco sempre visível · um único H1 por página, hierarquia H2/H3 · landmarks (`header`, `nav`, `main`, `footer`) · `alt` em imagens, decorativas com `alt=""` · `lang="pt-BR"` · respeitar `prefers-reduced-motion` · não depender só da cor (links sublinhados no texto corrido) · alvos ≥ 44 px.

## 8. Textos de interface (resumo)
Título da página: `João Oliveira — Sistemas, Automação & Engenharia de Dados` · Meta description: `Portfólio de João Oliveira: projetos de sistemas, automação e engenharia de dados.` · CTAs: `Ver projetos`, `Entrar em contato`, `Ver detalhes`, `Código`, `Ver online`, `Copiar e-mail`, `Voltar aos projetos`, `Voltar ao topo` · Menu: `Sobre`, `Projetos`, `Contato` · Tema: `Alternar tema claro/escuro`.

## 9. Licenças e pendências
- Plus Jakarta Sans, Inter, JetBrains Mono: SIL OFL 1.1 (uso web e auto-hospedagem permitidos; manter arquivo de licença junto das fontes).
- Nenhum ícone/imagem de terceiros proposto. Ícones de contato: texto ou SVG próprio simples.
- Pendências do João: confirmar hex e iniciais (JSN × nome); fornecer/aprovar monograma; textos e dados públicos (GitHub, bio, contatos, foto, conteúdo do HUB).
- O PDF não deve ir ao repositório público (é uma conversa com IA); manter fora do deploy (`.gitignore`).

## 10. Consolidação (T-4) — decisões e dados confirmados

**Status:** consolidado com o que o João já informou. Itens *[a confirmar]* dependem do Líder/João; não foram inventados.

### 10.1 Dados confirmados pelo João
- Usuário GitHub: `OliveiraJSN`. Repositório: `https://github.com/OliveiraJSN/Portifolio` (nome diferente de `usuario.github.io`).
- URL pública prevista: `https://oliveirajsn.github.io/Portifolio/` (site de projeto, servido no subcaminho `/Portifolio/`).
- Branch de publicação: `main` (renomear `master`→`main` localmente; tarefa do Líder). Workflow dispara só em `main`.
- Publicação só com aprovação explícita do João.

### 10.2 Regras para o dev por causa do subcaminho
- Todos os caminhos **relativos** (`assets/css/style.css`, `data/projetos.json`), nunca iniciando com `/`. Em `projetos/hub.html`, usar `../`.
- `canonical`, `og:url` e `og:image` com URL absoluta `https://oliveirajsn.github.io/Portifolio/...`.
- Link GitHub do Contato: `https://github.com/OliveiraJSN`.

### 10.3 Ajustes de segurança/jurídico já conhecidos (T-2)
- O PDF da identidade **não vai** para o repositório nem para a pasta publicada (`.gitignore`).
- Textos do HUB sem detalhes internos, chaves, caminhos, prompts ou logos de terceiros (seção 5.6).
- Fontes auto-hospedadas com arquivo de licença OFL junto (melhoria 7).

### 10.4 Pendências [a confirmar]
1. Quais melhorias 1–9 o João aceitou (seções 3–8 assumem as essenciais 1–5; as opcionais 6–9 dependem da decisão).
2. Texto integral de `triagem-juridica.md` (não chegou; o arquivo não existe em `docs/`) para incorporar as demais recomendações.
3. Hex e iniciais (JSN × nome), monograma, bio, contatos/redes, foto e conteúdo público do HUB.
