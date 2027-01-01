/* G.E.L.U.L.E.S — accueil : numéros, recherche, carte, outils. */
(function () {
  'use strict';
  var G = window.GELULES;
  var DATA = G.DATA, PLACES = G.PLACES, ISSUES = G.ISSUES, KIT = G.KIT, TOOLS = G.TOOLS;
  var THEMES = [['soin', 'Sevrage et soin'], ['exil', 'Exil et migrations'], ['deces', 'Décès et surdoses'], ['prison', 'Prison et justice'], ['usagers', "Paroles d'usagers"], ['marche', 'Marchés et saisies']];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (x) { return String(x).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  /* Texte cherché : le contenu de la lecture et le nom de ses thèmes */
  var hay = function (r) { return norm(r.t + ' ' + r.src + ' ' + r.pays + ' ' + r.sec + ' ' + (r.res || '') + ' ' + THEMES.filter(function (t) { return r.tags.indexOf(t[0]) >= 0; }).map(function (t) { return t[1]; }).join(' ')); };
  var tel = function () { return window.matchMedia('(max-width: 720px)').matches; };
  var plural = function (n) { return n + (n > 1 ? ' lectures' : ' lecture'); };
  var delay = function (i) { return (Math.min(i, 10) * 40) + 'ms'; };
  var ICON_DL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"></path><path d="M7 10l5 5 5-5"></path><path d="M5 20h14"></path></svg>';
  var ICON_GLOBE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path><path d="M12 3c2.8 2.6 2.8 15.4 0 18M12 3c-2.8 2.6-2.8 15.4 0 18"></path></svg>';
  var ICON_PHONE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"></rect><path d="M10.5 18h3"></path></svg>';
  var ICON_EXT_S = '<svg class="ext" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5"></path></svg>';
  var ICON_EXT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5"></path></svg>';
  var ICON_X = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
  var ICON_L = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg>';
  var ICON_R = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>';
  var issueBy = {}; ISSUES.forEach(function (i) { issueBy[i.n] = i; });

  var S = { q: '', theme: null, open: null, mode: 'choice', page: 0, zoom: false, mz: 1, mx: 0, my: 0, place: null, pi: 0, kf: 'all' };

  document.querySelectorAll('[data-total]').forEach(function (el) { el.textContent = DATA.length; });
  function setPh() { $('#qb').placeholder = window.matchMedia('(max-width: 720px)').matches ? 'Chercher une lecture' : 'Chercher dans les ' + DATA.length + ' lectures'; var l = $('#ql'); if (l) l.placeholder = tel() ? 'Un pays, un mot…' : 'Un pays, un public, un mot (« prison », « Tunisie »…)'; }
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

  /* ---------- Overdrive : l'étagère s'ouvre en éventail la première fois qu'on la voit (ordinateur) ---------- */
  (function () {
    var sh = $('#shelf');
    if (!sh || !('IntersectionObserver' in window) || !window.matchMedia('(min-width: 721px) and (prefers-reduced-motion: no-preference)').matches) return;
    sh.classList.add('fan-ready');
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      setTimeout(function () { sh.classList.add('fan-in'); sh.classList.remove('fan-ready'); setTimeout(function () { sh.classList.remove('fan-in'); }, 1300); }, 380);
    }, { threshold: 0.35 });
    io.observe(sh);
  })();

  /* ---------- Menu de sections : apparaît quand l'accès rapide sort de l'écran, suit la section en cours ---------- */
  (function () {
    var nav = $('#secnav'), quick = document.querySelector('.quick');
    if (!nav || !('IntersectionObserver' in window)) return;
    nav.inert = true;
    new IntersectionObserver(function (es) { var on = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; nav.classList.toggle('on', on); nav.inert = !on; }).observe(quick);
    var links = {}; nav.querySelectorAll('[data-sec]').forEach(function (a) { links[a.dataset.sec] = a; });
    var cur = null;
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) cur = en.target.id; });
      Object.keys(links).forEach(function (k) { links[k].classList.toggle('is-on', k === cur); if (k === cur) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current'); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (k) { var el = document.getElementById(k); if (el) spy.observe(el); });
  })();

  /* ---------- Recherche ---------- */
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function fmtD(d) { var p = String(d).split('/'); if (p.length === 3) return (+p[0]) + ' ' + MOIS[+p[1] - 1] + ' 20' + p[2]; if (p.length === 2) return MOIS[+p[0] - 1] + ' 20' + p[1]; return d; }
  function words() { return norm(S.q).split(/\s+/).filter(function (w) { return w.length > 1; }); }
  function hits() {
    var ws = words();
    return DATA.filter(function (r) { var h = hay(r); return ws.every(function (w) { return h.indexOf(w) >= 0; }); });
  }
  function resItem(r, i, meta) {
    return '<div class="res resrow" style="padding: 12px; border-radius: 8px; border-top: 1px solid var(--line); animation-delay: ' + delay(i) + '">' +
      '<div style="display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline"><a href="' + esc(r.href) + '" target="_blank" rel="noopener" class="srcl" style="flex: 1 1 380px; font-weight: 600; font-size: 16px; line-height: 1.4; color: var(--ink); text-decoration: none">' + esc(r.t) + ' ' + ICON_EXT_S + '<span class="visually-hidden"> (source, nouvel onglet)</span></a>' +
      '<span style="flex: 0 1 auto; font-size: 14px; line-height: 1.4; color: var(--ink-2)">' + esc(meta || (r.src + ' · n°' + r.n + ' · ' + fmtD(r.d))) + '</span></div>' +
      (r.res ? '<details class="sum"><summary>Notre résumé</summary><p>' + esc(r.res) + '</p>' + (r.tpage ? '<button type="button" class="press golink" data-gopage="' + r.n + ',' + r.tpage + '">Lire dans le n°' + r.n + ', p. ' + r.tpage + '</button>' : '') + ' <button type="button" class="press golink" data-copyref="' + DATA.indexOf(r) + '">Copier la référence</button></details>' : '') + '</div>';
  }
  function renderPop(show) {
    var pop = $('#pop'), ws = words();
    if (!show || !ws.length) { pop.hidden = true; return; }
    var h = hits();
    var html = h.slice(0, 5).map(function (r, i) {
      return '<a href="' + esc(r.href) + '" target="_blank" rel="noopener" class="res" style="display: block; padding: 10px 12px; border-radius: 8px; color: var(--ink); text-decoration: none; animation-delay: ' + delay(i) + '"><span style="display: block; font-weight: 700; font-size: 15px; line-height: 1.35">' + esc(r.t) + ' ' + ICON_EXT_S + '</span><span style="display: block; font-size: 13px; color: var(--ink-2); margin-top: 2px">n°' + r.n + ' · ' + esc(r.sec) + ' · ' + fmtD(r.d) + '</span></a>';
    }).join('');
    if (!h.length) html = '<p style="margin: 0; padding: 12px; color: var(--ink-2); font-size: 15px">Aucune lecture pour « ' + esc(S.q.trim()) + ' ». Essayez un pays ou un mot plus court.</p>';
    popIdx = -1;
    html += '<button type="button" class="press" data-goresults style="margin-top: 4px; text-align: left; font: 700 14px/1.3 Manrope, sans-serif; padding: 12px; border: 0; border-top: 1px solid var(--line); border-radius: 0 0 8px 8px; background: transparent; color: var(--blue); cursor: pointer">' + (h.length ? (h.length > 1 ? 'Voir les ' + plural(h.length) + ', avec nos résumés' : 'Voir la lecture, avec notre résumé') : 'Parcourir les thèmes') + '</button>';
    pop.innerHTML = html; pop.hidden = false;
    pop.querySelectorAll('a.res, [data-goresults]').forEach(function (el, i) { el.id = 'opt' + i; el.setAttribute('role', 'option'); el.setAttribute('tabindex', '-1'); });
    qb.setAttribute('aria-expanded', 'true');
  }
  var popIdx = -1;
  function popOpts() { return [].slice.call(document.querySelectorAll('#pop a.res, #pop [data-goresults]')); }
  function popMove(d) {
    var o = popOpts(); if (!o.length) return;
    popIdx = (popIdx + d + o.length) % o.length;
    o.forEach(function (el, i) { el.classList.toggle('is-act', i === popIdx); el.setAttribute('aria-selected', i === popIdx); });
    qb.setAttribute('aria-activedescendant', o[popIdx].id);
    o[popIdx].scrollIntoView({ block: 'nearest' });
  }
  function renderThemes() {
    var qh = hits();
    $('#themes').innerHTML = THEMES.map(function (t) {
      var on = S.theme === t[0];
      var c = qh.filter(function (r) { return r.tags.indexOf(t[0]) >= 0; }).length;
      return '<button type="button" class="chip' + (on ? ' is-on' : '') + (!c && !on ? ' is-zero' : '') + '" data-theme="' + t[0] + '" aria-pressed="' + on + '"' + (!c && !on ? ' aria-disabled="true"' : '') + ' style="display: inline-flex; gap: 10px; align-items: center; min-height: 46px; padding: 10px 12px 10px 16px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); color: var(--ink); font: 600 16px/1.2 Manrope, sans-serif">' + esc(t[1]) + '<span class="cnt" style="font-size: 13px; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: var(--ground); color: var(--ink-2)">' + c + '</span></button>';
    }).join('');
    var box = $('#res'), ws = words();
    if (!S.theme && !ws.length) { box.hidden = true; $('#lectures').classList.remove('has-res'); return; }
    var res = qh.filter(function (r) { return !S.theme || r.tags.indexOf(S.theme) >= 0; });
    var lab = plural(res.length), tl = S.theme ? THEMES.filter(function (t) { return t[0] === S.theme; })[0][1] : '';
    if (S.theme && ws.length) lab += ' en « ' + tl + ' » pour « ' + S.q.trim() + ' »';
    else if (S.theme) lab += ' en « ' + tl + ' »';
    else lab += ' pour « ' + S.q.trim() + ' »';
    box.className = 'pop';
    box.setAttribute('style', 'margin-top: 20px; background: var(--panel); border: 1px solid var(--line); border-radius: 16px; padding: 16px 18px');
    box.innerHTML = '<div style="display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; margin-bottom: 6px"><p style="margin: 0; font-weight: 700; margin-right: auto; line-height: 1.4" aria-live="polite">' + esc(lab) + '</p>' + flyChips(ws) + '<button type="button" class="press" data-clear style="font: 700 14px/1 Manrope, sans-serif; padding: 12px 14px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); color: var(--ink); cursor: pointer">Effacer</button></div>' +
      (res.length ? res.map(function (r, i) { return resItem(r, i); }).join('') : emptyState(ws, tl));
    box.hidden = false;
    $('#lectures').classList.add('has-res');
  }
  /* Copier une référence propre, prête pour un compte rendu ou un staff */
  function copyRef(btn) {
    var r = DATA[+btn.dataset.copyref]; if (!r) return;
    var txt = r.t + '. ' + r.src + ', ' + fmtD(r.d) + '. ' + r.href + ' (via G.E.L.U.L.E.S n°' + r.n + ')';
    var ok = function () { var k = btn.textContent; btn.classList.add('is-done'); btn.textContent = 'Copiée, prête pour votre compte rendu'; setTimeout(function () { btn.textContent = k; btn.classList.remove('is-done'); }, 2200); track('reference/copie', 'Référence copiée'); };
    var fallback = function () { var t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (err) { } t.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
  }
  /* Overdrive : une recherche qui nomme un lieu propose d'y voler sur le globe */
  function flyChips(ws) {
    if (!ws.length || !window.d3) return '';
    var found = Object.keys(PLACES).filter(function (id) {
      var lab = norm(PLACES[id].label);
      return DATA.some(function (r) { return r.pl.indexOf(id) >= 0; }) && ws.some(function (w) { return w.length >= 3 && lab.indexOf(w) >= 0; });
    }).slice(0, 2);
    return found.map(function (id) { return '<button type="button" class="press flyto" data-flyto="' + id + '">' + ICON_GLOBE + 'Voir ' + esc(PLACES[id].label) + ' sur le globe</button>'; }).join('');
  }
  function trySuggestions() {
    return ['prison', 'Tunisie', 'Algérie', 'exilés', 'décès', 'surdose', 'mineurs', 'Norvège', 'Sahel', 'Turquie'].map(function (w) {
      var n = norm(w); return [w, DATA.filter(function (r) { return hay(r).indexOf(n) >= 0; }).length];
    }).filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 4);
  }
  function emptyState(ws, tl) {
    var b = 'style="font: 700 14px/1.2 Manrope, sans-serif; min-height: 44px; padding: 10px 14px; border: 1.5px solid var(--line); border-radius: 10px; background: var(--panel); color: var(--ink); cursor: pointer"';
    var acts = [];
    if (S.theme && ws.length) acts.push('<button type="button" class="press" data-drop-theme ' + b + '>Retirer le thème « ' + esc(tl) + ' »</button>');
    if (ws.length > 1) acts.push('<button type="button" class="press" data-one-word="' + esc(ws[0]) + '" ' + b + '>Chercher seulement « ' + esc(S.q.trim().split(/\s+/)[0]) + ' »</button>');
    acts.push('<a href="lectures.html" class="press" ' + b.replace('cursor: pointer', 'cursor: pointer; text-decoration: none; display: inline-flex; align-items: center') + '>Parcourir le tableau des lectures</a>');
    return '<div style="border-top: 1px solid var(--line); padding: 16px 4px 4px"><p style="margin: 0 0 12px; color: var(--ink-2); line-height: 1.5">Rien ne correspond. Essayez un pays, un public ou un mot plus court :</p><div class="try">' + trySuggestions().map(function (x) { return '<button type="button" class="chip trychip" data-try="' + esc(x[0]) + '">' + esc(x[0]) + '<span class="cnt">' + x[1] + '</span></button>'; }).join('') + '</div><p style="margin: 12px 0 12px; color: var(--ink-2)">Ou :</p><div style="display: flex; flex-wrap: wrap; gap: 8px">' + acts.join('') + '</div></div>';
  }
  var qb = $('#qb');
  var ql = $('#ql');
  qb.addEventListener('input', function () { S.q = qb.value; ql.value = qb.value; renderPop(true); renderThemes(); });
  ql.addEventListener('input', function () { S.q = qb.value = ql.value; renderThemes(); });
  $('#lform').addEventListener('submit', function (e) { e.preventDefault(); ql.blur(); });
  qb.addEventListener('focus', function () { renderPop(true); });
  qb.addEventListener('blur', function () { setTimeout(function () { renderPop(false); qb.setAttribute('aria-expanded', 'false'); qb.removeAttribute('aria-activedescendant'); }, 150); });
  qb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if ($('#pop').hidden) renderPop(true); popMove(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); popMove(-1); }
    else if (e.key === 'Escape') { if (!$('#pop').hidden) { e.stopPropagation(); renderPop(false); qb.setAttribute('aria-expanded', 'false'); } }
    else if (e.key === 'Enter' && popIdx >= 0) {
      var o = popOpts()[popIdx];
      if (o) { e.preventDefault(); if (o.matches('[data-goresults]')) goResults(); else { track('source/' + o.textContent.trim().slice(0, 40), 'Source : ' + o.textContent.trim().slice(0, 80)); window.open(o.href, '_blank', 'noopener'); } }
    }
  });
  function goResults() { renderPop(false); qb.blur(); $('#lectures').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  $('#searchForm').addEventListener('submit', function (e) { e.preventDefault(); goResults(); });
  $('#pop').addEventListener('mousedown', function (e) { if (e.target.closest('[data-goresults]')) { e.preventDefault(); goResults(); } });
  $('#themes').addEventListener('click', function (e) { var b = e.target.closest('[data-theme]'); if (!b || b.getAttribute('aria-disabled') === 'true') return; S.theme = S.theme === b.dataset.theme ? null : b.dataset.theme; renderThemes(); pushState(); });
  $('#res').addEventListener('click', function (e) {
    if (e.target.closest('[data-clear]')) { S.theme = null; S.q = ''; qb.value = ql.value = ''; renderThemes(); pushState(); }
    else if (e.target.closest('[data-gopage]')) { var gp = e.target.closest('[data-gopage]'), q = gp.dataset.gopage.split(','); S.open = +q[0]; S.mode = 'flip'; S.page = +q[1] - 1; S.zoom = false; track('lectures/extrait-n' + q[0], 'Résultats : extrait du n°' + q[0]); renderModal(); }
    else if (e.target.closest('[data-drop-theme]')) { S.theme = null; renderThemes(); pushState(); }
    else if (e.target.closest('[data-flyto]')) {
      var fb = e.target.closest('[data-flyto]'), id = fb.dataset.flyto, rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('#mapvp').scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'center' });
      track('globe/vol-' + id, 'Recherche : vol vers ' + PLACES[id].label);
      setTimeout(function () { focusPlace(id, fb); }, rm ? 0 : 550);
    }
    else if (e.target.closest('[data-copyref]')) { copyRef(e.target.closest('[data-copyref]')); }
    else if (e.target.closest('[data-try]')) { S.q = qb.value = ql.value = e.target.closest('[data-try]').dataset.try; renderThemes(); }
    else { var w = e.target.closest('[data-one-word]'); if (w) { S.q = qb.value = ql.value = S.q.trim().split(/\s+/)[0]; renderThemes(); } }
  });

  /* Vidéo introuvable : un message à la place d'un lecteur muet */
  function watchVideo(v) {
    var src = v.querySelector('source') || v;
    src.addEventListener('error', function () {
      var n = +v.dataset.vid, i = issueBy[n], box = v.parentNode;
      if (!i || box.querySelector('.verr')) return;
      var d = document.createElement('div'); d.className = 'verr'; d.setAttribute('role', 'status');
      d.innerHTML = '<p>Vidéo indisponible pour le moment.</p><a class="press" href="' + esc(i.pdf) + '" download="' + esc(i.pdfName) + '">' + ICON_DL + 'Télécharger le n°' + n + ' (PDF)</a>';
      box.style.position = 'relative'; box.appendChild(d);
      track('video/erreur-n' + n, 'Vidéo indisponible : n°' + n);
    });
  }

  /* ---------- Un filtre ou un lieu se partage par l'adresse (?theme=exil, ?lieu=uk) ---------- */
  var restoring = false;
  function pushState() {
    if (restoring || !window.history || !history.pushState) return;
    var q = new URLSearchParams();
    if (S.theme) q.set('theme', S.theme);
    if (S.place) q.set('lieu', S.place);
    var url = location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash;
    if (url !== location.pathname + location.search + location.hash) history.pushState({ g: 1 }, '', url);
  }
  function readState(first) {
    var q = new URLSearchParams(location.search), th = q.get('theme'), li = q.get('lieu');
    restoring = true;
    S.theme = THEMES.some(function (t) { return t[0] === th; }) ? th : null;
    renderThemes();
    if (li && PLACES[li]) { if (S.place !== li) focusPlace(li); }
    else if (S.place) { S.place = null; renderMap(); }
    restoring = false;
    var lire = /^(\d+)-(\d+)$/.exec(q.get('lire') || '');
    if (first && lire && issueBy[+lire[1]]) { S.open = +lire[1]; S.mode = 'flip'; S.page = Math.max(0, Math.min(issueBy[+lire[1]].pageSrc.length - 1, +lire[2] - 1)); S.zoom = false; renderModal(); }
    if (first && (th || li)) setTimeout(function () { (li ? $('#carte') : $('#lectures')).scrollIntoView({ block: 'start' }); }, 50);
  }
  window.addEventListener('popstate', function () { readState(false); });

  /* ---------- La gélule se souvient des numéros lus (sur cet appareil seulement) ---------- */
  function loadList(k) { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (err) { return []; } }
  var LU = loadList('gelules-lu'), DL = loadList('gelules-dl');
  var LU_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
  var DL_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"></path><path d="M7 10l5 5 5-5"></path><path d="M5 20h14"></path></svg>';
  function pill(n, fresh) {
    if (LU.indexOf(n) >= 0) return ' <span class="lu' + (fresh ? ' is-new' : '') + '" title="Lu jusqu\'au bout, sur cet appareil">' + LU_ICON + 'Lu</span>';
    if (DL.indexOf(n) >= 0) return ' <span class="lu dl' + (fresh ? ' is-new' : '') + '" title="Téléchargé sur cet appareil">' + DL_ICON + 'Téléchargé</span>';
    return '';
  }
  function mark(n, kind) {
    var list = kind === 'lu' ? LU : DL, key = kind === 'lu' ? 'gelules-lu' : 'gelules-dl';
    if (list.indexOf(n) >= 0) return;
    list.push(n); try { localStorage.setItem(key, JSON.stringify(list)); } catch (err) { }
    var h = document.querySelector('#shelf .item[data-n="' + n + '"] .cap h2'); if (!h) return;
    var old = h.querySelector('.lu'); if (old) old.remove();
    h.insertAdjacentHTML('beforeend', pill(n, true));
  }
  function markRead(n) { mark(n, 'lu'); }

  /* ---------- Étagère et fenêtre d'un numéro ---------- */
  $('#shelf').innerHTML = ISSUES.map(function (it) {
    return '<div class="item' + (it.isNew ? ' is-cur' : '') + '" data-n="' + it.n + '"><button type="button" class="cover" data-open="' + it.n + '" aria-haspopup="dialog" aria-label="n°' + it.n + ', ' + esc(it.mois) + ' : feuilleter ou télécharger"><img src="' + esc(it.cover) + '" alt="" width="910" height="1287" loading="lazy"><span class="peek" aria-hidden="true">Feuilleter ou télécharger</span>' + (it.isNew ? '<span class="badge">Nouveau</span>' : '') + '</button>' +
      '<div class="cap"><h2>n°' + it.n + ', ' + esc(it.mois) + pill(it.n) + '</h2><p>' + esc(it.blurb) + '</p><p class="meta">PDF, ' + it.pages + ' pages, ' + esc(it.size) + '</p>' + (it.pdfPhone ? '<a class="phonel for-ordi" href="' + esc(it.pdfPhone) + '" download="' + esc(it.pdfPhoneName) + '">' + ICON_PHONE + 'Version téléphone, gros texte</a>' : '') +
      '<div class="shelf-act">' + (it.pdfPhone ? '<a class="press sdl for-tel" href="' + esc(it.pdfPhone) + '" target="_blank" rel="noopener" data-track="telechargement/' + esc(it.pdfPhoneName) + '">' + ICON_PHONE + 'Lire sur téléphone<span class="visually-hidden"> (nouvel onglet)</span></a>' : '') + '<a class="press sdl' + (it.isNew ? '' : ' sdl-old') + (it.pdfPhone ? ' for-ordi' : '') + '" href="' + esc(it.pdf) + '" download="' + esc(it.pdfName) + '">' + ICON_DL + 'Télécharger <span class="sz">(PDF, ' + esc(it.size) + ')</span></a>' +
      '<button type="button" class="press sfl" data-open="' + it.n + '" data-mode="flip"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"></path><path d="M12 6.5v13"></path></svg>Feuilleter</button></div>' + (it.pdfPhone ? '<a class="phonel for-tel" href="' + esc(it.pdf) + '" download="' + esc(it.pdfName) + '">' + ICON_DL + 'Version à imprimer (A4)</a>' : '') + '</div></div>';
  }).join('');
  $('#vids').innerHTML = ISSUES.filter(function (i) { return i.video; }).map(function (i) {
    return '<figure class="vid" style="margin: 0"><div class="vframe"><video preload="none" playsinline poster="' + esc(i.videoPoster) + '" data-vid="' + i.n + '"><source src="' + esc(i.video) + '" type="video/mp4">Votre navigateur ne lit pas cette vidéo : <a href="' + esc(i.video) + '">la télécharger</a>.</video><button type="button" class="vplay" data-play aria-label="Regarder le JT du n°' + i.n + ' (' + esc(i.videoDur) + ')"><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></button></div><p>n°' + i.n + ', ' + esc(i.mois) + ' <span>· ' + esc(i.videoDur) + '</span>' + (i.videoSujet ? '<span class="vsuj">' + esc(i.videoSujet) + '</span>' : '') + '</p></figure>';
  }).join('');
  $('#vids').addEventListener('click', function (e) {
    var b = e.target.closest('[data-play]'); if (!b) return;
    var v = b.parentNode.querySelector('video'); v.controls = true; b.hidden = true;
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () { });
    v.focus({ preventScroll: true });
  });
  document.querySelectorAll('#vids video').forEach(function (v) { v.addEventListener('play', function () { track('video/jt-n' + v.dataset.vid, 'Vidéo : JT du n°' + v.dataset.vid); }, { once: true }); watchVideo(v); });
  $('#shelf').addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (!b) return; S.open = +b.dataset.open; S.mode = b.dataset.mode || 'choice'; S.page = 0; S.zoom = false; renderModal(); });

  var lastFocus = null;
  /* ---------- Overdrive 1 : la couverture de l'étagère devient la liseuse (View Transitions) ---------- */
  var vtOpen = null, vtBusy = false;
  function canVT() { return !!document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function modalImg() { return document.querySelector('#ov .mini') || document.querySelector('#ov .pg.is-cur'); }
  function shelfImg(n) { return document.querySelector('#shelf .item[data-n="' + n + '"] .cover img'); }
  function renderModal() {
    var ov = $('#ov'), opening = S.open !== null && ov.hidden, closing = S.open === null && !ov.hidden;
    if (vtBusy || !canVT() || !(opening || closing)) { renderModalCore(); if (S.open !== null) vtOpen = S.open; return; }
    var from = opening ? shelfImg(S.open) : modalImg(), n = opening ? S.open : vtOpen;
    if (!from) { renderModalCore(); vtOpen = S.open; return; }
    vtBusy = true; from.style.viewTransitionName = 'gcover';
    document.documentElement.classList.add('vt-' + (opening ? 'open' : 'close'));
    var vt = document.startViewTransition(function () {
      from.style.viewTransitionName = '';
      renderModalCore();
      var to = opening ? modalImg() : shelfImg(n);
      if (to) { to.style.viewTransitionName = 'gcover'; if (to.decode) return to.decode().catch(function () { }); }
    });
    vt.finished.finally(function () {
      var to = opening ? modalImg() : shelfImg(n);
      if (to) to.style.viewTransitionName = '';
      document.documentElement.classList.remove('vt-open', 'vt-close');
      vtBusy = false;
    });
    if (S.open !== null) vtOpen = S.open;
  }
  function renderModalCore() {
    var ov = $('#ov');
    if (S.open === null) { ov.hidden = true; ov.innerHTML = ''; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); return; }
    var cur = issueBy[S.open];
    var items = DATA.filter(function (r) { return r.n === cur.n; });
    var head = '<div style="display: flex; align-items: center; gap: 12px; margin-bottom: 18px">' +
      (S.mode !== 'choice' ? '<button type="button" class="press round" data-back aria-label="Retour">' + ICON_L + '</button>' : '') +
      '<h2 style="margin: 0; margin-right: auto; font-size: 22px; font-weight: 800; line-height: 1.2">n°' + cur.n + ', ' + esc(cur.mois) + '</h2>' +
      '<button type="button" class="press round" data-close aria-label="Fermer">' + ICON_X + '</button></div>';
    var dl = '<a class="press big dl" href="' + esc(cur.pdf) + '" download="' + esc(cur.pdfName) + '" style="background: var(--coral); color: #ffffff; text-decoration: none"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"></path><path d="M7 10l5 5 5-5"></path><path d="M5 20h14"></path></svg><span>Télécharger<small>PDF, ' + esc(cur.size) + '</small></span></a>' + (cur.pdfPhone ? '<a class="phonel" href="' + esc(cur.pdfPhone) + '" download="' + esc(cur.pdfPhoneName) + '">' + ICON_PHONE + 'Ou la version téléphone : une colonne, gros texte, sans zoomer</a>' : '');
    var phone = cur.pdfPhone && tel(), lire = '';
    if (phone) {
      lire = '<a class="press big" href="' + esc(cur.pdfPhone) + '" target="_blank" rel="noopener" data-track="telechargement/' + esc(cur.pdfPhoneName) + '" style="background: var(--coral); color: #ffffff; text-decoration: none">' + ICON_PHONE.replace('width="16" height="16"', 'width="28" height="28"') + '<span>Lire sur téléphone<small>Une colonne, gros texte, sans zoomer</small></span></a>';
      dl = '<a class="phonel" href="' + esc(cur.pdf) + '" download="' + esc(cur.pdfName) + '">' + ICON_DL + 'Version à imprimer (A4, ' + esc(cur.size) + ')</a>';
    }
    var body;
    if (S.mode === 'choice') {
      body = '<div class="choice"><img class="mini" src="' + esc(cur.cover) + '" alt="Couverture du n°' + cur.n + '" style="width: 100%; height: auto; border-radius: 6px; box-shadow: 0 18px 32px -16px rgba(31,51,80,0.55)">' +
        '<div style="display: flex; flex-direction: column; gap: 12px; min-width: 0"><p style="margin: 0 0 6px; font-size: 18px; line-height: 1.5; color: var(--ink-2)">' + esc(cur.blurb) + '</p>' +
        lire + '<button type="button" class="press big" data-flip style="background: var(--ink); color: #ffffff"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"></path><path d="M12 6.5v13"></path></svg><span>Feuilleter en ligne<small>' + cur.pages + ' pages, sans rien télécharger</small></span></button>' + dl +
        (cur.video ? '<button type="button" class="press big" data-video style="background: var(--panel); color: var(--ink); border: 1.5px solid var(--line)"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M10 9.5v5l4.5-2.5z"></path></svg><span>Regarder le JT de la gélule<small>' + esc(cur.videoDur) + ' en vidéo</small></span></button>' : '') +
        '<h3 style="margin: 14px 0 2px; font-size: 15px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: var(--ink-2)">Au sommaire · ' + items.length + ' lectures</h3><div style="display: flex; flex-direction: column">' +
        items.map(function (r, i) { return '<a href="' + esc(r.href) + '" target="_blank" rel="noopener" class="res" style="display: block; padding: 10px 8px; border-radius: 8px; border-top: 1px solid var(--line); color: var(--ink); text-decoration: none; animation-delay: ' + delay(i) + '"><span style="display: block; font-size: 12px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--coral-dark)">' + esc(r.sec) + '</span><span style="display: block; font-weight: 600; font-size: 16px; line-height: 1.4">' + esc(r.t) + '</span></a>'; }).join('') +
        '</div></div></div>';
    } else if (S.mode === 'video') {
      body = '<video data-vid="' + cur.n + '" controls autoplay playsinline poster="' + esc(cur.videoPoster) + '" style="display: block; width: min(100%, calc((100vh - 200px) * 0.8)); aspect-ratio: 1080/1350; height: auto; margin: 0 auto; border-radius: 12px; background: #1d2340"><source src="' + esc(cur.video) + '" type="video/mp4"></video>';
    } else {
      var n = cur.pageSrc.length;
      body = '<div style="display: flex; flex-direction: column; gap: 16px"><button type="button" class="stage' + (S.zoom ? ' is-zoom' : '') + '" data-zoompage aria-label="' + (S.zoom ? 'Réduire la page' : 'Agrandir la page') + '">' +
        cur.pageSrc.map(function (src, i) { return '<img class="pg ' + (i === S.page ? 'is-cur' : i < S.page ? 'is-prev' : 'is-next') + '" src="' + esc(src) + '" alt="Page ' + (i + 1) + ' du n°' + cur.n + '">'; }).join('') + '</button>' +
        '<div class="nav"><button type="button" class="press round" data-page="-1" aria-label="Page précédente"' + (S.page === 0 ? ' disabled' : '') + '>' + ICON_L + '</button><p style="margin: 0; font-weight: 700; min-width: 7em; text-align: center" aria-live="polite">Page ' + (S.page + 1) + ' sur ' + n + '</p><button type="button" class="press round" data-page="1" aria-label="Page suivante"' + (S.page >= n - 1 ? ' disabled' : '') + '>' + ICON_R + '</button></div>' +
        (S.page === n - 1 ? finCard(cur) : '') + '<div class="thumbs">' + cur.pageSrc.map(function (src, i) { return '<button type="button" class="th' + (i === S.page ? ' is-on' : '') + '" data-goto="' + i + '" aria-label="Aller à la page ' + (i + 1) + '"><img src="' + esc(src) + '" alt=""></button>'; }).join('') + '</div>' +
        '<p style="margin: 0; text-align: center; font-size: 15px; color: var(--ink-2)">Sélectionnez la page pour l\'agrandir. ' + (phone ? '<a class="rdl" href="' + esc(cur.pdfPhone) + '" target="_blank" rel="noopener" data-track="telechargement/' + esc(cur.pdfPhoneName) + '">Lire en gros texte</a>' : '<a class="rdl" href="' + esc(cur.pdf) + '" download="' + esc(cur.pdfName) + '">Télécharger ce numéro (PDF, ' + esc(cur.size) + ')</a>') + '</p></div>';
    }
    var wasHidden = ov.hidden;
    ov.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="n°' + cur.n + ', ' + esc(cur.mois) + '">' + head + body + '</div>';
    if (!wasHidden) { var sh = ov.querySelector('.sheet'); sh.style.animation = 'none'; }
    if (S.mode === 'flip') { S.seen = S.seen && S.seen.n === cur.n ? S.seen : { n: cur.n, p: {} }; S.seen.p[S.page] = 1; if (Object.keys(S.seen.p).length === cur.pageSrc.length) markRead(cur.n); }
    var finEl = ov.querySelector('.fin');
    if (finEl && S.finSeen !== cur.n) { S.finSeen = cur.n; finEl.setAttribute('role', 'status'); if (window.matchMedia('(max-width: 720px)').matches) setTimeout(function () { finEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 350); }
    ov.hidden = false; document.body.style.overflow = 'hidden';
    var mv = ov.querySelector('video'); if (mv) { var wrap = document.createElement('div'); mv.parentNode.insertBefore(wrap, mv); wrap.appendChild(mv); watchVideo(mv); }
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
    var g = t.closest('[data-goto]'); if (g) { S.page = +g.dataset.goto; renderModal(); return; }
    if (t.closest('[data-tosub]')) { S.open = null; renderModal(); var ab = $('#abonnement'); ab.scrollIntoView({ behavior: 'smooth', block: 'center' }); var em = $('#email'); if (em) setTimeout(function () { em.focus({ preventScroll: true }); }, 450); track('lecture/fin-abonnement', 'Fin de lecture : vers abonnement'); return; }
    var oi = t.closest('[data-open-issue]'); if (oi) { S.open = +oi.dataset.openIssue; S.mode = 'flip'; S.page = 0; S.zoom = false; renderModal(); }
  });
  function finCard(cur) {
    var last = ISSUES.reduce(function (a, b) { return b.n > a.n ? b : a; });
    var next = ($('#nextIssue') && $('#nextIssue').textContent) || '';
    return '<div class="fin">' + GEL_FIN + '<div>' +
      (cur.n === last.n ? '<p class="t">' + esc(next || 'Le prochain numéro arrive bientôt') + '.</p><button type="button" class="press golink" data-tosub>Le recevoir par mail</button>'
        : '<p class="t">La suite est dans le n°' + (cur.n + 1) + '.</p><button type="button" class="press golink" data-open-issue="' + (cur.n + 1) + '">Feuilleter le n°' + (cur.n + 1) + '</button>') + '</div></div>';
  }
  function flip(d) { var n = issueBy[S.open].pageSrc.length; S.page = Math.max(0, Math.min(n - 1, S.page + d)); renderModal(); }
  document.addEventListener('keydown', function (e) {
    if (S.open !== null && e.key === 'Tab') {
      var f = [].slice.call($('#ov').querySelectorAll('a[href], button:not([disabled]), video[controls], [tabindex="0"]')).filter(function (el) { return el.offsetParent !== null; });
      if (f.length) {
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !$('#ov').contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !$('#ov').contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    }
    if (S.open !== null) {
      if (e.key === 'Escape') { S.open = null; renderModal(); }
      else if (S.mode === 'flip' && e.key === 'ArrowRight') flip(1);
      else if (S.mode === 'flip' && e.key === 'ArrowLeft') flip(-1);
    } else if (S.place && e.key === 'Escape') { closePlace(); }
  });

  /* ---------- Globe (d3-geo, projection orthographique) ---------- */
  var vp = $('#mapvp'), cv = $('#globe'), ctx = cv.getContext('2d'), sc = $('#stars'), sctx = sc.getContext('2d'), rocketLayer = $('#rocket'), spaceLayer = $('#space');
  var mq = window.matchMedia('(max-width: 720px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HAS_D3 = !!(window.d3 && d3.geoOrthographic && window.topojson);
  var proj = HAS_D3 ? d3.geoOrthographic().clipAngle(90).precision(0.5) : null;
  var gpath = HAS_D3 ? d3.geoPath(proj, ctx) : null;
  var grat = HAS_D3 ? d3.geoGraticule10() : null;
  var Gl = { rot: [-12, -28, 0], k: 1, land: null, borders: null, hi: false, spin: !reduce, idleT: null };
  var Q = { ema: 8, lite: false, starsAt: -1e9, slow: 0 };
  var GR = { key: '' };
  var W = 0, H = 0, DPR = 1, BASE = 1, STARS = [];
  var K_MIN = 0.45, K_MAX = 9;
  function rnd(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  function resize() {
    DPR = Q.lite ? Math.min(1.25, window.devicePixelRatio || 1) : Math.min(2, window.devicePixelRatio || 1); W = vp.clientWidth; H = vp.clientHeight;
    cv.width = sc.width = Math.round(W * DPR); cv.height = sc.height = Math.round(H * DPR); cv.style.width = sc.style.width = W + 'px'; cv.style.height = sc.style.height = H + 'px';
    BASE = Math.min(W, H) * 0.42;
    var r = rnd(42), n = Math.round(W * H / 1800); STARS = [];
    for (var i = 0; i < n; i++) STARS.push([r() * W, r() * H, 0.3 + r() * 1.1, 0.25 + r() * 0.7, r() * 6.28]);
    Q.starsDrawn = false; GR.key = ''; if (GPU) GPU.size();
  }
  /* ---------- Rendu du globe par la carte graphique ----------
     La carte du monde est peinte une fois dans une texture ; ensuite, tourner ou zoomer ne coûte presque rien.
     À l'arrêt, le tracé net (d3, canevas 2D) se pose par-dessus. Sans carte graphique : tracé 2D seul. */
  var GPU = (function () {
    var c = $('#globegl'), gl = null, TW = 4096;
    if (!c || !HAS_D3) return null;
    try { gl = c.getContext('webgl2', { alpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }); } catch (err) { }
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < TW) return null;
    var inf = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(inf ? inf.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return null;   /* carte graphique simulée par le processeur : plus lent que le tracé 2D */
    var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    var FS = ['#version 300 es', 'precision highp float;', 'uniform vec2 C;uniform float R,px,lod;uniform vec3 rot;uniform sampler2D T;out vec4 o;',
      'float rg(vec2 p,vec2 c0,float r0,float r1){vec2 d=p-c0;float dr=r1-r0,a=dot(c0,c0)-dr*dr,b=2.*(dot(d,c0)-r0*dr),c=dot(d,d)-r0*r0;return clamp((-b-sqrt(max(b*b-4.*a*c,0.)))/(2.*a),0.,1.);}',
      'void main(){vec2 p=(gl_FragCoord.xy-C)/R;float r=length(p);if(r>1.17){o=vec4(0.);return;}',
      'float ga=.35*clamp((1.16-r)/.2,0.,1.);vec3 glow=vec3(120.,180.,220.)/255.;vec4 bg=vec4(glow*ga,ga);',
      'float z=sqrt(max(0.,1.-r*r)),s0=rot.y,c0=rot.z;float la=asin(clamp(p.y*c0+z*s0,-1.,1.)),lo=rot.x+atan(p.x,z*c0-p.y*s0);',
      'vec3 m=textureLod(T,vec2(lo/6.2831853+.5,.5-la/3.1415927),lod).rgb;',
      'vec3 col=mix(vec3(58.,99.,144.),vec3(27.,49.,80.),rg(p,vec2(-.35,.35),.1,1.))/255.;',
      'col=mix(col,vec3(1.),m.b*.07);col=mix(col,vec3(238.,242.,246.)/255.,m.r);col=mix(col,vec3(159.,176.,196.)/255.,m.g);',
      'col=mix(col,vec3(10.,20.,40.)/255.,.28*rg(p,vec2(-.3,.3),.2,1.02));',
      'col=mix(col,vec3(1.),.35*(1.-smoothstep(.5,1.5,abs(r-1.)*R/px)));',
      'float e=clamp((1.-r)*R+.5,0.,1.);o=mix(bg,vec4(col,1.),e);}'].join('\n');
    function sh(t, src) { var x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['C', 'R', 'px', 'lod', 'rot'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    var api = { ready: false, dead: false,
      paint: function (land, borders, fine) {            /* terres en rouge, frontières en vert, graticule en bleu */
        var t = document.createElement('canvas'); t.width = TW; t.height = TW / 2;
        var x = t.getContext('2d'), P = d3.geoPath(d3.geoEquirectangular().scale(TW / 6.2831853).translate([TW / 2, TW / 4]).precision(0.3), x), w = fine ? 0.9 : 1.6;
        x.fillStyle = '#000'; x.fillRect(0, 0, TW, TW / 2); x.globalCompositeOperation = 'lighter';
        x.beginPath(); P(land); x.fillStyle = '#f00'; x.fill();
        x.beginPath(); P(borders); x.strokeStyle = '#0f0'; x.lineWidth = w; x.stroke();
        x.beginPath(); P(grat); x.strokeStyle = '#00f'; x.lineWidth = w; x.stroke();
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t); gl.generateMipmap(gl.TEXTURE_2D); api.ready = true;
      },
      size: function () { c.width = cv.width; c.height = cv.height; c.style.width = W + 'px'; c.style.height = H + 'px'; },
      draw: function (R) {
        var f = -Gl.rot[1] * Math.PI / 180, r = R * DPR;
        gl.viewport(0, 0, c.width, c.height);
        gl.uniform2f(U.C, c.width / 2, c.height / 2); gl.uniform1f(U.R, r); gl.uniform1f(U.px, DPR);
        gl.uniform1f(U.lod, Math.max(0, Math.log(TW / (6.2831853 * r)) / Math.LN2));
        gl.uniform3f(U.rot, -Gl.rot[0] * Math.PI / 180, Math.sin(f), Math.cos(f));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } };
    c.addEventListener('webglcontextlost', function () { api.dead = true; c.style.display = 'none'; draw(); });
    return api;
  })();
  function gpuOn() { return !!(GPU && GPU.ready && !GPU.dead); }
  function globeMsg(t) { var g = $('#gload'); if (!g) return; if (t) { g.textContent = t; g.hidden = false; } else g.hidden = true; }
  function loadWorld(file, hi) {
    if (!HAS_D3) return;
    fetch(file).then(function (x) { if (!x.ok) throw new Error(x.status); return x.json(); }).then(function (w) {
      globeMsg('');
      Gl.land = topojson.feature(w, w.objects.countries);
      Gl.borders = topojson.mesh(w, w.objects.countries, function (a, b) { return a !== b; });
      Gl.hi = hi;
      if (GPU && !GPU.dead) try { GPU.paint(Gl.land, Gl.borders, hi); } catch (err) { GPU.dead = true; }
      draw();
    }).catch(function () { if (!hi) globeMsg('Le globe n\'a pas pu se charger. Choisissez un lieu dans la liste ci-dessous.'); });
  }
  var counts = {}; DATA.forEach(function (r) { r.pl.forEach(function (p) { counts[p] = (counts[p] || 0) + 1; }); });
  var ids = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || PLACES[a].label.localeCompare(PLACES[b].label, 'fr'); });
  var lastN = Math.max.apply(null, ISSUES.map(function (i) { return i.n; }));
  var fresh = {}; DATA.forEach(function (r) { if (r.n === lastN) r.pl.forEach(function (p) { fresh[p] = true; }); });
  $('#mapCount').textContent = DATA.length + ' lectures dans ' + ids.length + ' lieux';
  var unpl = DATA.filter(function (r) { return !r.pl.length; }).length;
  $('#unplaced').innerHTML = unpl ? unpl + (unpl > 1 ? ' lectures portent' : ' lecture porte') + ' sur plusieurs pays sans lieu précis : retrouvez-les dans le <a href="lectures.html">tableau</a>.' : '';
  var size = function (c) { return 12 + 7 * Math.sqrt(c); };
  $('#pts').innerHTML = '<div id="clu"></div>' + ids.map(function (id, i) {
    var P = PLACES[id], c = counts[id], d = Math.round(size(c));
    return '<button type="button" class="pt new' + (P.kind === 'r' ? ' r' : '') + (fresh[id] ? ' fresh' : '') + '" data-place="' + id + '" style="width: ' + d + 'px; height: ' + d + 'px; margin-left: ' + (-d / 2) + 'px; margin-top: ' + (-d / 2) + 'px" aria-label="' + esc(P.label + ' : ' + plural(c)) + '"><span class="dot" style="animation-delay: ' + (i * 45) + 'ms"></span><span class="tip">' + esc(P.label + ' · ' + c) + '</span></button>';
  }).join('');
  $('#places').innerHTML = ids.map(function (id, i) {
    return '<button type="button" class="chip' + (i >= 7 ? ' more' : '') + '" data-place="' + id + '" style="display: inline-flex; gap: 8px; align-items: center; min-height: 44px; padding: 8px 10px 8px 14px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); color: var(--ink); font: 600 15px/1.2 Manrope, sans-serif">' + esc(PLACES[id].label) + '<span class="cnt" style="font-size: 12px; font-weight: 700; padding: 3px 7px; border-radius: 999px; background: var(--ground); color: var(--ink-2)">' + counts[id] + '</span></button>';
  }).join('');
  if (ids.length > 10) {
    $('#places').classList.add('is-fold');
    $('#places').insertAdjacentHTML('beforeend', '<button type="button" class="chip morebtn" aria-expanded="false" aria-controls="places">Tous les lieux (' + ids.length + ')</button>');
  }
  var btnBy = {}; document.querySelectorAll('#pts .pt[data-place]').forEach(function (b) { btnBy[b.dataset.place] = b; });
  var LL = function (id) { return [PLACES[id].lon, PLACES[id].lat]; };
  var screenPos = {};

  /* Globe allégé : les étoiles scintillent à 5 images/s (pas à chaque image), et sur un appareil lent
     (sans carte graphique) le globe ne tourne plus tout seul : il reste net et se manipule toujours. */
  function drawStars(force) {
    var now = performance.now(), twinkle = !(reduce || paused || Q.lite);
    if (!force && (!twinkle || now - Q.starsAt < 200)) return;
    Q.starsAt = now;
    var t = now / 1000;
    sctx.setTransform(DPR, 0, 0, DPR, 0, 0); sctx.clearRect(0, 0, W, H); sctx.fillStyle = '#ffffff';
    for (var i = 0; i < STARS.length; i++) {
      var s = STARS[i], a = twinkle ? s[3] * (0.75 + 0.25 * Math.sin(t * 1.3 + s[4])) : s[3];
      sctx.globalAlpha = a; sctx.beginPath(); sctx.arc(s[0], s[1], s[2], 0, 6.283); sctx.fill();
    }
    sctx.globalAlpha = 1;
  }
  function draw(moving, sharp) {
    if (!W) resize();
    var t0 = performance.now();
    drawStars(!Q.starsDrawn); Q.starsDrawn = true;
    if (!HAS_D3) return;
    var R = BASE * Gl.k;
    proj.translate([W / 2, H / 2]).scale(R).rotate(Gl.rot);
    if (gpuOn() && !sharp) {
      GPU.draw(R);
      if (Q.ink) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); Q.ink = false; }
      placePoints();
      if (Gl.k > 2.6 && !Gl.hi && !Gl.loadingHi) { Gl.loadingHi = true; loadWorld('assets/data/countries-50m.json', true); }
      clearTimeout(Q.sharpT); if (!moving) Q.sharpT = setTimeout(function () { if (!drag && !anim) draw(false, true); }, 160);
      return;
    }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H); Q.ink = true;
    var gk = W + 'x' + H + 'x' + R.toFixed(1);
    if (GR.key !== gk) {   /* dégradés recalculés seulement si la taille ou le zoom change */
      GR.key = gk;
      GR.glow = ctx.createRadialGradient(W / 2, H / 2, R * 0.96, W / 2, H / 2, R * 1.16);
      GR.glow.addColorStop(0, 'rgba(120,180,220,0.35)'); GR.glow.addColorStop(1, 'rgba(120,180,220,0)');
      GR.ocean = ctx.createRadialGradient(W / 2 - R * 0.35, H / 2 - R * 0.35, R * 0.1, W / 2, H / 2, R);
      GR.ocean.addColorStop(0, '#3a6390'); GR.ocean.addColorStop(1, '#1b3150');
      GR.shade = ctx.createRadialGradient(W / 2 - R * 0.3, H / 2 - R * 0.3, R * 0.2, W / 2, H / 2, R * 1.02);
      GR.shade.addColorStop(0, 'rgba(255,255,255,0)'); GR.shade.addColorStop(1, 'rgba(10,20,40,0.28)');
    }
    var glow = GR.glow, ocean = GR.ocean;
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * 1.16, 0, 6.283); ctx.fill();
    ctx.beginPath(); gpath({ type: 'Sphere' }); ctx.fillStyle = ocean; ctx.fill();
    var light = Q.lite && moving;
    if (!light) { ctx.beginPath(); gpath(grat); ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 0.6; ctx.stroke(); }
    if (Gl.land) {
      ctx.beginPath(); gpath(Gl.land); ctx.fillStyle = '#eef2f6'; ctx.fill();
      if (!light) { ctx.beginPath(); gpath(Gl.borders); ctx.strokeStyle = '#9fb0c4'; ctx.lineWidth = 0.6; ctx.stroke(); }
    }
    var shade = GR.shade;
    ctx.beginPath(); gpath({ type: 'Sphere' }); ctx.fillStyle = shade; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    if (Gl.k > 2.6 && !Gl.hi && !Gl.loadingHi) { Gl.loadingHi = true; loadWorld('assets/data/countries-50m.json', true); }
    if (sharp) return;
    placePoints();
    var dt = performance.now() - t0;
    Q.ema = Q.ema * 0.9 + dt * 0.1;
    if (!Q.lite && Q.ema > 14) { Q.slow++; if (Q.slow > 20) { Q.lite = true; Gl.spin = false; vp.classList.add('lite'); W = 0; setTimeout(function () { draw(); }, 0); } /* W = 0 : le prochain dessin recrée le canevas en basse densité */ } else Q.slow = 0;
  }
  function placePoints() {
    var center = [-Gl.rot[0], -Gl.rot[1]], inv = 1;
    var vis = [];
    ids.forEach(function (id) {
      var ll = LL(id), b = btnBy[id];
      var on = d3.geoDistance(ll, center) < Math.PI / 2 - 0.03;
      var p = on ? proj(ll) : null;
      screenPos[id] = p;
      if (p) b.style.transform = 'translate3d(' + p[0].toFixed(2) + 'px,' + p[1].toFixed(2) + 'px,0)';
      b.classList.toggle('off', !on);
      b.classList.toggle('is-sel', id === S.place);
      if (on && id !== S.place) vis.push({ ids: [id], c: counts[id], x: p[0], y: p[1] });
    });
    for (var merged = true; merged;) {
      merged = false;
      for (var i1 = 0; i1 < vis.length && !merged; i1++) for (var i2 = i1 + 1; i2 < vis.length; i2++) {
        var A = vis[i1], B = vis[i2], ra = (size(A.c) + (A.ids.length > 1 ? 4 : 0)) / 2, rb = (size(B.c) + (B.ids.length > 1 ? 4 : 0)) / 2;
        if (Math.hypot(A.x - B.x, A.y - B.y) < ra + rb + 3) {
          var c = A.c + B.c;
          vis[i1] = { ids: A.ids.concat(B.ids), c: c, x: (A.x * A.c + B.x * B.c) / c, y: (A.y * A.c + B.y * B.c) / c };
          vis.splice(i2, 1); merged = true; break;
        }
      }
    }
    var groups = vis.filter(function (g) { return g.ids.length > 1; });
    var hidden = {}; groups.forEach(function (g) { g.ids.forEach(function (id) { hidden[id] = true; }); });
    ids.forEach(function (id) { btnBy[id].classList.toggle('in-clu', !!hidden[id]); });
    var sig = groups.map(function (g) { return g.ids.join('+'); }).join('|');
    var clu = $('#clu');
    if (sig !== clu.dataset.sig) {
      clu.dataset.sig = sig;
      clu.innerHTML = groups.map(function (g, gi) {
        var d = Math.round(size(g.c) + 4), names = g.ids.map(function (id) { return PLACES[id].label; });
        return '<button type="button" class="pt clu' + (g.ids.some(function (id) { return fresh[id]; }) ? ' fresh' : '') + '" data-clu="' + g.ids.join(',') + '" style="width: ' + d + 'px; height: ' + d + 'px; margin-left: ' + (-d / 2) + 'px; margin-top: ' + (-d / 2) + 'px" aria-label="' + esc(names.join(', ') + ' : ' + plural(g.c) + '. Zoomer') + '"><span class="dot">' + g.c + '</span><span class="tip">' + esc((names.length > 3 ? names.slice(0, 3).join(', ') + '…' : names.join(', ')) + ' · zoomer') + '</span></button>';
      }).join('');
    }
    var cb = clu.children;
    for (var g = 0; g < groups.length; g++) cb[g].style.transform = 'translate3d(' + groups[g].x.toFixed(2) + 'px,' + groups[g].y.toFixed(2) + 'px,0)';
    positionPopup();
  }

  /* Animation : rotation lente au repos, étoiles qui scintillent */
  var raf = null, visible = false, lastFrame = 0, lastAct = performance.now();
  var paused = false; try { paused = localStorage.getItem('gelules-pause') === '1'; } catch (err) { }
  var still = function () { return reduce || paused; };
  function loop(now) {
    raf = null;
    if (!visible || document.hidden || still()) return;
    if (now - lastAct > 60000) return; /* une minute sans geste : on s'arrête, étoiles fixes */
    var spinning = Gl.spin && !S.place && !drag && !anim, dt = Math.min(100, now - lastFrame);
    if (!spinning) { lastFrame = now; drawStars(); }              /* à l'arrêt : seules les étoiles scintillent */
    else if (gpuOn() || now - lastFrame >= 32) {                  /* carte graphique : cadence de l'écran ; sinon 30 images/s */
      Q.gap = dt > (gpuOn() ? 30 : 55) ? (Q.gap || 0) + 1 : Math.max(0, (Q.gap || 0) - 1);
      lastFrame = now; Gl.rot[0] += 0.00375 * dt; draw(true);
      if (Q.gap > 40) { Q.lite = true; Gl.spin = false; vp.classList.add('lite'); draw(); }   /* l'appareil ne suit pas : globe immobile et net plutôt que saccadé */
    }
    raf = requestAnimationFrame(loop);
  }
  function kick() { lastAct = performance.now(); if (still()) { draw(); return; } if (!raf) raf = requestAnimationFrame(loop); }
  function pauseSpin() { Gl.spin = false; kick(); clearTimeout(Gl.idleT); Gl.idleT = setTimeout(function () { if (!still() && !Q.lite) { Gl.spin = true; kick(); } }, 8000); }
  function setPaused(v) {
    paused = v; try { localStorage.setItem('gelules-pause', v ? '1' : '0'); } catch (err) { }
    vp.classList.toggle('paused', v); document.querySelector('#carte').classList.toggle('paused', v);
    var b = vp.querySelector('[data-zoom="pause"]');
    b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', v ? 'Relancer les animations' : 'Mettre en pause les animations');
    if (v) { Gl.spin = false; rocketLayer.innerHTML = ''; spaceLayer.innerHTML = ''; draw(); } else { Gl.spin = !reduce && !Q.lite; kick(); }
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); else if (S.place && window.matchMedia('(max-width: 720px)').matches) { placeReturn = null; closePlace(); } }).observe(vp);
  else visible = true;
  document.addEventListener('visibilitychange', kick);

  /* Aller vers un point ou un groupe (rotation animée) */
  var anim = null;
  function flyTo(ll, k2) {
    pauseSpin();
    var r0 = Gl.rot.slice(), k0 = Gl.k, r1 = [-ll[0], Math.max(-75, Math.min(75, -ll[1])), 0];
    var ip = d3.geoInterpolate([-r0[0], -r0[1]], ll), t0 = performance.now(), dur = reduce ? 0 : 800;
    anim = true;
    (function step(now) {
      var t = dur ? Math.min(1, (now - t0) / dur) : 1, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      var c = ip(e); Gl.rot = [-c[0], Math.max(-75, Math.min(75, -c[1])), 0]; Gl.k = k0 + (k2 - k0) * e;
      draw();
      if (t < 1) requestAnimationFrame(step); else { anim = null; Gl.rot = r1; draw(); kick(); }
    })(performance.now());
  }
  var placeReturn = null;
  function focusPlace(id, from) {
    S.place = id; S.pi = 0; placeReturn = from || null; renderPopup(true);
    var ll = LL(id), k2 = Math.max(Gl.k, 2.4);
    if (tel()) {   /* le globe remonte en haut de l'écran et le lieu se place au milieu de la partie visible */
      var r = vp.getBoundingClientRect(), vis = Math.min(r.height, window.innerHeight - $('#mpop').offsetHeight);
      window.scrollTo({ top: window.scrollY + r.top, behavior: reduce ? 'auto' : 'smooth' });
      ll = [ll[0], ll[1] - Math.asin(Math.min(0.9, Math.max(0, (H - vis) / 2 / (BASE * k2)))) * 180 / Math.PI];
    }
    flyTo(ll, k2); pushState();
    if (from) { var c = $('#mpop [data-unpick]'); if (c) c.focus({ preventScroll: true }); }
  }
  function closePlace() {
    var back = placeReturn; S.place = null; placeReturn = null; renderMap(); pushState();
    if (back && document.body.contains(back)) back.focus({ preventScroll: true });
  }
  function renderMap(newPopup) { renderPopup(newPopup); draw(); }
  function setZoom(k) { Gl.k = Math.max(K_MIN, Math.min(K_MAX, k)); pauseSpin(); draw(); }

  /* ---------- Fenêtre d'un lieu ---------- */
  function renderPopup(newPopup) {
    var pop = $('#mpop');
    document.querySelectorAll('#places .chip[data-place]').forEach(function (b) { var on = b.dataset.place === S.place; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    vp.classList.toggle('has-place', !!S.place);
    if (!S.place) { pop.hidden = true; return; }
    var items = DATA.filter(function (r) { return r.pl.indexOf(S.place) >= 0; }).sort(function (a, b) { return (a.pl[0] !== S.place) - (b.pl[0] !== S.place) || a.pl.length - b.pl.length || b.n - a.n; });
    var pi = Math.min(S.pi, items.length - 1), r = items[pi], iss = issueBy[r.n], P = PLACES[S.place];
    pop.setAttribute('aria-label', P.label);
    pop.innerHTML = '<div class="mhead"><p style="margin: 0; margin-right: auto; font-weight: 800; font-size: 16px; line-height: 1.25; min-width: 0">' + esc(P.label) + (items.length > 1 ? '' : ' <span style="font-weight: 600; color: var(--ink-2)">· 1 lecture</span>') + '</p>' + (items.length > 1 ? '<span class="mpager"><button type="button" class="press mclose" data-lect="-1" aria-label="Lecture précédente"' + (pi === 0 ? ' disabled' : '') + '>' + ICON_L + '</button><span class="mpage" aria-live="polite"><span class="visually-hidden">Lecture </span>' + (pi + 1) + '<span aria-hidden="true">/</span><span class="visually-hidden"> sur </span>' + items.length + '</span><button type="button" class="press mclose" data-lect="1" aria-label="Lecture suivante"' + (pi >= items.length - 1 ? ' disabled' : '') + '>' + ICON_R + '</button></span>' : '') + '<button type="button" class="press mclose" data-unpick aria-label="Fermer">' + ICON_X + '</button></div>' +
      '<div class="mcard"><span style="display: block; font-size: 12px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--coral-dark)">n°' + r.n + ' · ' + esc(r.sec) + '</span>' +
      '<h4 style="margin: 4px 0 4px; font-size: 18px; line-height: 1.3; font-weight: 800">' + esc(r.t) + '</h4>' +
      '<p style="margin: 0 0 10px; font-size: 13px; color: var(--ink-2)">' + esc(r.src) + ' · ' + fmtD(r.d) + '</p>' +
      '<p style="margin: 0 0 14px; font-size: 15px; line-height: 1.5">' + esc(r.res) + '</p>' +
      (r.thumb ? '<button type="button" class="mthumb" data-gopage="' + r.n + ',' + r.tpage + '" aria-label="Voir ce passage dans le n°' + r.n + ', page ' + r.tpage + '"><img src="' + esc(r.thumb) + '" alt=""><span class="mthumb-l">Dans le n°' + r.n + ', p. ' + r.tpage + ' · feuilleter</span></button>' : '') +
      '<div style="display: flex; flex-wrap: wrap; gap: 8px">' + (iss.pdfPhone && tel() ? '<a class="press" href="' + esc(iss.pdfPhone) + '" target="_blank" rel="noopener" data-track="telechargement/' + esc(iss.pdfPhoneName) + '" style="display: inline-flex; gap: 8px; align-items: center; min-height: 44px; padding: 10px 14px; border-radius: 10px; background: var(--coral); color: #ffffff; text-decoration: none; font-weight: 700; font-size: 15px">' + ICON_PHONE + 'Lire le n°' + r.n + '</a>' : '<a class="press" href="' + esc(iss.pdf) + '" download="' + esc(iss.pdfName) + '" style="display: inline-flex; gap: 8px; align-items: center; min-height: 44px; padding: 10px 14px; border-radius: 10px; background: var(--coral); color: #ffffff; text-decoration: none; font-weight: 700; font-size: 15px">' + ICON_DL + 'Télécharger le n°' + r.n + '</a>') +
      '<a class="docx press" href="' + esc(r.href) + '" target="_blank" rel="noopener">' + ICON_EXT + 'Voir la source</a></div></div>' +
      '';
    if (newPopup || pop.hidden) { pop.style.animation = 'none'; void pop.offsetWidth; pop.style.animation = ''; }
    pop.hidden = false;
    positionPopup();
  }
  function positionPopup() {
    var pop = $('#mpop'); if (!S.place || pop.hidden) return;
    var p = screenPos[S.place], x = p ? p[0] : W / 2;
    var px = function (v) { return Math.max(12, Math.min(v, W - 372)) + 'px'; };
    if (x < W * 0.55) { pop.style.left = px(x + 22); pop.style.right = 'auto'; } else { pop.style.right = px(W - x + 22); pop.style.left = 'auto'; }
    pop.style.top = '12px';
  }

  /* ---------- Gestes : glisser pour tourner, molette ou deux doigts pour zoomer ---------- */
  var drag = null, pts = {};
  vp.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch') return;
    if (e.target.closest('button') || e.target.closest('.mpop')) return;
    pts[e.pointerId] = [e.clientX, e.clientY];
    var keys = Object.keys(pts);
    if (keys.length === 1) drag = { x: e.clientX, y: e.clientY, rot: Gl.rot.slice(), moved: false, id: e.pointerId };
    else if (keys.length === 2) { var a = pts[keys[0]], b = pts[keys[1]]; drag = { pinch: true, d0: Math.hypot(a[0] - b[0], a[1] - b[1]), k0: Gl.k, moved: true }; }
  });
  vp.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId] || !drag) return;
    pts[e.pointerId] = [e.clientX, e.clientY];
    if (drag.pinch) {
      var keys = Object.keys(pts); if (keys.length < 2) return;
      var a = pts[keys[0]], b = pts[keys[1]];
      setZoom(drag.k0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / drag.d0); return;
    }
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
    if (!drag.moved) { drag.moved = true; vp.classList.add('is-drag'); try { vp.setPointerCapture(e.pointerId); } catch (err) { } pauseSpin(); }
    var f = 0.28 / Gl.k;
    Gl.rot = [drag.rot[0] + dx * f, Math.max(-75, Math.min(75, drag.rot[1] - dy * f)), 0];
    draw();
  });
  function endPtr(e, click) {
    delete pts[e.pointerId];
    if (!drag) return;
    var wasClick = !drag.moved && !drag.pinch;
    if (Object.keys(pts).length === 0) { drag = null; vp.classList.remove('is-drag'); draw(); kick(); }
    else if (drag.pinch) drag = null;
    if (click && wasClick && S.place) closePlace();
  }
  vp.addEventListener('pointerup', function (e) { endPtr(e, true); });
  vp.addEventListener('pointercancel', function (e) { endPtr(e, false); });
  /* Tactile : un doigt fait défiler la page, deux doigts tournent et zooment le globe */
  var tg = null, hintT = null, oneStart = null;
  var mid = function (t) { return [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2]; };
  var dist = function (t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); };
  var hintCount = 0;
  function hint() {
    if (hintCount >= 2) return; hintCount++;
    var h = $('#ghint'); h.classList.add('on'); clearTimeout(hintT);
    hintT = setTimeout(function () { h.classList.remove('on'); }, 1600);
  }
  vp.addEventListener('touchstart', function (e) {
    if (e.target.closest('.mpop')) return;
    if (e.touches.length === 2) {
      e.preventDefault(); pauseSpin();
      tg = { m: mid(e.touches), d: dist(e.touches), rot: Gl.rot.slice(), k: Gl.k };
      vp.classList.add('is-drag');
    } else if (e.touches.length === 1) oneStart = [e.touches[0].clientX, e.touches[0].clientY, false];
  }, { passive: false });
  vp.addEventListener('touchmove', function (e) {
    if (tg && e.touches.length === 2) {
      e.preventDefault();
      var m = mid(e.touches), f = 0.28 / Gl.k;
      Gl.k = Math.max(K_MIN, Math.min(K_MAX, tg.k * dist(e.touches) / tg.d));
      Gl.rot = [tg.rot[0] + (m[0] - tg.m[0]) * f, Math.max(-75, Math.min(75, tg.rot[1] - (m[1] - tg.m[1]) * f)), 0];
      lastAct = performance.now(); draw();
    } else if (oneStart && e.touches.length === 1 && !oneStart[2]) {
      var dx = Math.abs(e.touches[0].clientX - oneStart[0]), dy = Math.abs(e.touches[0].clientY - oneStart[1]);
      if (dx > 24 && dx > dy) { oneStart[2] = true; hint(); }
    }
  }, { passive: false });
  vp.addEventListener('touchend', function (e) {
    if (e.touches.length < 2 && tg) { tg = null; vp.classList.remove('is-drag'); kick(); }
    if (e.touches.length === 0) oneStart = null;
  });
  vp.addEventListener('wheel', function (e) {
    if (e.target.closest('.mpop')) return;
    var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    if ((dy > 0 && Gl.k <= K_MIN + 0.001) || (dy < 0 && Gl.k >= K_MAX - 0.001)) return;
    e.preventDefault();
    setZoom(Gl.k * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0015)));
  }, { passive: false });
  vp.addEventListener('dblclick', function (e) { if (e.target.closest('button') || e.target.closest('.mpop')) return; setZoom(Gl.k * 1.8); });
  vp.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]');
    if (z) {
      if (z.dataset.zoom === 'pause') { setPaused(!paused); track(paused ? 'carte/pause' : 'carte/lecture', paused ? 'Globe : pause' : 'Globe : lecture'); return; }
      if (z.dataset.zoom === 'in') setZoom(Gl.k * 1.6); else if (z.dataset.zoom === 'out') setZoom(Gl.k / 1.6);
      else { S.place = null; renderPopup(); pushState(); flyTo([12, 28], 1); }
      return;
    }
    var cl = e.target.closest('[data-clu]');
    if (cl) {
      var g = cl.dataset.clu.split(','), c = d3.geoCentroid({ type: 'MultiPoint', coordinates: g.map(LL) });
      flyTo(c, Math.min(K_MAX, Gl.k * 2.4)); track('carte/groupe', 'Carte : zoom sur un groupe'); return;
    }
    var p = e.target.closest('#pts [data-place]'); if (p) { focusPlace(p.dataset.place, p); return; }
    if (e.pointerType === 'touch' || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) { if (!e.target.closest('button') && !e.target.closest('.mpop') && S.place) { closePlace(); return; } }
    var gp = e.target.closest('[data-gopage]');
    if (gp) { var q = gp.dataset.gopage.split(','); S.open = +q[0]; S.mode = 'flip'; S.page = +q[1] - 1; S.zoom = false; track('carte/extrait-n' + q[0], 'Carte : extrait du n°' + q[0]); renderModal(); return; }
    if (e.target.closest('[data-unpick]')) { closePlace(); return; }
    var l = e.target.closest('[data-lect]'); if (l) { S.pi = Math.max(0, S.pi + +l.dataset.lect); renderPopup(); }
  });
  $('#places').addEventListener('click', function (e) {
    var m = e.target.closest('.morebtn');
    if (m) { var open = $('#places').classList.toggle('is-fold') === false; m.setAttribute('aria-expanded', open); m.textContent = open ? 'Moins de lieux' : 'Tous les lieux (' + ids.length + ')'; return; }
    var b = e.target.closest('[data-place]'); if (b) { if (!tel()) vp.scrollIntoView({ behavior: 'smooth', block: 'center' }); focusPlace(b.dataset.place, b); } });
  window.addEventListener('resize', function () { resize(); draw(); });

  /* ---------- La fusée « Saroukh », de temps en temps ---------- */
  var ROCKET = '<svg width="150" height="48" viewBox="0 0 220 70" aria-hidden="true"><g class="flame"><path d="M44 24 L4 35 L44 46 Z" fill="#f4a340"/><path d="M44 28 L16 35 L44 42 Z" fill="#ffe08a"/></g><path d="M52 17 L34 4 L34 22 Z" fill="#e8603c" stroke="#1d2340" stroke-width="3" stroke-linejoin="round"/><path d="M52 53 L34 66 L34 48 Z" fill="#e8603c" stroke="#1d2340" stroke-width="3" stroke-linejoin="round"/><rect x="40" y="17" width="132" height="36" rx="16" fill="#faf6ef" stroke="#1d2340" stroke-width="3"/><path d="M168 17 Q214 35 168 53 Z" fill="#B3261E" stroke="#1d2340" stroke-width="3" stroke-linejoin="round"/><circle cx="152" cy="35" r="8" fill="#cfe3f3" stroke="#1d2340" stroke-width="3"/><text x="94" y="41" text-anchor="middle" font-family="Manrope, sans-serif" font-weight="800" font-size="16" letter-spacing="1" fill="#1d2340">SAROUKH</text></svg>';
  function launchRocket() {
    if (still() || S.place || !visible || document.hidden || !W || !rocketLayer.animate) return;
    var el = document.createElement('div'); el.className = 'rocket'; el.innerHTML = ROCKET;
    rocketLayer.appendChild(el);
    var ltr = Math.random() < 0.6, y1 = H * (0.15 + Math.random() * 0.7), y2 = H * (0.1 + Math.random() * 0.8);
    var x1 = ltr ? -170 : W + 20, x2 = ltr ? W + 20 : -170;
    var ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    if (!ltr) { el.classList.add('rtl'); ang -= 180; }
    var a = el.animate([
      { transform: 'translate(' + x1 + 'px,' + y1 + 'px) rotate(' + ang + 'deg)' },
      { transform: 'translate(' + x2 + 'px,' + y2 + 'px) rotate(' + ang + 'deg)' }
    ], { duration: 6500 + Math.random() * 2500, easing: 'linear' });
    a.onfinish = function () { el.remove(); };
  }
  (function schedule() { setTimeout(function () { launchRocket(); schedule(); }, 15000 + Math.random() * 15000); })();

  /* ---------- La gélule cosmonaute, qui dérive dans le fond ---------- */
  var ASTRO = '<svg width="112" height="130" viewBox="0 0 120 140" aria-hidden="true">' +
    '<rect x="30" y="44" width="60" height="56" rx="12" fill="#c9d3de" stroke="#e6eef7" stroke-width="3"/>' +
    '<path d="M37 92 L30 118 L42 120" fill="none" stroke="#e6eef7" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M83 92 L90 118 L78 120" fill="none" stroke="#e6eef7" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<rect x="24" y="114" width="20" height="10" rx="4" fill="#faf6ef" stroke="#1d2340" stroke-width="3"/><rect x="76" y="114" width="20" height="10" rx="4" fill="#faf6ef" stroke="#1d2340" stroke-width="3"/>' +
    '<path d="M38 70 Q18 66 12 48" fill="none" stroke="#e6eef7" stroke-width="7" stroke-linecap="round"/><circle cx="12" cy="45" r="6" fill="#faf6ef" stroke="#1d2340" stroke-width="3"/>' +
    '<path d="M82 72 Q100 78 106 92" fill="none" stroke="#e6eef7" stroke-width="7" stroke-linecap="round"/><circle cx="107" cy="95" r="6" fill="#faf6ef" stroke="#1d2340" stroke-width="3"/>' +
    '<path d="M38 64 L38 46 A22 22 0 0 1 82 46 L82 64 Z" fill="#B3261E"/><path d="M38 64 L38 84 A22 22 0 0 0 82 84 L82 64 Z" fill="#faf6ef"/>' +
    '<rect x="38" y="24" width="44" height="82" rx="22" fill="none" stroke="#1d2340" stroke-width="3.5"/><line x1="38" y1="64" x2="82" y2="64" stroke="#1d2340" stroke-width="3.5"/>' +
    '<circle cx="52" cy="48" r="7" fill="#faf6ef" stroke="#1d2340" stroke-width="2.5"/><circle cx="68" cy="48" r="7" fill="#faf6ef" stroke="#1d2340" stroke-width="2.5"/><line x1="59" y1="48" x2="61" y2="48" stroke="#1d2340" stroke-width="2.5"/>' +
    '<circle cx="53" cy="50" r="2.5" fill="#1d2340"/><circle cx="69" cy="50" r="2.5" fill="#1d2340"/><path d="M54 74 Q60 79 66 74" fill="none" stroke="#1d2340" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="60" cy="50" r="38" fill="rgba(190,225,255,0.18)" stroke="#e6eef7" stroke-width="4"/><path d="M34 34 Q42 20 58 16" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>' +
    '<line x1="86" y1="20" x2="94" y2="6" stroke="#e6eef7" stroke-width="3"/><circle cx="95" cy="5" r="4" fill="#e8603c"/>' +
    '</svg>';
  function floatAstro() {
    if (still() || S.place || !visible || document.hidden || !W || !spaceLayer.animate) return;
    var el = document.createElement('div'); el.className = 'astro'; el.innerHTML = ASTRO;
    spaceLayer.appendChild(el);
    var ltr = Math.random() < 0.5, y1 = H * (0.05 + Math.random() * 0.6), y2 = y1 + H * (Math.random() * 0.3 - 0.15);
    var x1 = ltr ? -120 : W + 20, x2 = ltr ? W + 20 : -120, r1 = Math.random() * 40 - 20, r2 = r1 + (ltr ? 160 : -160);
    var sc0 = 0.8 + Math.random() * 0.3;
    var a = el.animate([
      { transform: 'translate(' + x1 + 'px,' + y1 + 'px) rotate(' + r1 + 'deg) scale(' + sc0 + ')' },
      { transform: 'translate(' + ((x1 + x2) / 2) + 'px,' + (Math.min(y1, y2) - H * 0.08) + 'px) rotate(' + ((r1 + r2) / 2) + 'deg) scale(' + sc0 + ')' },
      { transform: 'translate(' + x2 + 'px,' + y2 + 'px) rotate(' + r2 + 'deg) scale(' + sc0 + ')' }
    ], { duration: 26000 + Math.random() * 10000, easing: 'linear' });
    a.onfinish = function () { el.remove(); };
  }
  (function scheduleAstro() { setTimeout(function () { floatAstro(); scheduleAstro(); }, 40000 + Math.random() * 30000); })();
  setTimeout(floatAstro, 9000);
  setTimeout(launchRocket, 3500);

  if (paused) setPaused(true);
  if (!HAS_D3) { globeMsg('Le globe n\'a pas pu se charger. Choisissez un lieu dans la liste ci-dessous.'); $('#pts').hidden = true; }
  resize();
  if (HAS_D3) loadWorld('assets/data/countries-110m.json', false);
  draw();
  mq.addEventListener('change', function () { resize(); draw(); });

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

  /* ---------- Abonnement : envoyé à Brevo en arrière-plan, la réponse décide du message ---------- */
  var subBusy = false;
  var GEL_FIN, GEL_OK = '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-18 32 32)"><rect x="20" y="6" width="24" height="52" rx="12" fill="#faf6ef" stroke="#1d2340" stroke-width="3"/><path d="M20 32 L20 18 A12 12 0 0 1 44 18 L44 32 Z" fill="#B3261E" stroke="#1d2340" stroke-width="3"/><circle cx="27" cy="22" r="3.6" fill="#faf6ef" stroke="#1d2340" stroke-width="2"/><circle cx="37" cy="22" r="3.6" fill="#faf6ef" stroke="#1d2340" stroke-width="2"/><path d="M27 41 Q32 45 37 41" fill="none" stroke="#1d2340" stroke-width="2.4" stroke-linecap="round"/></g><circle cx="48" cy="46" r="13" fill="#2a7f7a" stroke="#fff" stroke-width="3"/><path class="chk" d="M42 46.5l4 4 8-8.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  GEL_FIN = GEL_OK.replace('width="64" height="64"', 'width="52" height="52"');
  function subMsg(t, kind) { var m = $('#subMsg'); m.textContent = t; m.className = kind || ''; }
  $('#subForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (subBusy) return;
    var f = e.currentTarget, v = $('#email').value.trim(), btn = f.querySelector('button[type="submit"]');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      subMsg("Vérifiez l'adresse : il manque sans doute un @ ou un point.", 'err');
      f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); $('#email').focus(); return;
    }
    if (navigator.onLine === false) { subMsg('Pas de connexion pour le moment. Votre adresse est gardée : réessayez quand le réseau revient.', 'err'); return; }
    subBusy = true; btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Inscription…';
    subMsg('');
    var data = new FormData(f);
    var url = f.action + (f.action.indexOf('?') < 0 ? '?' : '&') + 'isAjax=1';
    fetch(url, { method: 'POST', body: data }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      var msg = String((res.j && (res.j.message || (res.j.errors && JSON.stringify(res.j.errors)))) || '').toLowerCase();
      if (res.ok && res.j && res.j.success !== false) {
        track('abonnement/inscription', 'Inscription à la newsletter');
        var box = document.createElement('div'); box.className = 'subok ok'; box.setAttribute('role', 'status'); box.tabIndex = -1;
        var next = ($('#nextIssue').textContent || '').replace(/^Le /, 'le ').replace(' arrive le ', ' le ');
        box.innerHTML = '<span class="gelk"><span class="lift">' + GEL_OK + '<svg class="fl" width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M7 22 L0 0 L14 0 Z" fill="#f4a340"/><path d="M7 15 L3 0 L11 0 Z" fill="#ffe08a"/></svg></span></span><div><p class="t">C\'est noté !</p><p>Vous recevrez ' + esc(next || 'le prochain numéro') + ' à <b>' + esc(v) + '</b>. Si un mail de confirmation arrive, cliquez sur son lien (pensez aux indésirables).</p></div>';
        f.replaceWith(box); box.focus({ preventScroll: true });
      } else if (/already|deja|déjà|exist/.test(msg)) {
        subMsg('Cette adresse est déjà abonnée : le prochain numéro vous arrivera bien.', 'info');
      } else {
        subMsg("L'inscription n'est pas passée. Vérifiez l'adresse, puis réessayez.", 'err');
        track('abonnement/erreur', 'Abonnement : refusé');
      }
    }).catch(function () {
      subMsg('Problème de connexion. Votre adresse est gardée : réessayez dans un instant.', 'err');
      track('abonnement/erreur-reseau', 'Abonnement : erreur réseau');
    }).then(function () { subBusy = false; if (btn.isConnected) { btn.disabled = false; btn.textContent = btn.dataset.label || "M'abonner"; } });
  });

  /* ---------- Confirmation visuelle après un téléchargement ---------- */
  var CHECK = '<svg class="chk" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
  function doneState(a, label) {
    var keep = a.innerHTML;
    a.style.boxSizing = 'border-box'; a.style.minWidth = a.getBoundingClientRect().width + 'px';
    a.classList.remove('is-sending'); a.classList.add('is-done');
    a.innerHTML = CHECK + '<span>' + label + '</span>';
    setTimeout(function () { a.innerHTML = a.dataset.keep || keep; a.classList.remove('is-done'); a.style.minWidth = ''; a.style.boxSizing = ''; delete a.dataset.keep; }, 2400);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[download].press, a[download].phonel');
    if (!a || a.classList.contains('is-done') || a.classList.contains('is-sending')) return;
    var it = null; ISSUES.forEach(function (x) { if (a.getAttribute('href') === x.pdf || a.getAttribute('href') === x.pdfPhone) it = x; });
    var label = a.classList.contains('phonel') ? 'Version téléphone téléchargée' : 'Téléchargé';
    var flying = it && a.classList.contains('press') && deliver(a, it, function () { doneState(a, label); mark(it.n, 'dl'); });
    if (flying) { a.dataset.keep = a.innerHTML; a.style.boxSizing = 'border-box'; a.style.minWidth = a.getBoundingClientRect().width + 'px'; a.classList.add('is-sending'); return; }
    doneState(a, label); if (it) mark(it.n, 'dl');
  });

  /* ---------- Overdrive 2 : la fusée Saroukh livre le numéro (une fois par numéro) ---------- */
  function deliver(btn, it, onLand) {
    var key = 'gelules-livre-' + it.n;
    try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, '1'); } catch (err) { return false; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !document.body.animate) return false;
    var r = btn.getBoundingClientRect(), W2 = window.innerWidth;
    var bx = r.left + r.width / 2, by = r.top + r.height / 2;
    var layer = document.createElement('div'); layer.className = 'delivery'; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="dl-rocket">' + ROCKET + '</div><img class="dl-cover" src="' + esc(it.cover) + '" alt="">';
    document.body.appendChild(layer);
    var rk = layer.firstChild, cv = layer.lastChild;
    var ltr = bx > W2 * 0.35;                      /* arrive du côté qui laisse le plus de place */
    var x0 = ltr ? -170 : W2 + 20, x2 = ltr ? W2 + 20 : -170;
    var y0 = Math.max(20, by - 230), y1 = Math.max(10, by - 150), y2 = Math.max(-60, by - 330);
    var x1 = bx - 75;
    var ang1 = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, ang2 = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    if (!ltr) { rk.classList.add('rtl'); ang1 -= 180; ang2 -= 180; }
    var nrm = function (g) { return ((g % 360) + 540) % 360 - 180; }; ang1 = nrm(ang1); ang2 = nrm(ang2);
    var T = function (x, y, a) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + a + 'deg)'; };
    rk.animate([
      { transform: T(x0, y0, ang1), offset: 0 },
      { transform: T(x1, y1, ang1 * 0.3), offset: 0.48, easing: 'cubic-bezier(.3,0,.2,1)' },
      { transform: T(x1, y1 - 6, 0), offset: 0.58 },
      { transform: T(x2, y2, ang2), offset: 1 }
    ], { duration: 2100, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' });
    var cx = function (x) { return x + 60; }, cy = function (y) { return y + 40; };
    var a2 = cv.animate([
      { transform: T(cx(x0), cy(y0), 0) + ' scale(1)', opacity: 1, offset: 0 },
      { transform: T(cx(x1), cy(y1), -4) + ' scale(1)', opacity: 1, offset: 0.48, easing: 'cubic-bezier(.3,0,.2,1)' },
      { transform: T(cx(x1), cy(y1 - 6), 0) + ' scale(1)', opacity: 1, offset: 0.58, easing: 'cubic-bezier(.55,0,.8,.4)' },
      { transform: T(bx - 17, by - 24, 6) + ' scale(.55)', opacity: 1, offset: 0.82 },
      { transform: T(bx - 17, by - 24, 0) + ' scale(.2)', opacity: 0, offset: 1 }
    ], { duration: 2100, fill: 'both' });
    setTimeout(function () { if (onLand) onLand(); btn.classList.add('landed'); setTimeout(function () { btn.classList.remove('landed'); }, 500); }, 1720);
    a2.onfinish = function () { layer.remove(); };
    setTimeout(function () { if (layer.isConnected) layer.remove(); }, 4000);
    track('livraison/n' + it.n, 'Saroukh livre le n°' + it.n);
    return true;
  }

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
  readState(true);
})();
