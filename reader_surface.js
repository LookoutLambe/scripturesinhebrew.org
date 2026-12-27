
function _swT(s) {
  var u = window.SW_UI, a = arguments;
  if (u) return u.t.apply(u, a);
  return String(s).replace(/\{(\d)\}/g, function (m, i) { var v = a[+i + 1]; return v == null ? '' : v; });
}
function _swRef(label) { var u = window.SW_UI; return u ? u.ref(label) : label; }

function closePopup() {
  var wp = document.getElementById('word-popup');
  if (wp) wp.style.display = 'none';
}

function _paintWordAnnotation(el, ta) {
  ['hw','tl','gl'].forEach(function(tier) {
    var tierEl = el.querySelector('.' + tier);
    if (!tierEl) return;
    var on = tier === 'hw';
    if (on && ta.hl) { tierEl.classList.add('ann-hl'); tierEl.style.backgroundColor = ta.hl; tierEl.setAttribute('data-hlc', ta.hl); }
    else { tierEl.classList.remove('ann-hl'); tierEl.style.backgroundColor = ''; tierEl.removeAttribute('data-hlc'); }
    tierEl.classList.remove('ann-ul'); tierEl.style.textDecorationColor = '';
  });
}

function applyAnnotationToWord(wid) {
  var ta = _annOf(wid);
  document.querySelectorAll('.word-unit[data-wid="' + wid + '"]').forEach(function(el) {
    _paintWordAnnotation(el, ta);
  });
}

function closeAnnotationsPanel() {
  document.getElementById('annotations-panel').classList.remove('open');
  document.getElementById('panel-overlay').classList.remove('open');
}

function showAnnTab(tab) {
  _currentAnnTab = tab;
  document.querySelectorAll('.ann-tab').forEach(function(t) { t.classList.remove('active'); });
  document.querySelector('.ann-tab[onclick*="' + tab + '"]').classList.add('active');
  renderAnnotationsList();
}

function initFloatingSelToolbarPref() {
  document.body.classList.add('hide-sel-toolbar');
  _syncSelToolbarModeButton();
}

function _syncSelToolbarModeButton() {
  var b = document.getElementById('sel-toolbar-mode-toggle');
  if (!b) return;
  var off = document.body.classList.contains('hide-sel-toolbar');
  b.classList.toggle('active', off);
  b.setAttribute('aria-pressed', off ? 'true' : 'false');
  b.title = off ? 'Selection toolbar off. Tap to turn it on (the tools appear after you select text).' : 'Hide floating selection toolbar (copy/select works normally)';
}

function toggleFloatingSelToolbar(e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  document.body.classList.toggle('hide-sel-toolbar');
  try { localStorage.setItem(SW_SEL_TB_LS, document.body.classList.contains('hide-sel-toolbar') ? '1' : '0'); } catch (err) {}
  _syncSelToolbarModeButton();
  _hideSelToolbar();
}

function hlPopClose() {
  try { window.getSelection().removeAllRanges(); } catch (e) {}
  _hideSelToolbar();
}

function hlPopNote() {
  var row = document.getElementById('hl-note-row');
  if (!row) return;
  if (row.style.display !== 'none') { row.style.display = 'none'; return; }
  _loadSelNote();
  var src = document.getElementById('sel-note-input');
  var ta = document.getElementById('hl-note-input');
  ta.value = src ? src.value : '';
  ta.placeholder = src ? src.placeholder : 'Add a note...';
  row.style.display = 'flex';
  ta.focus();
}

function hlPopSaveNote() {
  var ta = document.getElementById('hl-note-input');
  var dst = document.getElementById('sel-note-input');
  if (dst) dst.value = ta.value;
  ta.value = '';
  selToolbarSaveNote();
}

function _updateSelToolbarIndicators() {
  if (_selWordUnits.length === 0) return;
  var ta = _annOf(_selWordUnits[0].getAttribute('data-wid'));
  document.querySelectorAll('#sel-toolbar .sel-color[data-ann="highlight"], #hl-pop .sel-color[data-ann="highlight"]').forEach(function(c) { c.classList.toggle('active', ta.hl === c.getAttribute('data-color')); });
  document.querySelectorAll('#sel-toolbar .sel-color[data-ann="underline"], #hl-pop .sel-color[data-ann="underline"]').forEach(function(c) { c.classList.toggle('active', ta.ul === c.getAttribute('data-color')); });
}

function selToolbarApply(el) {
  var annType = el.getAttribute('data-ann');
  var color = el.getAttribute('data-color');
  var type = annType === 'highlight' ? 'hl' : 'ul';
  _selWordUnits.forEach(function(wu) { var wid = wu.getAttribute('data-wid'); if (wid) setWordAnnotation(wid, _selTier, type, color || null); });
  _updateSelToolbarIndicators();
  window.getSelection().removeAllRanges();
  setTimeout(_hideSelToolbar, 150);
}

function openGlossary() {
  if (window.RootScorecard && !RootScorecard.ready()) {
    RootScorecard.ensure(function() {
      if (!RootScorecard.ready()) return;
      glossaryIndex = null;
      buildGlossaryIndex();
      if (document.getElementById('glossary-panel').classList.contains('open')) renderGlossaryList();
    });
  }
  buildGlossaryIndex();
  renderGlossaryList();
  document.getElementById('glossary-panel').classList.add('open');
  document.getElementById('panel-overlay').classList.add('open');
}

function closeGlossary() {
  document.getElementById('glossary-panel').classList.remove('open');
  document.getElementById('panel-overlay').classList.remove('open');
}

function setGlossaryTab(btn) {
  document.querySelectorAll('.glossary-tab').forEach(function(t) { t.classList.remove('active'); });
  btn.classList.add('active');
  renderGlossaryList();
}

function toggleGlossaryEntry(el) { el.classList.toggle('expanded'); }

function highlightAllForms(rootKey) {
  var canon = (window.RootScorecard && RootScorecard.ready())
    ? function (w) { var f = RootScorecard.lookup(w); return f ? f.key : null; }
    : null;
  return window.SWXref.highlightWords(function (wu, hw) {
    var h = (wu.getAttribute && wu.getAttribute('data-h')) || hw.textContent;
    var wRoot = canon ? canon(h) : (window.getRoot ? window.getRoot(h) : h);
    return wRoot === rootKey;
  });
}

function highlightForm(surfaceForm) {
  return window.SWXref.highlightWords(function (wu, hw) {
    return _hwText(hw) === surfaceForm;
  });
}

function clearHighlightedWords() { window.SWXref.clearHighlightedWords(); }

function toggleDarkMode() {
  if (typeof window.toggleDark === 'function') { window.toggleDark(); return; }
  document.body.classList.toggle('dark-mode');
}

function openSearch() { document.getElementById('search-container').classList.add('open'); document.getElementById('search-input').focus(); buildSearchIndex(); }

function closeSearch() {
  document.getElementById('search-container').classList.remove('open');
  document.getElementById('search-results').classList.remove('open');
  document.getElementById('search-input').value = '';
}


function toggleTranslit() {
  _keepVersePosition(function() {
  document.body.classList.toggle('hide-translit');
  var btn = document.getElementById('btn-translit');
  btn.classList.toggle('active');
  try { localStorage.setItem(window.READER.vol + '-show-translit', btn.classList.contains('active') ? '1' : '0'); } catch(e) {}
  });
}

function setSize(val) {
  _keepVersePosition(function() {
  document.getElementById('page').style.fontSize = val + '%';
  if (window.fitGlossLines) window.fitGlossLines(document);
  });
  try { localStorage.setItem(window.READER.vol + '-font-size', val); } catch(e) {}
}

function populateEnglishDivs(root) {
  (root || document).querySelectorAll('.verse-english[data-key]').forEach(function(div) {
    var key = div.getAttribute('data-key');
    if (window._englishMap[key]) div.textContent = window._englishMap[key];
  });
}

function _annOf(wid) {
  var a = _swAnnotations[wid];
  if (!a) return {};
  if (a.hl || a.ul) return { hl: a.hl, ul: a.ul };
  var out = {};
  ['hw','tl','gl'].forEach(function(t) {
    if (!a[t]) return;
    if (a[t].hl && !out.hl) out.hl = a[t].hl;
    if (a[t].ul && !out.ul) out.ul = a[t].ul;
  });
  return out;
}

function setWordAnnotation(wid, tier, type, color) {
  var cur = _annOf(wid);
  if (color) { cur[type] = color; } else { delete cur[type]; }
  if (cur.hl || cur.ul) { _swAnnotations[wid] = cur; } else { delete _swAnnotations[wid]; }
  _saveAnnotations();
  applyAnnotationToWord(wid);
}

function _saveAnnotations() { try { localStorage.setItem(window.READER.vol + '-annotations', JSON.stringify(_swAnnotations)); } catch(e) {} }

function _saveNotes() { try { localStorage.setItem(window.READER.vol + '-notes', JSON.stringify(_swNotes)); } catch(e) {} }


function buildSearchIndex() {
  if (searchIndex) return;
  searchIndex = [];
  for (var r = 0; r < _verseRegistry.length; r++) {
    var reg = _verseRegistry[r];
    var label = getChapterLabel(reg.chapId);
    for (var vi = 0; vi < reg.verses.length; vi++) {
      var v = reg.verses[vi];
      var hWords = [], eWords = [];
      for (var wi = 0; wi < v.words.length; wi++) {
        var w = v.words[wi];
        if (w[0] !== '\u05C3') { hWords.push(w[0]); eWords.push(w[1].replace(/-/g, ' ')); }
      }
      searchIndex.push({ chapId: reg.chapId, ref: label + ':' + (vi + 1), hebrew: hWords.join(' '), english: eWords.join(' '), verseIdx: vi });
    }
  }
}

function _selVerseKey() {
  if (_selWordUnits.length === 0) return '';
  var wid = _selWordUnits[0].getAttribute('data-wid');
  return wid ? wid.split('|').slice(0, 3).join('|') : '';
}

function applyAllAnnotations(root) {
  (root || document).querySelectorAll('.word-unit[data-wid]').forEach(function(el) {
    var wid = el.getAttribute('data-wid');
    if (!_swAnnotations[wid]) return;
    _paintWordAnnotation(el, _annOf(wid));
  });
}

function _isSelReadingSurface(el) {
  if (!el || !el.closest) return false;
  return !!el.closest('.chapter-panel, .verse, .word-flow, .heading-flow, .word-unit, #main-content, #page, .book-header, .landing-hero, .landing-content');
}

function openAnnotationsPanel() {
  renderAnnotationsList();
  var panel = document.getElementById('annotations-panel');
  panel.scrollTop = 0;
  panel.classList.add('open');
  document.getElementById('panel-overlay').classList.add('open');
}

function _hideSelToolbar() {
  var tb = document.getElementById('sel-toolbar');
  if (tb) tb.classList.remove('visible');
  var pop = document.getElementById('hl-pop');
  if (pop) pop.classList.remove('visible');
  var pnr = document.getElementById('hl-note-row');
  if (pnr) pnr.style.display = 'none';
  var sp = document.getElementById('sel-subpanel');
  if (sp) sp.style.display = 'none';
  var hlBtn = document.getElementById('sel-btn-highlight');
  if (hlBtn) hlBtn.classList.remove('active');
  _selWordUnits = [];
  _selTier = '';
  _selMode = '';
}

function _detectTier(node) {
  var el = node.nodeType === 3 ? node.parentElement : node;
  while (el && !el.classList.contains('word-unit')) {
    if (el.classList.contains('hw')) return 'hw';
    if (el.classList.contains('pl') || el.classList.contains('arr-pl')) return 'hw';
    if (el.classList.contains('tl')) return 'tl';
    if (el.classList.contains('gl')) return 'gl';
    if (el.classList.contains('arr-hw')) return 'hw';
    if (el.classList.contains('arr-tl')) return 'tl';
    if (el.classList.contains('arr-gl')) return 'gl';
    el = el.parentElement;
  }
  return '';
}

function swVerseDeepLink(chapId, verseNum) {
  var base = window.location.origin + (window.swPagePath ? swPagePath() : window.location.pathname);
  if (!chapId || !verseNum) return '';
  if (window.READER && window.READER.vol === 'bom') {
    var label = (typeof getChapterLabel === 'function')
      ? String(getChapterLabel(chapId) || '').toLowerCase().replace(/\s+/g, '-') : '';
    return base + '#' + (label || chapId) + ':' + verseNum;
  }
  return base + '#' + chapId + '&v=' + verseNum;
}

