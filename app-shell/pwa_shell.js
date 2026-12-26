/* THE WEB SHELL — the app, in every browser and on the installed PWA.
 *
 * The iPhone and Android apps are a native shell around the site with the
 * scripts in this folder injected. This file gives a PHONE the same shell in
 * web form, whether the site is open in Safari or Chrome or installed to the
 * home screen: the same injected scripts (shell_start.js, shell_end.js,
 * shell_mark.js), then the five-icon row, the Library, Search, Notes and
 * Settings panels, the player and the launch logo, built here in HTML on the
 * site's own hooks — NavEngine.VOLUMES, NotesEngine, SWReadAloud, stepSize,
 * swApplyTheme — so the page is never reimplemented, only framed.
 *
 * COMPUTERS TOO, since 2026-10-23 (user: "i like what you did for the phone
 * on the web it should be the same for the web now period"). Until then the
 * gate was the pointer — a coarse pointer with no hover got the shell, a
 * mouse kept the old website (user, 2026-09-19: "keep the website the same
 * on the MAC and PC"); that ruling is retired. Inside the native apps this
 * file returns: they inject the shell themselves.
 *
 * Testing the old website: ?shell=0 turns the shell off (remembered until
 * ?shell=1). Every page loads this file first thing in <head>.
 */
(function () {
  'use strict';

  /* ── 1. THE GATE ─────────────────────────────────────────────────────── */
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.swShell) return;  // the iPhone app
  if (window.AndroidShell) return;                                                                        // the Android app
  if (window.SMTTS) return;              // the Android build of 2026-09-15 (a WebView over the live site), in testing until 2026-10-01
  /* the page was opened for the voice (a plain chapter page's "listen to it read aloud", #...&listen=1): read now,
     because the reader tidies its address before the bar's Listen button exists */
  var cameForVoice = /[#&]listen(=1)?(&|$)/.test((window.swHash ? swHash() : location.hash) || '');
  var phone, force = /(^|[?&])shell=([01])(&|$)/.exec(location.search || '');
  try {
    if (force) { phone = force[2] === '1'; localStorage.setItem('sw-shell-force', force[2]); }
    else { var f = localStorage.getItem('sw-shell-force'); if (f === '1' || f === '0') phone = f === '1'; }
  } catch (e) {}
  if (phone === undefined) phone = true;     /* every browser, phone or computer */
  if (!phone) return;

  var me = document.currentScript;
  var BASE = (me && me.src) ? me.src.replace(/app-shell\/pwa_shell\.js.*$/, '') : '';
  var html = document.documentElement;
  /* THE LOGO ONCE A VISIT (his word 2026-12-02, "lets do 1-5"): the app shows it at launch, not at every page
     turn, and the website did, for at least 0.9 s on every link followed, while the page itself was ready in
     0.1 to 0.4 s. The first page of a visit (this tab's session) still opens on it. */
  var firstOfVisit = true;
  try { firstOfVisit = sessionStorage.getItem('sw-logo-shown') !== '1'; sessionStorage.setItem('sw-logo-shown', '1'); } catch (e) {}
  html.classList.add('sw-web-shell');
  /* NO LOGO OVER A CHAPTER OPENED FROM THE WEB (his ruling, 2026-12-24), nor over a volume's title page: its words are already
     on the screen (sw_route.js, WORDS AT ONCE). The logo stays on the home page and in the apps. */
  var wordsUp = !!(window.SW_ROUTE && window.SW_ROUTE.booted && window.SW_ROUTE.id);
  /* and over no page that has its words in it: whoever came from a search to the names, the vocabulary or the grammar
     waited behind the logo for up to three seconds after the page was there. It covers the home page, and a volume
     opened at its bare address, where the reader has nothing to show until it is built. */
  var opensOnLogo = /\/(?:(?:index|he|bom|ot|nt|dc|pgp|jst)\.html)?$/.test(location.pathname);
  if (firstOfVisit && !wordsUp && opensOnLogo) html.classList.add('sw-app-booting');
  var bootedAt = Date.now();

  /* The message ports the shared scripts post to (the apps provide them natively). */
  var shell = {};
  window.webkit = { messageHandlers: {
    swShell:  { postMessage: function (m) { try { shell.receive(m || {}); } catch (e) {} } },
    swSpeech: { postMessage: function () {} }
  } };
  /* The mark in the bar, by URL rather than data URI: THE FILE THE SITE'S OWN BAR ALREADY DREW (site_chrome.js,
     icons/sw-mark.png?v=5), so the browser has it and fetches nothing. Until 2026-12-12 this named
     app-shell/appmark.png, the same art at another size, and every first page fetched the mark twice
     (48 KB, then 31 KB). The apps keep appmark.png (shell_mark.js, their data URI). */
  /* AN EDITION ON THE WEB (window.SW_EDITION, set by its pages before this file: scripturesinhebrew.org, the Old and
     New Testaments alone, tools/build_bible_site.sh). It ships no study pages, dictionary, shop or Hebrew interface,
     so nothing here offers one; on scripturesinhebrew.com ED is null and every line below is as it was. */
  var ED = window.SW_EDITION || null;
  window.__SW_MARK_SRC = BASE + 'icons/sw-mark.png?v=5';

  /* ── 2. DOCUMENT START: the interface's language, the shared stylesheet and boot redirect, and this shell's styles. ── */
  /* THE INTERFACE LANGUAGE before anything is drawn (app-shell/ui_lang.js, his word 2026-12-04): this file, the bar,
     the drawer and the reader ask it for their words, so a Hebrew browser gets the house in Hebrew. */
  if (!ED) document.write('<script src="' + BASE + 'app-shell/ui_lang.js?v=10"><\/script>');
  document.write('<script src="' + BASE + 'app-shell/shell_start.js"><\/script>');
  document.write('<link rel="stylesheet" href="' + BASE + 'app-shell/pwa_shell.css?v=13">');

  /* ── 3. DOCUMENT END: the shared bar scripts, then the shell's own surface. ── */
  function loadScript(src, done) {
    var s = document.createElement('script'); s.src = src; s.async = false;
    s.onload = done || null; s.onerror = done || null;
    document.head.appendChild(s);
  }
  function onEnd() {
    loadScript(BASE + 'app-shell/shell_end.js');
    loadScript(BASE + 'app-shell/shell_mark.js');
    build();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onEnd); else onEnd();

  /* ── helpers ─────────────────────────────────────────────────────────── */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* the interface's words and places (app-shell/ui_lang.js): T('Library'), T('Chapter {0}', 3), REF('Alma 32') */
  function T(s) { var u = window.SW_UI; return u ? u.t.apply(u, arguments) : String(s).replace(/\{0\}/g, arguments[1]); }
  function HE() { return !!(window.SW_UI && window.SW_UI.he); }
  function REF(s) { var u = window.SW_UI; return u ? u.ref(s) : s; }
  /* the Hebrew interface leads with the Hebrew name; the English is kept beside it, smaller */
  function hebFirst(heb, en, sub) {
    return HE() ? '<span class="sw-app-t sw-app-med sw-app-heb">' + esc(heb) + '</span><span class="' + sub + ' sw-app-en">' + esc(en) + '</span>'
                : '<span class="sw-app-t sw-app-med">' + esc(en) + '</span><span class="' + sub + ' sw-app-heb">' + esc(heb) + '</span>';
  }
  function pageFile() { return ((window.swPagePath ? swPagePath() : location.pathname).split('/').pop() || 'index.html'); }
  /* in the registry's order (nav_engine.js VOLUMES), the Book of Mormon
     first: the Library, the Search chips and the search results alike */
  function volumes() {
    var V = (window.NavEngine && window.NavEngine.VOLUMES) || {};
    return Object.keys(V).map(function (k) { return V[k]; }).filter(function (v) { return v && v.page && v.divisions && v.divisions.length; });
  }
  function currentVolume() {
    var tag = document.querySelector('script[data-sw-volume]');
    var key = tag ? tag.getAttribute('data-sw-volume') : '';
    var V = (window.NavEngine && window.NavEngine.VOLUMES) || {};
    return (key && V[key]) || null;
  }
  function whereLabel() {
    var e = document.getElementById('sw-chrome-chapter');
    return e ? (e.textContent || '').replace(/▾/g, '').trim() : '';
  }
  function hashFor(vol, chapterId) {
    try { if (window.NavEngine && window.NavEngine.buildHash) return window.NavEngine.buildHash(vol.key, chapterId); } catch (e) {}
    return chapterId;
  }
  /* A root-relative site path, the way the site and its last-read record spell one. */
  function open(path) {
    var file = path.split('#')[0], frag = path.split('#').slice(1).join('#');
    closePanel();
    if (file.split('/').pop() === pageFile() && frag) { if (window.SWRoute) SWRoute.go(frag); else location.hash = '#' + frag; return; }
    location.href = BASE + path;
  }

  /* ── ICONS: one small set, stroked, so the row's five and the bar's Listen read as one family. ───── */
  var ICON = {
    library: '<path d="M4 3.5h4v17H4zM10 3.5h4v17h-4zM15.6 4.6l3.9-1 3.4 15.5-3.9 1z"/>',
    read:    '<path d="M12 6.5C10 5 7 4.6 3 5.2v13.3c4-.6 7 0 9 1.5 2-1.5 5-2.1 9-1.5V5.2c-4-.6-7-.2-9 1.3z"/><path d="M12 6.5v13.5"/>',
    search:  '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 21 21"/>',
    notes:   '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
    settings:'<path fill="currentColor" stroke="none" d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94L14.4 2.81c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41L9.25 5.35c-.59.24-1.13.57-1.62.94L5.24 5.33c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>',
    listen:  '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="1.5"/><rect x="17" y="13" width="4" height="7" rx="1.5"/>',
    close:   '<path d="M6 6l12 12M18 6 6 18"/>',
    back:    '<path d="M15 5l-7 7 7 7"/>',
    replay:  '<path d="M12 5a7 7 0 1 1-6.3 4"/><path d="M5 3v5h5"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">10</text>',
    pause:   '<path d="M8 5v14M16 5v14" stroke-width="2.6"/>',
    fwd10:   '<path d="M12 5a7 7 0 1 0 6.3 4"/><path d="M19 3v5h-5"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">10</text>',
    prevch:  '<path d="M6 5.5v13" stroke-width="2.2"/><path fill="currentColor" stroke="none" d="M18.5 5.5v13L8.5 12z"/>',
    nextch:  '<path d="M18 5.5v13" stroke-width="2.2"/><path fill="currentColor" stroke="none" d="M5.5 5.5v13l10-6.5z"/>',
    play:    '<path fill="currentColor" stroke="none" d="M7 4.5v15l12-7.5z"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    check:   '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    book:    '<path d="M4 4.5h6a2 2 0 0 1 2 2V20a1.5 1.5 0 0 0-1.5-1.5H4zM20 4.5h-6a2 2 0 0 0-2 2V20a1.5 1.5 0 0 1 1.5-1.5H20z"/>',
    bookmark:'<path d="M6 3.5h12v17l-6-4-6 4z"/>',
    marker:  '<path d="M4 20h16M6.5 16l8-8 3.5 3.5-8 8H6.5z"/>'
  };
  function svg(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
  }

  /* ── THE ROW, THE PANEL, THE PLAYER ──────────────────────────────────── */
  var row, panel, player, current = null, listenTimer = null, listening = false;
  var ITEMS = [
    { id: 'library', name: 'Library' }, { id: 'read', name: 'Read' }, { id: 'search', name: 'Search' },
    { id: 'notes', name: 'Notes' }, { id: 'settings', name: 'Settings' }
  ];
  /* LISTEN LEFT THE ROW FOR THE READER'S BAR (2026-12-19, the layout research): the row is for places and Listen
     is an action (Apple: a tab bar is for navigation, not for actions), and six items were one more than a
     bottom row should hold (NN/g, Material: three to five). The iPhone app has had it in the bar since
     2026-09-19 (AppShell.swift), so the website and the app now agree. mountBarListen() below puts it there. */

  function build() {
    if (document.getElementById('sw-app-row')) return;
    row = el('nav', null); row.id = 'sw-app-row'; row.setAttribute('aria-label', T('App'));
    ITEMS.forEach(function (it) {
      var b = el('button'); b.type = 'button'; b.dataset.id = it.id;
      /* the name under the icon (design audit, 2026-10-27): a first-time
         visitor cannot guess bare icons, and the label is the button's
         accessible name, so no aria-label repeats it */
      b.innerHTML = svg(it.id, 23) + '<span class="sw-app-lab">' + esc(T(it.name)) + '</span>';
      b.addEventListener('click', function () { tap(it.id); });
      row.appendChild(b);
    });
    panel = el('div'); panel.id = 'sw-app-panel'; panel.setAttribute('role', 'dialog');
    player = el('div'); player.id = 'sw-app-player';
    document.body.appendChild(row); document.body.appendChild(panel); document.body.appendChild(player);
    markRow();
    watchScroll();
    mountBarListen();
    refreshListen();
    /* the logo before anything: until the page has loaded, at least 0.9 s, never past 4.5 s */
    var done = false;
    function unboot() { if (done) return; done = true; html.classList.remove('sw-app-booting'); }
    function ready() { var left = 900 - (Date.now() - bootedAt); setTimeout(unboot, left > 0 ? left : 0); }
    if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
    setTimeout(unboot, 4500 - (Date.now() - bootedAt));
  }

  function markRow() {
    if (!row) return;
    var sel = current || (currentVolume() ? 'read' : null);
    Array.prototype.forEach.call(row.children, function (b) {
      if (b.dataset.id === sel) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }

  function tap(id) {
    if (id === 'listen') { toggleListen(); return; }
    if (id === 'read') {
      closePanel();
      /* Off the reader (the landing, a study page): Read opens the book where it was left. */
      if (!currentVolume()) {
        var last = null; try { last = window.NavEngine && window.NavEngine.getLastRead && window.NavEngine.getLastRead(); } catch (e) {}
        open(last && last.path ? last.path : ED ? ED.volumes[0] + '.html' : 'bom/bom.html');
      }
      return;
    }
    if (current === id) { closePanel(); return; }
    openPanel(id);
  }

  function closePanel() { current = null; panel.classList.remove('open'); panel.innerHTML = ''; markRow(); }
  /* THE ONE SEARCH (his word 2026-12-02, "lets do 1-5"): the keyboard's / and Ctrl+K (nav_engine.js, and the home
     page's own keys) and the book drawer's search field open this panel; the drawer's own search had answered them.
     False until the row is built, so a caller can fall back. */
  window.swOpenSearch = function (text) {
    if (!panel) return false;
    if (typeof text === 'string' && text) query = text;
    try { if (window.NavEngine && window.NavEngine.close) window.NavEngine.close(); } catch (e) {}
    if (current !== 'search') openPanel('search');
    else { var i = panel.querySelector('.sw-app-searchbox input'); if (i) i.focus(); }
    return true;
  };
  function openPanel(id) {
    current = id; panel.innerHTML = ''; panel.classList.add('open'); markRow();
    if (id === 'library') renderLibrary([]);
    else if (id === 'search') renderSearch();
    else if (id === 'notes') renderNotes();
    else if (id === 'settings') renderSettings();
  }

  /* A native page on the reader's paper: the navy bar with its title (and a back arrow), the panel colour under the content. */
  function page(title, onBack) {
    panel.innerHTML = '';
    var bar = el('div', 'sw-app-bar');
    if (onBack) {
      var back = el('button', 'sw-app-back'); back.type = 'button'; back.setAttribute('aria-label', T('Back')); back.innerHTML = svg('back');
      back.addEventListener('click', onBack); bar.appendChild(back);
    }
    bar.appendChild(el('div', 'sw-app-title', title));
    var scroll = el('div', 'sw-app-scroll');
    panel.appendChild(bar); panel.appendChild(scroll);
    return { bar: bar, scroll: scroll };
  }
  function card(parent) { var c = el('div', 'sw-app-card'); parent.appendChild(c); return c; }
  function header(parent, text) { parent.appendChild(el('div', 'sw-app-h', text)); }
  function rowIn(c, html, onClick) {
    var r = el(onClick ? 'button' : 'div', 'sw-app-r'); if (onClick) { r.type = 'button'; r.addEventListener('click', onClick); }
    r.innerHTML = html; c.appendChild(r); return r;
  }

  /* ── LIBRARY: volumes → books → chapters, from the site's own registry. ── */
  function renderLibrary(path) {
    var vols = volumes();
    if (path.length === 0) {
      var p = page(T('Library'));
      var here = whereLabel(), last = null;
      try { last = window.NavEngine && window.NavEngine.getLastRead && window.NavEngine.getLastRead(); } catch (e) {}
      if (here) {
        var cc = card(p.scroll);
        rowIn(cc, '<span class="sw-app-ic sw-app-here">' + svg('book', 28) + '</span><span class="sw-app-grow"><span class="sw-app-sub">' + esc(T('Continue reading')) + '</span><span class="sw-app-t sw-app-med">' + esc(here) + '</span></span><span class="sw-app-chev">' + svg('chevron', 20) + '</span>', function () { closePanel(); });
        p.scroll.appendChild(el('div', 'sw-app-gap'));
      } else if (last && last.path) {
        var lc = card(p.scroll);
        rowIn(lc, '<span class="sw-app-ic sw-app-here">' + svg('book', 28) + '</span><span class="sw-app-grow"><span class="sw-app-sub">' + esc(T('Continue reading')) + '</span><span class="sw-app-t sw-app-med">' + esc(REF(last.label || last.chapter) || T('Where you left off')) + '</span></span><span class="sw-app-chev">' + svg('chevron', 20) + '</span>', function () { open(last.path); });
        p.scroll.appendChild(el('div', 'sw-app-gap'));
      }
      header(p.scroll, T('Volumes'));
      var c = card(p.scroll);
      vols.forEach(function (v) {
        rowIn(c, '<span class="sw-app-tile">' + esc(HE() ? v.abbr : v.short) + '</span><span class="sw-app-grow">' + hebFirst(v.heb, v.name, 'sw-app-sub') + '</span><span class="sw-app-chev">' + svg('chevron', 20) + '</span>', function () { renderLibrary([v.key]); });
      });
      if (!vols.length) p.scroll.appendChild(el('div', 'sw-app-hint', T('Opening the book…')));
      /* LEARN HEBREW: the four places a reader learns were four separate
         pages; here they are one path, in order, with where you stand.
         Not in the Hebrew interface: its reader reads Hebrew already. */
      if (!HE() && !ED) {
      p.scroll.appendChild(el('div', 'sw-app-gap'));
      header(p.scroll, 'Learn Hebrew');
      var lc2 = card(p.scroll), sets = 0, lettersSeen = false;
      try { sets = ((JSON.parse(localStorage.getItem('sw-vocab-learned') || '{}') || {}).bom || []).length; } catch (e) {}
      try { lettersSeen = localStorage.getItem('sw-learn-letters') === '1'; } catch (e) {}
      [
        ['1', 'The letters and vowels', lettersSeen ? 'Read' : 'Start here', 'hebrew-study.html'],
        ['2', 'The first 300 words', Math.min(300, sets * 25) + ' of 300 learned', 'vocabulary.html'],
        ['3', 'Read 1 Nephi 1', 'Every word glossed, read aloud', 'bom/bom.html#1-nephi-1'],
        ['4', 'Look up any word', 'The dictionary', 'dictionary.html']
      ].forEach(function (s2) {
        rowIn(lc2, '<span class="sw-app-step">' + s2[0] + '</span><span class="sw-app-grow"><span class="sw-app-t sw-app-med">' + esc(s2[1]) + '</span><span class="sw-app-sub">' + esc(s2[2]) + '</span></span><span class="sw-app-chev">' + svg('chevron', 20) + '</span>', function () { open(s2[3]); });
      });
      }
      /* STUDY: every study page, from the one list the bar's study row is drawn from (site_chrome.js
         swStudyGroups), so a reader in the middle of a chapter reaches Names, Echoes or the notes here. */
      var groups = []; try { groups = window.swStudyGroups ? window.swStudyGroups() : []; } catch (e) {}
      if (groups.length) {
        p.scroll.appendChild(el('div', 'sw-app-gap'));
        header(p.scroll, T('Study'));
        groups.forEach(function (g, gi) {
          if (gi > 0) p.scroll.appendChild(el('div', 'sw-app-gap sw-app-gap-s'));
          var sc = card(p.scroll);
          g.forEach(function (pg) {
            rowIn(sc, '<span class="sw-app-t sw-app-med sw-app-grow">' + esc(T(pg[1])) + '</span><span class="sw-app-chev">' + svg('chevron', 20) + '</span>', function () { open(pg[0]); });
          });
        });
      }
      return;
    }
    var vol = vols.filter(function (v) { return v.key === path[0]; })[0];
    if (!vol) return renderLibrary([]);
    if (path.length === 1) {
      var pb = page(HE() ? vol.heb : vol.name, function () { renderLibrary([]); });
      vol.divisions.forEach(function (d, di) {
        if (di > 0) pb.scroll.appendChild(el('div', 'sw-app-gap'));
        /* a division is named "לוחות קטנים · Small Plates": the Hebrew interface keeps the Hebrew half */
        header(pb.scroll, HE() ? String(d.name || '').split(' · ')[0] : d.name);
        var cb = card(pb.scroll);
        d.books.forEach(function (b) {
          var single = b.isFront || b.ch === 1;
          var name = HE() ? '<span class="sw-app-t sw-app-grow sw-app-heb">' + esc(b.heb) + '</span>' : '<span class="sw-app-t sw-app-grow">' + esc(b.en) + '</span>';
          var other = HE() ? '<span class="sw-app-sub2 sw-app-en">' + esc(b.en) + '</span>' : '<span class="sw-app-heb sw-app-sub2">' + esc(b.heb) + '</span>';
          rowIn(cb, name + (b.ch > 1 ? '<span class="sw-app-n">' + b.ch + '</span>' : '') + other + (single ? '' : '<span class="sw-app-chev">' + svg('chevron', 20) + '</span>'),
            function () { if (single) open(vol.page + '#' + hashFor(vol, b.isFront ? b.prefix : b.prefix + '1')); else renderLibrary([vol.key, b.id]); });
        });
      });
      return;
    }
    var book = null;
    vol.divisions.forEach(function (d) { d.books.forEach(function (b) { if (b.id === path[1]) book = b; }); });
    if (!book) return renderLibrary([vol.key]);
    var pc = page(HE() ? book.heb : book.en, function () { renderLibrary([vol.key]); });
    var grid = el('div', 'sw-app-grid');
    for (var n = 1; n <= Math.max(book.ch, 1); n++) (function (n) {
      /* the Hebrew interface numbers the chapters as the chapter heads do: פרק ג */
      var b = el('button', 'sw-app-ch', HE() ? window.SW_UI.num(n) : String(n)); b.type = 'button'; b.setAttribute('aria-label', T('Chapter {0}', HE() ? window.SW_UI.num(n, true) : n));
      b.addEventListener('click', function () { open(vol.page + '#' + hashFor(vol, book.prefix + n)); });
      grid.appendChild(b);
    })(n);
    pc.scroll.appendChild(grid);
  }

  /* ── SEARCH: all six volumes, from the site's precomputed index, as the home page searches it. ── */
  var idxState = 0, query = '', scope = '';
  function loadIndex(done) {
    if (window.SW_SEARCH_INDEX) { done(); return; }
    if (idxState === 1) return;
    idxState = 1;
    var s = document.createElement('script'); s.src = BASE + 'search_index.js?v=si6';
    s.onload = function () { idxState = 2; done(); }; s.onerror = function () { idxState = 3; done(); };
    document.head.appendChild(s);
  }
  var POINTS = /[֑-ׇ]/g, FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ץ': 'צ', 'ף': 'פ' };
  function normHeb(s) { s = String(s || '').replace(/[׃\[\]]/g, '').replace(/־/g, ' ').replace(POINTS, ''); var o = ''; for (var i = 0; i < s.length; i++) o += (FINALS[s.charAt(i)] || s.charAt(i)); return o.replace(/\s+/g, ' ').trim(); }
  function hasHeb(s) { return /[֐-׿]/.test(String(s || '')); }
  var lcCache = {};
  function bookOrder() {
    var order = {}, n = 0;
    volumes().forEach(function (v) { v.divisions.forEach(function (d) { d.books.forEach(function (b) { if (order[b.en] === undefined) order[b.en] = n++; }); }); });
    if (order['D&C'] === undefined) order['D&C'] = n;
    return order;
  }
  function place(ref) { var m = /^(.*\S)\s+(\d+):(\d+)$/.exec(ref || ''); return m ? [m[1], +m[2], +m[3]] : [ref, 0, 0]; }
  function findHits(q) {
    var idx = window.SW_SEARCH_INDEX; if (!idx) return [];
    var isHeb = hasHeb(q), nq = isHeb ? normHeb(q) : q.toLowerCase(); if (!nq) return [];
    var order = bookOrder(), out = [];
    idx.vols.forEach(function (vk) {
      if (scope && scope !== vk) return;
      var rows = idx.rows[vk] || [], lc = lcCache[vk] || (lcCache[vk] = []), found = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], hay;
        if (isHeb) hay = r[2]; else { hay = lc[i]; if (hay === undefined) hay = lc[i] = (r[3] || '').toLowerCase(); }
        var pos = hay.indexOf(nq); if (pos < 0) continue;
        var pl = place(r[1]);
        found.push({ o: order[pl[0]] === undefined ? 1e9 : order[pl[0]], c: pl[1], v: pl[2], r: r, pos: pos, text: isHeb ? r[2] : (r[3] || ''), isHeb: isHeb, vk: vk });
      }
      found.sort(function (a, b) { return a.o - b.o || a.c - b.c || a.v - b.v; });
      out.push({ vk: vk, name: idx.names[vk], page: idx.pages[vk], hits: found.slice(0, 200), more: found.length > 200 });
    });
    return out.filter(function (g) { return g.hits.length; });
  }
  /* "Mosiah 5", "alma 32:21", "1 Ne 3", "D&C 76:22": a reference is a place,
     not a word to find in the verses. */
  function refTarget(q) {
    /* the one parser is nav_engine.js NavEngine.parseRef, shared with the apps */
    try { return (window.NavEngine && window.NavEngine.parseRef) ? window.NavEngine.parseRef(q) : null; } catch (e) { return null; }
  }
  /* the one snippet rule is NavEngine.snipParts (whole words, final letters back) */
  function snipHtml(t, pos, len, isHeb) {
    var NE = window.NavEngine, p = (NE && NE.snipParts) ? NE.snipParts(t, pos, len, 40, 90, isHeb) : [t.slice(Math.max(0, pos - 40), pos), t.slice(pos, pos + len), t.slice(pos + len, pos + len + 90)];
    return esc(p[0]) + '<strong>' + esc(p[1]) + '</strong>' + esc(p[2]);
  }
  function renderSearch() {
    var p = page(T('Search'));
    var box = el('div', 'sw-app-searchbox');
    box.innerHTML = '<span class="sw-app-sic">' + svg('search', 20) + '</span><input type="search" dir="auto" placeholder="' + esc(ED ? 'Psalm 23, light, חסד' : T('Alma 32, charity, חסד')) + '" autocomplete="off" autocorrect="off" enterkeyhint="search"><button type="button" class="sw-app-clear" aria-label="' + esc(T('Clear')) + '">' + svg('close', 18) + '</button>';
    var input = box.querySelector('input'); input.value = query;
    var scopes = el('div', 'sw-app-scopes');
    function chip(label, key) { var b = el('button', 'sw-app-chip' + (scope === key ? ' on' : ''), label); b.type = 'button'; b.addEventListener('click', function () { scope = key; render(); Array.prototype.forEach.call(scopes.children, function (x) { x.classList.toggle('on', x === b); }); }); scopes.appendChild(b); }
    chip(T('All'), ''); volumes().forEach(function (v) { chip(HE() ? v.abbr : v.short, v.key); });
    p.bar.appendChild(box); p.bar.appendChild(scopes); p.bar.classList.add('sw-app-bar-tall');
    var results = p.scroll;
    var timer = null;
    function render() {
      results.innerHTML = '';
      var q = query.trim();
      if (q.length < 2) { results.appendChild(el('div', 'sw-app-hint', ED ? 'A place (Psalm 23), a word in English or Hebrew, with or without vowels, in both Testaments at once.' : T('A place (Alma 32), a word in English or Hebrew, with or without vowels, in every volume at once.'))); return; }
      /* a place first: one tap to the chapter */
      var ref = refTarget(q);
      if (ref) {
        var rc = card(results);
        rowIn(rc, '<span class="sw-app-ic sw-app-here">' + svg('book', 26) + '</span><span class="sw-app-grow"><span class="sw-app-sub">' + esc(T('Go to')) + '</span><span class="sw-app-t sw-app-med">' + esc(REF(ref.label)) + '</span></span><span class="sw-app-chev">' + svg('chevron', 20) + '</span>', function () { open(ref.path); });
        results.appendChild(el('div', 'sw-app-gap'));
      } else if (!ED && !/\d/.test(q) && q.split(/\s+/).length <= 3) {
        /* a word: what it means and everywhere it occurs is the dictionary's job */
        var dc = card(results);
        rowIn(dc, '<span class="sw-app-ic sw-app-here">' + svg('search', 24) + '</span><span class="sw-app-grow"><span class="sw-app-sub">' + esc(T('Look up in the dictionary')) + '</span><span class="sw-app-t sw-app-med" dir="' + (hasHeb(q) ? 'rtl' : 'ltr') + '">' + esc(q) + '</span></span><span class="sw-app-chev">' + svg('chevron', 20) + '</span>', function () { open('dictionary.html#q=' + encodeURIComponent(q)); });
        results.appendChild(el('div', 'sw-app-gap'));
      }
      if (!window.SW_SEARCH_INDEX) {
        results.appendChild(el('div', 'sw-app-hint', idxState === 3 ? T('Text search could not load. Reload the page and try again.') : T('Preparing the index…')));
        loadIndex(function () { if (current === 'search') render(); });
        return;
      }
      var groups = findHits(q);
      if (!groups.length) { if (!ref) results.appendChild(el('div', 'sw-app-hint', T('No verses match “{0}”.', q))); return; }
      groups.forEach(function (g, gi) {
        if (gi > 0) results.appendChild(el('div', 'sw-app-gap'));
        header(results, (HE() && window.SW_UI.book(g.name) || g.name) + ' · ' + g.hits.length + (g.more ? '+' : ''));
        var c = card(results);
        g.hits.forEach(function (h) {
          var s = snipHtml(h.text, h.pos, (h.isHeb ? normHeb(q) : q.toLowerCase()).length, h.isHeb);
          rowIn(c, '<span class="sw-app-grow"><span class="sw-app-ref">' + esc(REF(h.r[1])) + '</span>' + (h.isHeb ? '<span class="sw-app-heb sw-app-t" dir="rtl" style="display:block;text-align:right">' + s + '</span>' : '<span class="sw-app-sub sw-app-clamp" dir="ltr">' + s + '</span>') + '</span>',
            function () { open(g.page + '#' + h.r[0]); });
        });
      });
    }
    input.addEventListener('input', function () { query = input.value; clearTimeout(timer); timer = setTimeout(render, 250); });
    /* ENTER GOES TO THE PLACE (2026-12-24): the answer is drawn while the reader types, and Enter did nothing; a
       reference typed and Enter pressed now opens it, as a tap on "Go to ..." does. A word has no one place: nothing. */
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var r = refTarget(String(input.value || '').trim());
      if (r) { e.preventDefault(); open(r.path); }
    });
    box.querySelector('.sw-app-clear').addEventListener('click', function () { query = ''; input.value = ''; render(); input.focus(); });
    render();
    setTimeout(function () { try { input.focus(); } catch (e) {} }, 50);
  }

  /* ── NOTES: bookmarks, highlights and notes, from the page's SWMarks.collect()
     (nav_engine.js), which reads every store the reader writes, the word
     popover's per-volume ones included. This page used to read the verse
     menu's stores itself and never saw the popover's (Deep Testing BUG-003). ── */
  function refOf(key) { var p = String(key).split('|'); return p.length >= 3 ? p[0] + ' ' + p[1] + ':' + p[2] : key; }
  function dateOf(ms) { try { return ms > 0 ? new Date(ms).toLocaleDateString(HE() ? 'he-IL' : undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : ''; } catch (e) { return ''; } }
  function openVerse(key) {
    var p = String(key).split('|'); if (p.length < 2) return;
    var href = null;
    try { href = window.NavEngineRefHref && window.NavEngineRefHref(p[0], p[1], p[2] || 0); } catch (e) {}
    if (href) { closePanel(); if (/^https?:|^\//.test(href)) location.href = href; else location.href = BASE + href.replace(/^\.\//, ''); }
  }
  /* The path the page built for the mark; the reference lookup only when it could not build one. */
  function openMark(m) { if (m.path) open(m.path); else openVerse(m.key); }
  function renderNotes() {
    var p = page(T('Notes'));
    p.scroll.appendChild(el('div', 'sw-app-hint', T('Reading your marks…')));
    var out = { notes: [], highlights: [], bookmarks: [] };
    function show() {
      if (current !== 'notes') return;
      p.scroll.innerHTML = '';
      // The collector has already put each list in order.
      var notes = (out.notes || []).filter(function (n) { return n && n.key; });
      var hl = (out.highlights || []).filter(function (h) { return h && h.key; });
      var bm = (out.bookmarks || []).filter(function (b) { return b && b.path && b.label; });
      if (!notes.length && !hl.length && !bm.length) {
        var e = el('div', 'sw-app-empty');
        e.innerHTML = '<span class="sw-app-ic">' + svg('notes', 48) + '</span><div class="sw-app-t sw-app-bold">' + esc(T('Nothing marked yet')) + '</div><div class="sw-app-sub">' + esc(T('Tap a verse in the reader to highlight it or add a note; bookmark a chapter from the study panel.')) + '</div>';
        p.scroll.appendChild(e); return;
      }
      if (bm.length) {
        header(p.scroll, T('Bookmarks')); var cb = card(p.scroll);
        /* the Hebrew interface shows the place in Hebrew, so the Hebrew label beside it would say it twice */
        bm.forEach(function (b) { rowIn(cb, '<span class="sw-app-ic sw-app-here">' + svg('bookmark', 22) + '</span><span class="sw-app-t sw-app-med sw-app-grow">' + esc(REF(b.label)) + '</span>' + (HE() ? '' : '<span class="sw-app-heb sw-app-sub2">' + esc(b.heb || '') + '</span>'), function () { open(b.path); }); });
        p.scroll.appendChild(el('div', 'sw-app-gap'));
      }
      if (hl.length) {
        header(p.scroll, T('Highlights')); var ch = card(p.scroll);
        hl.forEach(function (h) { rowIn(ch, '<span class="sw-app-ic sw-app-here">' + svg('marker', 22) + '</span><span class="sw-app-t sw-app-grow">' + esc(REF(h.ref || refOf(h.key))) + '</span><span class="sw-app-n">' + esc(dateOf(h.ts)) + '</span>', function () { openMark(h); }); });
        p.scroll.appendChild(el('div', 'sw-app-gap'));
      }
      if (notes.length) {
        header(p.scroll, T('Notes')); var cn = card(p.scroll);
        notes.forEach(function (n) { rowIn(cn, '<span class="sw-app-grow"><span class="sw-app-ref">' + esc(REF(n.ref || refOf(n.key))) + '<span class="sw-app-n sw-app-right">' + esc(dateOf(n.ts)) + '</span></span><span class="sw-app-t sw-app-clamp4" dir="auto">' + esc(n.text || '') + '</span></span>', function () { openMark(n); }); });
      }
    }
    if (window.SWMarks && window.SWMarks.collect) {
      try { window.SWMarks.collect().then(function (all) { out = all || out; show(); }, show); } catch (e) { show(); }
    } else show();
  }

  /* ── SETTINGS: theme through the page's own switch, text size through its slider. ── */
  function appearance() { try { return localStorage.getItem('sw-shell-appearance') || 'system'; } catch (e) { return 'system'; } }
  function applyAppearance(choice) {
    try { localStorage.setItem('sw-shell-appearance', choice); } catch (e) {}
    var t = choice;
    if (choice === 'system') { try { t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { t = 'light'; } }
    if (window.swApplyTheme) window.swApplyTheme(t);
  }
  function renderSettings() {
    var p = page(T('Settings'));
    var check = '<span class="sw-app-here">' + svg('check', 22) + '</span>';
    /* THE INTERFACE LANGUAGE (app-shell/ui_lang.js): each choice in its own language, so a reader finds theirs
       whichever the screen is in; a choice is remembered and the page drawn again in it. */
    if (window.SW_UI) {
      header(p.scroll, T('Language')); var cl = card(p.scroll);
      [['en', 'English'], ['he', '\u05E2\u05D1\u05E8\u05D9\u05EA']].forEach(function (o) {
        rowIn(cl, '<span class="sw-app-t sw-app-grow" lang="' + o[0] + '">' + o[1] + '</span>' + (window.SW_UI.lang === o[0] ? check : ''), function () { if (window.SW_UI.lang !== o[0]) window.SW_UI.set(o[0]); });
      });
      p.scroll.appendChild(el('div', 'sw-app-gap'));
    }
    header(p.scroll, T('Appearance')); var ca = card(p.scroll);
    [['system', 'Match device'], ['light', 'Light'], ['sepia', 'Sepia'], ['dark', 'Dark']].forEach(function (o) {
      rowIn(ca, '<span class="sw-app-t sw-app-grow">' + esc(T(o[1])) + '</span>' + (appearance() === o[0] ? check : ''), function () { applyAppearance(o[0]); renderSettings(); });
    });
    p.scroll.appendChild(el('div', 'sw-app-gap'));
    header(p.scroll, T('Text size')); var cs = card(p.scroll);
    var r = rowIn(cs, '<button type="button" class="sw-app-sizebtn"><span style="font-size:14px">A</span> ' + esc(T('Smaller')) + '</button><span class="sw-app-grow"></span><button type="button" class="sw-app-sizebtn"><span style="font-size:20px">A</span> ' + esc(T('Larger')) + '</button>');
    var bs = r.querySelectorAll('button'); bs[0].addEventListener('click', function () { window.stepSize && window.stepSize(-10); }); bs[1].addEventListener('click', function () { window.stepSize && window.stepSize(10); });
    rowIn(cs, '<span class="sw-app-sub">' + esc(T('Sets the reading size on every page; the same control as the Aa button in the reader.')) + '</span>');
    p.scroll.appendChild(el('div', 'sw-app-gap'));
    header(p.scroll, T('About')); var cb = card(p.scroll);
    if (ED) rowIn(cb, '<span class="sw-app-t">About this site</span>', function () { open('about.html'); });
    else rowIn(cb, '<span class="sw-app-t">' + esc(T('In print')) + '</span>', function () { open('in-print.html'); });
    rowIn(cb, '<span class="sw-app-t">' + esc(T('Privacy')) + '</span>', function () { open('privacy.html'); });
  }

  /* ── LISTEN: the page's own reader, and a now-playing bar in the row's place. ── */
  function ra() { return window.SWReadAloud || null; }
  function toggleListen() {
    var r = ra();
    /* Off the reader there is nothing to read yet: open the book, as Read does. */
    if (!r) { tap('read'); return; }
    closePanel();
    if (r.playing) r.stop(); else r.play();
    setTimeout(refreshListen, 400);
  }
  /* LISTEN IN THE BAR, after the theme toggle, where it covers no word (a floating button sat on the last words of
     a row in the app). Only on a page that can read aloud: SWReadAloud arrives with read_aloud.js, up to several
     seconds after the bar. Gold while the voice reads (pwa_shell.css, html.sw-app-listening). */
  function mountBarListen() {
    var tries = 0;
    var t = setInterval(function () {
      if (++tries > 300) { clearInterval(t); return; }
      var dark = document.getElementById('sw-chrome-dark');
      if (!dark || !document.body.classList.contains('sw-chrome-reader') || !ra()) return;
      clearInterval(t);
      if (document.querySelector('.sw-app-listen')) return;
      var b = el('button', 'sw-chrome-btn sw-app-listen'); b.type = 'button';
      b.setAttribute('aria-label', T('Listen')); b.title = T('Listen'); b.setAttribute('aria-pressed', 'false');
      b.innerHTML = svg('listen', 20);
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); toggleListen(); });
      dark.insertAdjacentElement('afterend', b);
      if (cameForVoice) { b.classList.add('sw-arm'); setTimeout(function () { b.classList.remove('sw-arm'); }, 4000); }
      refreshListen();
    }, 100);
  }
  function press(id) { var b = document.getElementById(id); if (b) b.click(); setTimeout(refreshListen, 300); }
  function refreshListen() {
    var r = ra(), on = !!(r && r.playing);
    if (on !== listening) { listening = on; html.classList.toggle('sw-app-listening', on); if (!on) unsetMedia(); }
    var lb = document.querySelector('.sw-app-listen'); if (lb) lb.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) renderPlayer(r);
    clearTimeout(listenTimer);
    if (on) listenTimer = setTimeout(refreshListen, 1000);
  }
  document.addEventListener('sw-read-paused', refreshListen);   /* the space bar paused it: the icon follows at once */
  document.addEventListener('sw-read-chapter', function () { setTimeout(refreshListen, 50); });   /* a new chapter: its name at once */

  /* THE PLAYER IS BUILT ONCE AND ONLY ITS WORDS CHANGE (his word 2026-12-18, "fix it"). It was drawn again
     from nothing every second while the page read, so a finger on Stop or Pause could land on a button
     that was gone by the time it lifted (in testing, Stop missed twice running). Now the buttons stay
     put: the title, the speed, the pause icon and the progress line are set in place, and only when they
     change. It carries what a listener reaches for: the chapter before and after, ten seconds back and
     on, pause, and a line that shows how far through the chapter the voice is and moves it when tapped. */
  var P = null;
  function buildPlayer(r) {
    player.innerHTML =
      '<div class="sw-app-prog" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(T('Place in the chapter')) + '"><div class="sw-app-progfill"></div></div>' +
      '<button type="button" class="sw-app-pb sw-app-pstop" aria-label="' + esc(T('Stop listening')) + '">' + svg('close', 22) + '</button>' +
      '<span class="sw-app-ptile sw-app-heb"></span>' +
      '<span class="sw-app-pinfo"><span class="sw-app-ptitle"></span><span class="sw-app-psub"><span class="sw-app-pvol"></span> · <button type="button" class="sw-app-rate" aria-label="' + esc(T('Reading speed')) + '"></button></span></span>' +
      '<button type="button" class="sw-app-pb sw-app-pdir" data-act="prev" aria-label="' + esc(T('Previous chapter')) + '">' + svg('prevch', 22) + '</button>' +
      '<button type="button" class="sw-app-pb sw-app-pdir" data-act="back" aria-label="' + esc(T('Back ten seconds')) + '">' + svg('replay', 24) + '</button>' +
      '<button type="button" class="sw-app-pb sw-app-pplay" data-act="pause"></button>' +
      '<button type="button" class="sw-app-pb sw-app-pdir" data-act="fwd" aria-label="' + esc(T('Forward ten seconds')) + '">' + svg('fwd10', 24) + '</button>' +
      '<button type="button" class="sw-app-pb sw-app-pdir" data-act="next" aria-label="' + esc(T('Next chapter')) + '">' + svg('nextch', 22) + '</button>' +
      '<span class="sw-app-pend" aria-hidden="true"></span>';
    P = { title: player.querySelector('.sw-app-ptitle'), vol: player.querySelector('.sw-app-pvol'), tile: player.querySelector('.sw-app-ptile'),
          rate: player.querySelector('.sw-app-rate'), play: player.querySelector('.sw-app-pplay'),
          prog: player.querySelector('.sw-app-prog'), fill: player.querySelector('.sw-app-progfill'), paused: null, text: {} };
    player.querySelector('.sw-app-pstop').addEventListener('click', function () { var x = ra(); if (x) x.stop(); setTimeout(refreshListen, 300); });
    Array.prototype.forEach.call(player.querySelectorAll('[data-act]'), function (b) {
      b.addEventListener('click', function () { act(b.getAttribute('data-act')); });
    });
    P.rate.addEventListener('click', function () {
      var x = ra(); if (!x) return;
      var sp = (x.speeds || []).map(Number); if (!sp.length) return;
      var i = sp.indexOf(Number(x.rate)); x.setRate(sp[(i + 1) % sp.length]); refreshListen();
    });
    function seekAt(clientX) {
      var x = ra(), b = P.prog.getBoundingClientRect(); if (!x || !x.seekTo || !b.width) return;
      var f = (clientX - b.left) / b.width; if (getComputedStyle(player).direction === 'rtl') f = 1 - f;
      x.seekTo(Math.max(0, Math.min(1, f))); setTimeout(refreshListen, 200);
    }
    P.prog.addEventListener('click', function (e) { seekAt(e.clientX); });
    P.prog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); act((e.key === 'ArrowRight') !== (getComputedStyle(player).direction === 'rtl') ? 'fwd' : 'back'); }
    });
  }
  /* one place for every way in: the bar's buttons and the phone's lock screen, earbuds and car */
  function act(what) {
    var r = ra(); if (!r) return;
    if (what === 'pause') { if (r.pause) r.pause(); else press('ra-pause'); }
    else if (what === 'play') { if (r.pause) r.pause(false); }
    else if (what === 'hold') { if (r.pause) r.pause(true); }
    else if (what === 'back') { if (r.skip) r.skip(-10); else press('ra-back'); }
    else if (what === 'fwd') { if (r.skip) r.skip(10); else press('ra-fwd'); }
    else if (what === 'prev' || what === 'next') { if (r.turn) r.turn(what === 'prev' ? -1 : 1); }
    setTimeout(refreshListen, 250);
  }
  function setText(node, key, text) { if (P.text[key] !== text) { P.text[key] = text; node.textContent = text; } }
  function renderPlayer(r) {
    if (!P || !player.contains(P.play)) buildPlayer(r);
    var pb = document.getElementById('ra-pause');
    var paused = typeof r.paused === 'boolean' ? r.paused : !!(pb && pb.getAttribute('aria-pressed') === 'true');
    var vol = currentVolume(), title = whereLabel() || T('Reading');
    setText(P.title, 'title', title);
    setText(P.vol, 'vol', vol ? (HE() ? vol.heb : vol.name) : T('Hebrew'));
    setText(P.tile, 'tile', vol ? vol.heb : 'כתבי הקדש');
    setText(P.rate, 'rate', r.speedText ? r.speedText() : String(Number(r.rate) || '').replace(/0+$/, '') + '×');
    if (P.paused !== paused) {
      P.paused = paused;
      P.play.innerHTML = svg(paused ? 'play' : 'pause', 24);
      P.play.setAttribute('aria-label', T(paused ? 'Resume' : 'Pause'));
    }
    var pr = r.progress, pc = pr && pr.of ? Math.round(1000 * pr.at / pr.of) / 10 : 0;
    if (P.text.pc !== pc) { P.text.pc = pc; P.fill.style.width = pc + '%'; P.prog.setAttribute('aria-valuenow', String(Math.round(pc))); }
    setMedia(r, title, vol, paused);
  }

  /* THE LOCK SCREEN, EARBUDS AND THE CAR (his word 2026-12-18, "fix it"). A phone shows a player on its
     lock screen, and earbuds and a car send play, pause and skip, only for a page that says what it is
     playing: the Media Session. The site said nothing, so a locked phone showed no title and no controls.
     Only the website does this: the apps have their own players (this file is not loaded in them). */
  var mediaOn = false, mediaKey = '';
  function setMedia(r, title, vol, paused) {
    var ms = navigator.mediaSession; if (!ms) return;
    try {
      if (!mediaOn) {
        mediaOn = true;
        [['play', 'play'], ['pause', 'hold'], ['seekbackward', 'back'], ['seekforward', 'fwd'],
         ['previoustrack', 'prev'], ['nexttrack', 'next']].forEach(function (a) {
          try { ms.setActionHandler(a[0], function () { act(a[1]); }); } catch (e) {}
        });
        try { ms.setActionHandler('stop', function () { var x = ra(); if (x) x.stop(); setTimeout(refreshListen, 300); }); } catch (e) {}
      }
      var album = vol ? vol.name : 'Scriptures in Hebrew', key = title + '|' + album;
      if (key !== mediaKey && typeof MediaMetadata === 'function') {
        mediaKey = key;
        ms.metadata = new MediaMetadata({ title: title, artist: 'Scriptures in Hebrew', album: album,
          artwork: [{ src: BASE + 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                    { src: BASE + 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
      }
      ms.playbackState = paused ? 'paused' : 'playing';
    } catch (e) {}
  }
  function unsetMedia() {
    var ms = navigator.mediaSession; if (!ms || !mediaOn) return;
    try { ms.playbackState = 'none'; ms.metadata = null; } catch (e) {}
    mediaKey = '';
  }

  /* ── READING FOLDS THE MODE ROW: a finger's scroll down, and up brings it back. ── */
  function watchScroll() {
    /* A finger DRAGGING, not the page: the web has no "is the user dragging"
       signal, so a drag is a touch that moved, still down or ended within the
       last moment (a fling). A bare tap is not a drag, so the scroll the
       reader makes after a tap on Listen — it follows the voice — never
       folds the row; and while the page reads, nothing folds at all. */
    var lastY = window.scrollY || 0, dragging = false, lastDrag = 0;
    document.addEventListener('touchmove', function () { dragging = true; lastDrag = Date.now(); }, { passive: true });
    document.addEventListener('touchend', function () { dragging = false; }, { passive: true });
    document.addEventListener('touchcancel', function () { dragging = false; }, { passive: true });
    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0, dy = y - lastY; lastY = y;
      if (y <= 40) { html.classList.remove('sw-app-reading'); return; }
      if (listening) return;
      if (!dragging && Date.now() - lastDrag > 1500) return;
      if (Math.abs(dy) < 6) return;
      html.classList.toggle('sw-app-reading', dy > 0);
    }, { passive: true });
  }

  /* ── messages from the shared scripts ────────────────────────────────── */
  shell.receive = function (m) {
    /* The mark in the bar: on the website it goes HOME, to the landing page
       (the Library has its own icon in the row); on the landing itself,
       where home is already here, it opens the Library. */
    if (m.op === 'library') {
      if (currentVolume()) { closePanel(); location.href = BASE + 'index.html'; }
      else if (current === 'library') closePanel(); else openPanel('library');
    }
    /* 'theme': the site's own variables recolour everything; nothing to do. */
  };

  /* Match device: follow the device's scheme while that is the choice. */
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (appearance() === 'system') applyAppearance('system'); });
  } catch (e) {}
})();
