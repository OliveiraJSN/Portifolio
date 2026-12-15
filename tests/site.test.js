// Testes sem dependências: node tests/site.test.js
// Cobre: links/ids/arquivos referenciados, contraste WCAG dos tokens e main.js com JSONs variados (DOM simulado).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.resolve(__dirname, '..');
const ler = (p) => fs.readFileSync(path.join(raiz, p), 'utf8');
let falhas = 0, total = 0;
function t(nome, ok, detalhe) {
  total++;
  if (!ok) falhas++;
  console.log((ok ? 'PASS ' : 'FAIL ') + nome + (ok ? '' : '  -> ' + (detalhe || '')));
}

// ---------- 1. Links locais, âncoras e arquivos ----------
for (const arq of ['index.html', 'projetos/hub.html']) {
  const html = ler(arq);
  const dir = path.dirname(path.join(raiz, arq));
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const dup = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]).filter((v, i, a) => a.indexOf(v) !== i);
  t(arq + ': ids duplicados', dup.length === 0, dup.join(','));
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:)/i.test(u)) continue;
    if (u.startsWith('#')) { t(arq + ': âncora ' + u, ids.has(u.slice(1))); continue; }
    const [alvo, ancora] = u.split('#');
    const alvoAbs = alvo ? path.join(dir, alvo) : path.join(raiz, arq);
    const existe = fs.existsSync(alvoAbs);
    t(arq + ': arquivo ' + u, existe);
    if (existe && ancora && alvo.endsWith('.html')) {
      const h2 = fs.readFileSync(alvoAbs, 'utf8');
      t(arq + ': âncora destino ' + u, new RegExp('\\sid="' + ancora + '"').test(h2));
    }
  }
  t(arq + ': <html lang>', /<html lang="pt-BR"/.test(html));
  t(arq + ': um único h1', (html.match(/<h1[\s>]/g) || []).length === 1);
  for (const m of html.matchAll(/<a [^>]*target="_blank"[^>]*>/g))
    t(arq + ': rel noopener em ' + (/href="([^"]+)"/.exec(m[0]) || [])[1], /rel="[^"]*noopener/.test(m[0]));
  for (const m of html.matchAll(/<img [^>]*>/g)) t(arq + ': img com alt', /\salt=/.test(m[0]));
}
// projetos.json: arquivos referenciados
const dados = JSON.parse(ler('data/projetos.json'));
for (const p of dados) {
  for (const campo of ['imagem', 'pagina']) {
    if (p[campo] && !/^https?:/.test(p[campo])) t('projetos.json[' + p.id + '].' + campo + ' existe', fs.existsSync(path.join(raiz, p[campo])), p[campo]);
  }
}
const ids = dados.map((p) => p.id);
t('projetos.json: ids únicos', new Set(ids).size === ids.length);

// ---------- 2. Contraste WCAG ----------
const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pares = [
  ['claro texto/bg', '#1a1d20', '#fafafa', 4.5], ['claro muted/bg', '#566274', '#fafafa', 4.5], ['claro muted/surface', '#566274', '#ffffff', 4.5],
  ['claro accent/bg', '#2d5a3a', '#fafafa', 4.5], ['claro btn', '#ffffff', '#2d5a3a', 4.5], ['claro border-strong/bg (UI 3:1)', '#738095', '#fafafa', 3],
  ['escuro texto/bg', '#e6e1da', '#121417', 4.5], ['escuro muted/bg', '#8c96a3', '#121417', 4.5], ['escuro muted/surface', '#8c96a3', '#1c2026', 4.5],
  ['escuro accent/surface', '#6fa882', '#1c2026', 4.5], ['escuro btn', '#121417', '#528a64', 4.5], ['escuro border-strong/bg (UI 3:1)', '#5b6573', '#121417', 3],
];
for (const [n, f, b, min] of pares) { const r = cr(f, b); t('contraste ' + n + ' = ' + r.toFixed(2), r >= min, 'mínimo ' + min); }