(function() {
  var HIGHLIGHTS_KEY = 'sw-highlights-v1';
  var menu = null;
  var currentVerseEl = null;

  function loadHighlights() {
    try { return JSON.parse(localStorage.getItem(HIGHLIGHTS_KEY) || '{}') || {}; } catch(e) { return {}; }
  }
  function saveHighlights(obj) {
    try { localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(obj || {})); } catch(e) {}
  }
  function verseKeyOf(verseEl) {
    return verseEl ? verseEl.getAttribute('data-verse-key') : null;
  }
  function ensureMenu() {
    if (menu) return menu;
    menu = document.createElement('div');
    menu.id = 'verse-action-menu';
    menu.style.position = 'fixed';
    menu.style.zIndex = '9999';
    menu.style.display = 'none';
    menu.style.minWidth = '180px';
    menu.style.background = 'color-mix(in srgb, var(--chrome) 98%, transparent)';
    menu.style.border = '1px solid color-mix(in srgb, var(--here-chrome) 35%, transparent)';
    menu.style.borderRadius = '8px';
    menu.style.boxShadow = '0 10px 30px rgba(0,0,0,0.35)';
    menu.style.padding = '8px';
    menu.style.direction = (window.SW_UI && window.SW_UI.he) ? 'rtl' : 'ltr';
    menu.style.backdropFilter = 'blur(6px)';

    menu.innerHTML = '' +
      '<button data-act="highlight" style="width:100%;margin:0 0 6px 0;padding:10px 12px;border-radius:6px;border:1px solid color-mix(in srgb, var(--here) 35%, transparent);background:var(--chrome);color:var(--here);cursor:pointer;font-family:inherit;font-size:0.95em;">' + _swT('Highlight / Unhighlight') + '</button>' +
      '<button data-act="note" style="width:100%;margin:0 0 6px 0;padding:10px 12px;border-radius:6px;border:1px solid color-mix(in srgb, var(--here-chrome) 25%, transparent);background:#151929;color:var(--on-chrome);cursor:pointer;font-family:inherit;font-size:0.95em;">' + _swT('Note') + '</button>' +
      '<button data-act="copy" style="width:100%;margin:0 0 6px 0;padding:10px 12px;border-radius:6px;border:1px solid color-mix(in srgb, var(--here-chrome) 25%, transparent);background:#151929;color:var(--on-chrome);cursor:pointer;font-family:inherit;font-size:0.95em;">' + _swT('Copy verse') + '</button>' +
      '<button data-act="share" style="width:100%;margin:0;padding:10px 12px;border-radius:6px;border:1px solid color-mix(in srgb, var(--here-chrome) 25%, transparent);background:#151929;color:var(--on-chrome);cursor:pointer;font-family:inherit;font-size:0.95em;">' + _swT('Share verse') + '</button>';

    menu.addEventListener('click', function(e) {
      var btn = e.target.closest('button[data-act]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var act = btn.getAttribute('data-act');
      if (!currentVerseEl) return;
      if (act === 'highlight') { togglePersistentHighlight(currentVerseEl); hideMenu(); }
      else if (act === 'note') { openNoteEditor(currentVerseEl); hideMenu(); }
      else if (act === 'copy') { copyVerseOnly(currentVerseEl); hideMenu(); }
      else if (act === 'share') { shareVerseOnly(currentVerseEl); hideMenu(); }
    });

    document.body.appendChild(menu);
    return menu;
  }

  function getVerseText(verseEl) {
    var key = verseKeyOf(verseEl) || '';
    var ref = key ? key.replace(/\|/g, ' ') : '';
    var heb = '';
    try {
      var hws = verseEl.querySelectorAll('.word-unit .hw');
      var parts = [];
      for (var i = 0; i < hws.length; i++) {
        var t = (hws[i].textContent || '').trim();
        if (t) parts.push(t);
      }
      heb = parts.join(' ');
    } catch(e) {}
    var eng = '';
    try {
      var engDiv = verseEl.querySelector('.verse-english');
      if (engDiv) eng = (engDiv.textContent || '').trim();
    } catch(e) {}
    var out = (ref ? ref + '\n' : '') + (heb ? heb + '\n' : '') + (eng ? eng : '');
    return out.trim();
  }

  function togglePersistentHighlight(verseEl) {
    var key = verseKeyOf(verseEl);
    if (!key) return;
    var map = loadHighlights();
    if (map[key]) delete map[key];
    else map[key] = { on: true, ts: Date.now() };
    saveHighlights(map);
    verseEl.classList.toggle('user-highlight', !!map[key]);
  }

  function applyNoteMarker(verseEl, hasNote) {
    var num = verseEl ? verseEl.querySelector('.verse-num') : null;
    if (!num) return;
    num.classList.toggle('has-note', !!hasNote);
  }

  function ensureNoteModal() {
    var existing = document.getElementById('note-modal');
    if (existing) return existing;
    var overlay = document.createElement('div');
    overlay.id = 'note-modal';
    overlay.style.position = 'fixed';
    overlay.style.left = '0';
    overlay.style.top = '0';
    overlay.style.right = '0';
    overlay.style.bottom = '0';
    overlay.style.background = 'rgba(0,0,0,0.45)';
    overlay.style.zIndex = '10000';
    overlay.style.display = 'none';
    overlay.innerHTML =
      '<div id="note-modal-card" style="max-width:720px;width:92%;margin:10vh auto;background:var(--bg);color:var(--ink);border:2px solid var(--accent);border-radius:10px;box-shadow:0 14px 40px rgba(0,0,0,0.35);padding:16px;direction:ltr;font-family:David Libre,serif;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;">' +
          '<div style="font-weight:700;color:var(--accent);font-size:1.05em;" id="note-modal-title">Note</div>' +
          '<button id="note-modal-close" style="border:1px solid var(--rule);background:transparent;color:var(--ink);border-radius:8px;padding:6px 10px;cursor:pointer;">Close</button>' +
        '</div>' +
        '<textarea id="note-modal-text" style="width:100%;min-height:180px;resize:vertical;border:1px solid var(--rule);border-radius:8px;padding:10px 12px;font-family:David Libre,serif;font-size:1em;line-height:1.4;background:var(--bg-deep);color:var(--ink);"></textarea>' +
        '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">' +
          '<button id="note-modal-delete" style="border:1px solid rgba(180,60,60,0.4);background:transparent;color:#b43c3c;border-radius:8px;padding:8px 12px;cursor:pointer;">Delete</button>' +
          '<button id="note-modal-save" style="border:1px solid var(--accent-fill);background:var(--accent-fill);color:var(--on-fill);border-radius:8px;padding:8px 12px;cursor:pointer;font-weight:700;">Save</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) hideNoteModal();
    });
    document.getElementById('note-modal-close').addEventListener('click', function() { hideNoteModal(); });
    return overlay;
  }

  function hideNoteModal() {
    var overlay = document.getElementById('note-modal');
    if (overlay) overlay.style.display = 'none';
  }

  async function openNoteEditor(verseEl) {
    var key = verseKeyOf(verseEl);
    if (!key || !window.NotesEngine) return;
    ensureNoteModal();
    var title = document.getElementById('note-modal-title');
    title.textContent = key.replace(/\|/g, ' ');
    var ta = document.getElementById('note-modal-text');
    var existing = await window.NotesEngine.getNote(key);
    ta.value = existing && existing.text ? existing.text : '';
    document.getElementById('note-modal').style.display = 'block';
    setTimeout(function() { try { ta.focus(); ta.selectionStart = ta.value.length; } catch(e) {} }, 0);

    var saveBtn = document.getElementById('note-modal-save');
    var delBtn = document.getElementById('note-modal-delete');

    saveBtn.onclick = async function() {
      await window.NotesEngine.upsertNote(key, ta.value);
      applyNoteMarker(verseEl, (ta.value || '').trim().length > 0);
      hideNoteModal();
    };
    delBtn.onclick = async function() {
      ta.value = '';
      await window.NotesEngine.deleteNote(key);
      applyNoteMarker(verseEl, false);
      hideNoteModal();
    };
  }

  async function copyVerseOnly(verseEl) {
    var text = getVerseText(verseEl);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
    } catch(e) {}
  }

  async function shareVerseOnly(verseEl) {
    var text = getVerseText(verseEl);
    try {
      var key = verseKeyOf(verseEl) || '';
      var verseNum = 0;
      if (key) {
        var ps = key.split('|');
        verseNum = ps.length >= 3 ? parseInt(ps[2], 10) || 0 : 0;
      }
      var link = swVerseDeepLink(currentChapterId, verseNum);
      if (link) text = link + '\n' + text;
      if (navigator.share) {
        await navigator.share({ text: text });
      } else {
        await copyVerseOnly(verseEl);
      }
    } catch(e) {}
  }

  function applySavedHighlights(scopeEl) {
    var map = loadHighlights();
    (scopeEl || document).querySelectorAll('.verse[data-verse-key]').forEach(function(v) {
      var key = verseKeyOf(v);
      if (key && map[key]) v.classList.add('user-highlight');
    });
  }

  async function applySavedNotes(scopeEl) {
    if (!window.NotesEngine) return;
    var verses = (scopeEl || document).querySelectorAll('.verse[data-verse-key]');
    for (var i = 0; i < verses.length; i++) {
      var v = verses[i];
      var key = verseKeyOf(v);
      if (!key) continue;
      try {
        var note = await window.NotesEngine.getNote(key);
        applyNoteMarker(v, !!(note && note.text));
      } catch(e) {}
    }
  }

  function showMenuFor(numEl, verseEl) {
    ensureMenu();
    currentVerseEl = verseEl;
    var rect = numEl.getBoundingClientRect();
    var x = Math.min(rect.left, window.innerWidth - 220);
    var y = Math.min(rect.bottom + 8, window.innerHeight - 170);
    menu.style.left = Math.max(8, x) + 'px';
    menu.style.top = Math.max(8, y) + 'px';
    menu.style.display = 'block';
  }
  function hideMenu() {
    if (!menu) return;
    menu.style.display = 'none';
    currentVerseEl = null;
  }

  document.addEventListener('click', function(e) {
    if (e.target.closest('.jst-mark')) return;
    var num = e.target.closest('.verse-num');
    if (!num) return;
    var verse = num.closest('.verse');
    if (!verse) return;
    e.preventDefault();
    e.stopPropagation();
    showMenuFor(num, verse);
  }, true);

  document.addEventListener('click', function(e) {
    if (menu && menu.style.display === 'block' && !e.target.closest('#verse-action-menu') && !e.target.closest('.verse-num')) hideMenu();
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') hideMenu();
  });

  document.addEventListener('DOMContentLoaded', function() { applySavedHighlights(document); applySavedNotes(document); });
  function _installRenderHook() {
    var orig = window._ensureChapterRendered;
    if (typeof orig !== 'function' || orig.__swHighlightsWrapped) return !!orig;
    var wrapped = function(chapId) {
      orig(chapId);
      var panel = document.getElementById('panel-' + chapId);
      if (panel) { applySavedHighlights(panel); applySavedNotes(panel); applyNameCaps(panel); }
    };
    wrapped.__swHighlightsWrapped = true;
    window._ensureChapterRendered = wrapped;
    return true;
  }
  if (!_installRenderHook()) {
    document.addEventListener('DOMContentLoaded', _installRenderHook);
  }
})();

function _swBooks() { return (window.READER && window.READER.books) || []; }
function _swBookName(b) { return (b && (b.en || b.name)) || ''; }
function _swBookLabel(b) { return (b && (b.label || b.en || b.name)) || ''; }
function _swBookIdPrefix(b) {
  if (!b) return '';
  if (b.idPrefix) return b.idPrefix;
  var p = b.prefix || '';
  return /-ch$/.test(p) ? p : (p ? p + '-ch' : '');
}

function _swMatchChapterId(chId) {
  if (!chId) return null;
  var books = _swBooks(), best = null, bestRest = null, bestLen = -1;
  for (var i = 0; i < books.length; i++) {
    var b = books[i], p = _swBookIdPrefix(b);
    if (!p || chId.indexOf(p) !== 0 || p.length <= bestLen) continue;
    var rest = chId.slice(p.length), suf = b.idSuffix || '';
    if (suf) {
      if (rest.length < suf.length || rest.slice(-suf.length) !== suf) continue;
      rest = rest.slice(0, rest.length - suf.length);
    }
    if (rest !== '' && !/^\d+$/.test(rest)) continue;
    best = b; bestRest = rest; bestLen = p.length;
  }
  if (!best) return null;
  return { book: best, chapter: bestRest === '' ? 1 : (parseInt(bestRest, 10) || 1) };
}

