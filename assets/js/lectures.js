/* G.E.L.U.L.E.S — page « Toutes les lectures » : tableau triable et filtrable. */
(function () {
  'use strict';
  var DATA = window.GELULES.DATA;
  var THEMES = [['soin', 'Sevrage et soin'], ['exil', 'Exil et migrations'], ['deces', 'Décès et surdoses'], ['prison', 'Prison et justice'], ['usagers', "Paroles d'usagers"], ['marche', 'Marchés et saisies']];
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (x) { return String(x).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var dkey = function (d) { var p = d.split('/'); return p.length === 3 ? (+p[2]) * 10000 + (+p[1]) * 100 + (+p[0]) : (+p[1]) * 10000 + (+p[0]) * 100; };
  var S = { q: '', theme: null, num: 'all', sort: 'date', dir: -1 };
  var first = { date: -1, num: -1, title: 1 };
  var EXT = '<svg class="ext" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5"></path></svg>';

  document.querySelectorAll('[data-total]').forEach(function (el) { el.textContent = DATA.length; });

  function render() {
    var ws = norm(S.q).split(/\s+/).filter(function (w) { return w.length > 1; });
    var base = DATA.filter(function (r) {
      if (S.num !== 'all' && r.n !== +S.num) return false;
      var h = norm(r.t + ' ' + r.src + ' ' + r.pays + ' ' + r.sec + ' ' + r.pub);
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
        '<td class="c-num"><span class="num">n°' + r.n + '</span></td>' +
        '<td class="c-title"><span class="sec">' + esc(r.sec) + '</span><a class="ttl" href="' + esc(r.href) + '" target="_blank" rel="noopener">' + esc(r.t) + EXT + '</a></td>' +
        '<td class="c-src muted">' + esc(r.src) + '</td><td class="c-date muted">' + esc(r.d) + '</td><td class="c-pays muted">' + esc(r.pays) + '</td></tr>';
    }).join('');
    var filtered = !!S.theme || ws.length > 0 || S.num !== 'all';
    $('#count').textContent = list.length + (list.length > 1 ? ' lectures' : ' lecture') + (filtered ? ' sur ' + DATA.length : '');
    $('#clear').hidden = !filtered;
    $('#empty').hidden = list.length > 0;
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
  $('#clear').addEventListener('click', function () { S.q = ''; S.theme = null; S.num = 'all'; $('#qt').value = ''; $('#num').value = 'all'; render(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.ttl'); if (!a) return;
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'source/tableau', title: 'Source ouverte depuis le tableau : ' + a.textContent.trim().slice(0, 80), event: true }); } catch (err) { }
  }, true);
  render();
})();
