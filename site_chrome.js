(function () {
  'use strict';

  document.documentElement.classList.add('has-sw-chrome', 'sw-shell-pending');

  function markShellReady() {
    document.documentElement.classList.add('sw-shell-ready');
    document.documentElement.classList.remove('sw-shell-pending');
  }
  window.swMarkShellReady = markShellReady;

  setTimeout(markShellReady, 2800);

  var STORAGE_KEY = 'sw-dark';       // legacy boolean, still honoured
  var THEME_KEY   = 'sw-theme-mode';  // 'light' | 'sepia' | 'dark'

  function assetBase() {
    var p = ((window.swPagePath ? swPagePath() : window.location.pathname) || '').toLowerCase();
    if (p.indexOf('/bom/') !== -1) return '../';
    return '';
  }

  function hubUrl() {
    /* The landing, or an edition's home page (SW_EDITION.home: the Hebrew
       Bible app has no landing and opens on ot.html). */
    return assetBase() + ((window.SW_EDITION && window.SW_EDITION.home) || 'index.html');
  }
  /* The shelf's name, long or short: the website's Standard Works, or the
     app's edition (SW_EDITION.name / .short). */
  function shelfName(long) {
    var e = window.SW_EDITION;
    if (e) return long ? e.name : e.short;
    return 'Scriptures in Hebrew';   // one name, long or short (2026-12-20: the short one was still "Standard Works", half of the old name)
  }
  /* THE ONE NAME (user, 2026-10-27: "pick whats best for the brand"):
     Scriptures in Hebrew, and in Hebrew the whole of it, כתבי הקודש בעברית (the user, 2026-12-17: "the top bar should
     say כתבי הקודש בעברית not just כתבי הקודש"; until 2026-12-11 Sefer Mormon: Standard Works). It is the name on
     both app stores and the Facebook Page, and "Standard Works" is what
     tells this site apart from the other Hebrew Book of Mormon, whose app is
     called "Sefer Mormon" alone. An edition keeps the neutral כתבי הקודש
     over its own English name: the Bible app is not Sefer Mormon. */
  function shelfNameHe() {
    return window.SW_EDITION ? 'כתבי הקודש' : 'כתבי הקודש בעברית';
  }
  /* the shared verse picture's band names the shelf too (reader_surface.js) */
  window.swShelfName = shelfName;
  window.swShelfNameHe = shelfNameHe;

  function headerBar() {
    return document.getElementById('sw-top-bar');
  }

  /* THE INTERFACE'S WORDS (app-shell/ui_lang.js, his word 2026-12-04): every label this file draws asks there, so
     a Hebrew browser's bar, study row and Aa sheet are in Hebrew; with no SW_UI (the apps) the English stands.
     REF shows a place ("1 Nephi 3") in the interface's language; the English label stays the key. */
  function T(s) { var u = window.SW_UI; return u ? u.t.apply(u, arguments) : String(s).replace(/\{0\}/g, arguments[1]); }
  function uiHe() { return !!(window.SW_UI && window.SW_UI.he); }
  function REF(s) { var u = window.SW_UI; return u ? u.ref(s) : s; }


  // Honour the system motion preference in every programmatic scroll
  var _rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  window.swScrollBehavior = (_rm && _rm.matches) ? 'auto' : 'smooth';
  if (_rm && _rm.addEventListener) _rm.addEventListener('change', function (e) { window.swScrollBehavior = e.matches ? 'auto' : 'smooth'; });

  // Keyboard: Enter / Space on a focused word does what a tap does
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var wu = e.target && e.target.classList && e.target.classList.contains('word-unit') ? e.target : null;
    if (!wu) return;
    e.preventDefault();
    wu.click();
  });

  window.swHeaderBar = headerBar;

  // Font size: two 44 px steps instead of a 56x16 px slider thumb. The hidden
  // range input stays as the value store the readers already save/restore.
  // THE LARGEST SIZE is 150%, or what the app hands the page in __swShellCaps.sizeMax
  // (250 on the Mac, where a window can be a screen wide; StandardWorks/WebShell.swift textSizeMax).
  window.swSizeMax = function () { var c = window.__swShellCaps; return (c && c.sizeMax) || 150; };
  // THE SIZE SHOWING is the page's own. The hidden range clamps to its max, so after a size past
  // 150 is restored its value can lag the page; it is read only when the page has no size set.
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

  /* THREE reading themes, not two: light, sepia, dark — the set Kindle,
     Apple Books and Instapaper all ship. Sepia is a LIGHT theme (dark text on
     an aged-paper ground), because positive polarity out-reads negative at
     every age and the gap widens as type shrinks, and because dark mode
     haloes for readers with astigmatism. See the sepia block in sw_theme.css.

     The old key held '1'/'0'. It is still read and still written, so a reader
     who set dark on an older build keeps dark, and one who never opens the
     new control never sees a change. */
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

  // iPhone: keep the browser/status-bar surround color in step with dark mode
  function syncThemeColor() {
    try {
      var m = document.querySelector('meta[name="theme-color"]');
      if (!m) return;
      /* The header's ACTUAL painted colour, which is what the iPhone status
         bar has to match — set at runtime because this overwrites the markup
         anyway, so fixing the meta tag alone would never have held.
         Indigo & Gold paints one navy in light and sepia and deepens it in
         dark, so unlike the emerald scheme this is no longer a constant. */
      m.setAttribute('content',
        document.body.classList.contains('dark-mode') ? '#101823' : '#1B2A41');
    } catch (e) {}
  }
  try {
    new MutationObserver(syncThemeColor).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    syncThemeColor();
  } catch (e) {}

  /* one control, cycling light -> sepia -> dark -> light. The per-volume
     handlers are bypassed deliberately: they only ever knew two states and
     would drop sepia on the floor. */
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
    /* and inert (2026-12-24): it was hidden from a screen reader yet its home link, its arrows and its text-size
       buttons could still take the keyboard's focus, which is a fault in its own right (a hidden thing that can be
       focused). The scripts that press these buttons for the bar still can: inert stops a person, not a .click(). */
    hidden.setAttribute('inert', '');
    document.body.appendChild(hidden);
    return hidden;
  }

  function isReader() {
    return !!document.querySelector('.controls-bottom');
  }

  function createHomeLink() {
    /* 2026-09-04: the reader header is the Spanish/Samoan shape now —
         home · chapter pill · Aa · theme · search
       so on a READER page the כה"ק mark is the way home, and the chapter
       pill in the centre is the way into the books (it opens the drawer at
       the volume in hand). That reverses the 2026-08-30 ruling for reader
       pages only, because the centre title that ruling made the home link
       is the thing the pill replaces. On the hub the mark still opens the
       drawer: the hub has no pill, and its title is already the home link. */
    var reader = isReader();
    var a = document.createElement(reader ? 'a' : 'button');
    if (reader) a.href = hubUrl(); else a.type = 'button';
    a.className = 'sw-chrome-home';
    a.setAttribute('aria-label', reader ? T('Home: {0}', uiHe() ? shelfNameHe() : shelfName()) : T('Open books and navigation'));
    a.title = reader ? T('Home') : T('Books and navigation');
    a.style.cssText = 'background:none;border:none;padding:0;cursor:pointer';
    /* THE MARK IN THE NAVY BAR. Since 2026-12-07 icons/sw-mark.png is the site's
       mark (the scroll-book painting, made by tools/build_mark_icons.py with the
       app's bar mark; the web shell draws app-shell/appmark.png in this place).
       Before, it was the open book with the spire, star and arc
       (icons/sefer-mormon-book.svg), reversed — paper drawing, gold star, on
       transparent so the bar's own navy is its ground. User, 2026-09-11: the
       bar should not repeat the scroll-book that sits right below it on the
       landing page; the scroll-book stays for the landing, the favicon and
       the app icons. The file is 3:2 (228x152); the slot is a 44px-minimum
       auto column, so 60x40 fits without squashing. */
    a.innerHTML = '<img src="' + assetBase() + 'icons/sw-mark.png?v=5" alt="" style="width:60px;height:40px;display:block">';
    if (!reader) a.addEventListener('click', openMenu);
    return a;
  }

  /* ── The reader header's three controls ───────────────────────────── */
  function createChapterPill() {
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'sw-chrome-chapter';
    b.className = 'sw-chrome-pill';
    b.setAttribute('aria-label', T('Open the book list'));
    /* a Hebrew place reads right to left */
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

  /* Aa opens the two-step size control the readers already have (A- / A+
     over the hidden #sizeSlider), in a small popover under the button.
     One button in the bar, the control on demand — the Samoan reader does
     the same with a sheet. */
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
    /* every row of the menu says what it is (2026-12-17): Text size, then View, as the letters' row already did */
    pop.innerHTML = '<div class="sw-pop-caption sw-pop-caption-first">' + T('Text size') + '</div>' +
      '<div class="sw-pop-size">' +
      '<button type="button" class="sw-size-btn" aria-label="' + T('Smaller text') + '">A<span aria-hidden="true">\u2212</span></button>' +
      '<span class="sw-size-pct" aria-live="polite"></span>' +
      '<button type="button" class="sw-size-btn sw-size-btn-up" aria-label="' + T('Larger text') + '">A<span aria-hidden="true">+</span></button>' +
      '</div>';
    var btns = pop.querySelectorAll('.sw-size-btn');
    btns[0].addEventListener('click', function () { window.stepSize(-10); syncSizePct(); });
    btns[1].addEventListener('click', function () { window.stepSize(10); syncSizePct(); });
    /* THE WEB'S DISPLAY SETTINGS LIVE UNDER Aa: the site has no settings page
       (user, 2026-10-09: "i dont have a settings to include on the web"), and
       the footer is the five reading modes by design. A page that has a
       display layer offers it here. (The cantillation layer, teamim.js, was
       taken off the site on 2026-12-12, the user's choice: "we dont need
       cantillations".) */
    /* THE READING CONTROLS LIVE UNDER Aa (the redesign, 2026-10-28, which
       supersedes the pinned mode row of 2026-09-08: "its a redesign"). They
       were five pills under the text, where three views (pick one) and two
       layers (on or off) looked alike, so two read "on" at once. Here the
       views are one switch and the layers are switches. They press the
       page's own buttons (#btn-inter …), so every page's state, storage and
       redraw stay where they were; only the controls moved. */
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
      /* the vowel switch is ON when the vowels show: the page's button is
         "No Nikkud", active when they are hidden */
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
    /* the Paleo-Hebrew layer (paleo.js), under the vowel switch: which
       letters the Hebrew line wears, one of three, a row like the views' */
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
  /* press the page's own mode button, then show what it did */
  function pressReading(id) {
    var t = document.getElementById(id);
    /* the page's button is outside the sheet: its click must not read as a
       tap outside, or every choice would close the sheet */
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

  /* NavEngine hands over its arrow-button factory once the dock exists; the
     header seats them either side of the pill. Same ids as before
     (#nqd-nav-prev / #nqd-nav-next), so nothing that syncs them changed. */
  window.swMountChapterNav = function (makeArrow) {
    var nav = document.getElementById('sw-chrome-nav');
    if (!nav || nav.querySelector('.nqd-nav-btn')) return;
    var pill = nav.querySelector('#sw-chrome-chapter');
    nav.insertBefore(makeArrow('next'), pill);   /* left  */
    nav.appendChild(makeArrow('prev'));          /* right */
    try { if (typeof window.updateNavButtons === 'function') window.updateNavButtons(); } catch (e) {}
  };

  /* The pill's text comes from the reader's own chapter label; NavEngine
     calls this on every chapter change. */
  window.swSyncChapterPill = function (label) {
    var t = document.querySelector('#sw-chrome-chapter .sw-chrome-pill-text');
    if (!t) return;
    var text = label;
    if (!text) {
      try { if (typeof window.getChapterLabel === 'function') text = String(window.getChapterLabel(window.currentChapterId || '')).replace(/\s*\u25BE\s*$/, ''); } catch (e) {}
    }
    /* the label is the reader's English place; the Hebrew interface shows it in Hebrew */
    var en = text || '';
    text = text ? REF(text) : T('Books');
    t.textContent = text;
    var pill = document.getElementById('sw-chrome-chapter');
    /* a page's name, not a chapter's place ("Hebrew Book of Mormon", "Pearl of Great Price"): on a phone it takes two lines
       rather than lose its end (site_chrome.css) */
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
    /* The shop's one home is in-print.html (the storefront, 2026-10-20). */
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
    // The bag belongs to the landing hub only — never over the reading.
    if (document.body.classList.contains('sw-chrome-reader')) return;
    // The printed books are Sefer Mormon's: an edition without that volume
    // has no shop (swInEdition is nav_engine.js's; he.html loads only this).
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
      /* The page's stepper and its hidden #sizeSlider are kept, out of the
         bar, as the value store the Aa popover drives. Nothing else from the
         legacy tools row goes into the header: search has its own icon now,
         and the glossary / annotations / study panels are in the drawer. */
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

  /* THE STUDY ROW: the study pages as one row under the bar, on every page that is not a reader (his word
     2026-12-01, "lets do it", on a row of study tabs he had seen elsewhere; until then these pages were only
     in the footer). The bar above it is not touched: the name stays centred with the theme button (his
     2026-10-27 ruling). The row is the same at every width, centred, and slides sideways where it does not
     fit. This list is its one home: a new study page is one more line here. Not in a reader (the reading
     surface keeps its height) and not in an edition app (SW_EDITION), whose shelf has other books. */
  var STUDY = [
    /* his word 2026-12-01: "put reading hebrew, alphabet, vocabularly dictionary roots verbs and grammar in a drop
       down ... on reading hebrew". An entry with `pages` is ONE tab that opens a list of pages: the seven for
       learning the language, under the name of the first. The row had grown to eleven tabs and no longer fitted a
       small window. Any other group is one more entry of this shape. */
    { label: 'Reading Hebrew', pages: [
      ['hebrew-study.html', 'Reading Hebrew'],
      ['alphabet.html', 'Alphabet'],
      ['vocabulary.html', 'Vocabulary'],
      ['dictionary.html', 'Dictionary'],
      ['concordance.html', 'Roots'],
      ['verbs.html', 'Verbs'],
      ['grammar.html', 'Grammar'],
      /* his word 2026-12-02: "names echoes and chapters can go in the drop down too with the reading hebrew".
         A '-' is a rule between the two kinds in the list. */
      '-',
      ['names.html', 'Names'],
      ['echoes.html', 'Echoes'],
      /* his word 2026-12-01, "lets do this": the Book of Mormon chapter by chapter (tools/build_findings.py) */
      ['findings.html', 'Chapters'],
      /* the translator's article (2026-12-25), the website's only: the apps do not carry it (sync-www.sh) */
      ['wordplay-and-chiasmus.html', 'Wordplay', 'web']
    ] },
    /* his word 2026-12-01, "perfect push that"; the tab carries the page's own name, his word the same day:
       "naming change to translator's notes" */
    ['translation-notes.html', 'Translator’s Notes'],
    /* his word 2026-12-01: "we need the support the work tab also to be in the top". Website only (the third
       field): the apps never offer it and support.html is not in their bundle (sync-www.sh). */
    ['support.html', 'Support this work', 'web']
  ];
  /* Inside one of the apps: a file: page is the iPhone app; the Android shell and its asset host are the Android
     one. ONE answer for the whole site (window.swInApp). The apps do not carry every page the website has
     (sync-www.sh leaves out hebrew/, concordance/r/, egyptian/ and support.html), so a page asks here before
     it offers a way to one: concordance.js, findings.js and read_verse.js do. Until 2026-12-01 each carried its
     own copy of this line, and the chapter page, made without one, offered three kinds of dead link in the app. */
  function inApp() {
    return location.protocol === 'file:' || !!window.AndroidShell || /androidplatform\.net$/.test((location.hostname || '').toLowerCase());
  }
  window.swInApp = inApp;
  /* The website itself, not an app wearing its pages: the rule the footer's support link went by (the
     site's own host). The site is scripturesinhebrew.com, with hebrewbookofmormon.net beside it, and no other address may
     count as the site (2026-12-13); his word that day on the support tab: "needs to be on both please". */
  function onWebsite() {
    if (inApp()) return false;
    return /(^|\.)(hebrewbookofmormon\.net|scripturesinhebrew\.com)$|^localhost$|^127\.0\.0\.1$/.test((location.hostname || '').toLowerCase());
  }
  /* THE SAME LIST FOR THE OTHER MENUS (his word 2026-12-02, "lets do 1-5"): the row is not drawn over a reader,
     so from inside a chapter the study pages were out of reach; the Library of the bottom row
     (app-shell/pwa_shell.js) and the book drawer's library (nav_engine.js) offer them from this list, never a
     copy of it. Groups in the row's order: the group's pages up to its rule, the rest of the group, then the
     single tabs together; each page [file from the site's root, name]. The same gates as the row: nothing in an
     edition app, a website-only page only on the website. */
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
      if (s.pages) {            /* one tab that opens a list; it wears the gold when the page you are on is in its list */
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
    /* A list hangs BELOW the row, and the row clips whatever is inside it (it slides sideways and its two ends
       fade), so the lists are children of the bar, not of the row, and each is set under its tab as it opens. */
    var holder = document.createElement('div');
    holder.innerHTML = lists;
    while (holder.firstChild) header.appendChild(holder.firstChild);
    if (lists) wireStudyLists(header, nav);
    document.body.classList.add('has-sw-study');
    /* THE FADED ENDS ARE FOR A ROW THAT SLIDES (2026-12-04). They are the sign that there is more to the side, so
       a row that fits wears none: site_chrome.css fades only .sw-study-slides, and this says when that is, again
       whenever the row or its letters change size (a turned phone, a resized window, the font arriving). */
    var listEl = nav.firstChild;
    var slides = function () { nav.classList.toggle('sw-study-slides', nav.scrollWidth > nav.clientWidth + 1); };
    slides();
    if (window.ResizeObserver) { var ro = new ResizeObserver(slides); ro.observe(nav); if (listEl) ro.observe(listEl); }
    else window.addEventListener('resize', slides);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(slides);
    /* on a narrow screen the page you are on starts in view */
    var cur = nav.querySelector('[aria-current], .sw-study-here');
    if (cur && nav.scrollWidth > nav.clientWidth) {
      /* right to left (the Hebrew interface) the row scrolls from its right end, where scrollLeft is 0 and runs
         negative, so the tab is brought to the middle by how far it is from it */
      if (uiHe()) { var nr = nav.getBoundingClientRect(), cr = cur.getBoundingClientRect(); nav.scrollLeft += (cr.left + cr.width / 2) - (nr.left + nr.width / 2); }
      else nav.scrollLeft = Math.max(0, cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2);
    }
  }
  /* The lists of the study row. A press opens one and a second press shuts it; never hovering, so it is the same
     under a finger. Escape, a press anywhere else, sliding the row or resizing the window shut it. From the keyboard:
     Enter, Space or the down arrow opens it with the first page (or the page you are on) in hand, the arrows, Home
     and End move through it, and Tab leaves it by way of its own tab, because the list is not in the row's order. */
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
      /* under its tab: from the tab's left edge, or in the Hebrew interface from its right edge, as a list opens in each */
      var from = uiHe() ? b.right - bar.left - m.offsetWidth : b.left - bar.left;
      m.style.left = Math.round(Math.max(8, Math.min(from, bar.width - m.offsetWidth - 8))) + 'px';
      if (takeFocus) { var a = m.querySelector('[aria-current]') || m.querySelector('a'); if (a) a.focus(); }
    }
    nav.addEventListener('click', function (e) {
      var btn = tabOf(e.target); if (!btn) return;
      if (open === btn) shut(false); else show(btn, e.detail === 0);     /* detail 0: a key pressed it, not a pointer */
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
          ? ''   /* the chapter pill is inserted below, after the home mark */
          : '<a class="sw-top-bar-brand" href="' + hubUrl() + '" aria-label="' + T('Home: {0}', uiHe() ? shelfNameHe() : shelfName(true)) + '">' +
              '<span class="sw-top-bar-brand-he" lang="he" dir="rtl">' + shelfNameHe() + '</span>' +
              '<span class="sw-top-bar-brand-en">' + shelfName(true) + '</span>' +
            '</a>') +
        '<div class="sw-top-bar-tools" id="sw-chrome-tools" aria-label="' + T('Text size') + '"></div>' +
        '<button type="button" class="sw-chrome-btn" id="sw-chrome-dark" aria-label="' + T('Toggle dark mode') + '">\u263D</button>' +
      '</div>';

    document.body.insertBefore(header, document.body.firstChild);
    if (!reader && !window.SW_EDITION) mountStudyRow(header);

    /* Skip link — the first thing a keyboard reaches on every page. The
       target is the page's own content root (main, or the .page wrapper);
       it keeps whatever id it has and gets tabindex=-1 so focus can land. */
    var main = document.querySelector('main, .page');
    if (main) {
      if (!main.id) main.id = 'sw-main';
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      /* ONE skip link (2026-12-18): the pages still carry an older one of their own in their markup, so a keyboard met
         "Skip to content" twice on every page, and the Book of Mormon's pointed at an id that page does not have.
         This one always has a target; the older one goes. */
      Array.prototype.forEach.call(document.querySelectorAll('a.skip-link'), function (a) { if (a.parentNode) a.parentNode.removeChild(a); });
      var skip = document.createElement('a');
      skip.className = 'sw-skip';
      skip.href = '#' + main.id;
      skip.textContent = T('Skip to content');
      document.body.insertBefore(skip, header);
    }

    if (reader) {
      var inner = header.querySelector('.sw-top-bar-inner');
      /* the chapter control is the three cells the footer used to carry —
         next · chapter · previous, in Hebrew order (next to the LEFT, as the
         next page of a Hebrew book is) — moved up here as one group. The
         arrows are supplied by NavEngine when it builds the dock, so their
         disabled state and destination tooltips keep syncing unchanged. */
      var nav = document.createElement('div');
      nav.className = 'sw-chrome-nav';
      nav.id = 'sw-chrome-nav';
      nav.setAttribute('role', 'group');
      nav.setAttribute('aria-label', T('Chapter'));
      nav.appendChild(createChapterPill());
      inner.insertBefore(nav, inner.firstChild);
      /* no search icon: search is the top of the left slide-out, where the
         drawer already has it */
      window.swSyncChapterPill();
      if (typeof window.swArrowFactory === 'function') window.swMountChapterNav(window.swArrowFactory);
    }

    document.getElementById('sw-chrome-dark').addEventListener('click', function () {
      window.toggleDark();
    });

    mergeReaderControls();
    ensureHomeLink();
    ensurePrintLink();

  // ── Keyboard access (ui-ux audit 2026-08-30): the landing grids are
  // onclick divs/spans — invisible to Tab. Make every clickable non-control
  // focusable and Enter/Space-activatable. Runs late so generated landings
  // (the canon buildPages, D&C sections) are enhanced too.
  function enhanceClickables() {
    document.querySelectorAll('[onclick]:not(a):not(button):not(input):not(select):not(textarea):not([tabindex])').forEach(function (el) {
      el.setAttribute('tabindex', '0');
      if (!el.getAttribute('role')) el.setAttribute('role', 'button');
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
  window.addEventListener('sw-route', function () { setTimeout(enhanceClickables, 300); });   // the website's chapter turn (sw_route.js)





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

    if (window.SW_EDITION) return;   /* an edition has no service worker to register (tools/build_edition.sh) */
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

  // Rights line — every page carries it at the end of the content flow.
  /* THE FAVICON IS THE NAVY TILE — the same icon as the app (user, 2026-09-17).
     It was the transparent colour mark, on the reasoning that a favicon has to
     stand on whatever ground the browser gives it and "a tab is not a tile".
     True of a tab, and wrong about the place this icon is actually read: in a
     Google result it sits on a white card beside the site name, where a mark
     with no ground of its own has no shape and reads as a smudge, while every
     result around it — the .org's blue circle, Apple's — is a solid field with
     one simple form on it. The tile supplies that ground in both places, and a
     solid-field icon in a tab is what Apple, GitHub and Google themselves use.

     This function is why changing the markup alone did nothing: it appends
     rel="icon" to EVERY page that loads site_chrome.js, so whatever it names
     wins over the <link> in the page. The guard below has to name the same
     file it mounts or it appends a second, losing link on every page that
     already declares one. */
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
    // pages with their own rights block (the hub footer) keep just that one
    if (document.querySelector('[data-sw-rights]')) return;
    var d = document.createElement('div');
    d.id = 'sw-rights';
    d.innerHTML = '<span dir="ltr">\u00a9 Chris Lambe.</span> ' + T('All rights reserved.') + ' ' + T('Licensing inquiries:') + ' <a href="mailto:chris@scripturesinhebrew.com">chris@scripturesinhebrew.com</a>' +
      (window.SW_EDITION ? '' : '<span class="sw-contact"> \u00b7 <a href="' + assetBase() + 'contact.html">' + T('Contact') + '</a></span>');   /* an edition has no contact page; the address above is its way to write */
    var page = document.querySelector('.page');
    (page || document.body).appendChild(d);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountRights);
  } else {
    mountRights();
  }
})();