function getBookChapter(chId) {
  var m = _swMatchChapterId(chId);
  if (!m) return null;
  return { book: _swBookName(m.book), chapter: m.chapter, bookData: m.book };
}

function getChapterLabel(id) {
  var R = window.READER || {};
  var e = window.SW_EDITION;
  var landing = (e && window.SW_SHELF && window.SW_SHELF.length > 1 && e.home === ((window.swPagePath ? swPagePath() : window.location.pathname).split('/').pop() || '') && e.short) ||
    (R.landingTitle ? (e ? '' : 'Hebrew ') + R.landingTitle : '');
  if (!id) return landing || '';
  var front = R.frontTitles || {};
  if (front[id]) return front[id];
  if (id === 'landing') return landing || id;
  if (window.JST_REF && window.JST_REF[id]) return window.JST_REF[id];
  var m = _swMatchChapterId(id);
  if (!m) return id;
  if (m.book.soloLabel) return _swBookLabel(m.book);
  return _swBookLabel(m.book) + ' ' + m.chapter;
}

function _swEnsureBook(chapId, cb) {
  var R = window.READER || {};
  if (typeof R.ensureBook === 'function') { R.ensureBook(chapId, cb); return; }
  cb();
}

function scheduleAdjacentPrefetch() {
  if (!currentPageId || typeof _ensureChapterRendered !== 'function') return;
  var idx = fullPageOrder.indexOf(currentPageId);
  if (idx < 0) return;
  var nextId = (idx < fullPageOrder.length - 1) ? fullPageOrder[idx + 1] : null;
  var prevId = (idx > 0) ? fullPageOrder[idx - 1] : null;
  function prefetch(id) {
    if (!id || !getBookChapter(id)) return;
    _swEnsureBook(id, function () { _ensureChapterRendered(id); });
  }
  function later(fn) { if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 1500 }); else setTimeout(fn, 250); }
  later(function () {
    try { prefetch(nextId); } catch (e) {}
    later(function () { try { prefetch(prevId); } catch (e) {} });
  });
}

var _shareContent = null;
function _swShareTitle() {
  return (window.READER && window.READER.shareTitle) || document.title || '';
}

function _getHighlightedVerse() {
  var active = document.querySelector('.chapter-panel.active');
  if (!active) {
    var panels = document.querySelectorAll('.chapter-panel');
    for (var i = 0; i < panels.length; i++) {
      if (getComputedStyle(panels[i]).display !== 'none') { active = panels[i]; break; }
    }
  }
  if (!active) return null;
  var hl = active.querySelector('.verse.highlighted');
  if (!hl) return null;
  var numEl = hl.querySelector('.verse-num-arabic');
  var verseNum = numEl ? numEl.textContent : '';
  var wus = hl.querySelectorAll('.word-unit[data-wid]');
  var heb = [], eng = [];
  wus.forEach(function(wu) {
    var hw = wu.querySelector('.hw');
    var gl = wu.querySelector('.gl');
    if (hw) heb.push(hw.textContent);
    if (gl && gl.textContent.trim()) eng.push(gl.textContent.trim());
  });
  var wid = wus.length > 0 ? wus[0].getAttribute('data-wid') : '';
  var parts = wid.split('|');
  var ref = parts.length >= 3 ? parts[0] + ' ' + parts[1] + ':' + verseNum : '';
  if (window.JST_REF && window.JST_REF[window.currentChapterId]) ref = 'JST ' + window.JST_REF[window.currentChapterId] + ':' + verseNum;
  return { heb: heb.join(' '), eng: eng.join(' · '), ref: ref, num: verseNum };
}

function _getShareUrl() {
  if (window.SWRoute && SWRoute.mode === 'path') return 'https://scripturesinhebrew.com' + window.location.pathname;
  var base = window.location.href.split('#')[0];
  var hash = window.location.hash;
  return base + hash;
}

function getShareContent() {
  var url = _getShareUrl();
  var chapter = getChapterLabel(window.currentChapterId);
  var verse = _getHighlightedVerse();
  if (verse && verse.heb) {
    return {
      title: verse.ref + ' \u00b7 ' + _swShareTitle(),
      text: verse.heb + '\n' + verse.eng + '\n(' + verse.ref + ')',
      url: url
    };
  }
  return {
    title: _swShareTitle(),
    text: chapter + ' \u00b7 ' + _swShareTitle(),
    url: url
  };
}

function openSharePopup() {
  _shareContent = getShareContent();
  (function () {
    var hl = document.querySelector('.chapter-panel[style*="block"] .verse.highlighted') || document.querySelector('.verse.highlighted');
    var v = _getHighlightedVerse();
    _shareWordEls = hl ? Array.prototype.slice.call(hl.querySelectorAll('.word-unit[data-wid]')) : null;
    _shareRef = v && v.ref ? v.ref : '';
  })();
  document.getElementById('share-title').textContent =
    _shareContent.text.includes(':') ? _swT('Share verse') : _swT('Share {0}', _swRef(getChapterLabel(window.currentChapterId)));
  document.getElementById('share-preview').textContent =
    _shareContent.text.length > 120 ? _shareContent.text.substring(0, 120) + '...' : _shareContent.text;
  document.getElementById('copy-label').textContent = _swT('Copy');
  if (navigator.share) {
    document.getElementById('share-native-btn').style.display = '';
  }
  _ensurePictureButton();
  document.getElementById('share-popup').classList.add('visible');
  document.getElementById('share-overlay').classList.add('visible');
}

function closeSharePopup() {
  document.getElementById('share-popup').classList.remove('visible');
  document.getElementById('share-overlay').classList.remove('visible');
}

function shareCopyLink() {
  var c = _shareContent || getShareContent();
  var copyText = c.text + '\n' + c.url;
  navigator.clipboard.writeText(copyText).then(function() {
    document.getElementById('copy-label').textContent = _swT('Copied!');
    setTimeout(function() { document.getElementById('copy-label').textContent = _swT('Copy'); }, 2000);
  });
}

function shareToTruth() {
  var c = _shareContent || getShareContent();
  var text = c.text + '\n' + c.url;
  window.open('https://truthsocial.com/share?text=' + encodeURIComponent(text), '_blank');
  closeSharePopup();
}

function shareToFacebook() {
  var c = _shareContent || getShareContent();
  window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(c.url) + '&quote=' + encodeURIComponent(c.text), '_blank');
  closeSharePopup();
}

function shareToX() {
  var c = _shareContent || getShareContent();
  window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(c.text) + '&url=' + encodeURIComponent(c.url), '_blank');
  closeSharePopup();
}

function shareNative() {
  var c = _shareContent || getShareContent();
  navigator.share({ title: c.title, text: c.text, url: c.url }).catch(function() {});
  closeSharePopup();
}

var _shareWordEls = null, _shareRef = '';
function _ensurePictureButton() {
  var row = document.querySelector('#share-popup .share-row');
  if (!row) return;
  var b = document.getElementById('share-image-btn');
  if (!b) {
    b = document.createElement('button');
    b.className = 'share-btn';
    b.id = 'share-image-btn';
    b.type = 'button';
    b.innerHTML = '<span class="share-icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg></span> ' + _swT('Picture');
    b.addEventListener('click', shareAsPicture);
    row.insertBefore(b, row.firstChild);
  }
  b.style.display = (_shareWordEls && _shareWordEls.length) ? '' : 'none';
}
function shareAsPicture() {
  var clean = function (t) { return String(t || '').replace(/[\u2039\u203a]/g, '').replace(/\s+/g, ' ').trim(); };
  var units = (_shareWordEls || []).map(function (wu) {
    var q = function (sel) { var e = wu.querySelector(sel); return e ? clean(e.textContent) : ''; };
    return { he: q('.hw'), tl: q('.tl'), gl: q('.gl') };
  }).filter(function (u) { return u.he; }).slice(0, 80);
  if (!units.length) return;
  var ref = _shareRef || '';
  var fonts = (document.fonts && document.fonts.load)
    ? Promise.all([document.fonts.load('64px "David Libre"'), document.fonts.load('28px "David Libre"')]).catch(function () {})
    : Promise.resolve();
  fonts.then(function () {
    var W = 1080, M = 72, GAP = 34, FH = 62, FT = 26, FG = 28, ROW = Math.round(FH * 1.35 + FT * 1.5 + FG * 1.5 + 30);
    var cv = document.createElement('canvas'), cx = cv.getContext('2d');
    var font = function (px, italic) { return (italic ? 'italic ' : '') + px + 'px "David Libre", Georgia, serif'; };
    var widthOf = function (u) {
      cx.font = font(FH); var w = cx.measureText(u.he).width;
      cx.font = font(FT, true); w = Math.max(w, cx.measureText(u.tl).width);
      cx.font = font(FG); w = Math.max(w, cx.measureText(u.gl).width);
      return Math.ceil(w);
    };
    var rows = [[]], used = 0, inner = W - 2 * M;
    units.forEach(function (u) {
      u.w = Math.min(widthOf(u), inner);
      if (rows[rows.length - 1].length && used + u.w > inner) { rows.push([]); used = 0; }
      rows[rows.length - 1].push(u); used += u.w + GAP;
    });
    var HEAD = ref ? 96 : 56, FOOT = 132;
    cv.width = W; cv.height = HEAD + rows.length * ROW + 40 + FOOT;
    cx.fillStyle = '#FCFAF7'; cx.fillRect(0, 0, cv.width, cv.height);
    cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
    if (ref) {
      cx.fillStyle = '#8E6215'; cx.font = font(30);
      cx.direction = 'ltr'; cx.fillText(ref.toUpperCase().split('').join('\u200a'), W / 2, 66);
    }
    rows.forEach(function (row, ri) {
      var total = row.reduce(function (a, u) { return a + u.w; }, 0) + GAP * (row.length - 1);
      var x = W / 2 + total / 2;
      var y = HEAD + ri * ROW;
      row.forEach(function (u) {
        var c = x - u.w / 2;
        cx.direction = 'rtl'; cx.fillStyle = '#191713'; cx.font = font(FH); cx.fillText(u.he, c, y + FH);
        cx.direction = 'ltr';
        if (u.tl) { cx.fillStyle = '#6D655B'; cx.font = font(FT, true); cx.fillText(u.tl, c, y + FH * 1.35 + FT); }
        if (u.gl) { cx.fillStyle = '#554E45'; cx.font = font(FG); cx.fillText(u.gl, c, y + FH * 1.35 + FT * 1.5 + FG); }
        x -= u.w + GAP;
      });
    });
    var fy = cv.height - FOOT;
    cx.fillStyle = '#1B2A41'; cx.fillRect(0, fy, W, FOOT);
    cx.fillStyle = '#DDB768'; cx.fillRect(0, fy, W, 4);
    var bandHe = window.swShelfNameHe ? window.swShelfNameHe() : '\u05e1\u05e4\u05e8 \u05de\u05d5\u05e8\u05de\u05d5\u05df';
    var bandEn = window.SW_EDITION ? window.SW_EDITION.name : 'scripturesinhebrew.com';
    cx.fillStyle = '#F3EDE2'; cx.direction = 'rtl'; cx.font = font(46); cx.fillText(bandHe, W / 2, fy + 62);
    cx.direction = 'ltr'; cx.font = font(26); cx.fillText(bandEn, W / 2, fy + 104);
    cv.toBlob(function (blob) {
      if (!blob) return;
      var name = (ref || 'verse').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';
      var file = null;
      try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: ref }).catch(function () {});
      } else {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      }
      closeSharePopup();
    }, 'image/png');
  });
}


