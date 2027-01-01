
(function readerTouchBurstTracker() {
  var recentEnds = [];
  document.addEventListener('touchend', function(e) {
    if (!e.target.closest('#page')) return;
    if (e.target.closest('#sel-toolbar, #word-popup, #search-container, #glossary-panel, #annotations-panel, .controls-top, .controls-bottom, button, input, textarea, select')) return;
    var now = Date.now();
    recentEnds.push(now);
    recentEnds = recentEnds.filter(function(t) { return now - t < 550; });
  }, { passive: true, capture: true });
  window.__readerTouchBurstLen = function() {
    var now = Date.now();
    recentEnds = recentEnds.filter(function(t) { return now - t < 550; });
    return recentEnds.length;
  };
  window.__readerTouchBurstClear = function() { recentEnds = []; };
})();
var BOOKS = window.READER.books;

var chapterOrder = [];
if (window.READER.buildChapterOrder) {
  window.READER.buildChapterOrder(chapterOrder);
} else {
  BOOKS.forEach(function(book) {
    for (var ch = 1; ch <= book.ch; ch++) {
      chapterOrder.push(book.prefix + '-ch' + ch);
    }
  });
}

function toHebNum(n) {
  var ones = ['','\u05D0','\u05D1','\u05D2','\u05D3','\u05D4','\u05D5','\u05D6','\u05D7','\u05D8'];
  var tens = ['','\u05D9','\u05DB','\u05DC','\u05DE','\u05E0','\u05E1','\u05E2','\u05E4','\u05E6'];
  var hundreds = ['','\u05E7','\u05E8','\u05E9','\u05EA'];
  if (n === 15) return '\u05D8\u05D5';
  if (n === 16) return '\u05D8\u05D6';
  var result = '';
  if (n >= 100) {
    var h = Math.floor(n / 100);
    if (h <= 4) result += hundreds[h];
    else result += '\u05EA' + hundreds[h - 4];
    n %= 100;
  }
  if (n === 15) { result += '\u05D8\u05D5'; return result; }
  if (n === 16) { result += '\u05D8\u05D6'; return result; }
  if (n >= 10) { result += tens[Math.floor(n / 10)]; n %= 10; }
  if (n > 0) result += ones[n];
  return result;
}

function findBook(prefix) {
  for (var i = 0; i < BOOKS.length; i++) {
    if (BOOKS[i].prefix === prefix) return BOOKS[i];
  }
  return null;
}


