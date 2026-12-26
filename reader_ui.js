

var currentChapterId = null;
var currentPageId = 'landing';
var fullPageOrder = ['landing'].concat(window.READER.extraPages || []).concat(chapterOrder);


updateNavButtons();

function openShortcuts() { document.getElementById('shortcuts-overlay').classList.add('open'); }
function closeShortcuts() { document.getElementById('shortcuts-overlay').classList.remove('open'); }


document.addEventListener('keydown', function(e) {
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); openSearch(); return; }
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape') { closeAllPanels(); e.preventDefault(); return; }
  if (e.key === 'ArrowLeft') { goNext(); e.preventDefault(); }
  else if (e.key === 'ArrowRight') { goPrev(); e.preventDefault(); }
  else if (e.key === '1') { setMode('inter'); }
  else if (e.key === '2') { setMode('heb'); }
  else if (e.key === '3') { setMode('dual'); }
  else if (e.key === 'd' || e.key === 'D') { toggleDarkMode(); }
  else if (e.key === 's' || e.key === 'S') { openSearch(); }
  else if (e.key === 'g' || e.key === 'G') { openGlossary(); }
  else if (e.key === 'n' || e.key === 'N') { openAnnotationsPanel(); }
  else if (e.key === 'b' || e.key === 'B') { if (window.NavEngine) NavEngine.toggle(); }
  else if (e.key === '?') { openShortcuts(); }
});


(function() {
  var _navHist = window.navTo;
  window.navTo = function(id, slideDir) {
    var leavingId = window.currentPageId;
    var leavingVerse = 0;
    try {
      if (leavingId && leavingId !== 'landing' && leavingId !== id &&
          window.NavEngine && typeof NavEngine.currentVerseNum === 'function') {
        leavingVerse = NavEngine.currentVerseNum() || 0;
      }
    } catch (e) {}
    _navHist(id, slideDir);
    if (window.__swNavDeferred) return;
    if (window.SWRoute && SWRoute.mode === 'path') { SWRoute.entered(id, { from: !!window.__swNavFromHash, leavingId: leavingId, leavingVerse: leavingVerse }); return; }
    try {
      if (window.__swNavFromHash) return;
      if (leavingVerse) history.replaceState(null, '', '#' + leavingId + '&v=' + leavingVerse);
      if (id && id !== 'landing') history.pushState(null, '', '#' + id);
      else history.pushState(null, '', window.location.pathname);
    } catch (e) {}
  };
})();





function stripPrefixes(w) {
  w = w.replace(/^.*\u05BE/, '');
  var prefixes = [
    /^\u05D5\u05B0/, /^\u05D5\u05B7/, /^\u05D5\u05BC/, /^\u05D5\u05B8/, /^\u05D5\u05B6/,
    /^\u05D4\u05B7/, /^\u05D4\u05B8/, /^\u05D4\u05B6/,
    /^\u05D1\u05BC\u05B0/, /^\u05D1\u05BC\u05B7/, /^\u05D1\u05BC\u05B4/, /^\u05D1\u05BC\u05B8/, /^\u05D1\u05BC\u05B6/, /^\u05D1\u05B0/, /^\u05D1\u05B7/, /^\u05D1\u05B4/,
    /^\u05DC\u05B0/, /^\u05DC\u05B7/, /^\u05DC\u05B4/, /^\u05DC\u05B8/, /^\u05DC\u05B6/,
    /^\u05DE\u05B4/, /^\u05DE\u05B5/, /^\u05DE\u05B0/, /^\u05DE\u05B7/,
    /^\u05DB\u05BC\u05B0/, /^\u05DB\u05BC\u05B7/, /^\u05DB\u05B0/, /^\u05DB\u05B7/,
    /^\u05E9\u05C1\u05B6/, /^\u05E9\u05C1\u05B6/
  ];
  var stripped = w;
  for (var i = 0; i < prefixes.length; i++) {
    if (prefixes[i].test(stripped) && stripped.replace(prefixes[i], '').length >= 2) {
      stripped = stripped.replace(prefixes[i], ''); break;
    }
  }
  for (var j = 0; j < prefixes.length; j++) {
    if (prefixes[j].test(stripped) && stripped.replace(prefixes[j], '').length >= 2) {
      stripped = stripped.replace(prefixes[j], ''); break;
    }
  }
  return stripped;
}

function _stripLayersUI(w) {
  if (window.RootEngine && window.RootEngine.stripLayers) return window.RootEngine.stripLayers(w);
  var s1 = stripPrefixes(w);
  return s1 === w ? [w] : [w, s1];
}
function _strongsLayered(w) {
  if (!window._strongsLookup) return '';
  var L = _stripLayersUI(w), s = '', i;
  for (i = 0; i < L.length && !s; i++) s = _strongsLookup[L[i]] || '';
  for (i = 0; i < L.length && !s; i++) s = _strongsLookup[_stripNikkud(L[i])] || '';
  return s;
}