function _showSelToolbar() {
  var sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.toString().trim().length === 0) {
    _hideSelToolbar();
    return;
  }
  var anchor = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode);
  if (anchor && (anchor.closest('#sel-toolbar') || anchor.closest('#hl-pop') || anchor.closest('input') || anchor.closest('textarea') || anchor.closest('#search-results'))) return;

  var wus = _getSelectedWordUnits(sel);
  if (wus.length > 0) {
    _selMode = 'word';
    _selWordUnits = wus;
  } else {
    _selMode = 'text';
    _selWordUnits = [];
  }

  var range = sel.getRangeAt(0);
  var rect = range.getBoundingClientRect();

  var sp = document.getElementById('sel-subpanel');
  if (sp) sp.style.display = 'none';
  var snr = document.getElementById('sel-note-row');
  if (snr) snr.style.display = 'none';
  var hlBtn = document.getElementById('sel-btn-highlight');
  if (hlBtn) hlBtn.classList.remove('active');

  var pop = document.getElementById('hl-pop');
  if (!pop) return;
  var rowHl = document.getElementById('hl-row-hl');
  if (rowHl) rowHl.style.display = _selMode === 'word' ? 'flex' : 'none';
  var rowUl = document.getElementById('hl-row-ul');
  if (rowUl) rowUl.style.display = _selMode === 'word' ? 'flex' : 'none';
  var noteRow = document.getElementById('hl-note-row');
  if (noteRow) noteRow.style.display = 'none';
  pop.classList.add('visible');
  if (_selMode === 'word') _updateSelToolbarIndicators();
}

function _loadSelNote() {
  var ta = document.getElementById('sel-note-input');
  if (!ta) return;
  var vk = _selVerseKey();
  ta.value = vk ? (_swNotes[vk] || '') : '';
  if (vk) {
    var parts = vk.split('|');
    ta.placeholder = 'Note for ' + parts[0] + ' ' + parts[1] + ':' + parts[2] + '...';
  }
}

function selToolbarToggleColors() {
  var panel = document.getElementById('sel-subpanel');
  var btn = document.getElementById('sel-btn-highlight');
  var noteRow = document.getElementById('sel-note-row');
  if (panel.style.display === 'none' || panel.style.display === '') {
    noteRow.style.display = 'none';
    panel.style.display = 'block';
    btn.classList.add('active');
    _updateSelToolbarIndicators();
  } else {
    panel.style.display = 'none';
    btn.classList.remove('active');
  }
}

function selToolbarOpenNote() {
  var row = document.getElementById('sel-note-row');
  var panel = document.getElementById('sel-subpanel');
  if (!row || !panel) return;
  var showing = row.style.display !== 'none';
  if (showing) {
    row.style.display = 'none';
    var hlBtn = document.getElementById('sel-btn-highlight');
    if (!hlBtn || !hlBtn.classList.contains('active')) {
      panel.style.display = 'none';
    }
  } else {
    panel.style.display = 'block';
    row.style.display = 'block';
    _loadSelNote();
    var ta = document.getElementById('sel-note-input');
    if (ta) ta.focus();
  }
}

function selToolbarSaveNote() {
  var vk = _selVerseKey();
  if (!vk) return;
  var ta = document.getElementById('sel-note-input');
  if (!ta) return;
  if (ta.value.trim()) {
    _swNotes[vk] = ta.value;
  } else {
    delete _swNotes[vk];
  }
  _saveNotes();
  var noteText = ta.value.trim();
  ta.value = '';
  window.getSelection().removeAllRanges();
  _hideSelToolbar();
  if (typeof addNoteMarkers === 'function') addNoteMarkers();
  if (noteText) {
    if (typeof openNoteInXrefPanel === 'function') openNoteInXrefPanel(vk);
  }
}

function selToolbarClearAll() {
  _selWordUnits.forEach(function(wu) {
    var wid = wu.getAttribute('data-wid');
    if (wid) {
      setWordAnnotation(wid, _selTier, 'hl', null);
      setWordAnnotation(wid, _selTier, 'ul', null);
    }
  });
  window.getSelection().removeAllRanges();
  setTimeout(_hideSelToolbar, 150);
}

function selToolbarCopy() {
  var text;
  if (_selMode === 'word' && _selWordUnits.length > 0) {
    var heb = [], eng = [];
    _selWordUnits.forEach(function(wu) {
      var hw = wu.querySelector('.hw');
      var gl = wu.querySelector('.gl');
      if (hw) heb.push(hw.textContent);
      if (gl && gl.textContent.trim()) eng.push(gl.textContent.trim());
    });
    text = heb.join(' ') + '\n' + eng.join(' \u00b7 ');
  } else {
    var sel = window.getSelection();
    text = sel ? sel.toString() : '';
  }
  navigator.clipboard.writeText(text).then(function() {
    ['sel-btn-copy', 'hl-btn-copy'].forEach(function(id) {
      var btn = document.getElementById(id);
      if (btn) { btn.style.color = 'var(--here-chrome)'; setTimeout(function() { btn.style.color = ''; }, 1200); }
    });
  });
}

function selToolbarShare() {
  var shareText, ref;
  if (_selMode === 'word' && _selWordUnits.length > 0) {
    var heb = [], eng = [];
    _selWordUnits.forEach(function(wu) {
      var hw = wu.querySelector('.hw');
      var gl = wu.querySelector('.gl');
      if (hw) heb.push(hw.textContent);
      if (gl && gl.textContent.trim()) eng.push(gl.textContent.trim());
    });
    var wid = _selWordUnits[0].getAttribute('data-wid') || '';
    var parts = wid.split('|');
    ref = parts.length >= 3 ? parts[0] + ' ' + parts[1] + ':' + parts[2] : getChapterLabel(window.currentChapterId);
    shareText = heb.join(' ') + '\n' + eng.join(' · ') + '\n(' + ref + ')';
    _shareWordEls = _selWordUnits.slice(); _shareRef = ref;
  } else {
    var sel = window.getSelection();
    shareText = sel ? sel.toString() : '';
    ref = getChapterLabel(window.currentChapterId);
    _shareWordEls = null; _shareRef = '';
  }
  _shareContent = {
    title: ref + ' \u00b7 ' + _swShareTitle(),
    text: shareText,
    url: typeof _getShareUrl === 'function' ? _getShareUrl() : window.location.href
  };
  document.getElementById('share-title').textContent = _swT('Share selection');
  document.getElementById('share-preview').textContent =
    _shareContent.text.length > 120 ? _shareContent.text.substring(0, 120) + '...' : _shareContent.text;
  document.getElementById('copy-label').textContent = _swT('Copy');
  if (navigator.share) document.getElementById('share-native-btn').style.display = '';
  _ensurePictureButton();
  document.getElementById('share-popup').classList.add('visible');
  document.getElementById('share-overlay').classList.add('visible');
}

function _swNoNikkud() {
  return !!window._noNikkud ||
    !!(document.body && document.body.classList.contains('no-nikkud'));
}
function _stripNikkudDisplay(s) {
  return s.replace(/ו(ּ[\u05B0-\u05C7\u05BB]|[\u05B0-\u05C7\u05BB]ּ)/g, 'וו$1')
          .replace(/[\u0591-\u05BD\u05BF-\u05C0\u05C3-\u05C7]/g, '');
}
function _isTranslitTerm(h) {
  try {
    return !!(window.RootScorecard && window.RootScorecard.isTranslitTerm &&
              window.RootScorecard.isTranslitTerm(h));
  } catch (e) { return false; }
}

function _hwHtml(h, wid, pm) {
  var tt = _isTranslitTerm(h)
    ? '<span class="tt-mark" title="transliterated term or acronym: no Hebrew root">*</span>' : '';
  var d = _punctApply(h, pm);
  if (_swNoNikkud()) return _stripNikkudDisplay(d) + tt;
  return _swQq(d) + tt;
}
var _swPunctCache = {};
function _punctFor(pkey, i, h) {
  var T = window.SW_PUNCT, row = pkey && T && T[pkey];
  if (!row) return '';
  var m = _swPunctCache[pkey];
  if (!m) {
    m = _swPunctCache[pkey] = {};
    row.split(' ').forEach(function (x) {
      var r = /^(\d+)(?:\.(\d+))?([,.:;?!]+)(.*)$/.exec(x);
      if (r) m[r[1]] = { k: r[2], mark: r[3], chk: r[4] };
    });
  }
  var e = m[i];
  if (!e || h.replace(/[^\u05D0-\u05EA]/g, '').slice(-2) !== e.chk) return '';
  return e.k != null ? e.k + '|' + e.mark : e.mark;
}
function _punctAtSof(pm) { return /^(?:\d+\|)?[?!]+$/.test(pm || '') ? pm : ''; }
function _punctApply(h, pm) {
  if (!pm) return h;
  var bar = pm.indexOf('|');
  if (bar < 0) return h + pm;
  var parts = h.split(' '), k = +pm.slice(0, bar);
  if (k >= parts.length - 1) return h + pm.slice(bar + 1);
  parts[k] += pm.slice(bar + 1);
  return parts.join(' ');
}
function _paleoText(h) { return window.SWTranslit && SWTranslit.paleo ? SWTranslit.paleo(h) : ''; }
function _hwText(hw) {
  var t = ((hw && hw.textContent) || '').replace(/[֑-ֽ֯]/g, '');
  var u = hw && hw.closest && hw.closest('.word-unit');
  if (u && u.getAttribute('data-pm')) t = t.replace(/[,.:;?!]/g, '');
  return t;
}
function _redrawHebrewWords(root) {
  (root || document).querySelectorAll('.word-unit[data-h]').forEach(function (unit) {
    var hw = unit.querySelector('.hw');
    if (hw) hw.innerHTML = _hwHtml(unit.getAttribute('data-h'), unit.getAttribute('data-wid'), unit.getAttribute('data-pm'));
  });
}

function makeWordUnit(h, e, isSof, wid, pm) {
  if (h === '\u05C3') return '';
  h = h.replace(/\u05C3/g, '');
  var div = document.createElement('div');
  div.className = 'word-unit' + (isSof ? ' sof' : '');
  div.setAttribute('data-h', h);
  if (wid) div.setAttribute('data-wid', wid);
  if (pm) div.setAttribute('data-pm', pm);
  var gloss = augmentGlossWithPrefixes(h, e.replace(/-/g, ' '));
  var glCls = 'gl' + ((gloss && gloss.length <= 18 && gloss.split(' ').length <= 3) ? ' gl-nw' : '');
  div.innerHTML = '<span class="hw" lang="he">' + _hwHtml(h, wid, pm) + '</span>' +
                  '<span class="pl" lang="hbo-Phnx" dir="rtl">' + _paleoText(h) + '</span>' +
                  '<span class="tl"></span><span class="' + glCls + '">' + gloss + '</span>';
  div.setAttribute('tabindex', '0');
  div.setAttribute('role', 'button');
  if (window.READER && window.READER.wordUnitExtra) window.READER.wordUnitExtra(div, h);
  return div;
}


function goNext() {
  if (currentChapterId && chapterOrder.indexOf(currentChapterId) >= 0) {
    var cidx = chapterOrder.indexOf(currentChapterId);
    if (cidx >= 0 && cidx < chapterOrder.length - 1) {
      navTo(chapterOrder[cidx + 1], 'next');
    }
    return;
  }
  var idx = fullPageOrder.indexOf(currentPageId);
  if (idx >= 0 && idx < fullPageOrder.length - 1) navTo(fullPageOrder[idx + 1], 'next');
}

function goPrev() {
  if (currentChapterId && chapterOrder.indexOf(currentChapterId) >= 0) {
    var cidx = chapterOrder.indexOf(currentChapterId);
    if (cidx > 0) {
      navTo(chapterOrder[cidx - 1], 'prev');
    }
    return;
  }
  var idx = fullPageOrder.indexOf(currentPageId);
  if (idx > 0) navTo(fullPageOrder[idx - 1], 'prev');
}

function updateNavButtons() {
  var prevBtn = document.getElementById('nav-prev');
  var nextBtn = document.getElementById('nav-next');
  var label = document.getElementById('nav-label');
  var idx = fullPageOrder.indexOf(currentPageId);
  prevBtn.disabled = idx <= 0;
  nextBtn.disabled = idx >= fullPageOrder.length - 1;
  prevBtn.textContent = '\u2190';
  nextBtn.textContent = '\u2192';
  if (label) {
    if (currentChapterId) {
      var progress = (typeof getBookProgress === 'function') ? getBookProgress(currentChapterId) : null;
      if (progress) {
        var mainText = progress.bookName;
        if (progress.totalChapters > 1) mainText += ' ' + progress.chapterNum;
        label.innerHTML = _swRef(mainText) + ' \u25BE' +
          '<span id="nav-progress-text">' +
          progress.chapterNum + '/' + progress.totalChapters +
          ' \u00B7 ' + _swT('Book {0} of {1}', progress.bookIndex, progress.totalBooks) +
          '</span>';
      } else {
        label.textContent = _swRef(getChapterLabel(currentChapterId)) + ' \u25BE';
      }
    } else if (window.currentPageId && (((window.READER || {}).frontTitles || {})[window.currentPageId])) {
      label.textContent = getChapterLabel(window.currentPageId) + ' \u25BE';
    } else {
      label.textContent = (window.READER && window.READER.navLabelHe ? window.READER.navLabelHe : '') + ' \u25BE';
    }
  }
}

