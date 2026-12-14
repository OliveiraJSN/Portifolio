# Portfólio — João (OliveiraJSN)

Site de portfólio pessoal: página única (Sobre, Projetos, Contato) feita só com HTML, CSS e JavaScript. **Não tem framework nem etapa de build.** Os projetos aparecem como cards, lidos de `data/projetos.json`. Para incluir um projeto novo, basta acrescentar uma entrada nesse arquivo.

- Endereço publicado: https://oliveirajsn.github.io/Portifolio/
- Repositório: https://github.com/OliveiraJSN/Portifolio
- Sem backend, sem formulário e sem analytics. O contato é feito por links.

## Estrutura

```
index.html            página única
projetos/hub.html     página de detalhe do HUB (modelo para outros projetos)
data/projetos.json    lista de projetos (é aqui que se mexe no dia a dia)
assets/css/           tokens.css (cores, fontes, espaçamentos) e style.css (layout)
assets/js/            main.js (cria os cards), theme.js (tema claro/escuro)
assets/img/           capas, logo, favicon
docs/design.md        parecer e especificação visual (não é publicado)
tests/site.test.js    testes automáticos
.github/workflows/    publicação no GitHub Pages
```

## Rodar localmente

O navegador bloqueia `fetch` quando a página é aberta direto do disco (`file://`), então use um servidor local. É preciso ter Python instalado.

1. Abra o terminal na pasta do projeto (`codigo`).
2. Rode `python -m http.server 8000 --bind 127.0.0.1`. No PowerShell também serve `.\scripts\serve.ps1`.
3. Abra http://127.0.0.1:8000 no navegador.
4. Para parar o servidor, use `Ctrl+C`.

Testes (opcional, precisa de Node): `node tests/site.test.js`. Confira que tudo dá `PASS` antes de publicar.

## Adicionar um projeto novo

1. **Imagem de capa (opcional).** Coloque o arquivo em `assets/img/`, por exemplo `capa-meu-projeto.png`. Use nomes em minúsculas, sem espaços nem acentos. Prefira imagens leves (até cerca de 200 KB) e formato 16:9. Só use imagens que você tem direito de publicar.
2. **Abra `data/projetos.json`** e copie o bloco de um projeto existente. Cole depois dele, separando os blocos por vírgula, e edite os campos:

```json
{
  "id": "meu-projeto",
  "titulo": "Nome do projeto",
  "resumo": "Uma ou duas frases sobre o que é e o que foi feito.",
  "tags": ["Python", "Automação"],
  "imagem": "assets/img/capa-meu-projeto.png",
  "links": [
    { "rotulo": "Código", "url": "https://github.com/OliveiraJSN/meu-projeto" }
  ],
  "data": "2027-01",
  "destaque": false,
  "pagina": ""
}
```

| Campo | Para que serve |
|---|---|
| `id` | Identificador único, em minúsculas e sem espaços. |
| `titulo` | **Obrigatório.** Sem título, o projeto não aparece. |
| `resumo` | Texto curto do card. |
| `tags` | Lista de temas. O card mostra até 4 e resume o resto como `+N`. |
| `imagem` | Caminho da capa, a partir da raiz (`assets/img/...`). Pode ficar vazio. |
| `links` | Lista de `{ "rotulo", "url" }`. Só aceita `http(s)://` ou caminho relativo. Pode ficar `[]`. |
| `data` | Formato `AAAA-MM`. Define a ordem (mais recente primeiro). |
| `destaque` | `true` fixa o projeto no topo, com selo "Destaque". |
| `pagina` | Caminho de uma página de detalhe (ex.: `projetos/meu-projeto.html`). Se vazio (`""`), o card não tem link para detalhes. |

3. **Página de detalhe (opcional).** Copie `projetos/hub.html` para `projetos/meu-projeto.html`, troque os textos e coloque o caminho no campo `pagina`.
4. **Confira localmente** (veja "Rodar localmente"): o card deve aparecer, a capa deve carregar e os links devem abrir.

Cuidados com o JSON: use aspas duplas, não deixe vírgula depois do último item e mantenha tudo dentro dos colchetes `[ ... ]`. Se o JSON estiver quebrado, o site mostra "Não foi possível carregar os projetos". Nesse caso, o erro costuma ser uma vírgula ou aspa faltando.

Nunca publique senhas, chaves, e-mails ou dados de terceiros nos textos, nas imagens ou no JSON. Tudo que está nessas pastas é público.

## Publicar uma atualização

A publicação é automática: todo `push` na branch **`main`** dispara o workflow `.github/workflows/pages.yml`. Ele publica só `index.html`, `assets/`, `data/` e `projetos/`. As pastas `docs/`, `tests/` e `scripts/` e os PDFs ficam fora do site.

1. Confira localmente e rode `node tests/site.test.js`.
2. No terminal, na pasta do projeto, rode:

```
git add .
git commit -m "Adiciona projeto Meu Projeto"
git push origin main
```

3. No GitHub, abra a aba **Actions** do repositório e espere o workflow ficar verde (costuma levar 1 a 2 minutos).
4. Abra https://oliveirajsn.github.io/Portifolio/ e atualize com `Ctrl+F5` para ver a mudança.

### Primeira publicação (uma vez só)

- A branch local ainda pode se chamar `master`. Renomeie com `git branch -m master main`, porque o workflow só dispara na `main`.
- No GitHub, em **Settings → Pages**, em **Source**, escolha **GitHub Actions**.
- O PDF `Identidade Visual.pdf` está listado no `.gitignore`. Se ele já estiver versionado, remova-o do índice com `git rm --cached "Identidade Visual.pdf"` antes de enviar.

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| Página abre mas "Não foi possível carregar os projetos" | JSON com erro de sintaxe, ou página aberta por `file://`. |
| Capa não aparece | Caminho ou nome do arquivo errado. No Pages, maiúsculas e minúsculas importam. |
| Mudança não aparece no site | Workflow ainda rodando ou com erro (aba Actions), ou cache do navegador (`Ctrl+F5`). |
| Push na `master` não publica | O workflow só roda na `main`. |