(function buildPanels() {
  var mainContent = document.getElementById('main-content');
  var landingPanel = document.getElementById('panel-landing');

  function swOneH1(panel) {
    var t = document.getElementById('main-book-title');
    if (!t || t.tagName !== 'H1' || !panel || !panel.querySelector('h1.hero-lis-name')) return;
    var d = document.createElement('div');
    for (var i = 0; i < t.attributes.length; i++) d.setAttribute(t.attributes[i].name, t.attributes[i].value);
    var lowered = !!t.getAttribute('data-sw-h1');
    d.setAttribute('role', 'heading'); d.setAttribute('aria-level', lowered ? '2' : '1'); if (lowered) d.setAttribute('data-sw-h1', 'role');
    while (t.firstChild) d.appendChild(t.firstChild);
    t.parentNode.replaceChild(d, t);
  }
  function placeOwnWords(panel) {
    var verse = document.getElementById('volume-verse'), rule = panel.querySelector('.landing-divider');
    if (verse && rule && !panel.contains(verse)) rule.parentNode.insertBefore(verse, rule.nextSibling);
    var about = document.getElementById('volume-about');
    if (!about || panel.contains(about)) return;
    var tail = panel.querySelector('.landing-shelf-head') || panel.querySelector('.landing-plain') || panel.querySelector('.landing-back');
    if (tail) panel.insertBefore(about, tail); else panel.appendChild(about);
  }
  if (window.READER.buildPages) { window.READER.buildPages(mainContent, landingPanel); placeOwnWords(landingPanel); swOneH1(landingPanel); return; }

  var edition = window.SW_EDITION;
  var shelf = edition ? '' : 'Scriptures in Hebrew';
  var R = window.READER;
  var selfPage = (window.swPagePath ? swPagePath() : window.location.pathname).split('/').pop() || '';

  var own = { vol: R.vol, page: R.selfPage, title: R.landingTitle, heroHtml: R.heroHtml, cover: R.cover, byline: R.byline,
              firstChapter: R.firstChapter, cats: R.cats, catEn: R.catEn, catHe: R.catHe,
              books: BOOKS, bookTranslit: R.bookTranslit };
  var others = (edition && edition.home === selfPage && window.SW_SHELF || []).filter(function (v) {
    return v.vol !== own.vol && (!edition.volumes || edition.volumes.indexOf(v.vol) >= 0);
  });
  function heroWords(v) {
    var out = [], re = /class="hlw-hw">([^<]+)</g, first = String(v.heroHtml || '').split('</div>')[0], m;
    while ((m = re.exec(first))) out.push(m[1]);
    return out.join(' ');
  }
  function lastRead(vol) {
    try { var d = JSON.parse(localStorage.getItem('sw-last-read-' + vol) || 'null'); return d && d.path && (d.vlabel || d.label) ? d : null; }
    catch (e) { return null; }
  }
  var COVER_BASE = (function () {
    var l = document.querySelector('link[href*="reader.css"]');
    return l ? l.getAttribute('href').replace(/reader\.css.*$/, '') : null;
  })();
  function volumeHead(v, isOwn) {
    var first = v.books[0] ? v.books[0].en + ' 1' : '';
    var html = '<div class="landing-head' + (isOwn ? '' : ' landing-shelf-head') + '"' + (isOwn ? '' : ' id="shelf-' + v.vol + '"') + '>' +
      (COVER_BASE !== null && !window.SW_EDITION && /^(ot|nt|bom|dc|pgp|jst)$/.test(v.vol) ? '<img class="vol-cover" src="' + COVER_BASE + 'images/covers/' + (v.cover ? v.cover[0] : 'cover-' + v.vol) + '.webp?v=2" width="560" height="' + (v.cover ? v.cover[1] : 840) + '" alt="' + heroWords(v).replace(/[\u0591-\u05bd\u05bf-\u05c7]/g, '') + ', the cover" decoding="async">' : '') +
      '<div class="hero-lis">' +
      (window.SW_EDITION ? '<div class="hero-lis-row hero-lis-title">' + v.heroHtml + '</div>' : '<div class="hero-lis-he" lang="he">' + heroWords(v) + '</div>') +
      '<' + (isOwn ? 'h1' : 'h2') + ' class="hero-lis-name"><span>Hebrew ' + (v.title || '') +
        (shelf ? '<span class="hl-dot">&nbsp;·</span></span> <span>' + shelf + '</span>' : '</span>') + '</' + (isOwn ? 'h1' : 'h2') + '>' +
      '<div class="hero-lis-kicker">INTERLINEAR EDITION</div>' +
      (v.byline ? '<div class="vol-byline">' + v.byline + '</div>' : '') +
      (isOwn && edition && edition.parent && edition.home === selfPage ? '<div class="vol-byline">Part of <a class="tr-link" href="' + edition.parent.url + '">' + edition.parent.name + '</a></div>' : '') +
      '</div>';
    if (isOwn) {
      html += '<div class="landing-go"><a id="start-reading-btn" href="#' + v.firstChapter + '" onclick="return landingGo(event,\'' + v.firstChapter + '\')">' +
        '<span class="ls-verb">Start reading</span><span class="ls-ref">' + first + '</span></a></div>';
    } else {
      var d = lastRead(v.vol);
      html += '<div class="landing-go"><a class="landing-start" href="' + (d ? d.path : v.page + '#' + v.firstChapter) + '">' +
        '<span class="ls-verb">' + (d ? 'Continue reading' : 'Start reading') + '</span><span class="ls-ref">' + (d ? d.vlabel || d.label : first) + '</span></a></div>';
    }
    if (isOwn && others.length) {
      html += '<nav class="landing-shelf" aria-label="' + (edition.name || 'Volumes') + '">' + [own].concat(others).map(function (x) {
        return '<a href="' + x.page + '" data-shelf="' + x.vol + '">' +
          '<span class="lsh-he" dir="rtl">' + heroWords(x) + '</span>' +
          '<span class="lsh-en">' + x.title + '</span>' +
          '<span class="lsh-n">' + x.books.length + ' books</span></a>';
      }).join('') + '</nav>';
    }
    return html + '</div><hr class="landing-divider">';
  }
  function volumeSections(v, isOwn) {
    var html = '<div class="landing-sections"' + (isOwn ? '' : ' data-shelf-vol="' + v.vol + '"') + '>';
    v.cats.forEach(function(cat) {
      html += '<div class="landing-section-group"><h2><span dir="ltr">' + v.catEn[cat] + '</span> · <span class="lsg-heb" dir="rtl" style="unicode-bidi:isolate">' + v.catHe[cat] + '</span></h2>';
      v.books.forEach(function(book) {
        if (book.cat !== cat) return;
        html += '<div class="landing-section-group"><h3 class="lsg-stack">' +
          '<span class="lsg-s-heb" dir="rtl">' + book.he.replace(/ (א|ב|ג)$/, ' $1׳') + '</span>' +
          '<span class="lsg-s-tl">' + (v.bookTranslit[book.prefix] || '') + '</span>' +
          '<span class="lsg-s-en" dir="ltr">' + book.en + '</span></h3>' +
          '<div class="landing-section-grid">';
        for (var n = 1; n <= book.ch; n++) {
          var cid = book.prefix + '-ch' + n;
          html += '<a class="landing-sec-btn" href="' + (isOwn ? '' : v.page) + '#' + cid + '" aria-label="' + book.en + ' ' + n + '"' +
            (isOwn ? ' onclick="return landingGo(event,\'' + cid + '\')"' : '') + '>' +
            '<span class="sec-heb">' + toHebNum(n) + '</span><span class="sec-num">' + n + '</span></a>';
        }
        html += '</div></div>';
      });
      html += '</div>';
    });
    return html + '</div>';
  }

  var landingHtml = volumeHead(own, true) + volumeSections(own, true);
  others.forEach(function (v) { landingHtml += volumeHead(v, false) + volumeSections(v, false); });
  var inApp = location.protocol === 'file:' || !!window.AndroidShell || /androidplatform\.net$/.test((location.hostname || '').toLowerCase());
  if (window.READER.plainPages && !inApp && !edition) {
    landingHtml += '<div class="landing-plain"><a href="' + window.READER.plainPages +
      '">Every chapter as a plain page →</a></div>';
  }
  var home = (edition && edition.home) || 'index.html';
  if (home !== selfPage) {
    landingHtml += '<div class="landing-back"><a href="' + home + '">← ' + (edition ? edition.short : 'Scriptures in Hebrew') + ' Home</a></div>';
  }
  landingPanel.innerHTML = landingHtml;
  swOneH1(landingPanel);
  placeOwnWords(landingPanel);
  Array.prototype.forEach.call(landingPanel.querySelectorAll('.landing-shelf a'), function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      var vol = a.getAttribute('data-shelf');
      var to = vol === own.vol ? landingPanel.querySelector('.landing-sections') : document.getElementById('shelf-' + vol);
      if (!to) return;
      e.preventDefault();
      var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      to.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    });
  });

  BOOKS.forEach(function(book) {
    for (var ch = 1; ch <= book.ch; ch++) {
      var panelId = book.prefix + '-ch' + ch;
      var div = document.createElement('div');
      div.className = 'chapter-panel';
      div.id = 'panel-' + panelId;
      div.style.display = 'none';
      div.innerHTML = '<div class="chapter-heading"><h2>\u05E4\u05E8\u05E7 ' + toHebNum(ch) + '</h2>' +
        '<div class="chapter-label-en">Chapter ' + ch + '</div></div>' +
        '<div id="' + panelId + '-verses"></div>';
      mainContent.appendChild(div);
    }
  });
})();