function closeAllPanels() {
  if (window.NavEngine) NavEngine.close();
  var sc = document.getElementById('search-container');
  if (sc && sc.classList.contains('open')) closeSearch();
  var wp = document.getElementById('word-popup');
  if (wp && wp.style.display !== 'none' && wp.style.display !== '') closePopup();
  var ap = document.getElementById('annotations-panel');
  if (ap && ap.classList.contains('open')) closeAnnotationsPanel();
  var sp = document.getElementById('share-popup');
  if (sp && sp.classList.contains('visible')) closeSharePopup();
  var gp = document.getElementById('glossary-panel');
  if (gp && gp.classList.contains('open')) closeGlossary();
  var xp = document.getElementById('xref-panel');
  if (xp && xp.classList.contains('open')) closeXrefPanel();
}

function goToGlossaryVerse(verseKey) {
  closeGlossary();
  swGoToVerseKey(verseKey);
}

function exportAnnotations() {
  var data = {
    annotations: _swAnnotations, notes: _swNotes,
    exported: new Date().toISOString(),
    reader: (window.READER && window.READER.readerName) || document.title
  };
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = ((window.READER && window.READER.vol) || 'reader') + '-annotations.json';
  a.click();
  URL.revokeObjectURL(url);
}

function copyAllNotes() {
  var keys = Object.keys(_swNotes).sort();
  var title = ((window.READER && window.READER.readerName) || 'Reader') + ' Study Notes';
  var text = title + '\n' + '='.repeat(title.length) + '\n\n';
  keys.forEach(function(key) {
    var parts = key.split('|');
    text += (parts.length >= 3 ? parts[0] + ' ' + parts[1] + ':' + parts[2] : key) + '\n';
    text += _swNotes[key] + '\n\n';
  });
  navigator.clipboard.writeText(text).then(function() {
    alert(keys.length ? 'Notes copied to clipboard!' : 'No notes yet.');
  });
}

function renderWords(words, container, verseKey, punctKey) {
  var realWords = words.filter(function(w) { return w[0] !== '\u05C3'; });
  var lastRealIdx = realWords.length - 1;
  var realCount = 0;
  var phrase = null;
  if (punctKey === undefined) punctKey = verseKey || (container && container.id ? container.id + '|1' : '');
  words.forEach(function(w, i) {
    var h = w[0], e = w[1];
    if (h === '\u05C3') return;
    var isSof = h.indexOf('\u05C3') >= 0 || (i + 1 < words.length && words[i+1][0] === '\u05C3') || (realCount === lastRealIdx);
    var isLastWord = (realCount === lastRealIdx);
    var pm = _punctFor(punctKey, i, h);
    var el = makeWordUnit(h, e, isSof, verseKey ? verseKey + '|' + realCount : '', isSof ? _punctAtSof(pm) : pm);
    var chevron = document.createElement('span');
    chevron.className = 'arr';
    chevron.setAttribute('aria-hidden', 'true');
    var sym = isLastWord ? '\u00ab' : '\u2039';
    chevron.innerHTML =  '<span class="arr-hw">\u200B</span><span class="arr-pl">\u200B</span><span class="arr-tl">' + sym + '</span><span class="arr-gl">' + sym + '</span>';
    var j = i + 1; while (j < words.length && words[j][0] === '\u05C3') j++;
    var tailNext = j < words.length && window.phraseTail && window.phraseTail(words[j][0], words[j][1]);
    if (el && (phrase || tailNext)) {
      if (!phrase) {
        phrase = document.createElement('span'); phrase.className = 'ph';
        phrase._row = document.createElement('span'); phrase._row.className = 'ph-w';
        phrase.appendChild(phrase._row);
        var own = el.querySelector('.gl'), shared = document.createElement('span');
        shared.className = (own ? own.className : 'gl') + ' ph-gl';
        shared.innerHTML = own ? own.innerHTML : '';
        shared.addEventListener('click', (function (row) { return function (ev) {
          ev.stopPropagation();
          var u = row.querySelector('.word-unit.xref-linked') || row.querySelector('.word-unit');
          if (u) u.click();
        }; })(phrase._row));
        phrase.appendChild(shared);
      }
      phrase._row.appendChild(el);
      if (tailNext) { realCount++; return; }
      if (isSof) phrase.className += ' sof';
      el = phrase; phrase = null; delete el._row;
    }
    var group = document.createElement('span');
    group.className = 'word-group' + (el && el.className.indexOf('ph') === 0 ? ' word-phrase' : '');
    if (el) group.appendChild(el);
    group.appendChild(chevron);
    appendWordGroup(container, group);
    realCount++;
  });
}

function _selRangeContainsNode(sel, node) {
  if (!sel || !sel.rangeCount || !node) return false;
  try {
    if (typeof sel.containsNode === 'function') return sel.containsNode(node, true);
  } catch (e1) {}
  try {
    var range = sel.getRangeAt(0);
    var nr = document.createRange();
    nr.selectNodeContents(node);
    return range.compareBoundaryPoints(Range.END_TO_START, nr) < 0 &&
      range.compareBoundaryPoints(Range.START_TO_END, nr) > 0;
  } catch (e2) { return false; }
}

function _getSelectedWordUnits(sel) {
  if (!sel.rangeCount) return [];
  var range = sel.getRangeAt(0);
  var tier = _detectTier(sel.anchorNode);
  if (!tier) tier = _detectTier(sel.focusNode);
  if (!tier) return [];
  _selTier = tier;
  var container = range.commonAncestorContainer;
  if (container.nodeType === 3) container = container.parentElement;
  while (container && !container.classList.contains('verse') &&
         !container.classList.contains('word-flow') &&
         !container.classList.contains('heading-flow') &&
         !container.classList.contains('chapter-panel')) {
    if (container.tagName === 'BODY') return [];
    container = container.parentElement;
  }
  if (!container) return [];
  var wordUnits = container.querySelectorAll('.word-unit[data-wid]');
  var result = [];
  wordUnits.forEach(function(wu) {
    var tierEl = wu.querySelector('.' + tier);
    if (!tierEl) return;
    if (_selRangeContainsNode(sel, tierEl)) result.push(wu);
  });
  return result;
}

function setMode(mode) {
  _keepVersePosition(function() {
    document.body.classList.remove('hide-gloss', 'english-only', 'dual-mode');
    document.querySelectorAll('.controls-bottom button:not(#btn-translit):not(#btn-nikkud)')
      .forEach(function(b) { b.classList.remove('active'); });
    if (mode === 'heb') {
      document.body.classList.add('hide-gloss');
      document.getElementById('btn-heb').classList.add('active');
    } else if (mode === 'dual') {
      document.body.classList.add('dual-mode');
      document.getElementById('btn-dual').classList.add('active');
      var R = window.READER || {};
      if (typeof R.ensureEnglishFor === 'function' && window.currentChapterId) {
        R.ensureEnglishFor(window.currentChapterId, function () { loadEnglishText(); });
      } else {
        loadEnglishText();
      }
    } else {
      document.getElementById('btn-inter').classList.add('active');
    }
  });
  try { localStorage.setItem((window.READER && window.READER.vol) + '-view-mode', mode || 'inter'); } catch(e) {}
}

function loadEnglishText() {
  var R = window.READER || {};
  var rows = window.defined_verses || window._officialVersesData;
  if (rows && rows.length) {
    var before = Object.keys(window._englishMap).length;
    rows.forEach(function (v) {
      window._englishMap[v.book + '|' + v.chapter + '|' + v.verse] = v.english;
    });
    window._englishLoaded = true;
    if (Object.keys(window._englishMap).length !== before) populateEnglishDivs();
    return;
  }
  if (R.englishDir) {
    window._englishLoaded = true;
    if (typeof window.__swEnsureEnglishRendered === 'function') {
      window.__swEnsureEnglishRendered(populateEnglishDivs);
    } else {
      populateEnglishDivs();
    }
    return;
  }
  if (window._englishLoaded) return;
  var eng = R.englishData && window[R.englishData];
  if (!eng) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadEnglishText);
    return;
  }
  eng.forEach(function (v) {
    window._englishMap[v.book + '|' + v.chapter + '|' + v.verse] = v.english;
  });
  window._englishLoaded = true;
  populateEnglishDivs();
}

function renderGlossaryList() {
  var list = document.getElementById('glossary-list');
  var searchVal = (document.getElementById('glossary-search').value || '').trim().toLowerCase();
  var activeTab = document.querySelector('.glossary-tab.active');
  var tab = activeTab ? activeTab.getAttribute('data-tab') : 'all';
  var sortVal = document.getElementById('glossary-sort-select').value;
  function searchKey(x) { return normFinals((x || '').replace(_SW_NIKKUD_ALL, '')); }
  var filtered = glossaryIndex.filter(function(e) {
    if (!searchVal && typeof glossaryExclude !== 'undefined' && glossaryExclude &&
        glossaryExclude.has(e.root)) return false;
    if (searchVal) {
      var svNorm = searchKey(searchVal);
      var rootNorm = searchKey(e.root);
      var dispNorm = searchKey(e.displayHeb);
      return rootNorm.indexOf(svNorm) === 0 || dispNorm.indexOf(svNorm) === 0 ||
        e.root.toLowerCase().indexOf(searchVal) >= 0 ||
        e.meaning.toLowerCase().indexOf(searchVal) >= 0 ||
        Object.keys(e.glosses).some(function(g) { return g.toLowerCase().indexOf(searchVal) >= 0; }) ||
        Object.keys(e.forms || {}).some(function(f) { return searchKey(f).indexOf(svNorm) === 0; });
    }
    return true;
  });
  if (searchVal) {
    var svExactNarrow = searchKey(searchVal);
    var exactHits = filtered.filter(function(e) {
      return searchKey(e.root) === svExactNarrow || searchKey(e.displayHeb) === svExactNarrow;
    });
    if (exactHits.length) filtered = exactHits;
  }
  if (sortVal === 'freq-desc') filtered.sort(function(a,b) { return b.count - a.count; });
  else if (sortVal === 'freq-asc') filtered.sort(function(a,b) { return a.count - b.count; });
  else if (sortVal === 'alpha-heb') filtered.sort(function(a,b) { return a.root.localeCompare(b.root,'he'); });
  else if (sortVal === 'alpha-eng') filtered.sort(function(a,b) { return a.meaning.localeCompare(b.meaning,'en'); });
  var html = '';
  if (tab === 'category') {
    var cats = {};
    filtered.forEach(function(e) { var c = e.category || 'Uncategorized'; if (!cats[c]) cats[c] = []; cats[c].push(e); });
    Object.keys(cats).sort().forEach(function(cat) {
      html += '<div class="glossary-category-header">' + _swT(cat) + ' (' + cats[cat].length + ')</div>';
      cats[cat].forEach(function(e) { html += renderGlossaryEntry(e); });
    });
  } else if (tab === 'frequent') {
    filtered.sort(function(a,b) { return b.count - a.count; });
    filtered.slice(0, 100).forEach(function(e) { html += renderGlossaryEntry(e); });
  } else {
    filtered.forEach(function(e) { html += renderGlossaryEntry(e); });
  }
  if (!html) html = '<div style="color:var(--ink-light);padding:20px;font-style:italic;">' + _swT('No roots found.') + '</div>';
  list.innerHTML = html;
}

window.SW_CARD_PANELS = ['xref-panel', 'glossary-panel'];
function _swInsideCardPanel(target) {
  if (!target || !target.closest) return false;
  for (var i = 0; i < window.SW_CARD_PANELS.length; i++) {
    if (target.closest('#' + window.SW_CARD_PANELS[i])) return true;
  }
  return false;
}

