(function () {
  'use strict';

  document.documentElement.classList.add('has-sw-chrome', 'sw-shell-pending');

  function markShellReady() {
    document.documentElement.classList.add('sw-shell-ready');
    document.documentElement.classList.remove('sw-shell-pending');
  }
  window.swMarkShellReady = markShellReady;

  setTimeout(markShellReady, 2800);

  var STORAGE_KEY = 'sw-dark';
  var THEME_KEY   = 'sw-theme-mode';

  function assetBase() {
    var p = ((window.swPagePath ? swPagePath() : window.location.pathname) || '').toLowerCase();
    if (p.indexOf('/bom/') !== -1) return '../';
    return '';
  }

  function hubUrl() {
    return assetBase() + ((window.SW_EDITION && window.SW_EDITION.home) || 'index.html');
  }
  function shelfName(long) {
    var e = window.SW_EDITION;
    if (e) return long ? e.name : e.short;
    return 'Scriptures in Hebrew';
  }
  function shelfNameHe() {
    return window.SW_EDITION ? 'כתבי הקודש' : 'כתבי הקודש בעברית';
  }
  window.swShelfName = shelfName;
  window.swShelfNameHe = shelfNameHe;

  function headerBar() {
    return document.getElementById('sw-top-bar');
  }

  function T(s) { var u = window.SW_UI; return u ? u.t.apply(u, arguments) : String(s).replace(/\{0\}/g, arguments[1]); }
  function uiHe() { return !!(window.SW_UI && window.SW_UI.he); }
  function REF(s) { var u = window.SW_UI; return u ? u.ref(s) : s; }


  var _rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  window.swScrollBehavior = (_rm && _rm.matches) ? 'auto' : 'smooth';
  if (_rm && _rm.addEventListener) _rm.addEventListener('change', function (e) { window.swScrollBehavior = e.matches ? 'auto' : 'smooth'; });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var wu = e.target && e.target.classList && e.target.classList.contains('word-unit') ? e.target : null;
    if (!wu) return;
    e.preventDefault();
    wu.click();
  });

  window.swHeaderBar = headerBar;

  window.swSizeMax = function () { var c = window.__swShellCaps; return (c && c.sizeMax) || 150; };
  window.swSize = function () {
    var pg = document.getElementById('page'), s = document.getElementById('sizeSlider');
    return (pg && parseInt(pg.style.fontSize, 10)) || (s && parseInt(s.value, 10)) || 100;
  };
  window.stepSize = function (delta) {
    var s = document.getElementById('sizeSlider');
    var mx = window.swSizeMax();
    var next = Math.max(70, Math.min(mx, window.swSize() + delta));
    if (s) { s.max = mx; s.value = next; }
    if (typeof window.setSize === 'function') window.setSize(next);
  };
  window.swSyncChromeLayout = syncChromeHeight;

  function syncChromeHeight() {
    var bar = headerBar();
    if (!bar) return;
    document.documentElement.style.setProperty('--sw-chrome-h', bar.offsetHeight + 'px');
  }

  var THEMES = ['light', 'sepia', 'dark'];
  var THEME_ICON = { light: '\u263D', sepia: '\u25D1', dark: '\u2600' };
  var THEME_LABEL = { light: 'Light', sepia: 'Sepia', dark: 'Dark' };

  function currentTheme() {
    if (document.body.classList.contains('dark-mode')) return 'dark';
    if (document.body.classList.contains('sepia-mode')) return 'sepia';
    return 'light';
  }

  function readStoredTheme() {
    try {
      var t = localStorage.getItem(THEME_KEY);
      if (THEMES.indexOf(t) >= 0) return t;
      return localStorage.getItem(STORAGE_KEY) === '1' ? 'dark' : 'light';
    } catch (e) { return 'light'; }
  }

  function syncDarkButtons() {
    var t = currentTheme();
    var icon = THEME_ICON[t];
    ['sw-chrome-dark', 'dark-mode-toggle', 'darkBtn'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = icon;
      el.setAttribute('aria-label', T('Reading theme: {0}. Tap to change.', T(THEME_LABEL[t])));
      el.setAttribute('title', T(THEME_LABEL[t]));
    });
  }

  function applyTheme(name) {
    if (THEMES.indexOf(name) < 0) name = 'light';
    document.body.classList.toggle('dark-mode', name === 'dark');
    document.body.classList.toggle('sepia-mode', name === 'sepia');
    try {
      localStorage.setItem(THEME_KEY, name);
      localStorage.setItem(STORAGE_KEY, name === 'dark' ? '1' : '0');
    } catch (e) {}
    syncDarkButtons();
  }
  window.swApplyTheme = applyTheme;
  window.swCurrentTheme = currentTheme;

  function applyDark(isDark) { applyTheme(isDark ? 'dark' : 'light'); }

  function syncThemeColor() {
    try {
      var m = document.querySelector('meta[name="theme-color"]');
      if (!m) return;
      m.setAttribute('content',
        document.body.classList.contains('dark-mode') ? '#101823' : '#1B2A41');
    } catch (e) {}
  }
  try {
    new MutationObserver(syncThemeColor).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    syncThemeColor();
  } catch (e) {}

  window.toggleDark = function () {
    var i = THEMES.indexOf(currentTheme());
    applyTheme(THEMES[(i + 1) % THEMES.length]);
  };
  window.cycleTheme = window.toggleDark;

  function openMenu() {
    try {
      if (window.NavEngine && typeof NavEngine.toggle === 'function') {
        NavEngine.toggle();
        return;
      }
      if (window.NavEngine && typeof NavEngine.openToVolume === 'function') {
        var script = document.querySelector('script[src*="site_chrome.js"]');
        var vol = script && script.getAttribute('data-sw-volume');
        NavEngine.openToVolume(vol || 'bom');
      }
    } catch (e) {}
  }

  function ensureNavHidden() {
    var hidden = document.getElementById('sw-chrome-nav-hidden');
    if (hidden) return hidden;
    hidden = document.createElement('div');
    hidden.id = 'sw-chrome-nav-hidden';
    hidden.className = 'sw-chrome-nav-hidden';
    hidden.setAttribute('aria-hidden', 'true');
    hidden.setAttribute('inert', '');
    document.body.appendChild(hidden);
    return hidden;
  }

  function isReader() {
    return !!document.querySelector('.controls-bottom');
  }

  function createHomeLink() {
    var reader = isReader();
    var a = document.createElement(reader ? 'a' : 'button');
    if (reader) a.href = hubUrl(); else a.type = 'button';
    a.className = 'sw-chrome-home';
    a.setAttribute('aria-label', reader ? T('Home: {0}', uiHe() ? shelfNameHe() : shelfName()) : T('Open books and navigation'));
    a.title = reader ? T('Home') : T('Books and navigation');
    a.style.cssText = 'background:none;border:none;padding:0;cursor:pointer';
    a.innerHTML = '<img src="' + assetBase() + 'icons/sw-mark.png?v=5" alt="" style="width:60px;height:40px;display:block">';
    if (!reader) a.addEventListener('click', openMenu);
    return a;
  }

  function createChapterPill() {
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'sw-chrome-chapter';
    b.className = 'sw-chrome-pill';
    b.setAttribute('aria-label', T('Open the book list'));
    b.setAttribute('dir', uiHe() ? 'rtl' : 'ltr');
    b.innerHTML = '<span class="sw-chrome-pill-text"></span><span class="sw-chrome-pill-caret" aria-hidden="true">\u25BE</span>';
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      try {
        if (window.NavEngine && typeof NavEngine.openBooks === 'function') { NavEngine.openBooks(); return; }
      } catch (err) {}
      openMenu();
    });
    return b;
  }

  function createSizeButton() {
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'sw-chrome-size';
    b.className = 'sw-chrome-btn sw-chrome-size';
    b.setAttribute('aria-label', T('Text size'));
    b.setAttribute('aria-haspopup', 'true');
    b.setAttribute('aria-expanded', 'false');
    b.title = T('Text size');
    b.textContent = 'Aa';
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleSizePopover();
    });
    return b;
  }

  function sizePopover() {
    var pop = document.getElementById('sw-size-pop');
    if (pop) return pop;
    pop = document.createElement('div');
    pop.id = 'sw-size-pop';
    pop.className = 'sw-size-pop';
    pop.setAttribute('role', 'group');
    pop.setAttribute('aria-label', T('Text size'));
    pop.hidden = true;
    pop.innerHTML = '<div class="sw-pop-caption sw-pop-caption-first">' + T('Text size') + '</div>' +
      '<div class="sw-pop-size">' +
      '<button type="button" class="sw-size-btn" aria-label="' + T('Smaller text') + '">A<span aria-hidden="true">\u2212</span></button>' +
      '<span class="sw-size-pct" aria-live="polite"></span>' +
      '<button type="button" class="sw-size-btn sw-size-btn-up" aria-label="' + T('Larger text') + '">A<span aria-hidden="true">+</span></button>' +
      '</div>';
    var btns = pop.querySelectorAll('.sw-size-btn');
    btns[0].addEventListener('click', function () { window.stepSize(-10); syncSizePct(); });
    btns[1].addEventListener('click', function () { window.stepSize(10); syncSizePct(); });
    if (document.getElementById('btn-inter')) {
      pop.setAttribute('aria-label', T('Display'));
      var views = document.createElement('div');
      views.className = 'sw-pop-views';
      views.setAttribute('role', 'radiogroup');
      views.setAttribute('aria-label', T('View'));
      var vcap = document.createElement('div');
      vcap.className = 'sw-pop-caption';
      vcap.textContent = T('View');
      pop.appendChild(vcap);
      [['btn-inter', 'Interlinear'], ['btn-heb', 'Hebrew'], ['btn-dual', 'Dual']].forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('data-for', v[0]);
        b.textContent = T(v[1]);
        b.addEventListener('click', function () { pressReading(v[0]); });
        views.appendChild(b);
      });
      pop.appendChild(views);
      [['btn-translit', 'Transliteration', false], ['btn-nikkud', 'Vowel points', true]].forEach(function (L) {
        var sw2 = document.createElement('button');
        sw2.type = 'button';
        sw2.className = 'sw-pop-switch';
        sw2.setAttribute('data-for', L[0]);
        if (L[2]) sw2.setAttribute('data-inverse', '1');
        sw2.innerHTML = '<span class="sw-pop-switch-label">' + T(L[1]) + '</span><span class="sw-pop-track" aria-hidden="true"></span>';
        sw2.addEventListener('click', function () { pressReading(L[0]); });
        pop.appendChild(sw2);
      });
    }
    if (window.SWPaleo) {
      pop.setAttribute('aria-label', T('Display'));
      var cap = document.createElement('div');
      cap.className = 'sw-pop-caption';
      cap.id = 'sw-paleo-caption';
      cap.innerHTML = (uiHe() ? '' : 'Hebrew letters ') + '<span lang="he" dir="rtl">\u05db\u05bc\u05b0\u05ea\u05b8\u05d1 \u05e2\u05b4\u05d1\u05b0\u05e8\u05b4\u05d9</span>';
      pop.appendChild(cap);
      var row = document.createElement('div');
      row.className = 'sw-pop-views';
      row.id = 'sw-paleo-row';
      row.setAttribute('role', 'radiogroup');
      row.setAttribute('aria-labelledby', 'sw-paleo-caption');
      [['off', 'Block'], ['both', 'Both'], ['only', 'Paleo']].forEach(function (m) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('data-paleo', m[0]);
        b.setAttribute('aria-checked', window.SWPaleo.mode === m[0] ? 'true' : 'false');
        b.textContent = T(m[1]);
        b.addEventListener('click', function () { window.SWPaleo.set(m[0]); });
        row.appendChild(b);
      });
      pop.appendChild(row);
    }
    document.body.appendChild(pop);
    document.addEventListener('click', function (e) {
      if (pop.hidden || pressingReading) return;
      if (e.target.closest && (e.target.closest('#sw-size-pop') || e.target.closest('#sw-chrome-size'))) return;
      toggleSizePopover(false);
    });
    return pop;
  }

  function syncSizePct() {
    var pct = document.querySelector('#sw-size-pop .sw-size-pct');
    if (pct) pct.textContent = window.swSize() + '%';
  }

  function toggleSizePopover(force) {
    var pop = sizePopover();
    var btn = document.getElementById('sw-chrome-size');
    var show = typeof force === 'boolean' ? force : pop.hidden;
    pop.hidden = !show;
    if (btn) btn.setAttribute('aria-expanded', show ? 'true' : 'false');
    if (show) { syncSizePct(); syncReadingControls(); }
  }
  function pressReading(id) {
    var t = document.getElementById(id);
    pressingReading = true;
    try { if (t) t.click(); } finally { pressingReading = false; }
    setTimeout(syncReadingControls, 60);
  }
  var pressingReading = false;
  function syncReadingControls() {
    var pop = document.getElementById('sw-size-pop');
    if (!pop) return;
    pop.querySelectorAll('[data-for]').forEach(function (b) {
      var t = document.getElementById(b.getAttribute('data-for'));
      var on = !!(t && t.classList.contains('active'));
      if (b.getAttribute('data-inverse')) on = !on;
      b.setAttribute(b.getAttribute('role') === 'radio' ? 'aria-checked' : 'aria-pressed', on ? 'true' : 'false');
    });
  }

  window.swMountChapterNav = function (makeArrow) {
    var nav = document.getElementById('sw-chrome-nav');
    if (!nav || nav.querySelector('.nqd-nav-btn')) return;
    var pill = nav.querySelector('#sw-chrome-chapter');
    nav.insertBefore(makeArrow('next'), pill);
    nav.appendChild(makeArrow('prev'));
    try { if (typeof window.updateNavButtons === 'function') window.updateNavButtons(); } catch (e) {}
  };

  window.swSyncChapterPill = function (label) {
    var t = document.querySelector('#sw-chrome-chapter .sw-chrome-pill-text');
    if (!t) return;
    var text = label;
    if (!text) {
      try { if (typeof window.getChapterLabel === 'function') text = String(window.getChapterLabel(window.currentChapterId || '')).replace(/\s*\u25BE\s*$/, ''); } catch (e) {}
    }
    var en = text || '';
    text = text ? REF(text) : T('Books');
    t.textContent = text;
    var pill = document.getElementById('sw-chrome-chapter');
    if (pill) pill.classList.toggle('sw-chrome-pill--name', !!en && !/\d/.test(en));
    if (pill) pill.setAttribute('aria-label', T('{0}, open the book list', text));
  };

  function ensureHomeLink() {
    var bar = document.querySelector('.sw-top-bar-inner');
    if (!bar || document.querySelector('.sw-chrome-home')) return;
    bar.insertAdjacentElement('afterbegin', createHomeLink());
  }

  function createPrintLink() {
    var a = document.createElement('a');
    a.href = assetBase() + 'in-print.html';
    a.className = 'sw-chrome-btn sw-chrome-print';
    a.setAttribute('aria-label', T('Print editions'));
    a.title = T('Print editions');
    a.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M5.6 7.5h12.8l1.1 12a1.6 1.6 0 0 1-1.6 1.7H6.1a1.6 1.6 0 0 1-1.6-1.7z"/>' +
      '<path d="M8.8 10.2V6.4a3.2 3.2 0 0 1 6.4 0v3.8"/></svg>';
    return a;
  }

  function ensurePrintLink() {
    if (document.body.classList.contains('sw-chrome-reader')) return;
    if (window.swInEdition && !window.swInEdition('bom')) return;
    var dark = document.getElementById('sw-chrome-dark');
    if (!dark || document.querySelector('.sw-chrome-print')) return;
    dark.insertAdjacentElement('beforebegin', createPrintLink());
  }

  function mergeReaderControls() {
    var controls = document.querySelector('.controls-top');
    if (!controls) return;

    document.body.classList.add('sw-chrome-reader');

    var tools = document.getElementById('sw-chrome-tools');
    if (!tools) return;

    var navRow = controls.querySelector('.nav-row');
    if (navRow) {
      var hidden = ensureNavHidden();
      while (navRow.firstChild) {
        hidden.appendChild(navRow.firstChild);
      }
    }

    var toolsGroup = controls.querySelector('.tools-group');
    if (toolsGroup) {
      var sliderLabel = toolsGroup.querySelector('.sw-size-stepper, label');
      if (sliderLabel) ensureNavHidden().appendChild(sliderLabel);
      var darkLegacy = toolsGroup.querySelector('#dark-mode-toggle');
      if (darkLegacy) ensureNavHidden().appendChild(darkLegacy);
      tools.innerHTML = '';
      tools.appendChild(createSizeButton());
    }

    controls.remove();
    ensureHomeLink();
    syncChromeHeight();
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }

  var STUDY = [
    { label: 'Reading Hebrew', pages: [
      ['hebrew-study.html', 'Reading Hebrew'],
      ['alphabet.html', 'Alphabet'],
      ['vocabulary.html', 'Vocabulary'],
      ['dictionary.html', 'Dictionary'],
      ['concordance.html', 'Roots'],
      ['verbs.html', 'Verbs'],
      ['grammar.html', 'Grammar'],
      '-',
      ['names.html', 'Names'],
      ['echoes.html', 'Echoes'],
      ['findings.html', 'Chapters'],
      ['wordplay-and-chiasmus.html', 'Wordplay', 'web']
    ] },
    ['translation-notes.html', 'Translator’s Notes'],
    ['support.html', 'Support this work', 'web']
  ];
  function inApp() {
    return location.protocol === 'file:' || !!window.AndroidShell || /androidplatform\.net$/.test((location.hostname || '').toLowerCase());
  }
  window.swInApp = inApp;
  function onWebsite() {
    if (inApp()) return false;
    return /(^|\.)(hebrewbookofmormon\.net|scripturesinhebrew\.com)$|^localhost$|^127\.0\.0\.1$/.test((location.hostname || '').toLowerCase());
  }
  window.swStudyGroups = function () {
    if (window.SW_EDITION) return [];
    var groups = [], cur = [], web = onWebsite(), singles = [];
    var close = function () { if (cur.length) groups.push(cur); cur = []; };
    for (var i = 0; i < STUDY.length; i++) {
      var s = STUDY[i];
      if (s.pages) {
        for (var k = 0; k < s.pages.length; k++) { if (s.pages[k] === '-') close(); else cur.push([s.pages[k][0], s.pages[k][1]]); }
        close();
        continue;
      }
      if (s[2] === 'web' && !web) continue;
      singles.push([s[0], s[1]]);
    }
    if (singles.length) groups.push(singles);
    return groups;
  };
  function mountStudyRow(header) {
    var here = (((window.swPagePath ? swPagePath() : window.location.pathname) || '').split('/').pop() || 'index.html').toLowerCase();
    var nav = document.createElement('nav');
    nav.id = 'sw-study';
    nav.className = 'sw-study';
    nav.setAttribute('aria-label', T('Study and support'));
    var CHEV = '<svg class="sw-study-chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var link = function (p, cls) {
      return '<a href="' + assetBase() + p[0] + '"' + (cls ? ' class="' + cls + '"' : '') + (p[0] === here ? ' aria-current="page"' : '') + '>' + T(p[1]) + '</a>';
    };
    var h = '<div class="sw-study-list">', lists = '', web = onWebsite();
    for (var i = 0; i < STUDY.length; i++) {
      var s = STUDY[i];
      if (s.pages) {
        var inside = false, items = '';
        for (var k = 0; k < s.pages.length; k++) {
          if (s.pages[k] === '-') { items += '<div class="sw-study-sep" role="separator"></div>'; continue; }
          if (s.pages[k][2] === 'web' && !web) continue;
          if (s.pages[k][0] === here) inside = true; items += link(s.pages[k]);
        }
        h += '<button type="button" class="sw-study-more' + (inside ? ' sw-study-here' : '') + '" aria-expanded="false" aria-controls="sw-study-list-' + i + '">' + T(s.label) + CHEV + '</button>';
        lists += '<div class="sw-study-menu" id="sw-study-list-' + i + '" hidden>' + items + '</div>';
        continue;
      }
      if (s[2] === 'web' && !web) continue;
      h += link(s, s[2] === 'web' ? 'sw-study-apart' : '');
    }
    nav.innerHTML = h + '</div>';
    header.appendChild(nav);
    var holder = document.createElement('div');
    holder.innerHTML = lists;
    while (holder.firstChild) header.appendChild(holder.firstChild);
    if (lists) wireStudyLists(header, nav);
    document.body.classList.add('has-sw-study');
    var listEl = nav.firstChild;
    var slides = function () { nav.classList.toggle('sw-study-slides', nav.scrollWidth > nav.clientWidth + 1); };
    slides();
    if (window.ResizeObserver) { var ro = new ResizeObserver(slides); ro.observe(nav); if (listEl) ro.observe(listEl); }
    else window.addEventListener('resize', slides);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(slides);
    var cur = nav.querySelector('[aria-current], .sw-study-here');
    if (cur && nav.scrollWidth > nav.clientWidth) {
      if (uiHe()) { var nr = nav.getBoundingClientRect(), cr = cur.getBoundingClientRect(); nav.scrollLeft += (cr.left + cr.width / 2) - (nr.left + nr.width / 2); }
      else nav.scrollLeft = Math.max(0, cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2);
    }
  }
  function wireStudyLists(header, nav) {
    var open = null;
    function listOf(btn) { return document.getElementById(btn.getAttribute('aria-controls')); }
    function tabOf(t) { return t && t.closest ? t.closest('.sw-study-more') : null; }
    function shut(backToTab) {
      if (!open) return;
      var btn = open; open = null;
      listOf(btn).hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (backToTab) btn.focus();
    }
    function show(btn, takeFocus) {
      shut(false);
      var m = listOf(btn), b = btn.getBoundingClientRect(), bar = header.getBoundingClientRect();
      m.hidden = false; btn.setAttribute('aria-expanded', 'true'); open = btn;
      var from = uiHe() ? b.right - bar.left - m.offsetWidth : b.left - bar.left;
      m.style.left = Math.round(Math.max(8, Math.min(from, bar.width - m.offsetWidth - 8))) + 'px';
      if (takeFocus) { var a = m.querySelector('[aria-current]') || m.querySelector('a'); if (a) a.focus(); }
    }
    nav.addEventListener('click', function (e) {
      var btn = tabOf(e.target); if (!btn) return;
      if (open === btn) shut(false); else show(btn, e.detail === 0);
    });
    nav.addEventListener('keydown', function (e) {
      var btn = tabOf(e.target); if (!btn) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); show(btn, true); }
      else if (e.key === 'Escape') shut(false);
    });
    header.addEventListener('keydown', function (e) {
      var m = e.target && e.target.closest ? e.target.closest('.sw-study-menu') : null;
      if (!m || !open) return;
      var as = [].slice.call(m.querySelectorAll('a')), at = as.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); shut(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); as[(at + 1) % as.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); as[(at - 1 + as.length) % as.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); as[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); as[as.length - 1].focus(); }
      else if (e.key === 'Tab') shut(true);
    });
    document.addEventListener('click', function (e) {
      if (!open) return;
      var t = e.target;
      if (t && t.closest && (t.closest('.sw-study-more') || t.closest('.sw-study-menu'))) return;
      shut(false);
    });
    nav.addEventListener('scroll', function () { shut(false); }, { passive: true });
    window.addEventListener('resize', function () { shut(false); });
  }

  function mount() {
    if (document.getElementById('sw-top-bar')) return;

    document.body.classList.add('has-sw-chrome');

    var header = document.createElement('header');
    header.id = 'sw-top-bar';
    header.className = 'sw-top-bar';
    header.setAttribute('role', 'banner');
    var reader = isReader();
    header.innerHTML =
      '<div class="sw-top-bar-inner">' +
        (reader
          ? ''
          : '<a class="sw-top-bar-brand" href="' + hubUrl() + '" aria-label="' + T('Home: {0}', uiHe() ? shelfNameHe() : shelfName(true)) + '">' +
              '<span class="sw-top-bar-brand-he" lang="he" dir="rtl">' + shelfNameHe() + '</span>' +
              '<span class="sw-top-bar-brand-en">' + shelfName(true) + '</span>' +
            '</a>') +
        '<div class="sw-top-bar-tools" id="sw-chrome-tools" aria-label="' + T('Text size') + '"></div>' +
        '<button type="button" class="sw-chrome-btn" id="sw-chrome-dark" aria-label="' + T('Toggle dark mode') + '">\u263D</button>' +
      '</div>';

    document.body.insertBefore(header, document.body.firstChild);
    if (!reader && !window.SW_EDITION) mountStudyRow(header);

    var main = document.querySelector('main, .page');
    if (main) {
      if (!main.id) main.id = 'sw-main';
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      Array.prototype.forEach.call(document.querySelectorAll('a.skip-link'), function (a) { if (a.parentNode) a.parentNode.removeChild(a); });
      var skip = document.createElement('a');
      skip.className = 'sw-skip';
      skip.href = '#' + main.id;
      skip.textContent = T('Skip to content');
      document.body.insertBefore(skip, header);
    }

    if (reader) {
      var inner = header.querySelector('.sw-top-bar-inner');
      var nav = document.createElement('div');
      nav.className = 'sw-chrome-nav';
      nav.id = 'sw-chrome-nav';
      nav.setAttribute('role', 'group');
      nav.setAttribute('aria-label', T('Chapter'));
      nav.appendChild(createChapterPill());
      inner.insertBefore(nav, inner.firstChild);
      window.swSyncChapterPill();
      if (typeof window.swArrowFactory === 'function') window.swMountChapterNav(window.swArrowFactory);
    }

    document.getElementById('sw-chrome-dark').addEventListener('click', function () {
      window.toggleDark();
    });

    mergeReaderControls();
    ensureHomeLink();
    ensurePrintLink();

  var SWATCH = { '#fff9c4': 'yellow', '#bbdefb': 'blue', '#ef9a9a': 'red', '#c8e6c9': 'green', '#e1bee7': 'purple', '#ffe0b2': 'orange',
    '#b2dfdb': 'teal', '#f8bbd0': 'pink', '#ffecb3': 'amber', '#cfd8dc': 'grey' };
  function named(el, name) { var t = name; try { if (window.SW_UI && SW_UI.t) t = SW_UI.t(name); } catch (e) {} el.setAttribute('aria-label', t); }
  function enhanceClickables() {
    document.querySelectorAll('[onclick][id$="-overlay"]').forEach(function (el) {
      el.removeAttribute('role'); el.removeAttribute('tabindex'); el.setAttribute('aria-hidden', 'true');
    });
    document.querySelectorAll('[onclick]:not(a):not(button):not(input):not(select):not(textarea):not([tabindex]):not([id$="-overlay"])').forEach(function (el) {
      el.setAttribute('tabindex', '0');
      if (!el.getAttribute('role')) el.setAttribute('role', 'button');
    });
    document.querySelectorAll('[onclick][role="button"]:not([aria-label])').forEach(function (el) {
      var words = (el.textContent || '').trim(), colour = SWATCH[String(el.getAttribute('data-color') || '').toLowerCase()];
      if (/^[\u2715\u2716\u00d7]$/.test(words)) named(el, 'Close');
      else if (!words && colour) named(el, (el.getAttribute('data-ann') === 'underline' ? 'Underline: ' : 'Highlight: ') + colour);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target;
    if (!el || !el.getAttribute || !el.getAttribute('onclick')) return;
    if (['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].indexOf(el.tagName) >= 0) return;
    e.preventDefault();
    el.click();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(enhanceClickables, 400); });
  else setTimeout(enhanceClickables, 400);
  setTimeout(enhanceClickables, 2500);
  window.addEventListener('hashchange', function () { setTimeout(enhanceClickables, 300); });
  window.addEventListener('sw-route', function () { setTimeout(enhanceClickables, 300); });





    if (!document.querySelector('.controls-bottom')) {
      markShellReady();
    }

    try {
      var boot = readStoredTheme();
      if (boot === 'dark') document.body.classList.add('dark-mode');
      else if (boot === 'sepia') document.body.classList.add('sepia-mode');
    } catch (e) {}
    syncDarkButtons();
    syncChromeHeight();
    window.addEventListener('resize', syncChromeHeight);

    if (window.SW_EDITION) return;
    var swReg = document.createElement('script');
    swReg.src = assetBase() + 'sw_register.js?v=7';
    swReg.async = true;
    document.body.appendChild(swReg);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }

  function mountFavicon() {
    if (document.querySelector('link[rel="icon"][href*="icon-192"]')) return;
    var l = document.createElement('link');
    l.rel = 'icon';
    l.type = 'image/png';
    l.href = assetBase() + 'icons/icon-192.png?v=3';
    document.head.appendChild(l);
  }
  mountFavicon();

  function mountRights() {
    if (document.getElementById('sw-rights')) return;
    if (document.querySelector('[data-sw-rights]')) return;
    var d = document.createElement('div');
    d.id = 'sw-rights';
    d.innerHTML = '<span dir="ltr">\u00a9 Chris Lambe.</span> ' + T('All rights reserved.') + ' ' + T('Licensing inquiries:') + ' <a href="mailto:chris@scripturesinhebrew.com">chris@scripturesinhebrew.com</a>' +
      (window.SW_EDITION ? '' : '<span class="sw-contact"> \u00b7 <a href="' + assetBase() + 'contact.html">' + T('Contact') + '</a></span>');
    var page = document.querySelector('.page');
    (page || document.body).appendChild(d);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountRights);
  } else {
    mountRights();
  }
})();
