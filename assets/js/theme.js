// Tema claro/escuro. Carregado no <head> (sem defer) para evitar "flash".
(function () {
  var CHAVE = 'tema';
  var raiz = document.documentElement;
  try {
    var salvo = localStorage.getItem(CHAVE);
    if (salvo === 'light' || salvo === 'dark') raiz.setAttribute('data-theme', salvo);
  } catch (e) { /* localStorage indisponível: segue o tema do sistema */ }

  function temaAtual() {
    var t = raiz.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  // Troca a capa conforme o tema: <img data-capa-clara="..." data-capa-escura="...">.
  // (SVG dentro de <img> não enxerga data-theme, então o src é escolhido aqui.)
  function aplicarCapas() {
    var escuro = temaAtual() === 'dark';
    var imgs = document.querySelectorAll('img[data-capa-clara][data-capa-escura]');
    for (var i = 0; i < imgs.length; i++) {
      var alvo = imgs[i].getAttribute(escuro ? 'data-capa-escura' : 'data-capa-clara');
      if (alvo && imgs[i].getAttribute('src') !== alvo) imgs[i].setAttribute('src', alvo);
    }
  }
  window.aplicarCapas = aplicarCapas;
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', aplicarCapas);
  } catch (e) { /* navegador antigo: ignora */ }

  document.addEventListener('DOMContentLoaded', function () {
    aplicarCapas();
    var botao = document.getElementById('tema-toggle');
    if (!botao) return;
    botao.hidden = false;
    botao.setAttribute('aria-pressed', String(temaAtual() === 'dark'));
    botao.addEventListener('click', function () {
      var novo = temaAtual() === 'dark' ? 'light' : 'dark';
      raiz.setAttribute('data-theme', novo);
      aplicarCapas();
      botao.setAttribute('aria-pressed', String(novo === 'dark'));
      try { localStorage.setItem(CHAVE, novo); } catch (e) { /* ignora */ }
    });
  });
})();