window._noNikkud = false;







var _verseRegistry = [];
var _pendingRenders = [];
var _renderedChapters = {};

var VolumeLoader = (function() {
  var loaded = {}, pending = {};
  function manifest() { return window.READER_VERSE_MANIFEST || null; }
  function fileFor(chapId) {
    var m = manifest(); if (!m || !chapId) return null;
    if (m.ids[chapId]) return m.ids[chapId];
    return m.prefixes[chapId.replace(/\d+$/, '')] || null;
  }
  function loadScript(src, cb) {
    if (loaded[src]) { cb(); return; }
    if (pending[src]) { pending[src].push(cb); return; }
    pending[src] = [cb];
    var s = document.createElement('script');
    s.src = src;
    s.onload = s.onerror = function() {
      loaded[src] = true;
      var q = pending[src] || []; delete pending[src];
      q.forEach(function(f) { try { f(); } catch (e) { console.error(e); } });
    };
    document.head.appendChild(s);
  }
  function dualOn() { return !!(document.body && document.body.classList.contains('dual-mode')); }
  function verseSrc(f) { return window.READER.verseDir + '/' + f; }
  function englishSrc(f) {
    var m = manifest();
    return (window.READER.englishDir && m && m.english && m.english.indexOf(f) >= 0) ? window.READER.englishDir + '/' + f : null;
  }
  function headingSrc(f) {
    if (window.SW_EDITION && window.SW_EDITION.summaries === false) return null;
    var m = manifest();
    return (m && m.headings && m.headings.indexOf(f) >= 0) ? window.READER.vol + '_headings/' + f : null;
  }
  function crossrefSrc(f) {
    if (window.SW_EDITION && window.SW_EDITION.crossrefs === false) return null;
    var m = manifest();
    return (m && m.crossrefs && m.crossrefs.indexOf(f) >= 0) ? window.READER.vol + '_crossrefs/' + f : null;
  }
  function loadAll(srcs, cb) {
    var n = srcs.length; if (!n) { cb(); return; }
    srcs.forEach(function(src) { loadScript(src, function() { if (--n === 0) cb(); }); });
  }
  function has(chapId) {
    var f = fileFor(chapId); if (!f) return true;
    var e = englishSrc(f), h = headingSrc(f);
    return !!loaded[verseSrc(f)] && (!h || !!loaded[h]) && (!dualOn() || !e || !!loaded[e]);
  }
  function ensure(chapId, cb) {
    var f = fileFor(chapId); if (!f) { cb(); return; }
    var want = [verseSrc(f)], e = englishSrc(f), h = headingSrc(f);
    if (h) want.push(h);
    if (e && dualOn()) want.push(e);
    loadAll(want, cb);
  }
  function ensureEnglish(cb) {
    if (!manifest() || !window.READER.englishDir) { cb(); return; }
    var srcs = {};
    Object.keys(_renderedChapters).forEach(function(id) { var f = fileFor(id), e = f && englishSrc(f); if (e) srcs[e] = 1; });
    loadAll(Object.keys(srcs), cb);
  }
  function ensureAll(cb) {
    var m = manifest(); if (!m) { cb(); return; }
    var srcs = m.files.map(verseSrc);
    srcs = srcs.concat(m.files.map(englishSrc).filter(Boolean));
    srcs = srcs.concat(m.files.map(headingSrc).filter(Boolean));
    loadAll(srcs, cb);
  }
  function ensureCrossrefs(chapId, cb) {
    var f = fileFor(chapId), src = f && crossrefSrc(f);
    if (!src) { cb(); return; }
    loadScript(src, cb);
  }
  function ensureCrossrefsRendered(cb) {
    var srcs = {};
    Object.keys(_renderedChapters).forEach(function(id) {
      var f = fileFor(id), c = f && crossrefSrc(f); if (c) srcs[c] = 1;
    });
    loadAll(Object.keys(srcs), cb);
  }
  function hasCrossrefChunks() {
    var m = manifest(); return !!(m && m.crossrefs && m.crossrefs.length);
  }
  return { fileFor: fileFor, has: has, ensure: ensure, ensureEnglish: ensureEnglish,
           ensureAll: ensureAll, ensureCrossrefs: ensureCrossrefs,
           ensureCrossrefsRendered: ensureCrossrefsRendered, hasCrossrefChunks: hasCrossrefChunks };
})();
window.__swLoadAllVerses = function(cb) { VolumeLoader.ensureAll(cb || function() {}); };
window.__swEnsureCrossrefs = function(chapId, cb) { VolumeLoader.ensureCrossrefs(chapId, cb || function() {}); };
window.__swEnsureCrossrefsRendered = function(cb) { VolumeLoader.ensureCrossrefsRendered(cb || function() {}); };
window.__swEnsureEnglishRendered = function(cb) { VolumeLoader.ensureEnglish(cb || function() {}); };
window.__swHasCrossrefChunks = function() { return VolumeLoader.hasCrossrefChunks(); };