function normFinals(s) {
  return s.replace(/\u05DA/g,'\u05DB').replace(/\u05DD/g,'\u05DE').replace(/\u05DF/g,'\u05E0').replace(/\u05E3/g,'\u05E4').replace(/\u05E5/g,'\u05E6');
}

var sofitMap = {'\u05DB':'\u05DA','\u05DE':'\u05DD','\u05E0':'\u05DF','\u05E4':'\u05E3','\u05E6':'\u05E5'};
function toSofit(s) {
  if (!s || s.length === 0) return s;
  var last = s[s.length - 1];
  return sofitMap[last] ? s.slice(0, -1) + sofitMap[last] : s;
}
function extractRoot(cons) {
  var s = normFinals(cons);
  if (s.length <= 3) return s;
  if (s.length === 0) return cons;
  var sufs = [
    '\u05EA\u05D9\u05D4\u05DD','\u05D5\u05EA\u05D9\u05D4\u05DD','\u05D5\u05EA\u05D9\u05E0\u05D5',
    '\u05D9\u05D4\u05DD','\u05D9\u05D4\u05DF','\u05D5\u05EA\u05DD','\u05D5\u05EA\u05DF','\u05EA\u05D9\u05D5','\u05EA\u05D9\u05D4','\u05EA\u05E0\u05D5',
    '\u05DB\u05DD','\u05DB\u05DF','\u05E0\u05D5','\u05EA\u05D9','\u05EA\u05DD','\u05EA\u05DF','\u05D9\u05DD','\u05D5\u05EA','\u05D5\u05DF','\u05D9\u05DF','\u05D4\u05DD','\u05D4\u05DF',
    '\u05D4','\u05D5','\u05DD','\u05DF','\u05D9','\u05EA','\u05DB'
  ];
  var stem = s;
  for (var i = 0; i < sufs.length; i++) {
    if (stem.length > sufs[i].length + 2 && stem.endsWith(sufs[i])) { stem = stem.slice(0, -sufs[i].length); break; }
  }
  if (stem.length === 3) return stem;
  if (stem.length >= 5 && (stem.slice(0,2) === '\u05D4\u05EA' || stem.slice(0,2) === '\u05DE\u05EA')) { stem = stem.slice(2); }
  else if (stem.length >= 4 && /^[\u05D4\u05D9\u05EA\u05D0\u05E0\u05DE]/.test(stem)) { stem = stem.slice(1); }
  if (stem.length === 3) return stem;
  if (stem.length === 4 && stem[1] === stem[2]) return stem[0] + stem[1] + stem[3];
  for (var j = 0; j < sufs.length; j++) {
    if (stem.length > sufs[j].length + 2 && stem.endsWith(sufs[j])) { stem = stem.slice(0, -sufs[j].length); break; }
  }
  if (stem.length === 3) return stem;
  if (stem.length >= 4 && /^[\u05D4\u05D9\u05EA\u05D0\u05E0\u05DE]/.test(stem)) { stem = stem.slice(1); }
  if (stem.length === 3) return stem;
  if (stem.length === 4 && stem[1] === stem[2]) return stem[0] + stem[1] + stem[3];
  return stem.length > 3 ? stem.slice(0, 3) : stem;
}

