(function () {
  var observed = null;
  function measure() {
    var bar = document.querySelector('.sw-top-bar');
    if (!bar) return false;
    document.documentElement.style.setProperty('--sw-app-bar-h', bar.offsetHeight + 'px');
    if (observed !== bar && window.ResizeObserver) {
      observed = bar;
      new ResizeObserver(function () { measure(); }).observe(bar);
    }
    return true;
  }
  if (!measure()) {
    var tries = 0;
    var t = setInterval(function () { if (measure() || ++tries > 60) clearInterval(t); }, 50);
  }
  window.addEventListener('resize', measure);
  window.addEventListener('orientationchange', function () { setTimeout(measure, 100); });


  (function () {
    var port = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.swShell;
    if (!port || !window.MutationObserver) return;
    var last = null, lastModes = null;
    function tell() {
      var t = window.swCurrentTheme ? String(window.swCurrentTheme())
            : (document.body.classList.contains('dark-mode') ? 'dark' : document.body.classList.contains('sepia-mode') ? 'sepia' : 'light');
      if (t !== last) { last = t; port.postMessage({ op: 'theme', theme: t }); }
      var m = readingModes();
      if (m && m.key !== lastModes) { lastModes = m.key; port.postMessage({ op: 'modes', layout: m.layout, translit: m.translit, nikkud: m.nikkud }); }
    }
    function arm() {
      if (!document.body) return false;
      new MutationObserver(tell).observe(document.body, { attributes: true, attributeFilter: ['class'] });
      var nik = document.getElementById('btn-nikkud');
      if (nik) new MutationObserver(tell).observe(nik, { attributes: true, attributeFilter: ['class'] });
      tell();
      return true;
    }
    if (!arm()) document.addEventListener('DOMContentLoaded', arm);
  })();

  function readingModes() {
    var b = document.body;
    if (!b || !document.getElementById('btn-inter')) return null;
    var nik = document.getElementById('btn-nikkud');
    var layout = b.classList.contains('dual-mode') ? 'dual' : b.classList.contains('hide-gloss') ? 'heb' : 'inter';
    var translit = !b.classList.contains('hide-translit');
    var nikkud = !(b.classList.contains('no-nikkud') || (nik && nik.classList.contains('active')));
    return { layout: layout, translit: translit, nikkud: nikkud, key: layout + (translit ? 't' : '') + (nikkud ? 'n' : '') };
  }
  window.__swSetReading = function (want) {
    var m = readingModes();
    if (!m) return false;
    try {
      if (want.layout && want.layout !== m.layout && typeof window.setMode === 'function') window.setMode(want.layout);
      if (typeof want.translit === 'boolean' && want.translit !== m.translit && typeof window.toggleTranslit === 'function') window.toggleTranslit();
      if (typeof want.nikkud === 'boolean' && want.nikkud !== m.nikkud) {
        var f = window.toggleNikkud || window.toggleNoNikkud;
        if (typeof f === 'function') f();
      }
    } catch (e) { return false; }
    return true;
  };

  var CAPS = window.__swShellCaps || {};
  function shellPort() {
    return window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.swShell;
  }
  function placeNow() {
    try {
      var g = JSON.parse(localStorage.getItem('sw-last-read') || 'null');
      if (g && g.volume && g.chapter) return g;
    } catch (e) {}
    return null;
  }
  function openNativeChapters() {
    var p = shellPort(), g = placeNow();
    if (!p || !CAPS.chapters || !g) return false;
    p.postMessage({ op: 'chapters', volume: String(g.volume), chapter: String(g.chapter), label: String(g.label || '') });
    return true;
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#sw-chrome-chapter') : null;
    if (!b || !openNativeChapters()) return;
    e.preventDefault(); e.stopPropagation();
  }, true);

  function chapterRow() {
    if (!CAPS.chapterRow) return true;
    if (document.getElementById('sw-app-chapter-row')) return true;
    var footer = document.getElementById('sw-reader-footer');
    var hNext = document.getElementById('nqd-nav-next'), hPrev = document.getElementById('nqd-nav-prev');
    var hPill = document.querySelector('#sw-chrome-chapter .sw-chrome-pill-text');
    if (!footer || !hNext || !hPrev) return false;
    var LEFT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>';
    var RIGHT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
    function arrow(which) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nqd-nav-btn sw-app-arrow sw-app-arrow-' + which;
      b.innerHTML = which === 'next' ? LEFT + '<span class="sw-app-arrow-n"></span>' : '<span class="sw-app-arrow-n"></span>' + RIGHT;
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var h = document.getElementById(which === 'next' ? 'nqd-nav-next' : 'nqd-nav-prev');
        if (h && !h.disabled) h.click();
      });
      return b;
    }
    var row = document.createElement('div');
    row.id = 'sw-app-chapter-row';
    row.setAttribute('role', 'toolbar');
    row.setAttribute('aria-label', 'Chapter');
    var pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'sw-app-chapter-pill';
    pill.setAttribute('aria-label', 'Open the chapters');
    pill.innerHTML = '<span class="sw-app-pill-text"></span><span class="sw-app-pill-caret" aria-hidden="true">▾</span>';
    pill.addEventListener('click', function (e) {
      e.stopPropagation();
      if (openNativeChapters()) return;
      try { if (window.NavEngine && NavEngine.openBooks) NavEngine.openBooks(); } catch (x) {}
    });
    var aNext = arrow('next'), aPrev = arrow('prev');
    row.appendChild(aNext); row.appendChild(pill); row.appendChild(aPrev);
    footer.insertBefore(row, footer.firstChild);
    function numberOf(label) {
      var m = /(\d+)\s*$/.exec(String(label || ''));
      return m ? m[1] : '';
    }
    function sync() {
      var pn = numberOf(hNext.getAttribute('aria-label')), pp = numberOf(hPrev.getAttribute('aria-label'));
      aNext.querySelector('.sw-app-arrow-n').textContent = hNext.disabled ? '' : pn;
      aPrev.querySelector('.sw-app-arrow-n').textContent = hPrev.disabled ? '' : pp;
      aNext.disabled = !!hNext.disabled; aPrev.disabled = !!hPrev.disabled;
      aNext.setAttribute('aria-label', hNext.getAttribute('aria-label') || 'Next chapter');
      aPrev.setAttribute('aria-label', hPrev.getAttribute('aria-label') || 'Previous chapter');
      var t = hPill ? hPill.textContent : '';
      var shown = t || 'Chapters';
      if (CAPS.chapterWord && t) {
        var m = /^(.*?)\s*(\d+)\s*$/.exec(t.trim());
        if (m) shown = (/^D&C\b/i.test(m[1]) ? 'Section ' : /^Psalm/i.test(m[1]) ? 'Psalm ' : 'Chapter ') + m[2];
      }
      pill.querySelector('.sw-app-pill-text').textContent = shown;
      pill.setAttribute('aria-label', (t || 'Chapters') + ', open the chapters');
    }
    sync();
    if (window.MutationObserver) {
      new MutationObserver(sync).observe(hNext, { attributes: true });
      new MutationObserver(sync).observe(hPrev, { attributes: true });
      if (hPill) new MutationObserver(sync).observe(hPill, { childList: true, characterData: true, subtree: true });
    }
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    return true;
  }
  if (!chapterRow()) {
    var rowTries = 0;
    var rowTimer = setInterval(function () { if (chapterRow() || ++rowTries > 80) clearInterval(rowTimer); }, 100);
  }

  function moreButton() {
    if (!CAPS.more) return true;
    if (document.getElementById('sw-app-more')) return true;
    var inner = document.querySelector('.sw-top-bar-inner');
    if (!inner) return false;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'sw-app-more';
    b.className = 'sw-chrome-btn';
    b.setAttribute('aria-label', 'Display options');
    b.setAttribute('aria-haspopup', 'dialog');
    b.textContent = '\u22EF';
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var p = shellPort();
      if (p) p.postMessage({ op: 'more' });
    });
    inner.appendChild(b);
    return true;
  }
  if (!moreButton()) {
    var moreTries = 0;
    var moreTimer = setInterval(function () { if (moreButton() || ++moreTries > 80) clearInterval(moreTimer); }, 100);
  }

  (function () {
    var port = shellPort();
    if (!port || !window.MutationObserver) return;
    function arm() {
      var pill = document.querySelector('#sw-chrome-chapter .sw-chrome-pill-text') || document.getElementById('sw-chrome-chapter');
      if (!pill) return false;
      var last = pill.textContent;
      new MutationObserver(function () {
        var t = pill.textContent;
        if (t !== last) { last = t; port.postMessage({ op: 'place' }); }
      }).observe(pill, { childList: true, characterData: true, subtree: true });
      return true;
    }
    if (!arm()) {
      var placeTries = 0;
      var placeTimer = setInterval(function () { if (arm() || ++placeTries > 80) clearInterval(placeTimer); }, 100);
    }
  })();

  (function () {
    var port = shellPort();
    if (!port || !window.MutationObserver) return;
    function arm() {
      var d = document.getElementById('nav-sidebar');
      if (!d) return false;
      var last = d.classList.contains('open');
      new MutationObserver(function () {
        var o = d.classList.contains('open');
        if (o !== last) { last = o; port.postMessage({ op: 'drawer', open: o }); }
      }).observe(d, { attributes: true, attributeFilter: ['class'] });
      return true;
    }
    if (!arm()) {
      var drawerTries = 0;
      var drawerTimer = setInterval(function () { if (arm() || ++drawerTries > 80) clearInterval(drawerTimer); }, 100);
    }
  })();

  (function () {
    var port = shellPort();
    if (!port || !window.MutationObserver) return;
    function arm() {
      if (!document.body) return false;
      var last = document.body.classList.contains('sw-card-open');
      new MutationObserver(function () {
        var o = document.body.classList.contains('sw-card-open');
        if (o !== last) { last = o; port.postMessage({ op: 'card', open: o }); }
      }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
      return true;
    }
    if (!arm()) document.addEventListener('DOMContentLoaded', arm);
  })();

  (function () {
    var port = shellPort();
    if (!port) return;
    document.addEventListener('sw-read-own', function () { port.postMessage({ op: 'listen' }); });
  })();

  (function () {
    var FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ץ': 'צ', 'ף': 'פ' };
    function normHeb(s) {
      return String(s || '').replace(/־/g, ' ').replace(/[֑-ׇ\[\]]/g, '')
        .replace(/[ךםןץף]/g, function (c) { return FINALS[c]; })
        .replace(/\s+/g, ' ').trim();
    }
    function clear() {
      var marks = document.querySelectorAll('mark.sw-find-hit');
      for (var i = 0; i < marks.length; i++) {
        var m = marks[i], p = m.parentNode;
        if (!p) continue;
        while (m.firstChild) p.insertBefore(m.firstChild, m);
        p.removeChild(m);
        p.normalize();
      }
      var words = document.querySelectorAll('.sw-find-word');
      for (var j = 0; j < words.length; j++) words[j].classList.remove('sw-find-word');
    }
    function markEnglish(root, q) {
      var needle = q.toLowerCase(), n = 0;
      var hosts = root.querySelectorAll('.gl, .verse-english');
      for (var h = 0; h < hosts.length; h++) {
        var walker = document.createTreeWalker(hosts[h], NodeFilter.SHOW_TEXT, null), nodes = [], t;
        while ((t = walker.nextNode())) nodes.push(t);
        for (var k = 0; k < nodes.length; k++) {
          var node = nodes[k], at;
          while (node && (at = node.nodeValue.toLowerCase().indexOf(needle)) >= 0) {
            var hit = node.splitText(at);
            node = hit.splitText(needle.length);
            var mark = document.createElement('mark');
            mark.className = 'sw-find-hit';
            hit.parentNode.insertBefore(mark, hit);
            mark.appendChild(hit);
            n++;
          }
        }
      }
      return n;
    }
    function markHebrew(root, q) {
      var tokens = normHeb(q).split(' ').filter(function (w) { return w.length >= 2; }), n = 0;
      if (!tokens.length) return 0;
      var words = root.querySelectorAll('.hw');
      for (var i = 0; i < words.length; i++) {
        var w = normHeb(words[i].textContent);
        for (var j = 0; j < tokens.length; j++) {
          if (w.indexOf(tokens[j]) >= 0) { words[i].classList.add('sw-find-word'); n++; break; }
        }
      }
      return n;
    }
    function verseRow(key) {
      var rows = document.querySelectorAll('.verse[data-verse-key]');
      for (var i = 0; i < rows.length; i++) if (rows[i].getAttribute('data-verse-key') === key) return rows[i];
      return null;
    }
    var run = 0;
    window.__swFind = function (o) {
      var mine = ++run;
      clear();
      if (!o || !o.q || !o.key) return;
      var q = String(o.q).trim(), heb = /[֐-׿]/.test(q), tries = 0;
      (function seek() {
        if (mine !== run) return;
        var row = verseRow(o.key);
        if (row) { window.__swFindMarked = heb ? markHebrew(row, q) : markEnglish(row, q); return; }
        if (++tries < 60) setTimeout(seek, 150);
      })();
    };
  })();

  var NAME = (window.SW_EDITION && window.SW_EDITION.name) || 'Scriptures in Hebrew';
  function rename() {
    var en = document.querySelector('.sw-top-bar-brand-en');
    if (!en) return false;
    if (en.textContent !== NAME) en.textContent = NAME;
    return true;
  }
  if (rename()) return;
  var tries = 0;
  var t = setInterval(function () { if (rename() || ++tries > 40) clearInterval(t); }, 50);
})();