function renderGlossaryEntry(entry) {
  var formPairs = Object.entries(entry.forms || {}).sort(function(a, b) { return b[1] - a[1]; });
  var formsList = formPairs.map(function(pair) {
    return '<span class="glossary-form-chip" onclick="event.stopPropagation();highlightForm(\'' +
      pair[0].replace(/'/g, "\\'") + '\')">' + pair[0] + ' <small>(' + pair[1] + ')</small></span>';
  }).join('');
  var glossList = Object.entries(entry.glosses || {}).sort(function(a, b) { return b[1] - a[1]; })
    .map(function(pair) { return '"' + pair[0] + '" (' + pair[1] + 'x)'; }).join(', ');
  var refsHtml = buildVerseRefsHtml(entry.verseRefs || {});
  var rootHeb = entry.displayHeb || toSofit(entry.root);
  var rootTranslit = entry.displayTranslit || transliterateHtml(toSofit(entry.root));

  var biblHtml = '';
  if (entry.biblicalRefs && entry.biblicalRefs.length > 0) {
    biblHtml = '<div class="glossary-biblical-section"><strong>' + _swT('Tanakh Cross-References:') + '</strong>' +
      '<div class="glossary-biblical-list">';
    entry.biblicalRefs.forEach(function(br) {
      biblHtml += '<div class="glossary-biblical-ref">' +
        '<span class="glossary-biblical-ref-key">' + br.ref + '</span> ' +
        '<span class="glossary-biblical-ref-note">' + br.note + '</span></div>';
    });
    biblHtml += '</div></div>';
  }

  return '<div class="glossary-entry" onclick="toggleGlossaryEntry(this)">' +
    '<div class="glossary-entry-header">' +
      '<span class="glossary-root" data-root-key="' + entry.root + '">' + rootHeb + '</span>' +
      '<span style="font-size:0.75em;opacity:0.6;margin-left:6px;">' + rootTranslit + '</span>' +
      '<span class="glossary-count">' + entry.count + 'x</span>' +
    '</div>' +
    '<div class="glossary-meaning">' + (entry.meaning || '<em style="color:var(--ink-light)">' + _swT('(tap to expand)') + '</em>') + '</div>' +
    (entry.category !== 'Uncategorized' ? '<span class="glossary-category-badge">' + _swT(entry.category) + '</span>' : '') +
    '<div class="glossary-detail">' +
      (entry._rscChips ? '<div style="margin-bottom:6px;">' + entry._rscChips + '</div>' : '') +
      '<div><strong>' + _swT('Glosses:') + '</strong> ' + glossList + '</div>' +
      '<div style="margin-top:6px;"><strong>' + _swT('Forms') + '</strong> (' + formPairs.length + '):</div>' +
      '<div class="glossary-forms-list">' + formsList + '</div>' +
      biblHtml +
      refsHtml +
      '<button class="glossary-highlight-btn" onclick="event.stopPropagation();highlightAllForms(\'' +
        entry.root.replace(/'/g, "\\'") + '\')">' + _swT('Highlight all in text') + '</button>' +
    '</div>' +
  '</div>';
}

function buildGlossaryIndex() {
  if (glossaryIndex) return;
  if (window.RootScorecard && RootScorecard.ready()) {
    glossaryIndex = RootScorecard.glossaryEntries(null);
    if (glossaryIndex) return;
  }
  glossaryIndex = [];
  var curated = window._rootGlossaryData || {};
  var rf = window.rootFreq || {};
  for (var root in rf) {
    if (glossaryExclude.has(root)) continue;
    var rInfo = rf[root];
    var displayHeb = root, displayTranslit = '';
    var cInfo = curated[root] || {};
    if (/^H\d+$/.test(root) && window._strongsRoots && _strongsRoots[root]) {
      var sEntry = _strongsRoots[root];
      displayHeb = sEntry.w;
      displayTranslit = (typeof transliterateHtml === 'function' && sEntry.w ? transliterateHtml(sEntry.w) : '') || sEntry.x || '';
      if (!cInfo.meaning) {
        var consRoot = _stripNikkud(sEntry.w);
        cInfo = curated[consRoot] || {};
      }
    }
    var topGloss = '', topCount = 0;
    for (var g in rInfo.glosses) { if (rInfo.glosses[g] > topCount) { topCount = rInfo.glosses[g]; topGloss = g; } }
    var autoMeaning = topGloss.replace(/^(and-|the-|to-|in-|from-|as-|that-|by-|for-|with-|a-|an-)+/g,'').replace(/-/g,' ');
    glossaryIndex.push({
      root: root, displayHeb: displayHeb, displayTranslit: displayTranslit,
      meaning: cInfo.meaning || autoMeaning || '', category: cInfo.category || 'Uncategorized',
      count: rInfo.count, forms: rInfo.forms, glosses: rInfo.glosses,
      exampleVerse: rInfo.exampleVerse || '', verseRefs: rInfo.verseRefs || {}, biblicalRefs: cInfo.biblicalRefs || []
    });
  }
}

function swGoToVerseKey(verseKey) {
  var parts = String(verseKey || '').split('|');
  if (parts.length < 3) return;
  var books = _swBooks(), book = null;
  for (var i = 0; i < books.length; i++) {
    if (_swBookName(books[i]) === parts[0]) { book = books[i]; break; }
  }
  if (!book) return;
  var chId = _swBookIdPrefix(book) + parts[1] + (book.idSuffix || '');
  var href = (typeof swVerseDeepLink === 'function') ? swVerseDeepLink(chId, parts[2]) : '';
  if (typeof window.NavEngineFollow === 'function' && href) {
    window.NavEngineFollow('#' + href.split('#')[1]);
  } else {
    navTo(chId);
  }
  setTimeout(function() {
    var verse = document.querySelector('[data-verse-key="' + verseKey + '"]');
    if (verse) {
      verse.classList.add('highlighted');
      verse.scrollIntoView({ behavior: (window.swScrollBehavior || 'smooth'), block: 'center' });
    }
  }, 200);
}
function renderAnnotationsList() {
  var list = document.getElementById('ann-list') || document.getElementById('annotations-list');
  if (!list) return;
  var html = '';

  if (_currentAnnTab === 'highlights' || _currentAnnTab === 'underlines') {
    var type = _currentAnnTab === 'highlights' ? 'hl' : 'ul';
    var entries = [];
    Object.keys(_swAnnotations).forEach(function(wid) {
      var a = _annOf(wid);
      if (!a[type]) return;
      var raw = _swAnnotations[wid] || {}, tier = 'hw';
      ['hw', 'tl', 'gl'].forEach(function(t) { if (raw[t] && raw[t][type]) tier = t; });
      entries.push({ wid: wid, tier: tier, color: a[type] });
    });
    entries.sort(function(a, b) { return a.wid.localeCompare(b.wid); });
    if (entries.length === 0) {
      html = '<p class="ann-empty">No ' + _currentAnnTab + ' yet. Select text to add one.</p>';
    } else {
      var groups = {};
      entries.forEach(function(e) {
        var parts = e.wid.split('|');
        var vKey = parts.slice(0, 3).join('|');
        if (!groups[vKey]) groups[vKey] = [];
        groups[vKey].push(e);
      });
      Object.keys(groups).sort().forEach(function(vKey) {
        var parts = vKey.split('|');
        var label = parts[0] + ' ' + parts[1] + ':' + parts[2];
        html += '<div class="ann-entry">';
        html += '<div class="ann-entry-ref" onclick="closeAnnotationsPanel(); swGoToVerseKey(\'' + vKey.replace(/'/g, "\\'") + '\')">' + label + '</div>';
        html += '<div class="ann-entry-text">';
        groups[vKey].forEach(function(e) {
          html += '<span class="ann-entry-color" style="background:' + e.color + '"></span>';
          var wu = document.querySelector('.word-unit[data-wid="' + e.wid + '"]');
          var tierEl = wu ? wu.querySelector('.' + e.tier) : null;
          var wText = tierEl ? tierEl.textContent : e.wid.split('|')[3];
          var fontStyle = e.tier === 'hw' ? 'font-family:\'David Libre\',serif;direction:rtl' : 'font-family:\'David Libre\',serif';
          html += '<span style="' + fontStyle + '">' + wText + '</span> ';
        });
        html += '</div></div>';
      });
    }
  } else if (_currentAnnTab === 'notes') {
    var keys = Object.keys(_swNotes).sort();
    if (keys.length === 0) {
      html = '<p class="ann-empty">No notes yet. Use the notes tab to add verse notes.</p>';
    } else {
      keys.forEach(function(key) {
        var parts = key.split('|');
        var label = parts[0] + ' ' + parts[1] + ':' + parts[2];
        html += '<div class="ann-entry">';
        html += '<div class="ann-entry-ref" onclick="closeAnnotationsPanel(); swGoToVerseKey(\'' + key.replace(/'/g, "\\'") + '\')">' + label + '</div>';
        html += '<div class="ann-entry-text">' + (_swNotes[key] || '').substring(0, 120) + (_swNotes[key].length > 120 ? '...' : '') + '</div>';
        html += '</div>';
      });
    }
    html += '<div style="margin-top:16px;border-top:1px solid var(--rule);padding-top:12px;">';
    html += '<label style="font-size:0.85em;color:var(--ink-light);">Add note for current verse:</label>';
    html += '<select id="ann-note-verse" style="width:100%;padding:6px;margin:6px 0;border:1px solid var(--rule);border-radius:4px;background:var(--bg);color:var(--ink);font-family:\'David Libre\',serif;font-size:0.85em;">';
    var visPanel = document.querySelector('.chapter-panel[style*="block"]');
    if (visPanel) {
      visPanel.querySelectorAll('.verse[data-verse-key]').forEach(function(v) {
        var vk = v.getAttribute('data-verse-key');
        var parts = vk.split('|');
        var label = parts[0] + ' ' + parts[1] + ':' + parts[2];
        var selected = _swNotes[vk] ? ' selected' : '';
        html += '<option value="' + vk + '"' + selected + '>' + label + '</option>';
      });
    }
    html += '</select>';
    html += '<textarea id="ann-note-text" class="ann-note-textarea" placeholder="Write your note..." oninput="saveAnnotationNote()"></textarea>';
    html += '</div>';
    html += '<button class="ann-export" onclick="copyAllNotes()">Copy All Notes</button>';
    html += '<button class="ann-export" onclick="exportAnnotations()">Export Annotations (JSON)</button>';
  }

  list.innerHTML = html;

  if (_currentAnnTab === 'notes') {
    var sel = document.getElementById('ann-note-verse');
    var ta = document.getElementById('ann-note-text');
    if (sel && ta) {
      ta.value = _swNotes[sel.value] || '';
      sel.onchange = function() { ta.value = _swNotes[sel.value] || ''; };
    }
  }
}

function _swVolHref(page) {
  var self = (window.READER && window.READER.selfPage) || '';
  var inBom = self.indexOf('bom') >= 0 || (window.swPagePath ? swPagePath() : window.location.pathname).indexOf('/bom/') >= 0;
  if (inBom) return page.indexOf('bom/') === 0 ? page.replace('bom/', '') : '../' + page;
  return page;
}

function goToSearchResult(chapId, verseIdx) {
  closeSearch();
  navTo(chapId);
  setTimeout(function() {
    var panel = document.querySelector('.chapter-panel[style*="block"]');
    if (!panel) return;
    var bc = getBookChapter(chapId);
    var v = null;
    if (bc) v = panel.querySelector('[data-verse-key="' + bc.book + '|' + bc.chapter + '|' + (verseIdx + 1) + '"]');
    if (!v) v = panel.querySelectorAll('.verse')[verseIdx];
    if (!v) return;
    v.scrollIntoView({ behavior: (window.swScrollBehavior || 'smooth'), block: 'center' });
    v.classList.add('highlighted');
    var link = (typeof swVerseDeepLink === 'function') ? swVerseDeepLink(chapId, verseIdx + 1) : '';
    if (window.SWRoute && SWRoute.mode === 'path') SWRoute.stampVerse(verseIdx + 1);
    else if (link) { try { history.replaceState(null, '', link); } catch (e) {} }
    setTimeout(function() { v.classList.remove('highlighted'); }, 3000);
  }, 300);
}

function doSearch(query) {
  var results = document.getElementById('search-results');
  if (!query || query.trim().length === 0) { results.classList.remove('open'); results.innerHTML = ''; return; }
  if (window.SWSearch && window.SWSearch.needsPreload && window.SWSearch.needsPreload()) {
    results.innerHTML = '<div style="color:var(--ink-light);padding:12px;font-family:David Libre,serif;">Loading the rest of ' +
      ((window.READER && window.READER.readerName) || 'this volume') + '\u2026</div>';
    results.classList.add('open');
    window.SWSearch.preload(function () { doSearch(query); });
    return;
  }
  if (!searchIndex || !searchIndex.length) buildSearchIndex();
  var q = query.trim().toLowerCase(), qStripped = _stripNikkud(q);
  var matches = [];
  for (var i = 0; i < searchIndex.length && matches.length < 100; i++) {
    var si = searchIndex[i];
    var hebStripped = _stripNikkud(si.hebrew);
    if (window.SWSearch ? window.SWSearch.matches(si, query.trim())
        : (hebStripped.indexOf(qStripped) >= 0 || si.english.toLowerCase().indexOf(q) >= 0 || si.hebrew.indexOf(q) >= 0)) matches.push(si);
  }
  if (matches.length === 0) {
    results.innerHTML = '<div style="padding:12px;color:#888;font-family:David Libre,serif;">No results found</div>';
    results.classList.add('open'); return;
  }
  var html = '';
  matches.forEach(function(m) {
    var displayText, _rtl = true;
    if (window.SWSearch) {
      displayText = window.SWSearch.snippet(m, query.trim(), 78);
      _rtl = window.SWSearch.hasHebrew(displayText);
    } else {
      displayText = m.hebrew.length > 60 ? m.hebrew.substring(0, 60) + '\u2026' : m.hebrew;
    }
    displayText = String(displayText).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    html += '<div class="search-result" onclick="goToSearchResult(\'' + m.chapId + '\',' + m.verseIdx + ')">';
    html += '<div class="search-result-ref">' + m.ref + '</div>';
    html += '<div class="search-result-text" dir="' + (_rtl ? 'rtl' : 'ltr') + '" style="text-align:' + (_rtl ? 'right' : 'left') + ';">' + displayText + '</div></div>';
  });
  html += '<div style="padding:12px 16px;border-top:2px solid var(--rule);direction:ltr;font-family:David Libre,serif;font-size:0.85em;color:var(--ink-light);">';
  html += '<div style="font-weight:600;margin-bottom:6px;">Search other volumes:</div>';
  [{vol:'ot',name:'Old Testament',page:'ot.html'},{vol:'nt',name:'New Testament',page:'nt.html'},{vol:'bom',name:'Book of Mormon',page:'bom/bom.html'},{vol:'dc',name:'D&C',page:'dc.html'},{vol:'pgp',name:'Pearl of Great Price',page:'pgp.html'},{vol:'jst',name:'JST',page:'jst.html'}].filter(function(v) {
    return v.page !== window.READER.selfPage && (typeof window.swInEdition !== 'function' || window.swInEdition(v.vol));
  }).forEach(function(v) {
    html += '<a href="' + _swVolHref(v.page) + '?q=' + encodeURIComponent(query.trim()) + '" style="display:inline-block;margin:3px 4px;color:var(--accent);text-decoration:none;padding:4px 10px;border:1px solid var(--accent);border-radius:3px;font-size:0.9em;">' + v.name + '</a>';
  });
  html += '</div>';
  results.innerHTML = html;
  results.classList.add('open');
}

function _swScrollToVerseNum(n) {
  if (!n || n < 1) return;
  setTimeout(function() {
    var panel = document.querySelector('.chapter-panel[style*="block"]');
    if (!panel) return;
    var v = null, bc = getBookChapter((_config_currentChapterId()) || '');
    if (bc) v = panel.querySelector('[data-verse-key="' + bc.book + '|' + bc.chapter + '|' + n + '"]');
    if (!v) v = panel.querySelectorAll('.verse')[n - 1];
    if (!v) return;
    v.scrollIntoView({ behavior: (window.swScrollBehavior || 'smooth'), block: 'center' });
    v.classList.add('highlighted');
    setTimeout(function() { v.classList.remove('highlighted'); }, 3000);
  }, 350);
}
function _config_currentChapterId() {
  return window.currentChapterId || '';
}

function handleHash() {
  var raw = (window.swHash ? swHash() : window.location.hash).replace('#', '');
  if (!raw) return;
  if (raw === 'home') { history.replaceState(null, '', window.location.pathname); return; }

  var hash = raw, verseNum = 0;
  var amp = raw.split('&');
  if (amp.length > 1) {
    hash = amp[0];
    for (var i = 1; i < amp.length; i++) {
      var kv = amp[i].split('=');
      if (kv[0] === 'v') verseNum = parseInt(kv[1] || '0', 10) || 0;
    }
  }
  var colon = hash.match(/^(.+):(\d+)$/);
  if (colon) { hash = colon[1]; verseNum = parseInt(colon[2], 10) || 0; }

  function go(id) {
    window.__swNavFromHash = true;
    try { navTo(id); } finally { window.__swNavFromHash = false; }
    _swScrollToVerseNum(verseNum);
  }

  var R = window.READER || {};
  var front = R.frontTitles || {};
  if (front[hash]) { go(hash); return; }

  if (R.parseHash) {
    var custom = R.parseHash(hash);
    if (custom) { go(custom); return; }
  }

  var mapped = (typeof window.NavEngineParseHash === 'function')
    ? window.NavEngineParseHash(R.vol || '', hash) : hash;
  if (chapterOrder.indexOf(mapped) >= 0) { go(mapped); return; }
  if (chapterOrder.indexOf(hash) >= 0) { go(hash); return; }

  function bookByFriendly(name) {
    var want = String(name || '').toLowerCase().replace(/[\s_]+/g, '-').replace(/-/g, '');
    var books = _swBooks();
    for (var i = 0; i < books.length; i++) {
      var en = _swBookName(books[i]).toLowerCase().replace(/[\s_]+/g, '-').replace(/-/g, '');
      if (en === want) return books[i];
    }
    return null;
  }
  function idFor(book, ch) { return _swBookIdPrefix(book) + ch + (book.idSuffix || ''); }

  var m = hash.match(/^(.+?)[\/-](\d+)$/);
  if (m) {
    var b = bookByFriendly(m[1]);
    if (b) {
      var id = idFor(b, parseInt(m[2], 10));
      if (chapterOrder.indexOf(id) >= 0) { go(id); return; }
    }
  }
  var only = bookByFriendly(hash);
  if (only) {
    var id1 = idFor(only, 1);
    if (chapterOrder.indexOf(id1) >= 0) { go(id1); return; }
  }
}





function _keepVersePosition(apply) {
  var yRef = 4;
  var bar = document.querySelector('.sw-top-bar');
  if (bar) { var br = bar.getBoundingClientRect(); if (br.bottom > 0) yRef = br.bottom + 4; }
  var anchor = null, verses = document.querySelectorAll('.verse');
  for (var i = 0; i < verses.length; i++) {
    var r = verses[i].getBoundingClientRect();
    if (r.height > 0 && r.bottom > yRef) {
      var straddle = r.top < yRef;
      anchor = { el: verses[i], pos: straddle ? r.bottom : r.top, straddle: straddle };
      break;
    }
  }
  apply();
  if (anchor) {
    var nr = anchor.el.getBoundingClientRect();
    var np = anchor.straddle ? nr.bottom : nr.top;
    if (np !== anchor.pos) window.scrollBy(0, np - anchor.pos);
  }
}


function openGlossaryAtRoot(rootKey) {
  if (window.RootScorecard && !RootScorecard.ready()) {
    RootScorecard.ensure(function() {
      if (!RootScorecard.ready()) return;
      glossaryIndex = null;
      buildGlossaryIndex();
      if (document.getElementById('glossary-panel').classList.contains('open')) renderGlossaryList();
    });
  }
  buildGlossaryIndex();
  var searchTerm = rootKey;
  if (/^H\d+$/.test(rootKey) && window._strongsRoots && _strongsRoots[rootKey]) {
    searchTerm = _strongsRoots[rootKey].w;
  }
  document.getElementById('glossary-search').value = searchTerm;
  renderGlossaryList();
  document.getElementById('glossary-panel').classList.add('open');
  var _po = document.getElementById('panel-overlay'); if (_po) _po.classList.add('open');
  setTimeout(function() {
    var entries = document.querySelectorAll('#glossary-list .glossary-entry');
    for (var i = 0; i < entries.length; i++) {
      var rootEl = entries[i].querySelector('.glossary-root');
      if (rootEl && (rootEl.getAttribute('data-root-key') === rootKey || rootEl.textContent === rootKey)) {
        entries[i].classList.add('expanded');
        entries[i].scrollIntoView({ behavior: (window.swScrollBehavior || 'smooth'), block: 'start' });
        break;
      }
    }
  }, 100);
}


function buildVerseRefsHtml(verseRefs) {
  var keys = Object.keys(verseRefs);
  if (keys.length === 0) return '';

  var byBook = {};
  keys.forEach(function (vk) {
    var parts = vk.split('|');
    if (parts.length !== 3) return;
    if (!byBook[parts[0]]) byBook[parts[0]] = [];
    byBook[parts[0]].push({ ch: parseInt(parts[1], 10), vs: parseInt(parts[2], 10), key: vk });
  });
  for (var b in byBook) {
    byBook[b].sort(function (a, c) { return a.ch !== c.ch ? a.ch - c.ch : a.vs - c.vs; });
  }

  var canonical = ((window.READER && window.READER.books) || []).map(function (bk) { return bk.en; });
  var order = canonical.filter(function (n) { return byBook[n]; });
  var extra = Object.keys(byBook).filter(function (n) { return canonical.indexOf(n) < 0; }).sort();
  order = order.concat(extra);

  var total = keys.length;
  var INITIAL_SHOW = 20;
  var html = '<div class="glossary-refs-section"><strong>' + _swT('All References ({0} verses):', total) + '</strong>';
  var shown = 0, hidden = '', overflowing = false;

  order.forEach(function (book) {
    var refs = byBook[book];
    var bookHtml = '<div class="glossary-refs-book"><span class="glossary-refs-book-name">' +
      _swRef(book) + ':</span> ' + refs.map(function (r) {
        return '<span class="glossary-ref-link" onclick="event.stopPropagation();goToGlossaryVerse(\'' +
          r.key.replace(/'/g, "\\'") + '\')">' + r.ch + ':' + r.vs + '</span>';
      }).join(', ') + '</div>';
    shown += refs.length;
    if (!overflowing && shown <= INITIAL_SHOW) html += bookHtml;
    else { overflowing = true; hidden += bookHtml; }
  });

  if (hidden) {
    html += '<div class="glossary-refs-overflow" style="display:none;">' + hidden + '</div>';
    html += '<span class="glossary-refs-toggle" data-refs-total="' + total +
      '" onclick="event.stopPropagation();toggleRefsOverflow(this)">' +
      _swT('Show all {0} references', total) + ' ▼</span>';
  }
  return html + '</div>';
}

function toggleRefsOverflow(el) {
  var overflow = el.previousElementSibling;
  if (!overflow || !overflow.classList.contains('glossary-refs-overflow')) return;
  var showing = overflow.style.display !== 'none';
  overflow.style.display = showing ? 'none' : 'block';
  var total = el.getAttribute('data-refs-total');
  el.textContent = showing
    ? _swT('Show all {0} references', total || '') + ' ▼'
    : _swT('Hide references') + ' ▲';
}


var _verseSetLanded = {};
function renderVerseSet(verseData, containerId) {
  var landed = _verseSetLanded[containerId];
  if (landed) {
    landed.reg.verses = verseData;
    landed.pend.verseData = verseData;
    return;
  }
  var chId = containerId.replace('-verses', '').replace('-colophon', '').replace(/-app$/, '');
  var reg = { chapId: chId, verses: verseData };
  _verseRegistry.push(reg);
  var renderAt = /-colophon-verses$/.test(containerId) ? chId + '-ch1' : chId;
  var pend = { verseData: verseData, containerId: containerId, chapId: renderAt };
  _pendingRenders.push(pend);
  _verseSetLanded[containerId] = { reg: reg, pend: pend };
}


function _stripHebrewMarks(s) { return (s || '').replace(/[\u0591-\u05C7]/g, ''); }

var _SW_NIKKUD_ALL  = /[\u0591-\u05C7]/g;
var _SW_NIKKUD_KEEP = /[\u0591-\u05BD\u05BF-\u05C0\u05C3-\u05C7]/g;
function _stripNikkud(s) {
  var keep = !!(window.READER && window.READER.keepMaqqefAndSinDots);
  return (s || '').replace(keep ? _SW_NIKKUD_KEEP : _SW_NIKKUD_ALL, '');
}



var _PS119 = [
  ['א','alef'], ['ב','bet'],   ['ג','gimel'], ['ד','dalet'], ['ה','he'],
  ['ו','vav'],  ['ז','zayin'], ['ח','chet'],  ['ט','tet'],   ['י','yod'],
  ['כ','kaf'],  ['ל','lamed'], ['מ','mem'],   ['נ','nun'],   ['ס','samekh'],
  ['ע','ayin'], ['פ','pe'],    ['צ','tsadi'], ['ק','kof'],   ['ר','resh'],
  ['ש','shin'], ['ת','tav']
];

function _appendAcrosticStanza(container, chId, verseNo) {
  if (chId !== 'psa-ch119') return;
  if ((verseNo - 1) % 8 !== 0) return;
  var pair = _PS119[(verseNo - 1) / 8];
  if (!pair) return;
  var d = document.createElement('div');
  d.className = 'acrostic-stanza';
  d.setAttribute('aria-label', 'Stanza ' + pair[1]);
  var he = document.createElement('span');
  he.className = 'acrostic-letter';
  he.textContent = pair[0];
  var en = document.createElement('span');
  en.className = 'acrostic-name';
  en.textContent = pair[1];
  d.appendChild(he); d.appendChild(en);
  container.appendChild(d);
}

function _appendJstCompare(container, chId, pos) {
  var rows = window._jstCompare && window._jstCompare[chId];
  if (!rows) return;
  rows.forEach(function (r) {
    if (r.at !== pos) return;
    var p = document.createElement('p');
    p.className = 'jst-compare';
    p.appendChild(document.createTextNode(r.ref + '. Compare '));
    r.to.forEach(function (part) {
      var href = (typeof part !== 'string' && typeof window.NavEngineRefHref === 'function')
        ? window.NavEngineRefHref(part[1], part[2], part[3]) : null;
      if (!href) { p.appendChild(document.createTextNode(typeof part === 'string' ? part : part[0])); return; }
      var a = document.createElement('a');
      a.href = href;
      a.textContent = part[0];
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
        if (typeof window.NavEngineFollow === 'function' && window.NavEngineFollow(a.getAttribute('href'))) ev.preventDefault();
      });
      p.appendChild(a);
    });
    container.appendChild(p);
  });
}

function _appendJstMark(host, chapId, verseNum, wantAdded) {
  var X = window._jstCrossrefs;
  if (!X || !chapId) return;
  if (typeof window.swInEdition === 'function' && !window.swInEdition('jst')) return;
  var e = X[chapId] && X[chapId][verseNum];
  if (!e) return;
  var isAdded = !!e[2];
  if (isAdded !== !!wantAdded) return;
  var a = document.createElement('a');
  a.className = 'jst-mark' + (isAdded ? ' jst-mark--added' : '');
  a.href = 'jst.html#' + e[0] + '&v=' + e[1];
  a.textContent = isAdded ? 'JST +' : 'JST';
  a.title = isAdded
    ? 'The Joseph Smith Translation continues past this verse'
    : verseNum === 0 ? 'Joseph Smith Translation of the book\u2019s title'
    : 'Joseph Smith Translation of this verse';
  a.addEventListener('click', function (ev) {
    if (!(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) &&
        typeof window.openJstPanel === 'function' && window.openJstPanel(e[0], e[1])) {
      ev.preventDefault();
      ev.stopPropagation();
      return;
    }
    try {
      if (typeof window.NavEngineMarkReturn === 'function') window.NavEngineMarkReturn(a.getAttribute('href'));
    } catch (err) {}
  });
  host.appendChild(a);
}

function _appendJstTitleMark(chId) {
  var X = window._jstCrossrefs;
  if (!X || !X[chId] || !X[chId][0]) return;
  var label = document.querySelector('#panel-' + chId + ' .chapter-heading > .chapter-label-en');
  if (!label || label.querySelector('.jst-mark')) return;
  _appendJstMark(label, chId, 0, false);
}

function numberedRow(verseData, idx) {
  var n = 0;
  for (var i = 0; i <= idx; i++) if (verseData[i].num !== '∗') n++;
  return verseData[idx].num !== '∗' ? n : (n ? idx + 1 : 0);
}
window.numberedRow = numberedRow;

function _doRenderVerses(verseData, containerId) {
  var chId = containerId.replace('-verses', '').replace('-colophon', '');
  var container = document.getElementById(containerId);
  if (!container) return;
  var bkInfo = getBookChapter(chId);

  var isColophon = /-colophon-verses$/.test(containerId);

  var enPos = 0;
  _appendJstTitleMark(chId);
  verseData.forEach(function (v, idx) {
    var verseKey = bkInfo ? (bkInfo.book + '|' + bkInfo.chapter + '|' + (idx + 1)) : '';
    if (v.num !== '∗') enPos++;
    var enRow = (window.READER && window.READER.vol === 'jst') ? idx + 1 : numberedRow(verseData, idx);
    var enKey = (bkInfo && enRow) ? (bkInfo.book + '|' + bkInfo.chapter + '|' + enRow) : '';
    _appendAcrosticStanza(container, chId, idx + 1);
    _appendJstCompare(container, chId, idx + 1);

    var verseDiv = document.createElement('div');
    verseDiv.className = 'verse';
    if (v.num === '∗' && enPos && verseData[idx - 1].num !== '∗') verseDiv.classList.add('verse-note-start');
    if (verseKey) verseDiv.setAttribute('data-verse-key', verseKey);
    if (verseKey && enKey !== verseKey) verseDiv.setAttribute('data-ref-key', enKey);

    var numDiv = document.createElement('div');
    numDiv.className = 'verse-num';
    numDiv.textContent = (v.num === '∗' && idx > 0 && verseData[idx - 1].num === '∗') ? '' : v.num;
    var arabicNum = document.createElement('span');
    arabicNum.className = 'verse-num-arabic';
    if (v.num !== '∗' && !isColophon) {
      var shownNum = enPos;
      if (((window.READER && window.READER.vol === 'jst') || /-app-verses$/.test(containerId)) && typeof window.hebNumToArabic === 'function') {
        var ownNum = window.hebNumToArabic(v.num);
        if (ownNum > 0) shownNum = ownNum;
      }
      arabicNum.textContent = shownNum;
      verseDiv.setAttribute('role', 'group');
      verseDiv.setAttribute('aria-label', (window.SW_UI ? window.SW_UI.t('Verse') : 'Verse') + ' ' + shownNum);
    }
    numDiv.appendChild(arabicNum);
    verseDiv.appendChild(numDiv);
    _appendJstMark(numDiv, chId, idx + 1, false);

    var flowDiv = document.createElement('div');
    flowDiv.className = 'word-flow';
    renderWords(v.words, flowDiv, verseKey, verseKey || (containerId + '|' + (idx + 1)));
    verseDiv.appendChild(flowDiv);

    var engDiv = document.createElement('div');
    engDiv.className = 'verse-english';
    if (enKey) engDiv.setAttribute('data-key', enKey);
    if (v.english) engDiv.textContent = v.english;
    verseDiv.appendChild(engDiv);

    _appendJstMark(verseDiv, chId, idx + 1, true);
    container.appendChild(verseDiv);
  });
}


var _ttEl = null, _ttTick = false;

function _swFirstVerse() {
  var ps = document.querySelectorAll('.chapter-panel');
  for (var i = 0; i < ps.length; i++) {
    if (ps[i].offsetParent === null) continue;
    return ps[i].querySelector('.verse[data-verse-key]') || ps[i].querySelector('.verse');
  }
  return document.querySelector('.verse[data-verse-key]');
}
function _swToTop() {
  if (_ttEl) return _ttEl;
  var b = document.createElement('button');
  b.id = 'sw-totop';
  b.type = 'button';
  var ui = window.SW_UI;
  b.setAttribute('aria-label', ui ? ui.t('Back to top') : 'Back to top');
  b.innerHTML = '<span class="tt-arrow" aria-hidden="true">\u2191</span><span>' + (ui ? ui.t('Top') : 'Top') + '</span>';
  b.addEventListener('click', function () {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var how = reduce ? 'auto' : 'smooth';
    var v = _swFirstVerse();
    if (v) v.scrollIntoView({ behavior: how, block: 'start' });
    else window.scrollTo({ top: 0, behavior: how });
    b.classList.remove('open');
  });
  document.body.appendChild(b);
  _ttEl = b;
  return b;
}
function _swToTopSync() {
  _ttTick = false;
  var y = window.pageYOffset || document.documentElement.scrollTop || 0;
  var v = _swFirstVerse(), from = 0;
  if (v) from = v.getBoundingClientRect().top + y;
  _swToTop().classList.toggle('open', y - from > window.innerHeight * 1.5);
}
window.addEventListener('scroll', function () {
  if (_ttTick) return;
  _ttTick = true;
  requestAnimationFrame(_swToTopSync);
}, { passive: true });

function _swEscape(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function _swQq(s) {
  return _swEscape(s).replace(/([\u05D0-\u05EA][\u0591-\u05C6]*\u05C7[\u0591-\u05C6]*)/g,
                              '<span class="qq">$1</span>');
}


(function () {
  var TURN_ANIMS = { 'sw-leaf-next': 1, 'sw-leaf-prev': 1, 'sw-leaf-settle': 1 };

  function unclip(el) {
    if (el && el.classList) el.classList.remove('slide-left', 'slide-right', 'fade-in');
  }

  document.addEventListener('animationend', function (e) {
    if (!TURN_ANIMS[e.animationName]) return;
    var el = e.target;
    if (el && el.classList && el.classList.contains('chapter-panel')) unclip(el);
  }, true);

  document.addEventListener('animationstart', function (e) {
    if (!TURN_ANIMS[e.animationName]) return;
    var el = e.target;
    if (!el || !el.classList || !el.classList.contains('chapter-panel')) return;
    setTimeout(function () { unclip(el); }, 1400);
  }, true);
})();


function applyNameCaps(root) {
  var units = (root || document).querySelectorAll('.word-unit');
  for (var i = 0; i < units.length; i++) {
    var wu = units[i];
    var tlEl = wu.querySelector('.tl');
    if (!tlEl || !tlEl.textContent || !window.SWTranslit) continue;
    if (wu.getAttribute('data-named') === '1') continue;
    var ph = wu.closest ? wu.closest('.ph') : null;
    if (ph) {
      var shared = ph.querySelector('.ph-gl'), phUnits = ph.querySelectorAll('.word-unit'), k;
      if (SWTranslit.phraseNameCaps && SWTranslit.glossHasName(shared && shared.textContent)) {
        var hebs = [], lines = [], tls = [];
        for (k = 0; k < phUnits.length; k++) { var t = phUnits[k].querySelector('.tl'); tls.push(t); hebs.push(phUnits[k].getAttribute('data-h') || ''); lines.push(t ? SWTranslit.lineOf(t) : ''); }
        var caps = SWTranslit.phraseNameCaps(hebs, lines, shared.textContent);
        for (k = 0; k < phUnits.length; k++) if (tls[k] && lines[k]) SWTranslit.setLine(tls[k], lines[k], caps[k]);
      }
      for (k = 0; k < phUnits.length; k++) phUnits[k].setAttribute('data-named', '1');
      continue;
    }
    var glEl = wu.querySelector('.gl');
    if (!SWTranslit.glossHasName(glEl && glEl.textContent)) continue;
    var line = SWTranslit.lineOf(tlEl);
    SWTranslit.setLine(tlEl, line, SWTranslit.nameCapAt(wu.getAttribute('data-h') || '', line, glEl && glEl.textContent));
    wu.setAttribute('data-named', '1');
  }
}

function refreshTranslit(root) {
  if (typeof transliterate !== 'function') return;
  var units = (root || document).querySelectorAll('.word-unit[data-h]');
  for (var i = 0; i < units.length; i++) {
    var tl = units[i].querySelector('.tl');
    if (!tl || !tl.textContent) continue;
    var h = units[i].getAttribute('data-h');
    if (!/[א-ת]/.test(h)) continue;
    try { SWTranslit.setLine(tl, transliterate(h, units[i].getAttribute('data-wid'))); units[i].removeAttribute('data-named'); } catch (e) {}
  }
}
window.__swStressArrived = function () { refreshTranslit(document); applyNameCaps(document); };

(function () {
  function wrap(name) {
    var orig = window[name];
    if (typeof orig !== 'function' || orig.__swStressWrapped) return !!orig;
    var wrapped = function () {
      var r = orig.apply(this, arguments);
      setTimeout(function () { applyNameCaps(document); }, 0);
      return r;
    };
    wrapped.__swStressWrapped = true;
    window[name] = wrapped;
    return true;
  }
  function install() { ['toggleNoNikkud', 'setMode', 'toggleTranslit', 'setSize'].forEach(wrap); }
  install();
  document.addEventListener('DOMContentLoaded', install);
})();