function _ensureChapterRendered(chapId) {
  if (!VolumeLoader.has(chapId)) {
    VolumeLoader.ensure(chapId, function() { _ensureChapterRendered(chapId); });
    return;
  }
  if (_renderedChapters[chapId]) {
    var _versesEl = document.getElementById(chapId + '-verses');
    if (_versesEl && _versesEl.children.length > 0) return;
    _renderedChapters[chapId] = false;
  }
  for (var i = _pendingRenders.length - 1; i >= 0; i--) {
    if (_pendingRenders[i].chapId === chapId) {
      _doRenderVerses(_pendingRenders[i].verseData, _pendingRenders[i].containerId);
      _pendingRenders.splice(i, 1);
    }
  }
  var _versesEl2 = document.getElementById(chapId + '-verses');
  if (_versesEl2 && _versesEl2.children.length === 0) {
    for (var r = 0; r < _verseRegistry.length; r++) {
      if (_verseRegistry[r].chapId === chapId) {
        _doRenderVerses(_verseRegistry[r].verses, chapId + '-verses');
      }
    }
  }
  _renderedChapters[chapId] = true;
  if (typeof transliterate === 'function') {
    var chapContainer = document.getElementById('panel-' + chapId);
    if (chapContainer) {
      var units = chapContainer.querySelectorAll('.word-unit[data-h]');
      for (var ti = 0; ti < units.length; ti++) {
        var h = units[ti].getAttribute('data-h');
        var tlSpan = units[ti].querySelector('.tl');
        if (tlSpan && h && !tlSpan.textContent) SWTranslit.setLine(tlSpan, transliterate(h, units[ti].getAttribute('data-wid')));
      }
    }
  }
  if (window._englishLoaded && typeof populateEnglishDivs === 'function') populateEnglishDivs();
}


