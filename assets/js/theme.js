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

  document.addEventListener('DOMContentLoaded', function () {
    var botao = document.getElementById('tema-toggle');
    if (!botao) return;
    botao.hidden = false;
    botao.setAttribute('aria-pressed', String(temaAtual() === 'dark'));
    botao.addEventListener('click', function () {
      var novo = temaAtual() === 'dark' ? 'light' : 'dark';
      raiz.setAttribute('data-theme', novo);
      botao.setAttribute('aria-pressed', String(novo === 'dark'));
      try { localStorage.setItem(CHAVE, novo); } catch (e) { /* ignora */ }
    });
  });
})();