var rootMap = {
  '\u05D7\u05B6\u05E1\u05B6\u05D3': '\u05D7\u05E1\u05D3', '\u05D7\u05B7\u05E1\u05B0\u05D3\u05BC\u05D5\u05B9': '\u05D7\u05E1\u05D3', '\u05D7\u05B2\u05E1\u05B8\u05D3\u05B8\u05D9\u05D5': '\u05D7\u05E1\u05D3',
  '\u05D2\u05BC\u05B8\u05D0\u05B7\u05DC': '\u05D2\u05D0\u05DC', '\u05D2\u05BC\u05B9\u05D0\u05B5\u05DC': '\u05D2\u05D0\u05DC', '\u05D2\u05BC\u05B0\u05D0\u05BB\u05DC\u05BC\u05B8\u05D4': '\u05D2\u05D0\u05DC',
  '\u05D1\u05BC\u05B0\u05E8\u05B4\u05D9\u05EA': '\u05D1\u05E8\u05EA', '\u05D4\u05B7\u05D1\u05BC\u05B0\u05E8\u05B4\u05D9\u05EA': '\u05D1\u05E8\u05EA',
  '\u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD': '\u05D0\u05DC\u05D4\u05D9\u05DD', '\u05D4\u05B8\u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD': '\u05D0\u05DC\u05D4\u05D9\u05DD',
  '\u05EA\u05BC\u05D5\u05B9\u05E8\u05B8\u05D4': '\u05EA\u05D5\u05E8', '\u05D4\u05B7\u05EA\u05BC\u05D5\u05B9\u05E8\u05B8\u05D4': '\u05EA\u05D5\u05E8', '\u05EA\u05BC\u05D5\u05B9\u05E8\u05B7\u05EA': '\u05EA\u05D5\u05E8',
  '\u05DE\u05B6\u05DC\u05B6\u05DA\u05B0': '\u05DE\u05DC\u05DB', '\u05D4\u05B7\u05DE\u05BC\u05B6\u05DC\u05B6\u05DA\u05B0': '\u05DE\u05DC\u05DB', '\u05DE\u05B0\u05DC\u05B8\u05DB\u05B4\u05D9\u05DD': '\u05DE\u05DC\u05DB',
  '\u05DE\u05B4\u05E9\u05C1\u05B0\u05E4\u05BC\u05B8\u05D8': '\u05E9\u05E4\u05D8', '\u05D4\u05B7\u05DE\u05BC\u05B4\u05E9\u05C1\u05B0\u05E4\u05BC\u05B8\u05D8': '\u05E9\u05E4\u05D8',
  '\u05E0\u05B8\u05D1\u05B4\u05D9\u05D0': '\u05E0\u05D1\u05D0', '\u05D4\u05B7\u05E0\u05BC\u05B8\u05D1\u05B4\u05D9\u05D0': '\u05E0\u05D1\u05D0', '\u05E0\u05B0\u05D1\u05B4\u05D9\u05D0\u05B4\u05D9\u05DD': '\u05E0\u05D1\u05D0',
  '\u05E9\u05C1\u05B8\u05DC\u05D5\u05B9\u05DD': '\u05E9\u05DC\u05DD', '\u05D4\u05B7\u05E9\u05C1\u05BC\u05B8\u05DC\u05D5\u05B9\u05DD': '\u05E9\u05DC\u05DD',
  '\u05DE\u05B8\u05E9\u05C1\u05B4\u05D9\u05D7\u05B7': '\u05DE\u05E9\u05D7', '\u05D4\u05B7\u05DE\u05BC\u05B8\u05E9\u05C1\u05B4\u05D9\u05D7\u05B7': '\u05DE\u05E9\u05D7',
  '\u05E2\u05D5\u05B9\u05DC\u05B8\u05DD': '\u05E2\u05DC\u05DD', '\u05DC\u05B0\u05E2\u05D5\u05B9\u05DC\u05B8\u05DD': '\u05E2\u05DC\u05DD',
  '\u05D9\u05B0\u05E8\u05D5\u05BC\u05E9\u05C1\u05B8\u05DC\u05B7\u05D9\u05B4\u05DD': '\u05D9\u05E8\u05E9\u05DC\u05DD',
  '\u05D3\u05BC\u05B8\u05D5\u05B4\u05D3': '\u05D3\u05D5\u05D3', '\u05DC\u05B0\u05D3\u05B8\u05D5\u05B4\u05D3': '\u05D3\u05D5\u05D3',
  '\u05D9\u05B4\u05E9\u05C2\u05B0\u05E8\u05B8\u05D0\u05B5\u05DC': '\u05D9\u05E9\u05E8\u05D0\u05DC'
};

function getRoot(hw) {
  if (window.RootEngine && window.RootEngine.getRoot) return window.RootEngine.getRoot(hw);
  if (window._strongsLookup && window._strongsRoots) {
    var sNum = _strongsLayered(hw);
    if (sNum && _strongsRoots[sNum]) {
      var entry = _strongsRoots[sNum];
      return sNum;
    }
  }
  if (rootMap[hw]) return rootMap[hw];
  var stripped2 = stripPrefixes(hw);
  if (rootMap[stripped2]) return rootMap[stripped2];
  return extractRoot(_stripNikkud(stripped2));
}