function navTo(id, slideDir) {
  var isLanding = id === 'landing';
  window.__swNavDeferred = false;
  if (!isLanding && !VolumeLoader.has(id)) {
    var fromHash = !!window.__swNavFromHash;
    VolumeLoader.ensure(id, function() {
      var prev = window.__swNavFromHash;
      window.__swNavFromHash = fromHash;
      try { navTo(id, slideDir); } finally { window.__swNavFromHash = prev; }
    });
    window.__swNavDeferred = true;
    return;
  }
  var headerEl = document.getElementById('book-header');
  var ornamentEl = document.getElementById('main-ornament');
  var titleEl = document.getElementById('main-book-title');
  var subEl = document.getElementById('main-book-subtitle');

  headerEl.style.display = isLanding ? 'none' : '';
  ornamentEl.style.display = isLanding ? 'none' : '';

  if (!isLanding) {
    if (window.READER.panelTitle && window.READER.panelTitle(titleEl, subEl, id)) {
    } else {
    var info = getBookChapter(id);
    if (info) {
      titleEl.textContent = info.bookData.he.replace(/[\u0591-\u05C7]/g,'');
      subEl.textContent = info.bookData.en;
      subEl.style.display = '';
    }
    }
    _ensureChapterRendered(id);
  }

  document.querySelectorAll('.chapter-panel').forEach(function(p) {
    p.style.display = 'none';
    p.classList.remove('slide-right', 'slide-left');
  });
  var targetPanel = document.getElementById('panel-' + (isLanding ? 'landing' : id));
  if (targetPanel) {
    targetPanel.style.display = 'block';
    if (slideDir) targetPanel.classList.add(slideDir === 'next' ? 'slide-right' : 'slide-left');
  }

  currentPageId = id;
  currentChapterId = isLanding ? null : id;
  if (window.NavEngine) NavEngine.update(currentChapterId || 'landing');
  try { updateNavButtons(); } catch(e) {}
  window.scrollTo({top: 0, behavior: 'instant'});
  window.__swNavCount = (window.__swNavCount || 0) + 1;

  scheduleAdjacentPrefetch();
}


