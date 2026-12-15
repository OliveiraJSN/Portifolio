// Renderiza os cards de projeto a partir de data/projetos.json.
// Campos: id, titulo, resumo, tags[], imagem, links[{rotulo,url}], data (AAAA-MM), destaque, pagina (opcional).
(function () {
  'use strict';

  var GITHUB = 'https://github.com/OliveiraJSN';
  var MAX_TAGS = 4;
  var lista = document.getElementById('lista-projetos');
  if (!lista) return;

  function el(tag, classe, texto) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto !== undefined) n.textContent = texto; // textContent evita injeção de HTML
    return n;
  }

  // Aceita só http(s) ou caminho relativo (bloqueia javascript:, data:, etc.)
  function urlSegura(u) {
    if (typeof u !== 'string' || !u.trim()) return null;
    u = u.trim();
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith('//')) return null;
    return u;
  }

  function formatarData(d) {
    var m = /^(\d{4})-(\d{2})/.exec(d || '');
    if (!m) return '';
    var meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    var nome = meses[Number(m[2]) - 1];
    return nome ? nome + ' ' + m[1] : m[1];
  }

  function ordenar(projetos) {
    return projetos.slice().sort(function (a, b) {
      if (!!a.destaque !== !!b.destaque) return a.destaque ? -1 : 1;
      return String(b.data || '').localeCompare(String(a.data || ''));
    });
  }

  function montarCard(p) {
    var card = el('article', 'card' + (p.destaque ? ' destaque' : ''));

    var capa = urlSegura(p.imagem);
    if (capa) {
      var img = el('img', 'card-cover');
      img.src = capa;
      img.alt = '';
      img.loading = 'lazy';
      var clara = urlSegura(p.imagem_clara), escura = urlSegura(p.imagem_escura);
      if (clara && escura) {
        img.setAttribute('data-capa-clara', clara);
        img.setAttribute('data-capa-escura', escura);
      }
      card.append(img);
    }

    var conteudo = el('div', 'card-content');
    var corpo = el('div', 'card-body');

    var meta = el('div', 'card-meta mono');
    var data = formatarData(p.data);
    if (data) meta.append(el('span', '', data));
    if (p.destaque) meta.append(el('span', 'pill', 'Destaque'));
    if (meta.childNodes.length) corpo.append(meta);

    var h3 = el('h3');
    var pagina = urlSegura(p.pagina);
    if (pagina) {
      var a = el('a', '', p.titulo);
      a.href = pagina;
      h3.append(a);
    } else {
      h3.textContent = p.titulo;
    }
    corpo.append(h3);

    if (p.resumo) corpo.append(el('p', 'card-summary', p.resumo));

    var tags = Array.isArray(p.tags) ? p.tags.filter(Boolean) : [];
    if (tags.length) {
      var ul = el('ul', 'badges');
      ul.setAttribute('aria-label', 'Tecnologias e temas');
      tags.slice(0, MAX_TAGS).forEach(function (t) { ul.append(wrapLi(el('span', 'badge', t))); });
      if (tags.length > MAX_TAGS) ul.append(wrapLi(el('span', 'badge', '+' + (tags.length - MAX_TAGS))));
      corpo.append(ul);
    }
    conteudo.append(corpo);

    var rodape = el('div', 'card-footer');
    if (pagina) {
      var det = el('a', '', 'Ver detalhes');
      det.href = pagina;
      det.setAttribute('aria-label', 'Ver detalhes de ' + p.titulo);
      det.tabIndex = -1; // o título já é o link principal
      det.setAttribute('aria-hidden', 'true');
      rodape.append(det);
    }
    (Array.isArray(p.links) ? p.links : []).forEach(function (l) {
      var url = urlSegura(l && l.url);
      if (!url) return;
      var link = el('a', '', l.rotulo || 'Link');
      link.href = url;
      if (/^https?:/i.test(url)) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      link.setAttribute('aria-label', (l.rotulo || 'Link') + ' — ' + p.titulo + (link.target ? ' (abre em nova aba)' : ''));
      rodape.append(link);
    });
    if (rodape.childNodes.length) conteudo.append(rodape);

    card.append(conteudo);
    return card;
  }

  function wrapLi(filho) {
    var li = document.createElement('li');
    li.append(filho);
    return li;
  }

  function mensagem(texto, comGithub) {
    lista.textContent = '';
    lista.removeAttribute('data-count');
    lista.className = '';
    var p = el('p', 'status-msg', texto + ' ');
    if (comGithub) {
      var a = el('a', '', 'veja meu GitHub');
      a.href = GITHUB;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      p.append(a);
    }
    lista.append(p);
    lista.setAttribute('aria-busy', 'false');
  }

  function abertoPorArquivo() {
    return typeof location !== 'undefined' && location.protocol === 'file:';
  }

  function carregar() {
    fetch('data/projetos.json', { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (dados) {
        if (!Array.isArray(dados)) throw new Error('JSON inválido');
        var validos = dados.filter(function (p) { return p && typeof p.titulo === 'string' && p.titulo.trim(); });
        if (!validos.length) return mensagem('Nenhum projeto publicado ainda. Volte em breve.', false);
        lista.textContent = '';
        lista.className = 'projects';
        lista.setAttribute('data-count', String(validos.length));
        ordenar(validos).forEach(function (p) { lista.append(montarCard(p)); });
        lista.setAttribute('aria-busy', 'false');
        if (typeof window !== 'undefined' && typeof window.aplicarCapas === 'function') window.aplicarCapas();
      })
      .catch(function () {
        if (abertoPorArquivo()) {
          mensagem('Abra pelo servidor local (scripts/serve.ps1) ou pelo site publicado.', false);
        } else {
          mensagem('Não foi possível carregar os projetos. Recarregue a página ou', true);
        }
      });
  }

  carregar();
})();