var rootFreq = {};
var wordToRoot = {};
var wordFreq = {};
for (var ri = 0; ri < _verseRegistry.length; ri++) {
  var reg = _verseRegistry[ri];
  var bk = getBookChapter(reg.chapId);
  for (var vi = 0; vi < reg.verses.length; vi++) {
    var vWords = reg.verses[vi].words;
    var vk = bk ? (bk.book + '|' + bk.chapter + '|' + (vi + 1)) : '';
    for (var wi = 0; wi < vWords.length; wi++) {
      var h = vWords[wi][0], g = vWords[wi][1].replace(/-/g, ' ');
      if (h === '\u05C3' || !g.trim()) continue;
      var root = getRoot(h);
      wordToRoot[h] = root;
      if (!rootFreq[root]) rootFreq[root] = { count: 0, glosses: {}, forms: {}, exampleVerse: '', verseRefs: {} };
      rootFreq[root].count++;
      rootFreq[root].glosses[g] = (rootFreq[root].glosses[g] || 0) + 1;
      rootFreq[root].forms[h] = (rootFreq[root].forms[h] || 0) + 1;
      if (vk) { rootFreq[root].verseRefs[vk] = (rootFreq[root].verseRefs[vk] || 0) + 1; if (!rootFreq[root].exampleVerse) rootFreq[root].exampleVerse = vk; }
      if (!wordFreq[h]) wordFreq[h] = { count: 0, glosses: {} };
      wordFreq[h].count++;
      wordFreq[h].glosses[g] = (wordFreq[h].glosses[g] || 0) + 1;
    }
  }
}

