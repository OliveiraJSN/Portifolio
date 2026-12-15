# Nota de uso: capa do HUB e ícone do WhatsApp

## Capa do HUB
- `capa-hub.svg`: segue o tema do sistema sozinha (fundo #f1f5f2 no claro, #1c2026 no escuro; círculo #2d5a3a / #6fa882). Funciona com `<img src>`.
- `capa-hub-dark.svg`: versão escura fixa. Só é necessária se o site tiver botão manual de tema (`data-theme`), porque um SVG dentro de `<img>` não enxerga `data-theme`, só o tema do sistema.
- Para o botão manual: o dev-frontend troca o `src` para `capa-hub-dark.svg` quando `data-theme="dark"` (e usa `capa-hub.svg` quando `data-theme="light"` forçado sobre sistema escuro, o que exige uma terceira versão clara fixa; se isso importar, avisar o Líder).
- Contraste do monograma: claro 7.8:1 (branco sobre #2d5a3a); escuro ~7:1 (#121417 sobre #6fa882). Fundo escuro igual ao `--surface`, sem faixa branca.

## whatsapp.svg
- Usa `currentColor`: herda a cor do texto do botão/link. Precisa estar inline no HTML (ou usado via `mask-image`); como `<img>` fica preto.
- `aria-hidden`: o botão só com ícone precisa de `aria-label="Conversar no WhatsApp"` e área de clique mínima de 44x44 px.
- O desenho é marca do WhatsApp/Meta: usar só no link de contato, sem alterar a forma.