// ---------- 3. main.js com DOM simulado ----------
class No {
  constructor(tag) { this.tagName = tag; this.className = ''; this.childNodes = []; this.attrs = {}; this._t = ''; this.tabIndex = 0; }
  set textContent(v) { this._t = String(v); this.childNodes = []; }
  get textContent() { return this._t + this.childNodes.map((c) => (typeof c === 'string' ? c : c.textContent)).join(''); }
  append(...n) { this.childNodes.push(...n); }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  walk(fn) { fn(this); this.childNodes.forEach((c) => c.walk && c.walk(fn)); }
}
async function rodar(resposta) {
  const lista = new No('div');
  const doc = { getElementById: (id) => (id === 'lista-projetos' ? lista : null), createElement: (t) => new No(t) };
  const ctx = { document: doc, fetch: () => resposta(), console };
  vm.createContext(ctx);
  vm.runInContext(ler('assets/js/main.js'), ctx);
  await new Promise((r) => setTimeout(r, 30));
  return lista;
}
const ok = (obj) => () => Promise.resolve({ ok: true, json: () => Promise.resolve(obj) });
const cards = (l) => { const c = []; l.walk((n) => n.className && /(^| )card( |$)/.test(n.className) && c.push(n)); return c; };
const links = (l) => { const c = []; l.walk((n) => n.tagName === 'a' && c.push(n)); return c; };

