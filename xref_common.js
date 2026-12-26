(function() {
  'use strict';

  function simpleStem(w) {
    w = String(w || '').toLowerCase().replace(/[^a-z]/g, '');
    if (w.endsWith('ing')) w = w.slice(0, -3);
    else if (w.endsWith('ness')) w = w.slice(0, -4);
    else if (w.endsWith('tion')) w = w.slice(0, -4);
    else if (w.endsWith('ed') && w.length > 4) w = w.slice(0, -2);
    else if (w.endsWith('ly') && w.length > 4) w = w.slice(0, -2);
    else if (w.endsWith('er') && w.length > 4) w = w.slice(0, -2);
    else if (w.endsWith('es') && w.length > 4) w = w.slice(0, -2);
    else if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) w = w.slice(0, -1);
    return w;
  }

  var BOOK_ABBREV = {
    'Gen.': 'Genesis', 'Ex.': 'Exodus', 'Lev.': 'Leviticus', 'Num.': 'Numbers',
    'Deut.': 'Deuteronomy', 'Josh.': 'Joshua', 'Judg.': 'Judges', 'Ruth': 'Ruth',
    '1 Sam.': '1 Samuel', '2 Sam.': '2 Samuel', '1 Kgs.': '1 Kings', '2 Kgs.': '2 Kings',
    '1 Chr.': '1 Chronicles', '2 Chr.': '2 Chronicles', 'Ezra': 'Ezra', 'Neh.': 'Nehemiah',
    'Esth.': 'Esther', 'Job': 'Job', 'Ps.': 'Psalms', 'Prov.': 'Proverbs',
    'Eccl.': 'Ecclesiastes', 'Song': 'Song of Songs', 'Isa.': 'Isaiah', 'Jer.': 'Jeremiah',
    'Lam.': 'Lamentations', 'Ezek.': 'Ezekiel', 'Dan.': 'Daniel', 'Hosea': 'Hosea',
    'Joel': 'Joel', 'Amos': 'Amos', 'Obad.': 'Obadiah', 'Jonah': 'Jonah',
    'Micah': 'Micah', 'Nahum': 'Nahum', 'Hab.': 'Habakkuk', 'Zeph.': 'Zephaniah',
    'Hag.': 'Haggai', 'Zech.': 'Zechariah', 'Mal.': 'Malachi', 'Matt.': 'Matthew',
    'Mark': 'Mark', 'Luke': 'Luke', 'John': 'John', 'Acts': 'Acts',
    'Rom.': 'Romans', '1 Cor.': '1 Corinthians', '2 Cor.': '2 Corinthians', 'Gal.': 'Galatians',
    'Eph.': 'Ephesians', 'Philip.': 'Philippians', 'Col.': 'Colossians', '1 Thes.': '1 Thessalonians',
    '2 Thes.': '2 Thessalonians', '1 Tim.': '1 Timothy', '2 Tim.': '2 Timothy', 'Titus': 'Titus',
    'Philem.': 'Philemon', 'Heb.': 'Hebrews', 'James': 'James', '1 Pet.': '1 Peter',
    '2 Pet.': '2 Peter', '1 Jn.': '1 John', '2 Jn.': '2 John', '3 Jn.': '3 John',
    'Jude': 'Jude', 'Rev.': 'Revelation', 'D&C': 'D&C', 'Moses': 'Moses',
    'Abr.': 'Abraham', 'JS—H': 'JS-H', 'JS—M': 'JS-M', 'A of F': 'A-of-F'
  };
  var BOM_BOOK_ABBREV = {
    '1 Ne.': '1 Nephi', '2 Ne.': '2 Nephi', 'Jacob': 'Jacob',
    'Enos': 'Enos', 'Jarom': 'Jarom', 'Omni': 'Omni',
    'W of M': 'Words of Mormon', 'Mosiah': 'Mosiah', 'Alma': 'Alma',
    'Hel.': 'Helaman', '3 Ne.': '3 Nephi', '4 Ne.': '4 Nephi',
    'Morm.': 'Mormon', 'Ether': 'Ether', 'Moro.': 'Moroni'
  };

  function parseScriptureRefWith(table, refText) {
    var norm = String(refText == null ? '' : refText).replace(/\u00a0/g, ' ');
    for (var abbr in table) {
      if (norm.indexOf(abbr) === 0) {
        var rest = norm.substring(abbr.length).trim();
        var m = rest.match(/^(\d+):(\d+)/);
        if (m) return table[abbr] + '|' + m[1] + '|' + m[2];
      }
    }
    return null;
  }

  var KJV_TO_MT = {
    "Genesis": [[31,55,55,32,1],[32,1,32,32,2]],
    "Exodus": [[8,1,4,7,26],[8,5,32,8,1],[20,14,14,20,13],[20,15,15,20,13],[20,16,26,20,13],[22,1,1,21,37],[22,2,31,22,1]],
    "Leviticus": [[6,1,7,5,20],[6,8,30,6,1]],
    "Numbers": [[16,36,50,17,1],[17,1,13,17,16],[29,40,40,30,1],[30,1,16,30,2]],
    "Deuteronomy": [[5,18,18,5,17],[5,19,19,5,17],[5,20,33,5,17],[12,32,32,13,1],[13,1,18,13,2],[22,30,30,23,1],[23,1,25,23,2],[29,1,1,28,69],[29,2,29,29,1]],
    "Joshua": [[21,36,36,21,35],[21,37,45,21,35]],
    "1 Samuel": [[21,1,15,21,2],[23,29,29,24,1],[24,1,22,24,2]],
    "2 Samuel": [[18,33,33,19,1],[19,1,43,19,2]],
    "1 Kings": [[4,21,34,5,1],[5,1,18,5,15],[22,44,53,22,45]],
    "2 Kings": [[11,21,21,12,1],[12,1,21,12,2]],
    "1 Chronicles": [[6,1,15,5,27],[6,16,81,6,1],[12,5,40,12,6]],
    "2 Chronicles": [[2,1,1,1,18],[2,2,18,2,1],[14,1,1,13,23],[14,2,15,14,1]],
    "Nehemiah": [[4,1,6,3,33],[4,7,23,4,1],[7,68,73,7,67],[9,38,38,10,1],[10,1,39,10,2]],
    "Job": [[41,1,8,40,25],[41,9,34,41,1]],
    "Psalms": [[3,1,8,3,2],[4,1,8,4,2],[5,1,12,5,2],[6,1,10,6,2],[7,1,17,7,2],[8,1,9,8,2],[9,1,20,9,2],[12,1,8,12,2],[13,1,5,13,2],[18,1,50,18,2],[19,1,14,19,2],[20,1,9,20,2],[21,1,13,21,2],[22,1,31,22,2],[30,1,12,30,2],[31,1,24,31,2],[34,1,22,34,2],[36,1,12,36,2],[38,1,22,38,2],[39,1,13,39,2],[40,1,17,40,2],[41,1,13,41,2],[42,1,11,42,2],[44,1,26,44,2],[45,1,17,45,2],[46,1,11,46,2],[47,1,9,47,2],[48,1,14,48,2],[49,1,20,49,2],[51,1,19,51,3],[52,1,9,52,3],[53,1,6,53,2],[54,1,7,54,3],[55,1,23,55,2],[56,1,13,56,2],[57,1,11,57,2],[58,1,11,58,2],[59,1,17,59,2],[60,1,12,60,3],[61,1,8,61,2],[62,1,12,62,2],[63,1,11,63,2],[64,1,10,64,2],[65,1,13,65,2],[67,1,7,67,2],[68,1,35,68,2],[69,1,36,69,2],[70,1,5,70,2],[75,1,10,75,2],[76,1,12,76,2],[77,1,20,77,2],[80,1,19,80,2],[81,1,16,81,2],[83,1,18,83,2],[84,1,12,84,2],[85,1,13,85,2],[88,1,18,88,2],[89,1,52,89,2],[92,1,15,92,2],[102,1,28,102,2],[108,1,13,108,2],[140,1,13,140,2],[142,1,7,142,2]],
    "Ecclesiastes": [[5,1,1,4,17],[5,2,20,5,1]],
    "Song of Songs": [[6,13,13,7,1],[7,1,13,7,2]],
    "Isaiah": [[9,1,1,8,23],[9,2,21,9,1],[64,1,1,63,19],[64,2,12,64,1]],
    "Jeremiah": [[9,1,1,8,23],[9,2,26,9,1]],
    "Ezekiel": [[20,45,49,21,1],[21,1,32,21,6]],
    "Daniel": [[4,1,3,3,31],[4,4,37,4,1],[5,31,31,6,1],[6,1,28,6,2]],
    "Hosea": [[1,10,11,2,1],[2,1,23,2,3],[11,12,12,12,1],[12,1,14,12,2],[13,16,16,14,1],[14,1,9,14,2]],
    "Joel": [[2,28,32,3,1],[3,1,21,4,1]],
    "Jonah": [[1,17,17,2,1],[2,1,10,2,2]],
    "Micah": [[5,1,1,4,14],[5,2,15,5,1]],
    "Nahum": [[1,15,15,2,1],[2,1,13,2,2]],
    "Zechariah": [[1,18,21,2,1],[2,1,13,2,5]],
    "Malachi": [[4,1,6,3,19]]
  };
  function masoreticKey(key) {
    var p = key.split('|'), rows = KJV_TO_MT[p[0]];
    if (!rows) return key;
    var c = parseInt(p[1], 10), v = parseInt(p[2], 10);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r[0] === c && v >= r[1] && v <= r[2]) return p[0] + '|' + r[3] + '|' + (r[4] + v - r[1]);
    }
    return key;
  }
  function referenceKey(key, hebrewNumbered) {
    if (!hebrewNumbered) return masoreticKey(key);
    var b = key.split('|')[0];
    return (b === 'Joel' || b === 'Malachi') ? masoreticKey(key) : key;
  }

  function resolveRefKey(table, label, hebrewNumbered) {
    var jst = String(label == null ? '' : label).match(/^JST[,]?\s+(.+)$/);
    if (jst) {
      var inner = refKeyAsWritten(table, jst[1]);
      return inner ? 'JST ' + inner : null;
    }
    var key = refKeyAsWritten(table, label);
    return key ? referenceKey(key, hebrewNumbered) : null;
  }
  function refKeyAsWritten(table, label) {
    var direct = parseScriptureRefWith(table, label);
    if (direct) return direct;
    var m = String(label == null ? '' : label).replace(/\u00a0/g, ' ').trim()
              .match(/^(.+?)\s+(\d+):(\d+)/);
    if (!m) return null;
    var book = m[1].trim();
    var full = table[book] || table[book + '.'] || null;
    if (!full) {
      for (var k in table) { if (table[k] === book) { full = book; break; } }
    }
    return full ? full + '|' + m[2] + '|' + m[3] : null;
  }

  function buildRefTitleRow(label, dest) {
    var row = document.createElement('div');
    row.className = 'xref-ref-title';
    var text = String(label == null ? '' : label);

    if (!dest || typeof dest.go !== 'function') {
      var plain = document.createElement('span');
      plain.textContent = text;
      row.appendChild(plain);
      return row;
    }

    var el;
    if (dest.href) {
      el = document.createElement('a');
      el.href = dest.href;
      el.onclick = function (e) {
        e.preventDefault();
        dest.go();
      };
    } else {
      el = document.createElement('span');
      el.setAttribute('role', 'link');
      el.setAttribute('tabindex', '0');
      el.onclick = function () { dest.go(); };
    }
    el.className = 'xref-ref-link';
    el.textContent = text;
    el.onkeydown = function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dest.go(); }
    };
    row.appendChild(el);

    var chip = document.createElement('span');
    chip.className = 'xref-ref-goto';
    chip.textContent = 'Go to verse \u2192';
    chip.onclick = function () { dest.go(); };
    row.appendChild(chip);
    return row;
  }

  function renderInterlinear(words, opts) {
    if (!words || !words.length) return '';
    opts = opts || {};
    var esc = opts.escape ? function (x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); } : function (x) { return x; };
    var units = [], n = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i] || [];
      var hw = String(w[0] == null ? '' : w[0]).replace(/\u05C3/g, '');
      if (!hw || hw === '\u05BE') continue;
      var gl = String(w[1] == null ? '' : w[1]);
      if (opts.dehyphen) gl = gl.replace(/-/g, ' ');
      var mark = false;
      if (opts.mark) { try { mark = !!opts.mark(hw); } catch (e) { mark = false; } }
      if (units.length && window.phraseTail && window.phraseTail(hw, gl)) { var u = units[units.length - 1]; u.hw.push([hw, n++]); u.mark = u.mark || mark; continue; }
      units.push({ hw: [[hw, n++]], gl: gl, mark: mark });
    }
    var html = '<div class="xref-ref-content">';
    for (var k = 0; k < units.length; k++) {
      var x = units[k], many = x.hw.length > 1, hws = '';
      for (var j = 0; j < x.hw.length; j++) hws += '<span class="hw" data-i="' + x.hw[j][1] + '">' + esc(x.hw[j][0]) + '</span>';
      if (k && opts.sep) html += '<span class="xref-ref-arr">\u2039</span>';
      html += '<span class="xref-ref-word' + (many ? ' xref-ref-word--ph' : '') + (x.mark ? ' xref-ref-word--studied' : '') + '">' +
              (many ? '<span class="xref-ref-ph-w">' + hws + '</span>' : hws);
      if (x.gl) html += '<span class="en">' + esc(x.gl) + '</span>';
      html += '</span>';
    }
    return html + '</div>';
  }
  function markStudied(container, hits) {
    if (!container || !hits || !hits.length) return;
    for (var i = 0; i < hits.length; i++) {
      var hw = container.querySelector('.hw[data-i="' + hits[i] + '"]'), unit = hw && hw.closest ? hw.closest('.xref-ref-word') : null;
      if (unit) unit.classList.add('xref-ref-word--studied');
    }
  }

  function studyLinksHtml(o) {
    o = o || {};
    var h = '';
    if (o.directCount > 0) {
      h += '<br><span class="popup-xref-direct">View Cross-References (' + o.directCount + ') \u2192</span>';
    }
    if (o.rootCount > 0) {
      h += '<br><span class="popup-xref-link">View Root Cross-References (' + o.rootCount + ') \u2192</span>';
    }
    return h;
  }

  function clearHighlightedWords() {
    var els = document.querySelectorAll('.glossary-highlighted');
    for (var i = 0; i < els.length; i++) els[i].classList.remove('glossary-highlighted');
  }

  function currentChapterPanel() {
    return document.querySelector('.chapter-panel[style*="block"]');
  }

  function highlightWords(test) {
    clearHighlightedWords();
    var panel = currentChapterPanel();
    if (!panel) return 0;
    var words = panel.querySelectorAll('.word-unit');
    var first = null, n = 0;
    for (var i = 0; i < words.length; i++) {
      var wu = words[i], hw = wu.querySelector('.hw');
      if (!hw || !test(wu, hw)) continue;
      wu.classList.add('glossary-highlighted');
      if (!first) first = wu;
      n++;
    }
    if (first) {
      ['closeGlossary', 'closePopup', 'closeXrefPanel'].forEach(function (fn) {
        if (typeof window[fn] === 'function') { try { window[fn](); } catch (e) {} }
      });
      var go = function () {
        try { first.scrollIntoView({ behavior: (window.swScrollBehavior || 'smooth'), block: 'center' }); }
        catch (e) { first.scrollIntoView(); }
      };
      setTimeout(go, 60);
      setTimeout(go, 340);
    }
    return n;
  }

  var PRINTED_TO_MODERN = { spake: 'spoke', hath: 'has', hast: 'have', doth: 'does', dost: 'do', art: 'are',
    wilt: 'will', shalt: 'shall', wast: 'were', didst: 'did', thou: 'you', thee: 'you', ye: 'you',
    thy: 'your', thine: 'your', mine: 'my', shew: 'show', shewed: 'showed', shewn: 'shown',
    lord: 'adonai' };
  function holdsWords(hay, needle) {
    var at = -1, edge = /[a-z0-9'\u2019]/;
    while ((at = hay.indexOf(needle, at + 1)) !== -1) {
      if (!(at > 0 && edge.test(hay.charAt(at - 1))) && !edge.test(hay.charAt(at + needle.length))) return true;
    }
    return false;
  }
  function placeNote(glossList, text, k, n, free, byWordOnly) {
    free = free || function () { return true; };
    var N = glossList.length, i, gl;
    if (!text || !N) return -1;
    var searchText = String(text).toLowerCase().trim();
    var searchWords = searchText.split(/[\s-]+/);
    var searchStems = searchWords.map(simpleStem).filter(function (s) { return s.length >= 3; });
    for (i = 0; i < N; i++) {
      if (!free(i)) continue;
      gl = glossList[i];
      if (!gl || gl.length < 2) continue;
      if (gl === searchText || holdsWords(gl, searchText)) return i;
    }
    for (i = 0; i < N; i++) {
      if (!free(i)) continue;
      gl = glossList[i];
      if (gl && gl.length >= 3 && holdsWords(searchText, gl)) return i;
    }
    if (searchStems.length > 0) {
      for (i = 0; i < N; i++) {
        if (!free(i)) continue;
        gl = glossList[i];
        if (!gl || gl.length < 2) continue;
        var glossStems = gl.split(/[\s-]+/).map(simpleStem).filter(function (s) { return s.length >= 3; });
        var hit = searchStems.some(function (ss) {
          return glossStems.some(function (gs) { return ss === gs || ss.indexOf(gs) === 0 || gs.indexOf(ss) === 0; });
        });
        if (hit) return i;
      }
    }
    var modernStems = [];
    searchWords.forEach(function (sw) {
      var mw = PRINTED_TO_MODERN[sw] || (/.{2}eth$/.test(sw) ? sw.slice(0, -3) : '');
      if (mw) modernStems.push(simpleStem(mw));
    });
    for (i = 0; i < N && modernStems.length; i++) {
      if (!free(i)) continue;
      var gw3 = (glossList[i] || '').split(/[\s-]+/).map(simpleStem);
      if (modernStems.some(function (ms) { return gw3.indexOf(ms) !== -1; })) return i;
    }
    for (i = 0; i < N; i++) {
      if (!free(i)) continue;
      gl = glossList[i];
      if (!gl || gl.length < 2) continue;
      if (gl.indexOf(searchText) !== -1 || (gl.length >= 3 && searchText.indexOf(gl) !== -1)) return i;
    }
    if (byWordOnly) return -1;
    var idx = Math.min(Math.round(k / n * N), N - 1);
    for (var off = 0; off <= 3; off++) {
      if (idx + off < N && free(idx + off)) return idx + off;
      if (idx - off >= 0 && free(idx - off)) return idx - off;
    }
    return -1;
  }

  window.simpleStem = simpleStem;
  window.SWXref = {
    placeNote: placeNote,
    clearHighlightedWords: clearHighlightedWords,
    highlightWords: highlightWords,
    renderInterlinear: renderInterlinear,
    markStudied: markStudied,
    studyLinksHtml: studyLinksHtml,
    buildRefTitleRow: buildRefTitleRow,
    simpleStem: simpleStem,
    resolveRefKey: resolveRefKey,
    BOOK_ABBREV: BOOK_ABBREV,
    BOM_BOOK_ABBREV: BOM_BOOK_ABBREV,
    parseScriptureRefWith: parseScriptureRefWith
  };
})();