(function() {
  var popup = document.getElementById('word-popup');
  var popupHw = document.getElementById('popup-hw');
  var popupGl = document.getElementById('popup-gl');
  var popupDetail = document.getElementById('popup-detail');
  var popupStrong = document.getElementById('popup-strong');

  document.addEventListener('click', function(e) {
    if (e.target.closest('#sel-toolbar')) return;
    if (e.target.closest('#word-popup')) return;
    if (_swInsideCardPanel(e.target)) return;
    var wu = e.target.closest('.word-unit');
    if (!wu) { closePopup(); return; }
    if (e.target.closest('.verse-num')) return;
    if ('ontouchstart' in window && window.__readerTouchBurstLen && window.__readerTouchBurstLen() >= 2) {
      window.__readerTouchBurstClear();
      return;
    }
    var hw = wu.querySelector('.hw'), gl = wu.querySelector('.gl');
    if (!hw || !gl) return;
    window._popupWordUnit = wu;
    var hText = _hwText(hw), gText = gl.textContent;
    hText = hText.replace(/^[\s.,;:?!()]+|[\s.,;:?!()]+$/g, '');
    var _ttTerm = !!(window.RootScorecard && RootScorecard.translitTermParts && RootScorecard.translitTermParts(hText).all);
    popupHw.textContent = hText;
    var _wtl = wu.querySelector('.tl');
    document.getElementById('popup-translit').innerHTML = (_wtl && _wtl.innerHTML) || transliterateHtml(hText, wu.getAttribute('data-wid'));
    popupGl.textContent = gText;

    var strongsNum = _ttTerm ? '' : _strongsLayered(hText);
    if (strongsNum && window.RootScorecard) {
      popupStrong.style.display = 'none';
    } else if (strongsNum) {
      var sEntry = window._strongsRoots && window._strongsRoots[strongsNum];
      var gEntry = window._rootGlossaryData && window._rootGlossaryData[strongsNum];
      var sDef = (gEntry && gEntry.meaning) || (sEntry && sEntry.g) || '';
      popupStrong.innerHTML = "Strong\u2019s: <span class='popup-strong-link' role='button' tabindex='0' data-strongs='" + strongsNum + "'>" + strongsNum + "</span>" +
        (sDef ? " <span style=\"font-style:italic;opacity:0.8;\">\u00b7 " + sDef + "</span>" : "");
      popupStrong.style.display = '';
    } else {
      popupStrong.style.display = 'none';
    }

    var root = _ttTerm ? '' : (wordToRoot[hText] || getRoot(hText));
    var rInfo = _ttTerm ? null : rootFreq[root];
    var lemmaLine = '';
    if (window.getLemmaStrongs && window._strongsRoots) {
      var lemNum = getLemmaStrongs(hText);
      if (lemNum && lemNum !== root && _strongsRoots[lemNum]) {
        var lemE = _strongsRoots[lemNum];
        lemmaLine = 'Word: <span style="font-family:David Libre,serif">' + (lemE.w || '') + '</span>' +
          (lemE.x ? ' <span style="font-size:0.85em;opacity:0.7;">(' + ((typeof transliterateHtml === 'function' && lemE.w ? transliterateHtml(lemE.w) : '') || lemE.x) + ')</span>' : '') +
          (lemE.g ? ' \u00b7 ' + lemE.g : '') + '<br>';
      }
    }
    var sInfo = wordFreq[hText];
    var detailHtml = '';
detailHtml += '<div class="rsc-slot">';
    if (rInfo) {
      var verseCount = rInfo.verseRefs ? Object.keys(rInfo.verseRefs).length : 0;
      var rootDisplay = '', rootMeaning = '';
      var isStrongsRoot = /^H\d+$/.test(root) && window._strongsRoots;
      if (isStrongsRoot) {
        var rootEntry = _strongsRoots[root];
        if (rootEntry) {
          rootDisplay = '<span style="font-family:David Libre,serif">' + rootEntry.w + '</span> <span style="font-size:0.85em;opacity:0.7;">(' + ((typeof transliterateHtml === 'function' && rootEntry.w ? transliterateHtml(rootEntry.w) : '') || rootEntry.x) + ')</span>';
          var strongsGloss = rootEntry.g || '';
          if (!rootMeaning) {
            var consRoot = _stripNikkud(rootEntry.w);
            var curatedRoot = (window._rootGlossaryData || {})[consRoot] || {};
            rootMeaning = curatedRoot.meaning || '';
          }
        }
      } else {
        rootDisplay = '(<span style="font-family:David Libre,serif">' + toSofit(root) + '</span>) <span style="font-size:0.85em;opacity:0.7;">' + transliterateHtml(toSofit(root)) + '</span>';
        var curatedRoot = (window._rootGlossaryData || {})[root] || {};
        rootMeaning = curatedRoot.meaning || '';
      }
      if (!rootMeaning) {
        var glossPairs = Object.entries(rInfo.glosses).sort(function(a,b) { return b[1]-a[1]; });
        var seen = {}, meanings = [];
        glossPairs.forEach(function(pair) {
          var m = pair[0].replace(/^(and-|the-|to-|in-|from-|as-|that-|by-|for-|with-|a-|an-|his-|her-|their-|my-|our-|your-|its-)+/g,'').replace(/-/g,' ').trim();
          if (m && !seen[m] && m.length > 1) { seen[m] = true; meanings.push(m); }
        });
        rootMeaning = meanings.slice(0, 4).join(', ');
      }
      if (!rootMeaning && typeof strongsGloss === 'string') rootMeaning = strongsGloss;
      detailHtml += lemmaLine + '<span style="cursor:pointer;text-decoration:none;color:var(--tap-blue,var(--here));" onclick="event.stopPropagation();openGlossaryAtRoot(\'' + root.replace(/'/g,"\\'") + '\')">Root ' + rootDisplay + '</span>: ' + rInfo.count + ' uses in ' + verseCount + ' verses';
      if (rootMeaning) detailHtml += '<br><span style="font-style:italic;color:var(--ink-light);font-size:0.9em;">' + rootMeaning + '</span>';
      var formKeys = Object.keys(rInfo.forms);
      if (formKeys.length > 1) {
        var sortedForms = Object.entries(rInfo.forms).sort(function(a,b) { return b[1]-a[1]; });
        detailHtml += '<br><span>Forms:</span> ' + sortedForms.slice(0, 5).map(function(pair) {
          return '<span style="font-family:David Libre,serif">' + pair[0] + '</span> (' + pair[1] + 'x)';
        }).join(', ');
      }
      detailHtml += '<br><span style="cursor:pointer;color:var(--accent);text-decoration:underline;font-size:0.9em;" onclick="event.stopPropagation();closePopup();openRootXrefPanel(\'' + root.replace(/'/g,"\\'") + '\')">View all references \u2192</span>';
    } else if (_ttTerm) {
      detailHtml += RootScorecard.ttNoteHtml(hText);
    } else {
      if (sInfo) detailHtml += '<span>Occurrences:</span> ' + sInfo.count;
      else detailHtml += '<span style="font-style:italic;color:var(--ink-2);font-size:0.9em;">Not in the verse text: chapter summary only</span>';
    }
    if (sInfo && Object.keys(sInfo.glosses).length > 1) {
      var sorted = Object.entries(sInfo.glosses).sort(function(a,b) { return b[1]-a[1]; });
      detailHtml += '<br><span>Also glossed:</span> ' + sorted.slice(0, 4).map(function(pair) { return '"' + pair[0] + '" (' + pair[1] + 'x)'; }).join(', ');
    }
detailHtml += '</div>';
    var directXref = wu.getAttribute('data-xref-ref');
    var directXrefKey = wu.getAttribute('data-xref-key');
    var rootXrefs = window._rootXrefs && window._rootXrefs[root];
    detailHtml += window.SWXref.studyLinksHtml({
      directCount: directXref ? ((JSON.parse(directXref).refs || []).length) : 0,
      rootCount:   !rootXrefs ? 0
        : (typeof window.CrossrefsRootRefCount === 'function'
            ? window.CrossrefsRootRefCount(root) : rootXrefs.length)
    });
    popupDetail.innerHTML = detailHtml;

    if (window.RootScorecard) RootScorecard.fill(popupDetail.querySelector('.rsc-slot'), (wu.getAttribute && wu.getAttribute('data-h')) || hText, gText);
    var directLink = popupDetail.querySelector('.popup-xref-direct');
    if (directLink && directXref) {
      directLink.addEventListener('click', function(ev) {
        ev.stopPropagation();
        openXrefPanel(JSON.parse(wu.getAttribute('data-xref-ref')), wu.getAttribute('data-xref-key'), (window.getLemmaStrongs && getLemmaStrongs(hText)) || root);
      });
    }
    var sLink = popupStrong && popupStrong.querySelector('.popup-strong-link');
    if (sLink && typeof window.openGlossaryAtRoot === 'function') {
      sLink.addEventListener('click', function (ev) {
        ev.stopPropagation();
        window.openGlossaryAtRoot(sLink.getAttribute('data-strongs') || '');
      });
    }
    var xrefLink = popupDetail.querySelector('.popup-xref-link');
    if (xrefLink) {
      xrefLink.addEventListener('click', function(ev) {
        ev.stopPropagation();
        openRootXrefPanel(root);
      });
    }

    popup.style.display = 'block';
    popup.style.left = '50%';
    popup.style.top = '50%';
    popup.style.transform = 'translate(-50%, -50%)';
    popup.style.maxWidth = 'min(460px, 92vw)';
    popup.style.maxHeight = '78vh';
    popup.style.overflowY = 'auto';
    popup.style.webkitOverflowScrolling = 'touch';
  });
})();


document.addEventListener(
  'pointerdown',
  function (e) {
    var wp = document.getElementById('word-popup');
    if (!wp || wp.style.display !== 'block') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('#word-popup')) return;
    if (e.target.closest('#sel-toolbar')) return;
    if (e.target.closest('.word-unit')) return;
    if (_swInsideCardPanel(e.target)) return;
    closePopup();
  },
  true
);

var _swAnnotations = {};
try { _swAnnotations = JSON.parse(localStorage.getItem(window.READER.vol + '-annotations') || '{}'); } catch(e) {}
var _swNotes = {};
try { _swNotes = JSON.parse(localStorage.getItem(window.READER.vol + '-notes') || '{}'); } catch(e) {}




var _currentAnnTab = 'highlights';


var _selWordUnits = [];
var _selTier = '';
var _selMode = '';
var SW_SEL_TB_LS = 'sw-hide-sel-toolbar';


var _selToolbarLastInteract = 0;
document.addEventListener('mouseup', function(e) { if (!e.target.closest('#sel-toolbar') && !e.target.closest('#hl-pop')) setTimeout(_showSelToolbar, 10); });
document.addEventListener('touchend', function(e) { if (!e.target.closest('#sel-toolbar') && !e.target.closest('#hl-pop')) setTimeout(_showSelToolbar, 300); });
document.addEventListener('mousedown', function(e) {
  if (e.target.closest('#sel-toolbar') || e.target.closest('#hl-pop')) { _selToolbarLastInteract = Date.now(); return; }
  if (_isSelReadingSurface(e.target)) return;
  _hideSelToolbar();
});
document.addEventListener('touchstart', function(e) {
  if (e.target.closest('#sel-toolbar') || e.target.closest('#hl-pop')) { _selToolbarLastInteract = Date.now(); return; }
  if (e.touches && e.touches.length > 1) return;
  if (_isSelReadingSurface(e.target)) return;
  _hideSelToolbar();
});
document.addEventListener('selectionchange', function() {
  if (Date.now() - _selToolbarLastInteract < 500) return;
  var nr = document.getElementById('hl-note-row');
  if (nr && nr.style.display !== 'none') return;
  var sel = window.getSelection();
  if (sel && !sel.isCollapsed && sel.toString().trim()) return;
  var pop = document.getElementById('hl-pop');
  var tb = document.getElementById('sel-toolbar');
  if ((pop && pop.classList.contains('visible')) || (tb && tb.classList.contains('visible'))) _hideSelToolbar();
});

initFloatingSelToolbarPref();

var _shareVerseKey = '';


var glossaryIndex = null;
var glossaryExclude = new Set(['', ' ']);


function findBookByName(name) {
  for (var i = 0; i < BOOKS.length; i++) { if (BOOKS[i].en === name) return BOOKS[i]; }
  return null;
}


(function() {
  var gd;
  document.getElementById('glossary-search').addEventListener('input', function() { clearTimeout(gd); gd = setTimeout(renderGlossaryList, 200); });
})();

var _origEnsureRendered = _ensureChapterRendered;
function _injectChapterHeading(chapId) {
  try {
    if (window[window.READER.headingsEn] !== undefined && typeof getBookChapter === 'function') {
      var bc = getBookChapter(chapId);
      var key = window.READER.headingKey
        ? window.READER.headingKey(chapId, bc)
        : (bc && bc.book && bc.chapter ? bc.book + ' ' + bc.chapter : null);
      if (key) {
        var text = window[window.READER.headingsEn][key];
        if (text) {
          var headingEl = document.querySelector('#panel-' + chapId + ' .chapter-heading');
          if (headingEl && !headingEl.querySelector('.chapter-summary-en')) {
            var p = document.createElement('div');
            p.className = 'chapter-summary-en';
            p.textContent = text;
            headingEl.appendChild(p);
          }
        }
        var ht = (window[window.READER.headingsHe] !== undefined) ? window[window.READER.headingsHe][key] : '';
        if (ht) {
          var headingEl2 = document.querySelector('#panel-' + chapId + ' .chapter-heading');
          if (headingEl2 && !headingEl2.querySelector('.chapter-summary-he')) {
            var ph = document.createElement('div');
            ph.className = 'chapter-summary-he';
            ph.setAttribute('dir', 'rtl');
            var phText = ht;
            var _hbc = (typeof getBookChapter === 'function') ? getBookChapter(chapId) : null;
            var _hwid = _hbc ? (_hbc.book + '|' + _hbc.chapter + '|heading') : '';
            if (window[window.READER.headingWords] !== undefined && window[window.READER.headingWords][key]) {
              phText = window[window.READER.headingWords][key].map(function(pr, pi){ return _punctApply(pr[0], _punctFor(_hwid, pi, pr[0])); }).join(' ').replace(/ \u05C3/g, '\u05C3');
            }
            ph.setAttribute('data-heb', phText);
            ph.textContent = window._noNikkud ? _stripNikkudDisplay(phText) : phText;
            headingEl2.appendChild(ph);
            if (window[window.READER.headingWords] !== undefined && window[window.READER.headingWords][key] && !headingEl2.querySelector('.heading-flow')) {
              var hf = document.createElement('div');
              hf.className = 'heading-flow';
              hf.setAttribute('dir', 'rtl');
              var hws = window[window.READER.headingWords][key];
              var _hIdx = 0;
              for (var hi = 0; hi < hws.length; hi++) {
                var hh = hws[hi][0], hg = hws[hi][1] || '';
                if (hh === '\u2014' || hh === '\u2013' || hh === '-') {
                  var dash = document.createElement('span');
                  dash.className = 'heading-dash'; dash.textContent = '\u2014';
                  hf.appendChild(dash); continue;
                }
                if (hh === '\u05C3') {
                  var lastGrp = hf.lastElementChild;
                  var lastWu = lastGrp && lastGrp.querySelector ? lastGrp.querySelector('.word-unit') : null;
                  if (lastWu) lastWu.classList.add('sof');
                  continue;
                }
                var wu = makeWordUnit(hh, hg, false, '', _punctFor(_hwid, hi, hh));
                if (wu) {
                  if (_hwid) wu.setAttribute('data-wid', _hwid + '|' + (_hIdx++));
                  if (!/[\u05D0-\u05EA]/.test(hh)) { wu.style.direction = 'ltr'; wu.style.unicodeBidi = 'isolate'; var hwSpan = wu.querySelector('.hw'); if (hwSpan) { hwSpan.style.direction = 'ltr'; hwSpan.style.unicodeBidi = 'isolate'; } }
                  var tls = wu.querySelector('.tl');
                  if (tls && typeof transliterate === 'function' && /[\u05D0-\u05EA]/.test(hh)) { try { SWTranslit.setLine(tls, transliterate(hh, wu.getAttribute('data-wid'))); } catch(eT) {} }
                  var hgrp = document.createElement('span');
                  hgrp.className = 'word-group';
                  hgrp.appendChild(wu);
                  var harr = document.createElement('span');
                  harr.className = 'arr';
                  harr.innerHTML = '<span class="arr-hw">\u200B</span><span class="arr-tl">\u2039</span><span class="arr-gl">\u2039</span>';
                  harr.setAttribute('aria-hidden', 'true');
                  hgrp.appendChild(harr);
                  appendWordGroup(hf, hgrp);
                }
              }
              var lastA = hf.lastElementChild ? hf.lastElementChild.querySelector('.arr') : null;
              if (lastA) { var lt=lastA.querySelector('.arr-tl'), lg=lastA.querySelector('.arr-gl'); if(lt)lt.textContent='\u00ab'; if(lg)lg.textContent='\u00ab'; }
              headingEl2.appendChild(hf);
            }
          }
        }
      }
    }
  } catch(e) {}
}

_ensureChapterRendered = function(chapId) {
  _origEnsureRendered(chapId);
  setTimeout(applyAllAnnotations, 50);
  if (typeof window.__swCrossrefsForChapter === 'function') {
    setTimeout(function() { window.__swCrossrefsForChapter(chapId); }, 100);
  }
  if (window._crossrefsLoaded && typeof addCrossRefMarkers === 'function') setTimeout(addCrossRefMarkers, 100);
  _injectChapterHeading(chapId);
};


(function migrateLegacyThemeKey() {
  try {
    var k = window.READER.vol + '-dark-mode';
    if (localStorage.getItem(k) === '1' && !localStorage.getItem('sw-theme-mode')) {
      localStorage.setItem('sw-theme-mode', 'dark');
      localStorage.setItem('sw-dark', '1');
    }
    localStorage.removeItem(k);
  } catch (e) {}
})();

var searchIndex = null;


(function() {
  var debounce;
  document.addEventListener('input', function(e) {
    if (e.target.id !== 'search-input') return;
    clearTimeout(debounce);
    debounce = setTimeout(function() { doSearch(e.target.value); }, 200);
  });
})();


window.addEventListener('scroll', function() {
  var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  var pct = docHeight > 0 ? (scrollTop / docHeight * 100) : 0;
  document.getElementById('reading-progress').style.width = pct + '%';
});

(function() {
  var bookNameMap = {};
  BOOKS.forEach(function(b) {
    bookNameMap[b.en.toLowerCase()] = b.prefix;
    bookNameMap[b.prefix] = b.prefix;
  });
  var _al = window.READER.bookAliases || {};
  for (var _k in _al) bookNameMap[_k] = _al[_k];

  function _initialRoute() {
    var bootHash = '';
    try { bootHash = decodeURIComponent((window.swHash ? swHash() : window.location.hash)); } catch (e) { bootHash = (window.swHash ? swHash() : window.location.hash); }
    var deepVerse = (bootHash.match(/(?:&v=|:)(\d+)/) || [])[1] || 0;
    handleHash();
    var userMoved = false, mark = function() { userMoved = true; };
    ['wheel', 'touchstart', 'keydown'].forEach(function(ev) {
      window.addEventListener(ev, mark, { passive: true, once: true });
    });
    var settle = function() { if (!userMoved && !deepVerse && typeof window._restoreReadPos === 'function') window._restoreReadPos(); };
    setTimeout(settle, 700);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function() { setTimeout(settle, 120); });
    window.addEventListener('load', function() { setTimeout(settle, 400); });
    var html = document.documentElement;
    if (html.classList.contains('sw-boot')) {
      var t0 = Date.now(), revealed = false;
      var reveal = function() {
        if (revealed) return;
        revealed = true;
        try {
          var panel = document.querySelector('.chapter-panel[style*="block"]');
          var v = deepVerse && panel && panel.querySelectorAll('.verse')[parseInt(deepVerse, 10) - 1];
          if (v) v.scrollIntoView({ block: 'center', behavior: 'instant' });
          else settle();
          if (panel) panel.classList.add('fade-in');
        } catch (e) {}
        html.classList.remove('sw-boot');
      };
      (function tick() {
        var navDone = (window.__swNavCount || 0) > 0;
        var shellIn = !document.documentElement.classList.contains('sw-shell-pending');
        var fontsIn = true;
        try {
          if (document.fonts) {
            fontsIn = ['400', '500', '700'].every(function(w) {
              var f = w + ' 16px "David Libre"';
              document.fonts.load(f, '\u05d0a');
              return document.fonts.check(f, '\u05d0') && document.fonts.check(f, 'a');
            }) && document.fonts.status === 'loaded';
          }
        } catch (e) {}
        if ((navDone && shellIn && fontsIn) || Date.now() - t0 > 2500) reveal(); else setTimeout(tick, 40);
      })();
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _initialRoute);
  } else {
    _initialRoute();
  }
  window.addEventListener('hashchange', handleHash);
})();

(function() {
  var params = new URLSearchParams(window.location.search);
  var q = params.get('q') || (window.SWRoute && SWRoute.query ? SWRoute.query() : '');
  if (q) {
    setTimeout(function() {
      openSearch();
      document.getElementById('search-input').value = q;
      buildSearchIndex();
      doSearch(q);
      if (!(window.SWRoute && SWRoute.mode === 'path')) history.replaceState(null, '', window.location.pathname + window.location.hash);
    }, 800);
  }
})();