(async () => {
  let l = await rodar(ok(dados));
  t('JSON real: 1 card', cards(l).length === 1);
  t('JSON real: aria-busy=false', l.attrs['aria-busy'] === 'false');

  l = await rodar(ok([]));
  t('JSON []: mensagem de vazio', /Nenhum projeto/.test(l.textContent) && cards(l).length === 0);

  l = await rodar(() => Promise.resolve({ ok: false, status: 404 }));
  t('HTTP 404: mensagem de erro com link GitHub', /Não foi possível/.test(l.textContent) && links(l).length === 1);

  l = await rodar(() => Promise.reject(new Error('offline')));
  t('Sem rede (fetch rejeita): mensagem de erro', /Não foi possível/.test(l.textContent));

  l = await rodar(() => Promise.resolve({ ok: true, json: () => Promise.reject(new SyntaxError('x')) }));
  t('JSON malformado: mensagem de erro', /Não foi possível/.test(l.textContent));

  l = await rodar(ok({ a: 1 }));
  t('JSON objeto (não array): mensagem de erro', /Não foi possível/.test(l.textContent));

  l = await rodar(ok(null));
  t('JSON null: mensagem de erro (sem exceção)', /Não foi possível/.test(l.textContent));

  l = await rodar(ok([null, 1, 'x', {}, { titulo: '' }, { titulo: 5 }, { titulo: '  ' }]));
  t('Entradas inválidas são ignoradas -> vazio', /Nenhum projeto/.test(l.textContent));

  l = await rodar(ok([{ titulo: 'Mínimo' }]));
  t('Só título: renderiza 1 card', cards(l).length === 1);

  const xss = '<img src=x onerror=alert(1)>';
  l = await rodar(ok([{ titulo: xss, resumo: xss, tags: [xss], links: [{ rotulo: xss, url: 'https://e.com' }] }]));
  let temTagFilha = false; l.walk((n) => { if (n.tagName === 'img') temTagFilha = true; });
  t('XSS: HTML em campos vira texto', !temTagFilha && l.textContent.includes(xss));

  l = await rodar(ok([{ titulo: 'x', pagina: 'javascript:alert(1)', imagem: 'data:text/html,hi', links: [{ rotulo: 'a', url: 'JaVaScRiPt:alert(1)' }, { rotulo: 'b', url: '//evil.com' }, { rotulo: 'c', url: ' vbscript:x' }, { rotulo: 'ok', url: 'https://ok.com' }] }]));
  const hrefs = links(l).map((a) => a.href);
  t('URLs perigosas bloqueadas (só https://ok.com passa)', hrefs.length === 1 && hrefs[0] === 'https://ok.com', JSON.stringify(hrefs));
  let imgs = 0; l.walk((n) => n.tagName === 'img' && imgs++);
  t('imagem data: bloqueada', imgs === 0);

  l = await rodar(ok([{ titulo: 'x', tags: 'texto', links: 'oops' }]));
  t('tags/links com tipo errado não quebram', cards(l).length === 1);

  l = await rodar(ok([{ titulo: 'x', links: [null, {}, { url: 5 }, { rotulo: 'r' }] }]));
  t('links malformados não quebram', cards(l).length === 1);

  l = await rodar(ok([{ titulo: 'x', tags: ['a', 'b', 'c', 'd', 'e', 'f'] }]));
  let b = 0, mais = false; l.walk((n) => { if (n.className === 'badge') { b++; if (n.textContent === '+2') mais = true; } });
  t('>4 tags: mostra 4 + "+2"', b === 5 && mais);

  l = await rodar(ok([{ titulo: 'x', data: 'abc' }, { titulo: 'y', data: '2026-13' }, { titulo: 'z', data: 2026 }]));
  t('datas inválidas não quebram', cards(l).length === 3);

  l = await rodar(ok([{ titulo: 'x'.repeat(100000), resumo: 'y'.repeat(100000) }]));
  t('texto gigante renderiza', cards(l).length === 1);

  const muitos = Array.from({ length: 500 }, (_, i) => ({ titulo: 'P' + i, data: '2026-01', destaque: i === 3 }));
  l = await rodar(ok(muitos));
  t('500 projetos: renderiza todos', cards(l).length === 500);
  const prim = cards(l)[0]; t('destaque vem primeiro', /destaque/.test(prim.className));

  l = await rodar(ok([{ titulo: 'a', data: '2025-01' }, { titulo: 'b', data: '2026-05' }]));
  const h3 = []; l.walk((n) => n.tagName === 'h3' && h3.push(n.textContent));
  t('ordenação: mais recente primeiro', h3[0] === 'b');

  // ---------- 4. T-15: ajustes de contato, capa, tema e aviso file:// ----------
  const idx = ler('index.html');
  const hrefsIdx = [...idx.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  for (const h of ['https://github.com/OliveiraJSN', 'mailto:jsntech.br@gmail.com',
    'https://www.linkedin.com/in/jo%C3%A3o-oliveira-santos-neto-249282209/', 'https://wa.me/5541995379399'])
    t('contato: link presente ' + h, hrefsIdx.includes(h));
  t('contato: seção #contato e nav apontam para ela', /id="contato"/.test(idx) && /href="#contato"/.test(idx));
  const wa = /<a class="btn-icone"[^>]*>/.exec(idx);
  t('WhatsApp: aria-label, noopener e svg inline', !!wa && /aria-label="[^"]+"/.test(wa[0]) && /noopener/.test(wa[0]) && /<a class="btn-icone"[\s\S]*?<svg[\s\S]*?<\/svg>/.test(idx));
  t('WhatsApp: whatsapp.svg existe e é SVG', /<svg/.test(ler('assets/img/whatsapp.svg')));

  // Capas: cada versão cobre 100% da área com fundo e o escuro não tem fundo claro
  const claro = ler('assets/img/capa-hub-light.svg'), escuro = ler('assets/img/capa-hub-dark.svg'), base = ler('assets/img/capa-hub.svg');
  for (const [n, s] of [['light', claro], ['dark', escuro], ['base', base]]) {
    t('capa ' + n + ': retângulo de fundo cobre 640x360', /<rect[^>]*width="640"[^>]*height="360"/.test(s));
    t('capa ' + n + ': sem <image>/script', !/<image|<script|onload=/i.test(s));
  }
  t('capa dark: fundo escuro (#1c2026), sem #fff/#fafafa/#f1f5f2 como fundo', /fill="#1c2026"/.test(escuro) && !/fill="(#fff|#ffffff|#fafafa|#f1f5f2)"[^>]*width="640"/i.test(escuro));
  t('capa base: tem variante escura via prefers-color-scheme', /prefers-color-scheme:\s*dark[\s\S]*#1c2026/.test(base));
  t('capa light: fundo claro', /\.bg\{fill:#f1f5f2\}/.test(claro));
  t('projetos.json: imagem_clara/escura existem', dados.every((p) => !p.imagem_clara || (fs.existsSync(path.join(raiz, p.imagem_clara)) && fs.existsSync(path.join(raiz, p.imagem_escura)))));
  const hub = ler('projetos/hub.html');
  t('hub.html: capa com par claro/escuro existentes', ['capa-hub-light.svg', 'capa-hub-dark.svg'].every((f) => hub.includes(f) && fs.existsSync(path.join(raiz, 'assets/img', f))));

  // theme.js: troca do src conforme tema
  function rodarTema(salvo, sistemaEscuro) {
    const img = { attrs: { 'data-capa-clara': 'L.svg', 'data-capa-escura': 'D.svg', src: 'base.svg' },
      getAttribute(k) { return this.attrs[k] === undefined ? null : this.attrs[k]; }, setAttribute(k, v) { this.attrs[k] = v; } };
    const raizEl = { a: {}, getAttribute(k) { return this.a[k] === undefined ? null : this.a[k]; }, setAttribute(k, v) { this.a[k] = v; } };
    let clique; const botao = { hidden: true, setAttribute() {}, addEventListener(_, f) { clique = f; } };
    let dcl;
    const c = { document: { documentElement: raizEl, querySelectorAll: () => [img], getElementById: () => botao, addEventListener: (_, f) => { dcl = f; } },
      localStorage: { getItem: () => salvo, setItem() {} }, window: { matchMedia: () => ({ matches: sistemaEscuro, addEventListener() {} }) } };
    c.window.document = c.document; vm.createContext(c);
    vm.runInContext(ler('assets/js/theme.js'), c); dcl();
    return { img, botao, clique };
  }
  let r = rodarTema(null, true); t('tema: sistema escuro -> capa escura', r.img.attrs.src === 'D.svg');
  r = rodarTema(null, false); t('tema: sistema claro -> capa clara', r.img.attrs.src === 'L.svg');
  r = rodarTema('light', true); t('tema: escolha "claro" vence sistema escuro (sem faixa escura/branca trocada)', r.img.attrs.src === 'L.svg');
  r = rodarTema('dark', false); t('tema: escolha "escuro" vence sistema claro', r.img.attrs.src === 'D.svg');
  r = rodarTema('lixo', false); t('tema: valor salvo inválido é ignorado', r.img.attrs.src === 'L.svg');
  r = rodarTema(null, false); r.clique(); r.clique(); t('tema: clique duplo volta ao tema original', r.img.attrs.src === 'L.svg' && r.botao.hidden === false);
  // localStorage lançando erro não quebra
  { let ok2 = true; try { const c = { document: { documentElement: { getAttribute: () => null, setAttribute() {} }, addEventListener() {}, querySelectorAll: () => [] }, localStorage: { getItem() { throw new Error('x'); } }, window: { matchMedia: () => ({ matches: false, addEventListener() {} }) } }; vm.createContext(c); vm.runInContext(ler('assets/js/theme.js'), c); } catch (e) { ok2 = false; }
    t('tema: localStorage bloqueado não quebra', ok2); }

  // main.js em file://: aviso específico; em http: mensagem normal
  async function rodarProto(proto, resp) {
    const lista = new No('div');
    const c = { document: { getElementById: () => lista, createElement: (x) => new No(x) }, fetch: resp, location: { protocol: proto }, console };
    vm.createContext(c); vm.runInContext(ler('assets/js/main.js'), c); await new Promise((q) => setTimeout(q, 30)); return lista;
  }
  l = await rodarProto('file:', () => Promise.reject(new TypeError('Failed to fetch')));
  t('file://: aviso de servidor local', /servidor local/.test(l.textContent) && /serve\.ps1/.test(l.textContent));
  t('file://: scripts/serve.ps1 existe', fs.existsSync(path.join(raiz, 'scripts/serve.ps1')));
  l = await rodarProto('https:', () => Promise.reject(new TypeError('x')));
  t('https: erro normal (sem aviso de file://)', /Não foi possível/.test(l.textContent) && !/servidor local/.test(l.textContent));
  l = await rodarProto('file:', ok(dados));
  t('file:// com fetch ok: renderiza cards normalmente', cards(l).length === 1);

  console.log('\n' + (total - falhas) + '/' + total + ' passaram');
  process.exit(falhas ? 1 : 0);
})();
