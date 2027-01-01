(function (W) {
  'use strict';
  if (W.SWRoute) { if (W.SWRoute._attach) W.SWRoute._attach(); return; }
  var M = (W.SW_ROUTE_MAP && W.SW_ROUTE_MAP.vols) || {};
  var L = W.location || {};
  var SITE_HOST = /^(www\.)?scripturesinhebrew\.com$|^localhost$|^127\.0\.0\.1$/;
  var mode = (/^https?:$/.test(L.protocol || '') && SITE_HOST.test(L.hostname || '') && !W.AndroidShell) ? 'path' : 'hash';
  var KEY = 'sw-route-handoff', FRESH = 60000;
  var SWITCH = /^(reset_sw|reset_ls|shell|wc)$/;
  var CRAWLER = /bot\b|crawl|spider|slurp|mediapartners|inspectiontool|bingpreview|facebookexternalhit|embedly|quora link preview|whatsapp|telegrambot|discordbot|applebot|yandex|semrush|ahrefs|-user\/|bytespider|ccbot|amazonbot/i;
  var crawler = CRAWLER.test(((W.navigator && W.navigator.userAgent) || '').replace(/\bcubot\b/ig, ''));

  var byId = {}, byPath = {}, bySlug = {}, label = {};
  Object.keys(M).forEach(function (v) {
    var vol = M[v]; byId[v] = {}; bySlug[vol.slug] = v; label[v] = {};
    vol.books.forEach(function (b) { b[1].forEach(function (c) { byId[v][c[0]] = [b[0], c[1]]; byPath[vol.slug + '/' + b[0] + '/' + c[1]] = c[0]; }); });
    Object.keys(vol.legacy || {}).forEach(function (h) { label[v][vol.legacy[h]] = h; });
  });

  var TREE = { en: '/hebrew/', he: '/ivrit/' };
  function pathFor(v, id, he) {
    var vol = M[v]; if (!vol) return null;
    var root = (he && vol.he ? TREE.he : TREE.en) + vol.slug + '/';
    if (!id || id === 'landing') return root + 'index.html';
    var c = byId[v][id]; if (!c) return null;
    return root + c[0] + '/' + c[1] + '.html';
  }
  function fromPath(p) {
    var m = String(p || '').match(/^\/(hebrew|ivrit)\/([a-z0-9-]+)\/(.*)$/); if (!m) return null;
    var he = m[1] === 'ivrit', v = bySlug[m[2]], rest = m[3]; if (!v || (he && !M[v].he)) return null;
    if (rest === '' || rest === 'index.html') return { vol: v, id: 'landing', he: he };
    var c = rest.match(/^([a-z0-9-]+)\/(\d+)\.html$/); if (!c) return null;
    var id = byPath[m[2] + '/' + c[1] + '/' + c[2]]; if (!id) return null;
    return { vol: v, id: id, he: he };
  }
  function parseLegacy(raw) {
    var s = String(raw || '').replace(/^#/, ''), out = { route: '', verse: 0, listen: false };
    try { s = decodeURIComponent(s); } catch (e) {}
    var parts = s.split('&'); out.route = parts[0] || '';
    for (var i = 1; i < parts.length; i++) {
      var kv = parts[i].split('=');
      if (kv[0] === 'v') out.verse = parseInt(kv[1] || '0', 10) || 0;
      if (kv[0] === 'listen') out.listen = kv[1] === undefined || kv[1] === '1';
    }
    var colon = out.route.match(/^(.+):(\d+)$/);
    if (colon) { out.route = colon[1]; out.verse = parseInt(colon[2], 10) || 0; }
    return out;
  }

  if (W.SW_ROUTE && W.SW_ROUTE.fromAddress) {
    var fa = fromPath(L.pathname);
    if (fa) { W.SW_ROUTE.vol = fa.vol; W.SW_ROUTE.id = fa.id; W.SW_ROUTE.he = fa.he; }
  }
  var here = (W.SW_ROUTE && W.SW_ROUTE.vol) ? { vol: W.SW_ROUTE.vol, id: W.SW_ROUTE.id, he: !!W.SW_ROUTE.he } : fromPath(L.pathname);
  var vol = here ? here.vol : null;
  if (!vol) Object.keys(M).forEach(function (v) { if (new RegExp('(^|/)' + M[v].page.replace(/\./g, '\\.') + '$').test(L.pathname || '')) vol = v; });
  if (mode === 'path' && !vol && !W.SW_EDITION && W.document && W.document.documentElement && W.document.documentElement.classList) {
    W.document.documentElement.classList.add('sw-study-bar');
    (function (doc, MO) {
      var dress = function () { if (!doc.body || !doc.body.classList) return false; doc.body.classList.add('has-sw-chrome'); return true; };
      if (dress() || !MO) return;
      var seen = new MO(function () { if (dress()) seen.disconnect(); });
      seen.observe(doc.documentElement, { childList: true });
    })(W.document, W.MutationObserver);
  }
  var he = !!(here && here.he);

  function href(v, id, heUi) {
    if (mode === 'path') return pathFor(v, id, heUi === undefined ? he : heUi);
    var x = M[v]; if (!x) return null;
    return x.page + (id && id !== 'landing' ? '#' + ((label[v] && label[v][id]) || id) : '');
  }

  function same(p) { return String(p || '').replace(/\/index\.html$/, '/'); }
  function stash(o) {
    try { var c = {}; for (var k in o) c[k] = o[k]; c.t = Date.now(); W.sessionStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
  }
  function take(pathname) {
    try {
      var raw = W.sessionStorage.getItem(KEY); if (!raw) return null;
      var o = JSON.parse(raw);
      if (Date.now() - (o.t || 0) > FRESH) { W.sessionStorage.removeItem(KEY); return null; }
      if (o.path && same(o.path) !== same(pathname || L.pathname)) return null;
      W.sessionStorage.removeItem(KEY); delete o.t; return o;
    } catch (e) { return null; }
  }

  function write(how, v, id, state) {
    var st = { id: id, v: (state && state.v) || 0 };
    try {
      if (mode === 'path') { var p = pathFor(v, id, he) || pathFor(v, 'landing', he); if (p) W.history[how](st, '', p); }
      else W.history[how](null, '', id && id !== 'landing' ? '#' + ((label[v] && label[v][id]) || id) : L.pathname);
    } catch (e) {}
  }

  var OWN = 'head > title, head > meta[name="description"], head > link[rel="canonical"], head > meta[property^="og:"], ' +
    'head > meta[name^="twitter:"], head > link[hreflang], head > meta[property^="article:"], head > script[type="application/ld+json"]';
  var NOT_OWN = /<title>[\s\S]*?<\/title>|<meta[^>]*\sname="description"[^>]*>|<link[^>]*\srel="canonical"[^>]*>|<meta[^>]*\sproperty="(?:og|article):[^"]*"[^>]*>|<meta[^>]*\sname="twitter:[^"]*"[^>]*>|<link[^>]*\shreflang=[^>]*>|<script[^>]*\stype="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi;
  function frame(html, base, own, heUi) {
    var cut = html.search(/<\/head>/i); if (cut < 0) return null;
    var headPart = html.slice(0, cut).replace(NOT_OWN, ''), rest = html.slice(cut);
    if (heUi) headPart = headPart.replace(/<html([^>]*?)\slang="[^"]*"/i, '<html$1 lang="he"');
    var at = headPart.search(/<head[^>]*>/i); if (at < 0) return null;
    at += headPart.match(/<head[^>]*>/i)[0].length;
    return headPart.slice(0, at) + '<base href="' + base + '">' + (cur ? '<script>document.documentElement.classList.add("sw-boot")<\/script>' : '') + own + headPart.slice(at) + rest;
  }
  var held = null, wanted = 0, early = null;
  var twinRows = null;
  function kept1(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
  function firstLook(v) {
    var view = kept1(v + '-view-mode'), theme = kept1('sw-theme-mode') || (kept1('sw-dark') === '1' ? 'dark' : ''), c = ['sw-first'];
    if (view === 'dual' || view === 'heb') c.push('sw-first-' + view);
    if (!(kept1('sw-first-run') || kept1('sw-last-read'))) Object.keys(M).forEach(function (k) { try { if (W.localStorage.getItem(k + '-show-translit') === null) W.localStorage.setItem(k + '-show-translit', '1'); } catch (e) {} });
    if (kept1(v + '-show-translit') === '1') c.push('sw-first-tl');
    if (theme === 'dark' || theme === 'sepia') c.push('sw-first-' + theme);
    if (v === 'bom' || v === 'pgp' || v === 'jst') c.push('sw-first-w');
    return c;
  }
  function firstPlace(v, id) {
    var D = W.document, rows = D.querySelectorAll('main > .verses > li'), n = verseOf(cur), li = n ? (D.getElementById('v' + n) || rows[n - 1]) : null, m;
    try {
      var twin = false, q;
      if (twinRows && twinRows.length === rows.length) { if (rows.length && !rows[0].querySelector('.he, .pv')) for (q = 0; q < rows.length; q++) rows[q].innerHTML = twinRows[q]; twin = true; }
      if (rows.length && rows[0].id === 'v1' && rows[rows.length - 1].id === 'v' + rows.length && (twin || D.documentElement.lang !== 'he')) D.documentElement.classList.add('sw-first-num');
      var h1 = D.querySelector('main > h1'), hh = h1 && h1.querySelector('.h1he'), first = M[v].books.some(function (b) { return b[1][0] && b[1][0][0] === id; });
      var bk = W.SW_ROUTE && W.SW_ROUTE.bk;
      if (first && v !== 'jst' && (hh || bk) && !D.querySelector('.fv-book')) {
        var t = D.createElement('div'), nh = D.createElement('b'), ne = D.createElement('span'), or = D.createElement('i'); t.className = 'fv-book'; nh.lang = 'he'; nh.dir = 'rtl';
        if (bk) { nh.textContent = bk[0]; ne.textContent = bk[1]; }
        else {
          nh.textContent = hh.textContent.replace(/\s+(\u05e4\u05e8\u05e7|\u05e1\u05e2\u05d9\u05e3|\u05d7\u05dc\u05e7)\s.*$/, ''); ne.textContent = h1.firstChild.textContent.replace(/\s+in Hebrew\s*$/, '').replace(/\s+(Section\s+)?\d+$/, '');
          if (v !== 'bom') nh.textContent = nh.textContent.replace(/[\u0591-\u05C7]/g, '');
        }
        or.textContent = '\u2726\u2726\u2726'; or.setAttribute('aria-hidden', 'true');
        t.appendChild(nh); t.appendChild(ne); t.appendChild(or); h1.parentNode.insertBefore(t, h1);
      }
      Array.prototype.forEach.call(D.querySelectorAll('.he > span > b'), function (b) { var t = b.textContent, k = t.length - 1; if (t.charAt(k) === '\u05c3' && t.charAt(k - 1) !== ' ') { b.textContent = t.slice(0, k) + ' \u05c3'; b.parentNode.classList.add('sof'); } });
      var gl = Array.prototype.slice.call(D.querySelectorAll('.he i')), over = [];
      gl.forEach(function (g) { var t = g.textContent; if (t.length <= 18 && t.split(' ').length <= 3) g.className = 'nw'; });
      gl.slice(0, 160).forEach(function (g) { if (g.className !== 'nw' && g.offsetHeight > 46) over.push(g); });
      over.forEach(function (g) { for (var w = g.offsetWidth, k = 0; k < 14 && g.offsetHeight > 46; k++) { w += 10; g.style.maxWidth = w + 'px'; } });
    } catch (e) {}
    if (li) li.scrollIntoView({ block: 'center', behavior: 'instant' });
    else if ((m = /^(.*)\|(\d+)$/.exec(kept1(v + '-read-pos') || '')) && m[1] === id && +m[2] > 0 && rows[+m[2]]) W.scrollTo(0, rows[+m[2]].getBoundingClientRect().top + W.pageYOffset - 64);
    wanted = Math.round(W.pageYOffset);
  }
  function firstTitle(v, heUi) {
    var D = W.document, h = D.querySelector('.tp-head h1'), a = D.querySelector('.tp-go .open'), d = null, t = a && a.querySelectorAll('b,span'), n = h && h.getAttribute('data-n'), id, p;
    function add(tag, s) { var e = D.createElement(tag); e.textContent = s; h.appendChild(e); return e; }
    try {
      if (n) { h.textContent = ''; if (h.getAttribute('data-h')) add('b', h.getAttribute('data-h')); p = add('span', n); id = D.createElement('span'); id.className = 'hl-dot'; id.textContent = '\u00a0\u00b7'; p.appendChild(id); h.appendChild(D.createTextNode(' ')); add('span', 'Scriptures in Hebrew'); }
      try { d = JSON.parse(kept1('sw-last-read-' + v) || 'null'); } catch (e) {}
      id = d && d.chapter && (d.vlabel || d.label) ? resolve(v, d.chapter) : null; p = id && pathFor(v, id, heUi);
      if (a && p) { t[0].textContent = heUi ? '\u05d4\u05de\u05e9\u05da \u05e7\u05e8\u05d9\u05d0\u05d4' : 'Continue reading'; t[1].textContent = d.vlabel || d.label; a.setAttribute('href', p); a.removeAttribute('data-go'); if (+d.verse > 0) a.setAttribute('data-sw-v', +d.verse); }
      else if (a) t[1].textContent = a.getAttribute('data-ref');
      if ((n = D.querySelector('.fvx .sample a[data-ref]'))) n.textContent = n.getAttribute('data-ref');
      if (heUi) Array.prototype.forEach.call(D.querySelectorAll('.tp-toc .cells a'), function (x) { var m = /(\d+)\.html$/.exec(x.getAttribute('href')); if (m && !x.hasAttribute('data-go')) x.textContent = m[1]; });
    } catch (e) {}
    wanted = Math.round(W.pageYOffset);
  }
  function onEarlyTap(e) {
    var to = e.target && e.target.closest ? e.target.closest('[data-go]') : null;
    if (to) { e.preventDefault(); to.classList.add('sw-tapped'); early = { go: to.getAttribute('data-go') }; return; }
    var at = e.target && e.target.closest ? e.target.closest('[data-at]') : null, r0 = at && at.getRootNode(), row = at && r0.querySelector('#v' + at.getAttribute('data-at')), dy;
    if (row) { e.preventDefault(); dy = Math.round(row.getBoundingClientRect().top - 66); if (r0.host) r0.host.scrollTop += dy; else W.scrollBy(0, dy); return; }
    var s = e.target && e.target.closest ? e.target.closest('.verses .he > span') : null, li = s && s.closest('li'); if (!li) return;
    var root = s.getRootNode(), all = root.querySelectorAll('.verses > li'), was = root.querySelector('.sw-tapped'), key = lettersOf(s), k = 0, i;
    if (was) was.classList.remove('sw-tapped'); if (was === s) { early = null; return; }
    for (i = 0; i < s.parentNode.children.length && s.parentNode.children[i] !== s; i++) if (lettersOf(s.parentNode.children[i]) === key) k++;
    s.classList.add('sw-tapped'); early = { row: Array.prototype.indexOf.call(all, li), word: key, nth: k };
  }
  function lettersOf(s) { var b = s.querySelector('b'); return String(b ? b.textContent : '').split(' ')[0].replace(/[^\u05d0-\u05ea]/g, ''); }
  function openEarly(verses) {
    var v = early && verses[early.row], k = 0, w = early; early = null; if (!v) return;
    Array.prototype.some.call(v.querySelectorAll('.word-unit[data-h]'), function (u) {
      if (u.getAttribute('data-h').replace(/[^\u05d0-\u05ea]/g, '') !== w.word || k++ < w.nth) return false;
      W.setTimeout(function () { u.click(); }, 180); return true;
    });
  }
  function holdWords(look) {
    var D = W.document, main = D.querySelector('main'), bar = D.querySelector('.bar'), kind = /\bvolume\b/.test(D.body.className) ? 'volume' : 'chapter', face = '', css = '', i, j, rules, box, own;
    if (!main || !D.documentElement.attachShadow) return;
    for (i = 0; i < D.styleSheets.length; i++) {
      try { rules = D.styleSheets[i].cssRules; } catch (e) { continue; }
      for (j = 0; j < rules.length; j++) if (rules[j].type === 5) face += rules[j].cssText + '\n'; else css += rules[j].cssText + '\n';
    }
    css = css.replace(/:root\b/g, ':host').replace(/\bhtml((?:\[[^\]]*\]|\.[\w-]+)+)/g, ':host($1)').replace(/\bhtml\b(?=\s*[{,])/g, ':host').replace(/\bbody\b/g, '.sw-fb');
    box = main.cloneNode(true); own = main.children;
    Array.prototype.slice.call(box.children).forEach(function (n, k) { if (W.getComputedStyle(own[k]).display === 'none') box.removeChild(n); });
    Array.prototype.forEach.call(box.querySelectorAll('a[href]'), function (n) { var h = n.getAttribute('href'); if (h.charAt(0) === '#') n.removeAttribute('href'); else n.setAttribute('href', new W.URL(h, D.baseURI).href); });
    bar = bar ? bar.cloneNode(true) : null;
    if (bar) Array.prototype.forEach.call(bar.querySelectorAll('[href],[src]'), function (n) { ['href', 'src'].forEach(function (k) { var h = n.getAttribute(k); if (h) n.setAttribute(k, new W.URL(h, D.baseURI).href); }); });
    held = { face: face, css: css, look: (D.documentElement.className.match(/\bsw-first[\w-]*/g) || look).join(' '), lang: D.documentElement.lang || 'en', dir: D.documentElement.dir || 'ltr', fz: D.documentElement.style.getPropertyValue('--fz'), y: Math.round(W.pageYOffset), from: wanted, title: kind === 'volume',
      html: '<div class="sw-fb ' + kind + '">' + (bar ? bar.outerHTML : '') + box.outerHTML + '</div>' };
  }
  function hold() {
    var w = held, D = W.document; held = null; if (!w || !D.head) return;
    var root = D.documentElement, st = D.createElement('style'), h = D.createElement('div'), sr, t0 = Date.now(), done = false;
    st.textContent = w.face + '.chapter-panel{animation:none!important;opacity:1!important}html.sw-held body{visibility:hidden!important}'; D.head.appendChild(st);
    root.classList.add('sw-held');
    h.id = 'sw-first-view'; h.className = w.look; h.lang = w.lang; h.dir = w.dir;
    if (w.fz) h.style.setProperty('--fz', w.fz);
    ['position:fixed', 'left:0', 'right:0', 'top:0', 'bottom:0', 'display:block', 'overflow-x:hidden', 'overflow-y:auto', 'z-index:95', 'background:var(--g)', 'transition:opacity .14s ease', '-webkit-overflow-scrolling:touch', 'overscroll-behavior:contain'].forEach(function (d) { var k = d.indexOf(':'); h.style.setProperty(d.slice(0, k), d.slice(k + 1), 'important'); });
    sr = h.attachShadow({ mode: 'open' }); sr.innerHTML = '<style>' + w.css + '</style>' + w.html;
    root.appendChild(h); h.scrollTop = w.y; sr.addEventListener('click', onClickFirst, true); sr.addEventListener('click', onEarlyTap);
    function rows(list) { return Array.prototype.filter.call(list, function (n) { return n.getBoundingClientRect().height > 0; }); }
    function lift() {
      if (done) return; done = true; root.classList.remove('sw-held');
      try {
        if (w.title) return leave(liftTitle());
        var moved = Math.abs(h.scrollTop - w.from) > 6, top = 60, i, li = rows(sr.querySelectorAll('.verses > li')), at = -1, y = 0, there;
        if (moved) for (i = 0; i < li.length; i++) { var q = li[i].getBoundingClientRect(); if (q.bottom > top + 8) { at = i; y = q.top; break; } }
        if (moved) {
          W.dispatchEvent(new W.Event('wheel'));
          there = rows(D.querySelectorAll('.chapter-panel .verse'));
          if (at >= 0 && there[at]) W.scrollBy(0, there[at].getBoundingClientRect().top - y); else if (at < 0) W.scrollTo(0, h.scrollTop);
        }
        if (early) openEarly(there || rows(D.querySelectorAll('.chapter-panel .verse')));
      } catch (e) {}
      leave();
    }
    function liftTitle() {
      var tiles = sr.querySelectorAll('.tp-toc .cells a'), i, q, to = null, y = 0;
      if (h.scrollTop > 6) {
        for (i = 0; i < tiles.length && !to; i++) { q = tiles[i].getBoundingClientRect(); if (q.top > 64) { to = tiles[i].pathname; y = q.top; } }
        W.dispatchEvent(new W.Event('wheel')); W.scrollTo(0, h.scrollTop);
        Array.prototype.some.call(D.querySelectorAll('.landing-sec-btn'), function (n) { if (n.pathname !== to) return false; W.scrollBy(0, n.getBoundingClientRect().top - y); return true; });
      }
      if (early && early.go) { var id = early.go; early = null; W.setTimeout(function () { if (typeof W.navTo === 'function') W.navTo(id); }, 0); }
    }
    function leave() {
      h.style.setProperty('opacity', '0', 'important'); h.style.setProperty('pointer-events', 'none', 'important');
      W.setTimeout(function () { if (h.parentNode) h.parentNode.removeChild(h); }, 170);
      W.setTimeout(function () { Array.prototype.forEach.call(D.querySelectorAll('.chapter-panel.fade-in'), function (n) { n.classList.remove('fade-in'); }); if (st.parentNode) st.parentNode.removeChild(st); }, 900);
    }
    function there() {
      if (!w.title) return !root.classList.contains('sw-boot');
      var b = D.getElementById('sw-chrome-chapter'); return D.readyState !== 'loading' && !!b && /\S/.test(b.textContent) && !!D.querySelector('.landing-head h1') && !!D.querySelector('.landing-sec-btn');
    }
    (function look() { if (done) return; if ((there() && Date.now() - t0 > 60) || Date.now() - t0 > 15000) lift(); else W.setTimeout(look, 40); })();
  }
  function firstWords(root, more) {
    var D = W.document, all = [], wait = 2 + (more || 0);
    function show() { root.classList.remove('sw-face'); }
    function one() { if (!--wait) show(); }
    try { D.fonts.forEach(function (f) { if (/^["']?David Libre["']?$/.test(f.family) && f.status !== 'loaded') all.push(f.load()); }); } catch (e) {}
    root.classList.add('sw-face'); W.setTimeout(show, 3000);
    if (all.length && W.Promise) W.Promise.all(all).then(one, one); else one();
    return one;
  }
  function boot() {
    var r = W.SW_ROUTE, v = M[r.vol], D = W.document; if (!v) return;
    var root = D.documentElement, words = r.id && !r.fromAddress, look = words ? firstLook(r.vol) : ['sw-boot-frame'], fz = words ? +kept1(r.vol + '-font-size') : 0;
    look.forEach(function (c) { root.classList.add(c); });
    if (fz >= 50 && fz <= 300 && fz !== 100 && root.style) root.style.setProperty('--fz', String(fz / 100));
    if (words) D.addEventListener('click', onEarlyTap);
    var twinAt = words && r.he && r.id !== 'landing' ? pathFor(r.vol, r.id, false) : null;
    var placed = words ? firstWords(root, twinAt ? 1 : 0) : null;
    var got = null, ready = D.readyState !== 'loading', done = false;
    if (twinAt) (function () {
      var told = false; function tell() { if (!told) { told = true; placed(); } }
      W.fetch(twinAt, { credentials: 'same-origin' }).then(function (x) { if (!x.ok) throw 0; return x.text(); }).then(function (t) {
        if (done || told) return;
        twinRows = Array.prototype.map.call(new W.DOMParser().parseFromString(t, 'text/html').querySelectorAll('main > .verses > li'), function (x) { return x.innerHTML; });
        if (ready) try { firstPlace(r.vol, r.id); } catch (e) {}
      }).then(tell, tell);
      W.setTimeout(tell, 2000);
    })();
    function plain() { done = true; look.forEach(function (c) { root.classList.remove(c); }); }
    function go() {
      if (done || got === null || !ready) return;
      var own = ''; try { Array.prototype.forEach.call(D.querySelectorAll(OWN), function (n) { own += n.outerHTML; }); } catch (e) {}
      var html = frame(got, v.base, (words ? '<script>window.SWRoute&&SWRoute.hold&&SWRoute.hold()<\/script>' : '') + own, !!r.he); if (!html) return plain();
      if (words) try { aboutOf(D, L.pathname); } catch (e) {}
      if (words) try { holdWords(look); } catch (e) { held = null; }
      done = true; r.booted = true;
      D.open(); D.write(html); D.close();
    }
    if (!ready) D.addEventListener('DOMContentLoaded', function () { ready = true; if (words) try { if (r.id === 'landing') firstTitle(r.vol, !!r.he); else firstPlace(r.vol, r.id); } catch (e) {} if (placed) placed();
      W.setTimeout(go, 0); });
    W.fetch('/' + v.page, { credentials: 'same-origin' }).then(function (x) { if (!x.ok) throw 0; return x.text(); })
      .then(function (t) { got = t; go(); }).catch(plain);
    W.setTimeout(function () { if (!done && got === null) plain(); }, 8000);
  }

  var D = W.document, cur = '', jump = false, pendingQ = '', flags = {};
  function verseOf(raw) { var m = String(raw).match(/(?:&v=|:)(\d+)/); return m ? +m[1] : 0; }
  function rawOf(st) { return st && st.id && st.id !== 'landing' ? st.id + (st.v ? '&v=' + st.v : '') : ''; }
  function resolve(v, r) { if (!r || r === 'home' || r === 'landing') return 'landing'; return byId[v] && byId[v][r] ? r : ((M[v].legacy && M[v].legacy[r]) || null); }

  function startReader() {
    var leg = (L.hash || '').replace(/^#/, ''); if (leg === 'home') leg = '';
    try { leg = decodeURIComponent(leg); } catch (e) {}
    var va = /^v(\d+)$/.exec(leg);
    if (va) leg = (here && here.id !== 'landing') ? here.id + '&v=' + va[1] : '';
    var q = /(^|[?&])q=([^&#]*)/.exec(L.search || ''), st = null;
    try { st = W.history.state; } catch (e) {}
    if (leg) cur = leg;
    else if (st && st.id) cur = rawOf(st);
    else if (here && here.id !== 'landing') cur = here.id;
    var target = here ? L.pathname : pathFor(vol, 'landing', he);
    var h = take(L.pathname) || (target !== L.pathname ? take(target) : null);
    if (h) {
      if (h.route) cur = h.route;
      if (h.verse && cur && !/(&v=|:)\d+/.test(cur)) cur += '&v=' + h.verse;
      if (h.listen && cur && !/listen/.test(cur)) cur += '&listen=1';
      if (h.q) pendingQ = h.q;
    }
    if (q) { try { pendingQ = decodeURIComponent(q[2].replace(/\+/g, ' ')); } catch (e) {} }
    if (h && h.offline) flags.offline = true;
    var keep = [];
    (L.search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
      if (!kv) return;
      var k = kv.split('=')[0], val = kv.split('=')[1] || '';
      if (k === 'q') return;
      if (k === 'offline') { if (val === '1') flags.offline = true; return; }
      if (k === 'lang') { if (val === 'he' || val === 'en') { try { W.localStorage.setItem('sw-ui-lang', val); } catch (e) {} } return; }
      if (SWITCH.test(k)) keep.push(kv);
    });
    try { if (leg || L.hash || L.search || !here) W.history.replaceState(st, '', target + (keep.length ? '?' + keep.join('&') : '')); } catch (e) {}
    if (cur && D && D.documentElement) D.documentElement.classList.add('sw-boot');
  }
  function notify() { try { W.dispatchEvent(new W.Event('sw-route')); } catch (e) {} }

  function entered(id, o) {
    if (mode !== 'path' || !vol) return false;
    o = o || {};
    var fromRoute = !!o.from && !jump, v = fromRoute ? verseOf(cur) : 0, listen = fromRoute && /listen/.test(cur);
    if (!fromRoute && o.leavingId && o.leavingId !== 'landing' && o.leavingVerse) write('replaceState', vol, o.leavingId, { v: o.leavingVerse });
    write(fromRoute ? 'replaceState' : 'pushState', vol, id || 'landing', { v: v });
    cur = (id && id !== 'landing') ? id + (v ? '&v=' + v : '') + (listen ? '&listen=1' : '') : '';
    jump = false; setHead(vol, id || 'landing'); notify();
    return true;
  }
  function go(raw) {
    raw = String(raw || '').replace(/^#/, '');
    if (mode !== 'path' || !vol) { L.hash = '#' + raw; return; }
    var was = cur; jump = true;
    if (!raw || raw === 'landing' || raw === 'home') { cur = ''; if (typeof W.navTo === 'function') W.navTo('landing'); }
    else { cur = raw; try { if (typeof W.handleHash === 'function') W.handleHash(); } catch (e) {} }
    if (jump && !W.__swNavDeferred) { jump = false; cur = was; }
  }
  function stampVerse(n) {
    if (mode !== 'path' || !vol || !n) return;
    var id = cur.replace(/[&:].*$/, ''); if (!id) return;
    try { W.history.replaceState({ id: resolve(vol, id) || id, v: n }, '', L.pathname); } catch (e) {}
  }
  function onPop(e) {
    if (mode !== 'path') return;
    if (!vol) { if (pStarted) { var sp = e.state; ps = sp && typeof sp.ps === 'string' ? sp.ps : ''; notifyState(); } return; }
    var st = e.state, f = fromPath(L.pathname);
    cur = st && st.id ? rawOf(st) : (f && f.id !== 'landing' ? f.id : ''); jump = false;
    if (cur) { if (typeof W.handleHash === 'function') W.handleHash(); }
    else if (typeof W.navTo === 'function') { var was = W.__swNavFromHash; W.__swNavFromHash = true; try { W.navTo('landing'); } finally { W.__swNavFromHash = was; } }
  }

  var ps = '', pParams = '', pStarted = false;
  function splitSearch(q) {
    var keep = [], rest = [];
    String(q || '').replace(/^\?/, '').split('&').forEach(function (kv) { if (kv) (SWITCH.test(kv.split('=')[0]) ? keep : rest).push(kv); });
    return { keep: keep.join('&'), rest: rest.join('&') };
  }
  function kept() { var k = splitSearch(L.search).keep; return k ? '?' + k : ''; }
  function toAnchor(id) {
    var t = null; try { t = id ? D.getElementById(id) : null; } catch (e) {} if (!t) return false;
    for (var p = t; p; p = p.parentElement) if (p.tagName === 'DETAILS' && !p.open) p.open = true;
    try { t.scrollIntoView({ block: 'start' }); if (t.focus && t.tabIndex >= 0) t.focus({ preventScroll: true }); } catch (e) {}
    return true;
  }
  function notifyState() { try { W.dispatchEvent(new W.Event('sw-state')); } catch (e) {} }
  function pageStart() {
    pStarted = true;
    var a = take(L.pathname), st = null; try { st = W.history.state; } catch (e) {}
    var h = (L.hash || '').replace(/^#/, ''); try { h = decodeURIComponent(h); } catch (e) {}
    var q = splitSearch(L.search).rest, anchor = '';
    if (a) { ps = a.state || a.params || ''; pParams = a.params || ''; anchor = a.state || ''; }
    else if (h || q) { ps = h || q; pParams = q; anchor = h; }
    else if (st && typeof st.ps === 'string') ps = st.ps;
    var dirty = !!(h || q);
    function settle() {
      try { if (dirty || a) W.history.replaceState({ ps: ps }, '', L.pathname + kept()); } catch (e) {}
      if (anchor) toAnchor(anchor);
    }
    if (D.readyState === 'complete') W.setTimeout(settle, 0); else W.addEventListener('load', function () { W.setTimeout(settle, 0); });
  }
  function state() {
    if (mode === 'path' && pStarted) return ps;
    var h = (L.hash || '').replace(/^#/, ''); try { h = decodeURIComponent(h); } catch (e) {} return h;
  }
  function setState(s, push) {
    s = String(s == null ? '' : s).replace(/^[#?]/, '');
    var how = push ? 'pushState' : 'replaceState';
    if (mode === 'path' && pStarted) { ps = s; try { W.history[how]({ ps: s }, '', L.pathname + kept()); } catch (e) {} return; }
    try { W.history[how](null, '', s ? '#' + encodeURI(s).replace(/%25/g, '%') : L.pathname + L.search); } catch (e) {}
  }
  function param(k) {
    var src = (mode === 'path' && pStarted) ? pParams : (L.search || '');
    var m = new RegExp('(?:^|[?&])' + k + '=([^&#]*)').exec(src); if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
  }

  var heads = {};
  var abouts = {};
  function aboutOf(d, p) {
    var box = d.querySelector('section.ca'), is = d.querySelector('.ca-is'), next = d.querySelector('.ca-next'), out, h; if (!box || !p) return;
    out = box.cloneNode(true); h = out.querySelector('h2');
    if (h && is) out.insertBefore(is.cloneNode(true), h.nextSibling);
    if (next) out.appendChild(next.cloneNode(true));
    Array.prototype.forEach.call(out.querySelectorAll('a[href]'), function (a) { var u = new W.URL(a.getAttribute('href'), L.origin + p); a.setAttribute('href', u.origin === L.origin ? u.pathname : u.href); });
    Array.prototype.forEach.call(out.querySelectorAll('img[src]'), function (i) { var u = new W.URL(i.getAttribute('src'), L.origin + p); i.setAttribute('src', u.pathname + u.search); });
    abouts[p] = out.innerHTML;
  }
  function setH1(text) {
    try {
      var own = D.getElementById('sw-page-h1'), all = D.querySelectorAll('h1, [role="heading"]'), i, host, was;
      if (!text) {
        if (own && own.parentNode) own.parentNode.removeChild(own);
        for (i = 0; i < all.length; i++) {
          was = all[i].getAttribute('data-sw-h1'); if (!was) continue;
          if (was === 'role') all[i].setAttribute('aria-level', '1');
          else { all[i].removeAttribute('role'); all[i].removeAttribute('aria-level'); }
          all[i].removeAttribute('data-sw-h1');
        }
        return;
      }
      if (!own) {
        host = D.body; if (!host) return;
        own = D.createElement('h1'); own.id = 'sw-page-h1';
        own.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap';
        host.insertBefore(own, host.firstChild);
      }
      own.textContent = text;
      for (i = 0; i < all.length; i++) {
        if (all[i] === own) continue;
        if (all[i].tagName === 'H1') { if (all[i].getAttribute('data-sw-h1') !== 'role') { all[i].setAttribute('role', 'heading'); all[i].setAttribute('aria-level', '2'); all[i].setAttribute('data-sw-h1', '1'); } }
        else if (all[i].getAttribute('aria-level') === '1') { all[i].setAttribute('aria-level', '2'); all[i].setAttribute('data-sw-h1', 'role'); }
      }
    } catch (e) {}
  }
  function decode(t) { try { var x = D.createElement('textarea'); x.innerHTML = t; return x.value; } catch (e) { return t; } }
  function setAttr(sel, name, val) { try { var n = D.querySelector(sel); if (n) n.setAttribute(name, val); } catch (e) {} }
  function setHead(v, id) {
    var p = pathFor(v, id, he) || pathFor(v, 'landing', he); if (!p || !D) return;
    var url = 'https://scripturesinhebrew.com' + p;
    setAttr('link[rel="canonical"]', 'href', url); setAttr('meta[property="og:url"]', 'content', url);
    function apply(h) {
      if (L.pathname !== p) return;
      D.title = h.title; setAttr('meta[name="description"]', 'content', h.desc);
      setAttr('meta[property="og:title"]', 'content', h.title); setAttr('meta[property="og:description"]', 'content', h.desc);
      setH1(id && id !== 'landing' ? h.h1 : '');
    }
    if (heads[p]) return apply(heads[p]);
    if (!W.fetch) return;
    W.fetch(p, { credentials: 'same-origin' }).then(function (x) { return x.ok ? x.text() : ''; }).then(function (t) {
      var m = t.match(/<title>([\s\S]*?)<\/title>/), d = t.match(/<meta name="description" content="([^"]*)"/), h1 = t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
      if (/<section class="ca"/.test(t) && W.DOMParser) try { aboutOf(new W.DOMParser().parseFromString(t, 'text/html'), p); W.dispatchEvent(new W.Event('sw-about')); } catch (e) {}
      if (m) { heads[p] = { title: decode(m[1]), desc: d ? decode(d[1]) : '', h1: h1 ? decode(h1[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/^ | $/g, '') : '' }; apply(heads[p]); }
    }).catch(function () {});
  }

  function cleanLink(a) {
    var raw = a.getAttribute('href'); if (!raw || a.__swHref === raw) return;
    var v = null, route = '', q = '';
    if (raw.charAt(0) === '#') {
      if (!vol || raw.length < 2 || D.getElementById(raw.slice(1))) return;
      v = vol; route = raw.slice(1);
    } else {
      if (!/(?:\.html|\/)(?:[?#]|$)/.test(raw) || !/[?#]|(?:^|\/)(?:ot|nt|dc|pgp|jst|bom)\.html$/.test(raw)) return;
      var u; try { u = new W.URL(raw, D.baseURI); } catch (e) { return; }
      if (u.origin !== L.origin) return;
      for (var k in M) if (u.pathname === '/' + M[k].page) { v = k; break; }
      if (!v) {
        var fp = fromPath(u.pathname), sp = splitSearch(u.search);
        if (fp) {
          var vn = /^#v(\d+)$/.exec(u.hash || '');
          if (!vn && !sp.rest) return;
          a.__swHref = u.pathname; a.setAttribute('href', u.pathname);
          if (vn) a.setAttribute('data-sw-v', vn[1]);
          return;
        }
        if (!u.hash && !sp.rest) return;
        var st = (u.hash || '').replace(/^#/, ''); try { st = decodeURIComponent(st); } catch (e) {}
        var to = u.pathname + (sp.keep ? '?' + sp.keep : '');
        a.__swHref = to; a.setAttribute('href', to);
        if (st) a.setAttribute('data-sw-state', st); else a.removeAttribute('data-sw-state');
        if (sp.rest) a.setAttribute('data-sw-params', sp.rest); else a.removeAttribute('data-sw-params');
        return;
      }
      route = (u.hash || '').replace(/^#/, ''); try { route = decodeURIComponent(route); } catch (e) {}
      var qm = /(^|[?&])q=([^&]*)/.exec(u.search || ''); if (qm) { try { q = decodeURIComponent(qm[2].replace(/\+/g, ' ')); } catch (e) {} }
      if (/(^|[?&])offline=1(&|$)/.test(u.search || '')) a.setAttribute('data-sw-offline', '1');
    }
    var pl = parseLegacy(route), id = resolve(v, pl.route), p = pathFor(v, id || 'landing', he);
    if (!p) return;
    a.__swHref = p; a.setAttribute('href', p);
    if (!id && pl.route) a.setAttribute('data-sw-route', route); else a.removeAttribute('data-sw-route');
    if (id && pl.verse) a.setAttribute('data-sw-v', pl.verse); else a.removeAttribute('data-sw-v');
    if (pl.listen) a.setAttribute('data-sw-listen', '1'); else a.removeAttribute('data-sw-listen');
    if (q) a.setAttribute('data-sw-q', q); else a.removeAttribute('data-sw-q');
  }
  function cleanIn(n) {
    if (!n || n.nodeType !== 1) return;
    if (n.tagName === 'A') cleanLink(n);
    if (n.querySelectorAll) { var l = n.querySelectorAll('a[href]'); for (var i = 0; i < l.length; i++) cleanLink(l[i]); }
  }
  function onClick(e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var raw = a.getAttribute('href') || '';
    if (raw.charAt(0) === '#') {
      var id = raw.slice(1); try { id = decodeURIComponent(id); } catch (x) {}
      e.preventDefault();
      if (id && toAnchor(id)) return;
      if (vol && id) go(id);
      else if (!vol && pStarted && id) { setState(id, true); notifyState(); }
      return;
    }
    if (a.target && a.target !== '_self') return;
    var u; try { u = new W.URL(raw, D.baseURI); } catch (x) { return; }
    if (u.origin !== L.origin) return;
    var f = fromPath(u.pathname);
    if (!f) {
      var ss = a.getAttribute('data-sw-state'), sa = a.getAttribute('data-sw-params');
      if (ss === null && sa === null) return;
      if (!vol && pStarted && same(u.pathname) === same(L.pathname)) {
        e.preventDefault(); if (!(ss && toAnchor(ss))) { setState(ss || sa || '', true); notifyState(); } return;
      }
      return;
    }
    var r = a.getAttribute('data-sw-route'), v = a.getAttribute('data-sw-v'), ls = a.hasAttribute('data-sw-listen'), q = a.getAttribute('data-sw-q');
    var off = a.hasAttribute('data-sw-offline');
    if (vol && f.vol === vol && typeof W.handleHash === 'function' && !q && !off) {
      e.preventDefault();
      go(r || (f.id === 'landing' ? '' : f.id + (v ? '&v=' + v : '') + (ls ? '&listen=1' : '')));
      return;
    }
  }
  function onHash() {
    if (mode !== 'path') return;
    var h = (L.hash || '').replace(/^#/, ''); if (!h) return;
    try { h = decodeURIComponent(h); } catch (e) {}
    if (vol) { cur = h === 'home' ? '' : h; jump = false; try { W.history.replaceState(W.history.state, '', L.pathname + kept()); } catch (e) {} return; }
    if (pStarted) { ps = h; try { W.history.replaceState({ ps: ps }, '', L.pathname + kept()); } catch (e) {} toAnchor(h); }
  }
  function onClickFirst(e) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var raw = a.getAttribute('href') || ''; if (raw.charAt(0) === '#') return;
    var u; try { u = new W.URL(raw, D.baseURI); } catch (x) { return; }
    if (u.origin !== L.origin || same(u.pathname) === same(L.pathname)) return;
    var f = fromPath(u.pathname);
    if (f) {
      if (vol && f.vol === vol && typeof W.handleHash === 'function' && !a.hasAttribute('data-sw-q') && !a.hasAttribute('data-sw-offline')) return;
      var r = a.getAttribute('data-sw-route'), v = a.getAttribute('data-sw-v'), ls = a.hasAttribute('data-sw-listen'), q = a.getAttribute('data-sw-q'), off = a.hasAttribute('data-sw-offline');
      if (r || v || ls || q || off) { var hand = { path: u.pathname }; if (r) hand.route = r; if (v) hand.verse = +v; if (ls) hand.listen = true; if (q) hand.q = q; if (off) hand.offline = true; stash(hand); }
      return;
    }
    var ss = a.getAttribute('data-sw-state'), sa = a.getAttribute('data-sw-params');
    if (ss !== null || sa !== null) stash({ path: u.pathname, state: ss || '', params: sa || '' });
  }
  var observer = null;
  function attach() {
    if (mode !== 'path' || !D || !W.addEventListener) return;
    W.addEventListener('popstate', onPop);
    W.addEventListener('hashchange', onHash);
    D.addEventListener('click', onClickFirst, true);
    D.addEventListener('click', onClick);
    var first = function () { cleanIn(D.documentElement); };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', first); else first();
    try {
      if (observer) observer.disconnect();
      observer = new W.MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var m = list[i];
          if (m.type === 'attributes') { if (m.target.tagName === 'A') cleanLink(m.target); }
          else for (var j = 0; j < m.addedNodes.length; j++) cleanIn(m.addedNodes[j]);
        }
      });
      observer.observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    } catch (e) {}
  }
  W.swHash = function () { return (mode === 'path' && vol) ? (cur ? '#' + cur : '') : (L.hash || ''); };
  W.swPlace = function () { return W.swPagePath() + W.swHash(); };

  W.SWRoute = {
    mode: mode, vol: vol, he: he, here: here, _attach: attach,
    entered: entered, go: go, stampVerse: stampVerse, setHead: setHead, hold: hold,
    about: function (id) { return abouts[pathFor(vol, id, he)] || ''; },
    at: function (id) { return (mode === 'path' && !he && vol && M[vol].at && M[vol].at[id]) || null; },
    query: function () { var q = pendingQ; pendingQ = ''; return q; },
    state: state, setState: setState, param: param, anchor: toAnchor,
    flag: function (k) { var f = !!flags[k]; flags[k] = false; return f; },
    pathFor: pathFor, fromPath: fromPath, parseLegacy: parseLegacy, href: href, stash: stash, take: take,
    push: function (v, id, state) { write('pushState', v, id, state); },
    replace: function (v, id, state) { write('replaceState', v, id, state); },
    page: function () { return vol ? M[vol].page.split('/').pop() : ((L.pathname || '').split('/').pop() || 'index.html'); },
    base: function () { return vol ? M[vol].base : '/'; }
  };
  W.swPagePath = function () { return (mode === 'path' && vol) ? '/' + M[vol].page : (L.pathname || ''); };
  if (mode === 'path' && W.document) {
    if (D.documentElement && !(crawler && W.SW_ROUTE)) D.documentElement.classList.add('sw-path');
    if (vol && !W.SW_ROUTE && D.readyState === 'loading' && !D.querySelector('base')) D.write('<base href="' + M[vol].base + '">');
    if (vol && !(crawler && W.SW_ROUTE)) startReader();
    else if (!vol) pageStart();
    attach();
    if (W.SW_ROUTE && !W.SW_ROUTE.booted && W.fetch && !crawler) boot();
  }
})(window);
