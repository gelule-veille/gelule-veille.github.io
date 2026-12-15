/* G.E.L.U.L.E.S — accueil : numéros, recherche, carte, outils. */
(function () {
  'use strict';
  var G = window.GELULES;
  var DATA = G.DATA, PLACES = G.PLACES, ISSUES = G.ISSUES, KIT = G.KIT, TOOLS = G.TOOLS;
  var THEMES = [['soin', 'Sevrage et soin'], ['exil', 'Exil et migrations'], ['deces', 'Décès et surdoses'], ['prison', 'Prison et justice'], ['usagers', "Paroles d'usagers"], ['marche', 'Marchés et saisies']];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (x) { return String(x).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var plural = function (n) { return n + (n > 1 ? ' lectures' : ' lecture'); };
  var delay = function (i) { return (Math.min(i, 10) * 40) + 'ms'; };
  var ICON_DL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"></path><path d="M7 10l5 5 5-5"></path><path d="M5 20h14"></path></svg>';
  var ICON_EXT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5"></path></svg>';
  var ICON_X = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
  var ICON_L = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg>';
  var ICON_R = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>';
  var issueBy = {}; ISSUES.forEach(function (i) { issueBy[i.n] = i; });

  var S = { q: '', theme: null, open: null, mode: 'choice', page: 0, zoom: false, mz: 1, mx: 0, my: 0, place: null, pi: 0, kf: 'all' };

  document.querySelectorAll('[data-total]').forEach(function (el) { el.textContent = DATA.length; });
  function setPh() { $('#qb').placeholder = window.matchMedia('(max-width: 720px)').matches ? 'Chercher une lecture' : 'Chercher dans les ' + DATA.length + ' lectures'; }
  setPh(); window.matchMedia('(max-width: 720px)').addEventListener('change', setPh);

  /* Prochain numéro : le 16 du mois qui suit le dernier numéro paru. */
  (function () {
    var M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    var last = ISSUES.reduce(function (a, b) { return b.n > a.n ? b : a; });
    var mi = M.indexOf(last.mois.split(' ')[0]);
    if (mi < 0) return;
    var el = document.getElementById('nextIssue');
    if (el) el.textContent = 'Le n°' + (last.n + 1) + ' arrive le 16 ' + M[(mi + 1) % 12];
  })();

  /* ---------- Les sections apparaissent quand on les atteint ---------- */
  (function () {
    var secs = document.querySelectorAll('main > section.rise');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('js-reveal');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    secs.forEach(function (s) { io.observe(s); });
  })();

  /* ---------- Recherche ---------- */
  function words() { return norm(S.q).split(/\s+/).filter(function (w) { return w.length > 1; }); }
  function hits() {
    var ws = words();
    return DATA.filter(function (r) { var h = norm(r.t + ' ' + r.src + ' ' + r.pays + ' ' + r.sec); return ws.every(function (w) { return h.indexOf(w) >= 0; }); });
  }
  function resItem(r, i, meta) {
    return '<a href="' + esc(r.href) + '" target="_blank" rel="noopener" class="res" style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 12px; border-radius: 8px; border-top: 1px solid var(--line); color: var(--ink); text-decoration: none; animation-delay: ' + delay(i) + '">' +
      '<span style="flex: 1 1 380px; font-weight: 600; font-size: 16px; line-height: 1.4">' + esc(r.t) + '</span>' +
      '<span style="flex: 0 1 auto; font-size: 14px; line-height: 1.4; color: var(--ink-2)">' + esc(meta || (r.src + ' · n°' + r.n)) + '</span></a>';
  }
  function renderPop(show) {
    var pop = $('#pop'), ws = words();
    if (!show || !ws.length) { pop.hidden = true; return; }
    var h = hits();
    var html = h.slice(0, 5).map(function (r, i) {
      return '<a href="' + esc(r.href) + '" target="_blank" rel="noopener" class="res" style="display: block; padding: 10px 12px; border-radius: 8px; color: var(--ink); text-decoration: none; animation-delay: ' + delay(i) + '"><span style="display: block; font-weight: 700; font-size: 15px; line-height: 1.35">' + esc(r.t) + '</span><span style="display: block; font-size: 13px; color: var(--ink-2); margin-top: 2px">N°' + r.n + ' · ' + esc(r.sec) + ' · ' + esc(r.d) + '</span></a>';
    }).join('');
    if (!h.length) html = '<p style="margin: 0; padding: 12px; color: var(--ink-2); font-size: 15px">Aucune lecture pour « ' + esc(S.q.trim()) + ' ». Essayez un pays ou un mot plus court.</p>';
    html += '<button type="button" class="press" data-goresults style="margin-top: 4px; text-align: left; font: 700 14px/1.3 Manrope, sans-serif; padding: 12px; border: 0; border-top: 1px solid var(--line); border-radius: 0 0 8px 8px; background: transparent; color: var(--blue); cursor: pointer">' + (h.length ? 'Voir les ' + plural(h.length) + ' dans « Chercher une lecture »' : 'Parcourir les thèmes') + '</button>';
    pop.innerHTML = html; pop.hidden = false;
  }
  function renderThemes() {
    var qh = hits();
    $('#themes').innerHTML = THEMES.map(function (t) {
      var on = S.theme === t[0];
      var c = qh.filter(function (r) { return r.tags.indexOf(t[0]) >= 0; }).length;
      return '<button type="button" class="chip' + (on ? ' is-on' : '') + '" data-theme="' + t[0] + '" aria-pressed="' + on + '" style="display: inline-flex; gap: 10px; align-items: center; min-height: 46px; padding: 10px 12px 10px 16px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); color: var(--ink); font: 600 16px/1.2 Manrope, sans-serif">' + esc(t[1]) + '<span class="cnt" style="font-size: 13px; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: var(--ground); color: var(--ink-2)">' + c + '</span></button>';
    }).join('');
    var box = $('#res'), ws = words();
    if (!S.theme && !ws.length) { box.hidden = true; return; }
    var res = qh.filter(function (r) { return !S.theme || r.tags.indexOf(S.theme) >= 0; });
    var lab = plural(res.length), tl = S.theme ? THEMES.filter(function (t) { return t[0] === S.theme; })[0][1] : '';
    if (S.theme && ws.length) lab += ' en « ' + tl + ' » pour « ' + S.q.trim() + ' »';
    else if (S.theme) lab += ' en « ' + tl + ' »';
    else lab += ' pour « ' + S.q.trim() + ' »';
    box.className = 'pop';
    box.setAttribute('style', 'margin-top: 20px; background: var(--panel); border: 1px solid var(--line); border-radius: 16px; padding: 16px 18px');
    box.innerHTML = '<div style="display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; margin-bottom: 6px"><p style="margin: 0; font-weight: 700; margin-right: auto; line-height: 1.4" aria-live="polite">' + esc(lab) + '</p><button type="button" class="press" data-clear style="font: 700 14px/1 Manrope, sans-serif; padding: 12px 14px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); color: var(--ink); cursor: pointer">Effacer</button></div>' +
      res.map(function (r, i) { return resItem(r, i); }).join('');
    box.hidden = false;
  }
  var qb = $('#qb');
  qb.addEventListener('input', function () { S.q = qb.value; renderPop(true); renderThemes(); });
  qb.addEventListener('focus', function () { renderPop(true); });
  qb.addEventListener('blur', function () { setTimeout(function () { renderPop(false); }, 150); });
  function goResults() { renderPop(false); qb.blur(); $('#lectures').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  $('#searchForm').addEventListener('submit', function (e) { e.preventDefault(); goResults(); });
  $('#pop').addEventListener('mousedown', function (e) { if (e.target.closest('[data-goresults]')) { e.preventDefault(); goResults(); } });
  $('#themes').addEventListener('click', function (e) { var b = e.target.closest('[data-theme]'); if (!b) return; S.theme = S.theme === b.dataset.theme ? null : b.dataset.theme; renderThemes(); });
  $('#res').addEventListener('click', function (e) { if (e.target.closest('[data-clear]')) { S.theme = null; S.q = ''; qb.value = ''; renderThemes(); } });

  /* ---------- Étagère et fenêtre d'un numéro ---------- */
  $('#shelf').innerHTML = ISSUES.map(function (it) {
    return '<div class="item"><button type="button" class="cover" data-open="' + it.n + '" aria-haspopup="dialog" aria-label="N°' + it.n + ', ' + esc(it.mois) + ' : feuilleter ou télécharger"><img src="' + esc(it.cover) + '" alt="" width="910" height="1287" loading="lazy"><span class="peek" aria-hidden="true">Feuilleter ou télécharger</span>' + (it.isNew ? '<span class="badge">Nouveau</span>' : '') + '</button>' +
      '<div class="cap"><h2>N°' + it.n + ', ' + esc(it.mois) + '</h2><p>' + esc(it.blurb) + '</p>' +
      '<div class="shelf-act"><a class="press sdl" href="' + esc(it.pdf) + '" download="' + esc(it.pdfName) + '">' + ICON_DL + 'Télécharger <span class="sz">(PDF, ' + esc(it.size) + ')</span></a>' +
      '<button type="button" class="press sfl" data-open="' + it.n + '" data-mode="flip"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"></path><path d="M12 6.5v13"></path></svg>Feuilleter</button></div></div></div>';
  }).join('');
  $('#vids').innerHTML = ISSUES.filter(function (i) { return i.video; }).map(function (i) {
    return '<figure class="vid" style="margin: 0"><video controls preload="none" playsinline poster="' + esc(i.videoPoster) + '" data-vid="' + i.n + '"><source src="' + esc(i.video) + '" type="video/mp4">Votre navigateur ne lit pas cette vidéo : <a href="' + esc(i.video) + '">la télécharger</a>.</video><p>N°' + i.n + ', ' + esc(i.mois) + ' <span>· ' + esc(i.videoDur) + '</span></p></figure>';
  }).join('');
  document.querySelectorAll('#vids video').forEach(function (v) { v.addEventListener('play', function () { track('video/jt-n' + v.dataset.vid, 'Vidéo : JT du n°' + v.dataset.vid); }, { once: true }); });
  $('#shelf').addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (!b) return; S.open = +b.dataset.open; S.mode = b.dataset.mode || 'choice'; S.page = 0; S.zoom = false; renderModal(); });

  var lastFocus = null;
  function renderModal() {
    var ov = $('#ov');
    if (S.open === null) { ov.hidden = true; ov.innerHTML = ''; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); return; }
    var cur = issueBy[S.open];
    var items = DATA.filter(function (r) { return r.n === cur.n; });
    var head = '<div style="display: flex; align-items: center; gap: 12px; margin-bottom: 18px">' +
      (S.mode !== 'choice' ? '<button type="button" class="press round" data-back aria-label="Retour">' + ICON_L + '</button>' : '') +
      '<h2 style="margin: 0; margin-right: auto; font-size: 22px; font-weight: 800; line-height: 1.2">N°' + cur.n + ', ' + esc(cur.mois) + '</h2>' +
      '<button type="button" class="press round" data-close aria-label="Fermer">' + ICON_X + '</button></div>';
    var dl = '<a class="press big dl" href="' + esc(cur.pdf) + '" download="' + esc(cur.pdfName) + '" style="background: var(--coral); color: #ffffff; text-decoration: none"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"></path><path d="M7 10l5 5 5-5"></path><path d="M5 20h14"></path></svg><span>Télécharger<small>PDF, ' + esc(cur.size) + '</small></span></a>';
    var body;
    if (S.mode === 'choice') {
      body = '<div class="choice"><img class="mini" src="' + esc(cur.cover) + '" alt="Couverture du n°' + cur.n + '" style="width: 100%; height: auto; border-radius: 6px; box-shadow: 0 18px 32px -16px rgba(31,51,80,0.55)">' +
        '<div style="display: flex; flex-direction: column; gap: 12px; min-width: 0"><p style="margin: 0 0 6px; font-size: 18px; line-height: 1.5; color: var(--ink-2)">' + esc(cur.blurb) + '</p>' +
        '<button type="button" class="press big" data-flip style="background: var(--ink); color: #ffffff"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"></path><path d="M12 6.5v13"></path></svg><span>Feuilleter en ligne<small>' + cur.pages + ' pages, sans rien télécharger</small></span></button>' + dl +
        (cur.video ? '<button type="button" class="press big" data-video style="background: var(--panel); color: var(--ink); border: 1.5px solid var(--line)"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M10 9.5v5l4.5-2.5z"></path></svg><span>Regarder le JT de la gélule<small>' + esc(cur.videoDur) + ' en vidéo</small></span></button>' : '') +
        '<h3 style="margin: 14px 0 2px; font-size: 15px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: var(--ink-2)">Au sommaire · ' + items.length + ' lectures</h3><div style="display: flex; flex-direction: column">' +
        items.map(function (r, i) { return '<a href="' + esc(r.href) + '" target="_blank" rel="noopener" class="res" style="display: block; padding: 10px 8px; border-radius: 8px; border-top: 1px solid var(--line); color: var(--ink); text-decoration: none; animation-delay: ' + delay(i) + '"><span style="display: block; font-size: 12px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--coral-dark)">' + esc(r.sec) + '</span><span style="display: block; font-weight: 600; font-size: 16px; line-height: 1.4">' + esc(r.t) + '</span></a>'; }).join('') +
        '</div></div></div>';
    } else if (S.mode === 'video') {
      body = '<video controls autoplay playsinline poster="' + esc(cur.videoPoster) + '" style="display: block; width: min(100%, calc((100vh - 200px) * 0.8)); aspect-ratio: 1080/1350; height: auto; margin: 0 auto; border-radius: 12px; background: #1d2340"><source src="' + esc(cur.video) + '" type="video/mp4"></video>';
    } else {
      var n = cur.pageSrc.length;
      body = '<div style="display: flex; flex-direction: column; gap: 16px"><button type="button" class="stage' + (S.zoom ? ' is-zoom' : '') + '" data-zoompage aria-label="' + (S.zoom ? 'Réduire la page' : 'Agrandir la page') + '">' +
        cur.pageSrc.map(function (src, i) { return '<img class="pg ' + (i === S.page ? 'is-cur' : i < S.page ? 'is-prev' : 'is-next') + '" src="' + esc(src) + '" alt="Page ' + (i + 1) + ' du n°' + cur.n + '">'; }).join('') + '</button>' +
        '<div class="nav"><button type="button" class="press round" data-page="-1" aria-label="Page précédente"' + (S.page === 0 ? ' disabled' : '') + '>' + ICON_L + '</button><p style="margin: 0; font-weight: 700; min-width: 7em; text-align: center" aria-live="polite">Page ' + (S.page + 1) + ' sur ' + n + '</p><button type="button" class="press round" data-page="1" aria-label="Page suivante"' + (S.page >= n - 1 ? ' disabled' : '') + '>' + ICON_R + '</button></div>' +
        '<div class="thumbs">' + cur.pageSrc.map(function (src, i) { return '<button type="button" class="th' + (i === S.page ? ' is-on' : '') + '" data-goto="' + i + '" aria-label="Aller à la page ' + (i + 1) + '"><img src="' + esc(src) + '" alt=""></button>'; }).join('') + '</div>' +
        '<p style="margin: 0; text-align: center; font-size: 15px; color: var(--ink-2)">Touchez la page pour l\'agrandir. <a href="' + esc(cur.pdf) + '" download="' + esc(cur.pdfName) + '" style="font-weight: 700; padding: 6px 2px">Télécharger ce numéro (PDF, ' + esc(cur.size) + ')</a></p></div>';
    }
    var wasHidden = ov.hidden;
    ov.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="N°' + cur.n + ', ' + esc(cur.mois) + '">' + head + body + '</div>';
    if (!wasHidden) { var sh = ov.querySelector('.sheet'); sh.style.animation = 'none'; }
    ov.hidden = false; document.body.style.overflow = 'hidden';
    if (wasHidden) { lastFocus = document.activeElement; ov.querySelector('[data-close]').focus(); }
  }
  $('#ov').addEventListener('click', function (e) {
    var t = e.target;
    if (t === e.currentTarget || t.closest('[data-close]')) { S.open = null; renderModal(); return; }
    if (t.closest('[data-flip]')) { S.mode = 'flip'; S.page = 0; S.zoom = false; renderModal(); return; }
    if (t.closest('[data-video]')) { S.mode = 'video'; renderModal(); track('video/jt-n' + S.open, 'Vidéo : JT du n°' + S.open); return; }
    if (t.closest('[data-back]')) { S.mode = 'choice'; renderModal(); return; }
    if (t.closest('[data-zoompage]')) { S.zoom = !S.zoom; renderModal(); return; }
    var p = t.closest('[data-page]'); if (p) { flip(+p.dataset.page); return; }
    var g = t.closest('[data-goto]'); if (g) { S.page = +g.dataset.goto; renderModal(); }
  });
  function flip(d) { var n = issueBy[S.open].pageSrc.length; S.page = Math.max(0, Math.min(n - 1, S.page + d)); renderModal(); }
  document.addEventListener('keydown', function (e) {
    if (S.open !== null) {
      if (e.key === 'Escape') { S.open = null; renderModal(); }
      else if (S.mode === 'flip' && e.key === 'ArrowRight') flip(1);
      else if (S.mode === 'flip' && e.key === 'ArrowLeft') flip(-1);
    } else if (S.place && e.key === 'Escape') { S.place = null; renderMap(); }
  });

  /* ---------- Carte ---------- */
  var vp = $('#mapvp'), mapin = $('#mapin');
  var mq = window.matchMedia('(max-width: 720px)');
  function kx() { return mq.matches ? 1.822 : 1; }
  function clampXY(x, y, z) { var k = kx(); return { mx: Math.min(0, Math.max(100 - 100 * z * k, x)), my: Math.min(0, Math.max(100 - 100 * z, y)) }; }
  function setView(z, x, y) { var c = clampXY(x, y, z); S.mz = z; S.mx = c.mx; S.my = c.my; }
  function zoomAt(sx, sy, z2) { var k = kx(); var px = (sx - S.mx) / (S.mz * k), py = (sy - S.my) / S.mz; z2 = Math.max(1, Math.min(6, z2)); setView(z2, sx - px * z2 * k, sy - py * z2); renderMap(); }
  function resetView() { setView(1, 50 - 50.6 * kx(), 0); }
  resetView();
  var counts = {}; DATA.forEach(function (r) { r.pl.forEach(function (p) { counts[p] = (counts[p] || 0) + 1; }); });
  var ids = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || PLACES[a].label.localeCompare(PLACES[b].label, 'fr'); });
  $('#mapCount').textContent = DATA.length + ' lectures dans ' + ids.length + ' lieux';
  var unpl = DATA.filter(function (r) { return !r.pl.length; }).length;
  $('#unplaced').innerHTML = unpl ? unpl + (unpl > 1 ? ' lectures portent' : ' lecture porte') + ' sur plusieurs pays sans lieu précis : retrouvez-les dans le <a href="lectures.html">tableau</a>.' : '';
  var cluSig = '';
  var lastN = Math.max.apply(null, ISSUES.map(function (i) { return i.n; }));
  var fresh = {}; DATA.forEach(function (r) { if (r.n === lastN) r.pl.forEach(function (p) { fresh[p] = true; }); });
  $('#pts').innerHTML = '<div id="clu"></div>' + ids.map(function (id, i) {
    var P = PLACES[id], c = counts[id], d = Math.round(12 + 7 * Math.sqrt(c));
    return '<button type="button" class="pt new' + (P.kind === 'r' ? ' r' : '') + (fresh[id] ? ' fresh' : '') + '" data-place="' + id + '" style="left: ' + P.x + '%; top: ' + P.y + '%; width: ' + d + 'px; height: ' + d + 'px; margin-left: ' + (-d / 2) + 'px; margin-top: ' + (-d / 2) + 'px" aria-label="' + esc(P.label + ' : ' + plural(c)) + '"><span class="dot" style="animation-delay: ' + (i * 45) + 'ms"></span><span class="tip">' + esc(P.label + ' · ' + c) + '</span></button>';
  }).join('');
  $('#places').innerHTML = ids.map(function (id) {
    return '<button type="button" class="chip" data-place="' + id + '" style="display: inline-flex; gap: 8px; align-items: center; min-height: 44px; padding: 8px 10px 8px 14px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); color: var(--ink); font: 600 15px/1.2 Manrope, sans-serif">' + esc(PLACES[id].label) + '<span class="cnt" style="font-size: 12px; font-weight: 700; padding: 3px 7px; border-radius: 999px; background: var(--ground); color: var(--ink-2)">' + counts[id] + '</span></button>';
  }).join('');

  function focusPlace(id) { var P = PLACES[id], k = kx(), z2 = Math.max(S.mz, 2.6); S.place = id; S.pi = 0; setView(z2, 50 - P.x * z2 * k, 50 - P.y * z2); renderMap(true); }
  function renderMap(newPopup) {
    mapin.style.left = S.mx.toFixed(2) + '%'; mapin.style.top = S.my.toFixed(2) + '%'; mapin.style.transform = 'scale(' + S.mz.toFixed(3) + ')';
    vp.classList.toggle('is-zoomed', S.mz > 1);
    var inv = 'scale(' + (1 / S.mz).toFixed(3) + ')';
    document.querySelectorAll('#pts .pt').forEach(function (b) { b.style.transform = inv; b.classList.toggle('is-sel', b.dataset.place === S.place); });
    /* Regroupe les points qui se chevauchent à l'écran ; un clic sur le groupe zoome dessus. */
    var W = vp.clientWidth, H = vp.clientHeight, k = kx();
    var size = function (c) { return 12 + 7 * Math.sqrt(c); };
    var gs = ids.filter(function (id) { return id !== S.place; }).map(function (id) {
      var P = PLACES[id]; return { ids: [id], c: counts[id], x: S.mx / 100 * W + P.x / 100 * W * k * S.mz, y: S.my / 100 * H + P.y / 100 * H * S.mz };
    });
    for (var merged = true; merged;) {
      merged = false;
      for (var i1 = 0; i1 < gs.length && !merged; i1++) for (var i2 = i1 + 1; i2 < gs.length; i2++) {
        var A = gs[i1], B = gs[i2], ra = (size(A.c) + (A.ids.length > 1 ? 4 : 0)) / 2, rb = (size(B.c) + (B.ids.length > 1 ? 4 : 0)) / 2;
        if (Math.hypot(A.x - B.x, A.y - B.y) < ra + rb + 3) {
          var c = A.c + B.c;
          gs[i1] = { ids: A.ids.concat(B.ids), c: c, x: (A.x * A.c + B.x * B.c) / c, y: (A.y * A.c + B.y * B.c) / c };
          gs.splice(i2, 1); merged = true; break;
        }
      }
    }
    var groups = gs.filter(function (g) { return g.ids.length > 1; }).map(function (g) { return g.ids; });
    var hidden = {}; groups.forEach(function (g) { g.forEach(function (id) { hidden[id] = true; }); });
    document.querySelectorAll('#pts .pt[data-place]').forEach(function (b) { b.classList.toggle('in-clu', !!hidden[b.dataset.place]); });
    var sig = groups.map(function (g) { return g.join('+'); }).join('|') + '@' + S.mz.toFixed(3);
    if (sig !== cluSig) {
      cluSig = sig;
      $('#clu').innerHTML = groups.map(function (g) {
        var tot = 0, x = 0, y = 0;
        g.forEach(function (id) { tot += counts[id]; x += PLACES[id].x * counts[id]; y += PLACES[id].y * counts[id]; });
        x /= tot; y /= tot;
        var d = Math.round(size(tot) + 4), names = g.map(function (id) { return PLACES[id].label; });
        return '<button type="button" class="pt clu' + (g.some(function (id) { return fresh[id]; }) ? ' fresh' : '') + '" data-clu="' + x.toFixed(2) + ',' + y.toFixed(2) + '" style="left: ' + x.toFixed(2) + '%; top: ' + y.toFixed(2) + '%; width: ' + d + 'px; height: ' + d + 'px; margin-left: ' + (-d / 2) + 'px; margin-top: ' + (-d / 2) + 'px; transform: ' + inv + '" aria-label="' + esc(names.join(', ') + ' : ' + plural(tot) + '. Zoomer') + '"><span class="dot">' + tot + '</span><span class="tip">' + esc((names.length > 3 ? names.slice(0, 3).join(', ') + '…' : names.join(', ')) + ' · zoomer') + '</span></button>';
      }).join('');
    }
    document.querySelectorAll('#places .chip').forEach(function (b) { var on = b.dataset.place === S.place; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    var pop = $('#mpop');
    if (!S.place) { pop.hidden = true; return; }
    var items = DATA.filter(function (r) { return r.pl.indexOf(S.place) >= 0; }).sort(function (a, b) { return b.n - a.n; });
    var pi = Math.min(S.pi, items.length - 1), r = items[pi], iss = issueBy[r.n], P = PLACES[S.place];
    var sx = S.mx + P.x * S.mz * kx();
    var pos = function (v) { return 'max(12px, min(calc(' + v.toFixed(1) + '% + 22px), calc(100% - 372px)))'; };
    pop.style.left = sx < 55 ? pos(sx) : 'auto'; pop.style.right = sx < 55 ? 'auto' : pos(100 - sx); pop.style.top = '12px';
    pop.setAttribute('aria-label', P.label);
    pop.innerHTML = '<div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px"><p style="margin: 0; margin-right: auto; font-weight: 800; font-size: 16px">' + esc(P.label) + ' <span style="font-weight: 600; color: var(--ink-2)">· ' + plural(items.length) + '</span></p><button type="button" class="press mclose" data-unpick aria-label="Fermer">' + ICON_X + '</button></div>' +
      '<div class="mcard">' + (r.thumb ? '<button type="button" class="mthumb" data-gopage="' + r.n + ',' + r.tpage + '" aria-label="Voir ce passage dans le n°' + r.n + ', page ' + r.tpage + '"><img src="' + esc(r.thumb) + '" alt=""><span class="mthumb-l">Dans le n°' + r.n + ', p. ' + r.tpage + ' · feuilleter</span></button>' : '') +
      '<span style="display: block; font-size: 12px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--coral-dark)">n°' + r.n + ' · ' + esc(r.sec) + '</span>' +
      '<h4 style="margin: 4px 0 4px; font-size: 18px; line-height: 1.3; font-weight: 800">' + esc(r.t) + '</h4>' +
      '<p style="margin: 0 0 10px; font-size: 13px; color: var(--ink-2)">' + esc(r.src) + ' · ' + esc(r.d) + '</p>' +
      '<p style="margin: 0 0 14px; font-size: 15px; line-height: 1.5">' + esc(r.res) + '</p>' +
      '<div style="display: flex; flex-wrap: wrap; gap: 8px"><a class="press" href="' + esc(iss.pdf) + '" download="' + esc(iss.pdfName) + '" style="display: inline-flex; gap: 8px; align-items: center; min-height: 44px; padding: 10px 14px; border-radius: 10px; background: var(--coral); color: #ffffff; text-decoration: none; font-weight: 700; font-size: 15px">' + ICON_DL + 'Télécharger le n°' + r.n + '</a>' +
      '<a class="docx press" href="' + esc(r.href) + '" target="_blank" rel="noopener">' + ICON_EXT + 'Voir la source</a></div></div>' +
      (items.length > 1 ? '<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--line)"><button type="button" class="press mclose" data-lect="-1" aria-label="Lecture précédente"' + (pi === 0 ? ' disabled' : '') + '>' + ICON_L + '</button><span style="font-weight: 700; font-size: 14px">Lecture ' + (pi + 1) + ' sur ' + items.length + '</span><button type="button" class="press mclose" data-lect="1" aria-label="Lecture suivante"' + (pi >= items.length - 1 ? ' disabled' : '') + '>' + ICON_R + '</button></div>' : '');
    if (newPopup || pop.hidden) { pop.style.animation = 'none'; void pop.offsetWidth; pop.style.animation = ''; }
    pop.hidden = false;
  }
  var drag = null;
  vp.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button') || e.target.closest('.mpop')) return;
    var r = vp.getBoundingClientRect();
    drag = { sx: e.clientX, sy: e.clientY, x: S.mx, y: S.my, w: r.width, h: r.height, moved: false, id: e.pointerId };
  });
  vp.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = (e.clientX - drag.sx) / drag.w * 100, dy = (e.clientY - drag.sy) / drag.h * 100;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 0.8) return;
    if (!drag.moved) { drag.moved = true; vp.classList.add('is-drag'); try { vp.setPointerCapture(drag.id); } catch (err) { } }
    setView(S.mz, drag.x + dx, drag.y + dy); renderMap();
  });
  function endDrag(click) {
    if (!drag) return;
    var wasClick = !drag.moved; drag = null; vp.classList.remove('is-drag');
    if (click && wasClick && S.place) { S.place = null; renderMap(); }
  }
  vp.addEventListener('pointerup', function () { endDrag(true); });
  vp.addEventListener('pointercancel', function () { endDrag(false); });
  /* Molette (et pincement au pavé tactile) : zoom autour du pointeur. Aux limites, on laisse la page défiler. */
  var wheelRaf = null, wheelAcc = 0, wheelPt = null;
  vp.addEventListener('wheel', function (e) {
    if (e.target.closest('.mpop')) return;
    var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    if ((dy > 0 && S.mz <= 1.001) || (dy < 0 && S.mz >= 5.999)) return;
    e.preventDefault();
    var r = vp.getBoundingClientRect();
    wheelPt = [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100];
    wheelAcc += dy;
    if (!wheelRaf) wheelRaf = requestAnimationFrame(function () {
      var z = S.mz * Math.exp(-wheelAcc * (e.ctrlKey ? 0.01 : 0.0012));
      wheelAcc = 0; wheelRaf = null;
      vp.classList.add('is-drag');
      zoomAt(wheelPt[0], wheelPt[1], z);
      clearTimeout(vp._wt); vp._wt = setTimeout(function () { vp.classList.remove('is-drag'); }, 150);
    });
  }, { passive: false });
  vp.addEventListener('dblclick', function (e) {
    if (e.target.closest('button') || e.target.closest('.mpop')) return;
    var r = vp.getBoundingClientRect();
    zoomAt((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100, S.mz * 2);
  });
  vp.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]');
    if (z) { if (z.dataset.zoom === 'in') zoomAt(50, 50, S.mz * 1.6); else if (z.dataset.zoom === 'out') zoomAt(50, 50, S.mz / 1.6); else { S.place = null; resetView(); renderMap(); } return; }
    var cl = e.target.closest('[data-clu]');
    if (cl) { var q = cl.dataset.clu.split(','), k = kx(); zoomAt(S.mx + (+q[0]) * S.mz * k, S.my + (+q[1]) * S.mz, Math.min(6, S.mz * 2.6)); track('carte/groupe', 'Carte : zoom sur un groupe'); return; }
    var p = e.target.closest('#pts [data-place]'); if (p) { focusPlace(p.dataset.place); return; }
    var gp = e.target.closest('[data-gopage]');
    if (gp) { var q = gp.dataset.gopage.split(','); S.open = +q[0]; S.mode = 'flip'; S.page = +q[1] - 1; S.zoom = false; track('carte/extrait-n' + q[0], 'Carte : extrait du n°' + q[0]); renderModal(); return; }
    if (e.target.closest('[data-unpick]')) { S.place = null; renderMap(); return; }
    var l = e.target.closest('[data-lect]'); if (l) { S.pi = Math.max(0, S.pi + +l.dataset.lect); renderMap(); }
  });
  $('#places').addEventListener('click', function (e) { var b = e.target.closest('[data-place]'); if (b) { focusPlace(b.dataset.place); vp.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
  mq.addEventListener('change', function () { resetView(); S.place = null; renderMap(); });
  renderMap();

  /* ---------- Outils ---------- */
  var KF = [['all', 'Tout'], ['perso', 'Pour les personnes concernées'], ['pro', 'Pour les professionnels'], ['Arabe', 'En arabe'], ['Darija', 'En darija'], ['FALC', 'Facile à lire (FALC)']];
  var match = function (o, id) { return id === 'all' || o.aud === id || o.langs.indexOf(id) >= 0; };
  function renderKit() {
    $('#kitf').innerHTML = KF.map(function (f) {
      var on = S.kf === f[0];
      return '<button type="button" class="chip' + (on ? ' is-on' : '') + '" data-kf="' + f[0] + '" aria-pressed="' + on + '" style="display: inline-flex; gap: 10px; align-items: center; min-height: 46px; padding: 10px 12px 10px 16px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); color: var(--ink); font: 600 16px/1.2 Manrope, sans-serif">' + esc(f[1]) + '<span class="cnt" style="font-size: 13px; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: var(--ground); color: var(--ink-2)">' + KIT.filter(function (o) { return match(o, f[0]); }).length + '</span></button>';
    }).join('');
    $('#kit').innerHTML = KIT.filter(function (o) { return match(o, S.kf); }).map(function (o, i) {
      return '<article class="tool kit" style="animation-delay: ' + (i * 60) + 'ms"><div class="kthumb"><img src="' + esc(o.thumb) + '" alt="Aperçu : ' + esc(o.title) + '" loading="lazy"></div>' +
        '<div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="tag aud">' + esc(o.audL) + '</span>' + o.langs.map(function (l) { return '<span class="tag lang">' + esc(l) + '</span>'; }).join('') + '</div>' +
        '<h3>' + esc(o.title) + '</h3><p>' + esc(o.desc) + '</p><p style="font-size: 14px"><b style="color: var(--ink)">Bus Paris Marseille</b> · ' + esc(o.pages) + '</p>' +
        '<div style="margin-top: auto; display: flex; flex-wrap: wrap; gap: 8px"><a class="dlb press" href="' + esc(o.pdf) + '" download="' + esc(o.pdfName) + '">' + ICON_DL + 'PDF · ' + esc(o.pdfSize) + '</a>' +
        (o.docx ? '<a class="press docx" href="' + esc(o.docx) + '" download="' + esc(o.docxName) + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"></path><path d="M13.5 6.5l4 4"></path></svg>Word à compléter</a>' : '') + '</div></article>';
    }).join('') + '<article class="tool add"><h3>Votre équipe a fait un outil ?</h3><p>Affiche, plaquette, fiche, vidéo : envoyez-le-nous, on l\'ajoute ici avec le nom de votre équipe.</p><a class="press" data-track="contact/proposer-un-outil" href="mailto:gelule.veille@gmail.com?subject=' + encodeURIComponent('Proposer un outil pour G.E.L.U.L.E.S') + '&body=' + encodeURIComponent("Bonjour,\n\nNotre équipe propose cet outil (en pièce jointe) :\n- Titre :\n- Équipe et ville :\n- Public visé :\n- Langues :\n\nMerci !") + '" style="align-self: flex-start; display: inline-flex; align-items: center; min-height: 44px; padding: 10px 14px; border-radius: 10px; border: 1.5px solid var(--ink); color: var(--ink); text-decoration: none; font-weight: 700">Proposer un outil</a></article>';
  }
  $('#kitf').addEventListener('click', function (e) { var b = e.target.closest('[data-kf]'); if (b) { S.kf = b.dataset.kf; renderKit(); } });
  renderKit();
  $('#inst').innerHTML = TOOLS.map(function (o, i) {
    return '<a href="' + esc(o.href) + '" target="_blank" rel="noopener" class="res inst" style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; padding: 14px 4px; border-top: ' + (i ? '1px solid var(--line)' : '0') + '; color: var(--ink); text-decoration: none"><span style="flex: 1 1 420px; min-width: 0"><span style="display: block; font-size: 12px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--coral-dark)">' + esc(o.type) + '</span><span style="display: block; font-weight: 700; font-size: 16px; line-height: 1.4">' + esc(o.title) + '</span></span><span style="flex: 0 1 auto; font-size: 14px; color: var(--ink-2)">' + esc(o.org) + ' ↗</span></a>';
  }).join('');

  /* ---------- Abonnement : formulaire envoyé à Brevo (liste « Abonnés G.E.L.U.L.E.S ») ---------- */
  var sent = false;
  $('#subForm').addEventListener('submit', function (e) {
    var v = $('#email').value.trim(), msg = $('#subMsg'), f = e.currentTarget;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      e.preventDefault();
      msg.textContent = "Vérifiez l'adresse : il manque sans doute un @ ou un point.";
      f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); return;
    }
    sent = true;
    f.querySelector('button[type="submit"]').disabled = true;
    msg.textContent = 'Inscription en cours…';
    track('abonnement/inscription', 'Inscription à la newsletter');
  });
  $('#brevoFrame').addEventListener('load', function () {
    if (!sent) return;
    sent = false;
    var f = $('#subForm');
    f.querySelector('button[type="submit"]').disabled = false;
    $('#email').value = '';
    $('#subMsg').textContent = "C'est noté ! Vous recevrez le n°4 le 16 janvier. Si un mail de confirmation arrive, cliquez sur son lien (et pensez à regarder dans les indésirables).";
  });

  /* ---------- Confirmation visuelle après un téléchargement ---------- */
  var CHECK = '<svg class="chk" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[download].press');
    if (!a || a.classList.contains('is-done')) return;
    var keep = a.innerHTML, w = a.offsetWidth;
    a.style.minWidth = w + 'px';
    a.classList.add('is-done');
    a.innerHTML = CHECK + '<span>Téléchargé</span>';
    setTimeout(function () { a.innerHTML = keep; a.classList.remove('is-done'); a.style.minWidth = ''; }, 2400);
  });

  /* ---------- Mesure d'audience (GoatCounter, sans cookies) : téléchargements et clics utiles ---------- */
  function track(path, title) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path, title: title || path, event: true }); } catch (err) { }
  }
  var slug = function (x) { return String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a, button'); if (!a) return;
    if (a.dataset.track) { track(a.dataset.track); return; }
    if (a.hasAttribute('download')) { track('telechargement/' + a.getAttribute('download'), 'Téléchargement : ' + a.getAttribute('download')); return; }
    if (a.matches('[data-flip]')) { track('feuilletage/n' + S.open, 'Feuilletage du n°' + S.open); return; }
    if (a.matches('[data-place]')) { track('carte/' + a.dataset.place, 'Carte : ' + PLACES[a.dataset.place].label); return; }
    if (a.matches('[data-open]')) { track('numero/n' + a.dataset.open, 'Ouverture du n°' + a.dataset.open); return; }
    if (a.matches('[data-theme]')) { track('theme/' + a.dataset.theme, 'Thème : ' + a.dataset.theme); return; }
    if (a.tagName === 'A' && a.target === '_blank') { track('source/' + slug(a.textContent), 'Source : ' + a.textContent.trim().slice(0, 80)); return; }
    if (a.tagName === 'A' && /^mailto:/.test(a.getAttribute('href') || '')) track('contact/mail', 'Clic sur l\'adresse mail');
  }, true);
  var searchTimer = null;
  qb.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { var w = words(); if (w.length) track('recherche/' + slug(S.q), 'Recherche : ' + S.q.trim().slice(0, 60)); }, 1500);
  });

  renderThemes();
})();
