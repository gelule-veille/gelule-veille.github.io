/* G.E.L.U.L.E.S — page « Toutes les lectures » : tableau triable et filtrable. */
(function () {
  'use strict';
  var DATA = window.GELULES.DATA;
  var THEMES = [['soin', 'Sevrage et soin'], ['exil', 'Exil et migrations'], ['deces', 'Décès et surdoses'], ['prison', 'Prison et justice'], ['usagers', "Paroles d'usagers"], ['marche', 'Marchés et saisies']];
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (x) { return String(x).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var hay = function (r) { return norm(r.t + ' ' + r.src + ' ' + r.pays + ' ' + r.sec + ' ' + r.pub + ' ' + (r.res || '') + ' ' + THEMES.filter(function (t) { return r.tags.indexOf(t[0]) >= 0; }).map(function (t) { return t[1]; }).join(' ')); };
  var dkey = function (d) { var p = d.split('/'); return p.length === 3 ? (+p[2]) * 10000 + (+p[1]) * 100 + (+p[0]) : (+p[1]) * 10000 + (+p[0]) * 100; };
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var fmtD = function (d) { var p = String(d).split('/'); return p.length === 3 ? (+p[0]) + ' ' + MOIS[+p[1] - 1] + ' 20' + p[2] : p.length === 2 ? MOIS[+p[0] - 1] + ' 20' + p[1] : d; };
  var S = { q: '', theme: null, num: 'all', sort: 'date', dir: -1 };
  var first = { date: -1, num: -1, title: 1 };
  var EXT = '<svg class="ext" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5"></path></svg>';

  document.querySelectorAll('[data-total]').forEach(function (el) { el.textContent = DATA.length; });
  /* L'adresse garde la recherche, le thème, le numéro et le tri : on peut partager un tableau filtré. */
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get('q')) S.q = q.get('q');
    if (THEMES.some(function (t) { return t[0] === q.get('theme'); })) S.theme = q.get('theme');
    if (['1', '2', '3', 'all'].indexOf(q.get('num')) >= 0) S.num = q.get('num');
    if (first[q.get('tri')] !== undefined) { S.sort = q.get('tri'); S.dir = q.get('ordre') === 'asc' ? 1 : -1; }
    document.getElementById('qt').value = S.q; document.getElementById('num').value = S.num;
  })();
  function saveUrl() {
    if (!window.history || !history.replaceState) return;
    var q = new URLSearchParams();
    if (S.q.trim()) q.set('q', S.q.trim());
    if (S.theme) q.set('theme', S.theme);
    if (S.num !== 'all') q.set('num', S.num);
    if (S.sort !== 'date' || S.dir !== -1) { q.set('tri', S.sort); q.set('ordre', S.dir > 0 ? 'asc' : 'desc'); }
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : ''));
  }

  function render() {
    var ws = norm(S.q).split(/\s+/).filter(function (w) { return w.length > 1; });
    var base = DATA.filter(function (r) {
      if (S.num !== 'all' && r.n !== +S.num) return false;
      var h = hay(r);
      return ws.every(function (w) { return h.indexOf(w) >= 0; });
    });
    var list = base.filter(function (r) { return !S.theme || r.tags.indexOf(S.theme) >= 0; });
    var cmp = { date: function (a, b) { return dkey(a.d) - dkey(b.d); }, num: function (a, b) { return a.n - b.n || dkey(a.d) - dkey(b.d); }, title: function (a, b) { return a.t.localeCompare(b.t, 'fr'); } }[S.sort];
    list.sort(function (a, b) { return cmp(a, b) * S.dir; });

    $('#themes').innerHTML = THEMES.map(function (t) {
      var on = S.theme === t[0];
      return '<button type="button" class="chip' + (on ? ' is-on' : '') + '" data-theme="' + t[0] + '" aria-pressed="' + on + '">' + esc(t[1]) + '<span class="cnt">' + base.filter(function (r) { return r.tags.indexOf(t[0]) >= 0; }).length + '</span></button>';
    }).join('');
    $('#rows').innerHTML = list.map(function (r, i) {
      return '<tr style="animation-delay: ' + (Math.min(i, 14) * 25) + 'ms">' +
        '<td class="c-num"><a class="num" href="./' + (r.tpage ? '?lire=' + r.n + '-' + r.tpage : '#numeros') + '" aria-label="Lire dans le n°' + r.n + (r.tpage ? ', page ' + r.tpage : '') + '">n°' + r.n + (r.tpage ? '<span class="pg"> p. ' + r.tpage + '</span>' : '') + '</a></td>' +
        '<td class="c-title"><span class="sec">' + esc(r.sec) + '</span><a class="ttl" href="' + esc(r.href) + '" target="_blank" rel="noopener">' + esc(r.t) + EXT + '<span class="visually-hidden"> (source, nouvel onglet)</span></a>' + (r.res ? '<details class="sum"><summary>Notre résumé</summary><p>' + esc(r.res) + '</p></details>' : '') + '</td>' +
        '<td class="c-src muted">' + esc(r.src) + '</td><td class="c-date muted">' + fmtD(r.d) + '</td><td class="c-pays muted">' + esc(r.pays) + '</td></tr>';
    }).join('');
    var filtered = !!S.theme || ws.length > 0 || S.num !== 'all';
    $('#count').textContent = list.length + (list.length > 1 ? ' lectures' : ' lecture') + (filtered ? ' sur ' + DATA.length : '');
    $('#clear').hidden = !filtered;
    $('#empty').hidden = list.length > 0;
    if (!list.length) {
      var sug = ['prison', 'Tunisie', 'Algérie', 'exilés', 'décès', 'surdose', 'mineurs', 'Norvège', 'Sahel', 'Turquie'].map(function (w) { var n = norm(w); return [w, DATA.filter(function (r) { return hay(r).indexOf(n) >= 0; }).length]; }).filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 4);
      $('#trybox').innerHTML = sug.map(function (x) { return '<button type="button" class="chip trychip" data-try="' + esc(x[0]) + '">' + esc(x[0]) + '<span class="cnt">' + x[1] + '</span></button>'; }).join('');
    }
    saveUrl();
    document.querySelectorAll('[data-sort]').forEach(function (b) {
      var on = b.dataset.sort === S.sort;
      b.classList.toggle('is-on', on);
      if (b.classList.contains('srt')) { b.classList.toggle('is-desc', on && S.dir < 0); var th = b.closest('th'); if (th) th.setAttribute('aria-sort', on ? (S.dir < 0 ? 'descending' : 'ascending') : 'none'); }
    });
  }
  $('#qt').addEventListener('input', function (e) { S.q = e.target.value; render(); });
  $('#tf').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#num').addEventListener('change', function (e) { S.num = e.target.value; render(); });
  $('#themes').addEventListener('click', function (e) { var b = e.target.closest('[data-theme]'); if (b) { S.theme = S.theme === b.dataset.theme ? null : b.dataset.theme; render(); } });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sort]'); if (!b) return;
    var k = b.dataset.sort;
    if (S.sort === k) S.dir = -S.dir; else { S.sort = k; S.dir = first[k]; }
    render();
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-clearall]')) $('#clear').click(); });
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-try]'); if (!t) return; S.q = $('#qt').value = t.dataset.try; S.theme = null; S.num = 'all'; $('#num').value = 'all'; render(); });
  $('#clear').addEventListener('click', function () { S.q = ''; S.theme = null; S.num = 'all'; $('#qt').value = ''; $('#num').value = 'all'; render(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.ttl'); if (!a) return;
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'source/tableau', title: 'Source ouverte depuis le tableau : ' + a.textContent.trim().slice(0, 80), event: true }); } catch (err) { }
  }, true);
  render();
})();