function toggleNoNikkud() {
  _keepVersePosition(function() {
  window._noNikkud = !window._noNikkud;
  document.getElementById('btn-nikkud').classList.toggle('active', window._noNikkud);
  _redrawHebrewWords(document);
    document.querySelectorAll('.chapter-summary-he[data-heb]').forEach(function(el) {
    var orig = el.getAttribute('data-heb');
    el.textContent = window._noNikkud ? _stripNikkudDisplay(orig) : orig;
  });
  try { localStorage.setItem(window.READER.vol + '-no-nikkud', window._noNikkud ? '1' : '0'); } catch(e) {}
  });
}


(function() {
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  var t = null;
  window.addEventListener('scroll', function() {
    if (t) return;
    t = setTimeout(function() {
      t = null;
      try {
        if (window._rpQuiet && Date.now() < window._rpQuiet) return;
        var chap = window.currentChapterId;
        if (!chap) return;
        var panel = document.getElementById(chap + '-verses');
        if (!panel || panel.offsetHeight === 0) return;
        var yRef = 4, bar = document.querySelector('.sw-top-bar');
        if (bar) { var br = bar.getBoundingClientRect(); if (br.bottom > 0) yRef = br.bottom + 4; }
        var vs = panel.querySelectorAll('.verse');
        for (var i = 0; i < vs.length; i++) {
          var r = vs[i].getBoundingClientRect();
          if (r.height > 0 && r.bottom > yRef) {
            localStorage.setItem(window.READER.vol + '-read-pos', chap + '|' + i);
            break;
          }
        }
      } catch (e) {}
    }, 400);
  }, { passive: true });

  window._restoreReadPos = function() {
    try {
      if (/(&v=|:)\d+/.test(decodeURIComponent(window.swHash ? swHash() : location.hash))) return;
      if (window._rpTarget === undefined) window._rpTarget = localStorage.getItem(window.READER.vol + '-read-pos') || null;
      var saved = window._rpTarget;
      if (!saved) return;
      var parts = saved.split('|'), chap = parts[0], vi = parseInt(parts[1], 10) || 0;
      if (!chap || vi <= 0 || chap !== window.currentChapterId) return;
      var panel = document.getElementById(chap + '-verses');
      if (!panel) return;
      var vs = panel.querySelectorAll('.verse');
      if (!vs[vi]) return;
      var bar = document.querySelector('.sw-top-bar');
      var off = (bar && bar.getBoundingClientRect().bottom > 0 ? bar.getBoundingClientRect().bottom : 0) + 8;
      window._rpQuiet = Date.now() + 900;
      window.scrollTo(0, vs[vi].getBoundingClientRect().top + window.scrollY - off);
    } catch (e) {}
  };
})();

window._englishLoaded = false;
window._englishMap = {};


function registerEnglish(rows) {
  rows.forEach(function(r) { window._englishMap[r[0] + '|' + r[1] + '|' + r[2]] = r[3]; });
  populateEnglishDivs();
}

try {
  if (localStorage.getItem(window.READER.vol + '-show-translit') === '1') {
    document.getElementById('btn-translit').classList.add('active');
  } else { document.body.classList.add('hide-translit'); }
} catch(e) { document.body.classList.add('hide-translit'); }
try {
  var savedSize = localStorage.getItem(window.READER.vol + '-font-size');
  if (savedSize) { document.getElementById('page').style.fontSize = savedSize + '%'; document.getElementById('sizeSlider').value = savedSize; }
} catch(e) {}
try {
  var _nik = localStorage.getItem(window.READER.vol + '-no-nikkud');
  if (_nik === '1') {
    window._noNikkud = true;
    document.getElementById('btn-nikkud').classList.add('active');
  }
} catch(e) {}
function _restoreViewMode() {
try {
  var _savedMode = localStorage.getItem(window.READER.vol + '-view-mode');
  if (_savedMode === 'heb' || _savedMode === 'dual') setMode(_savedMode);
} catch(e) {}
}
if (typeof setMode === 'function') _restoreViewMode();
else document.addEventListener('DOMContentLoaded', _restoreViewMode);
