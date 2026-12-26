(function (global) {
  'use strict';

  var POINTS = /[֑-ׇ]/g;
  var PUNCT  = /[׳״‎‏"'`‘’־׀׃-]/g;
  var FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ',
                 'ף': 'פ', 'ץ': 'צ' };

  function normHeb(s) {
    if (!s) return '';
    s = String(s).replace(POINTS, '').replace(PUNCT, '');
    var out = '', i;
    for (i = 0; i < s.length; i++) out += (FINALS[s.charAt(i)] || s.charAt(i));
    return out;
  }

  function normEng(s) {
    return String(s || '').toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[^a-z0-9' ]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function hasHebrew(s) { return /[֐-׿]/.test(String(s || '')); }

  function engKeyOf(ref) {
    var m = String(ref || '').match(/^(.*\S)\s+(\d+):(\d+)$/);
    return m ? (m[1] + '|' + m[2] + '|' + m[3]) : '';
  }

  var _engTried = false;
  function ensureEnglish() {
    if (_engTried) return;
    _engTried = true;
    try {
      var map = global._englishMap;
      if ((!map || !Object.keys(map).length) && typeof global.loadEnglishText === 'function') {
        global.loadEnglishText();
      }
    } catch (e) {}
  }

  function enrich(si) {
    ensureEnglish();
    if (si._nh !== undefined) return si;
    si._nh = normHeb(si.hebrew);
    var trans = '';
    try {
      var k = engKeyOf(si.ref);
      if (k && global._englishMap) trans = global._englishMap[k] || '';
    } catch (e) {}
    si._tr = trans;
    si._ne = normEng((si.english || '') + ' ' + trans);
    return si;
  }

  function matches(si, q) {
    if (!q) return false;
    enrich(si);
    if (hasHebrew(q)) {
      var qh = normHeb(q);
      return qh.length > 0 && si._nh.indexOf(qh) >= 0;
    }
    var qe = normEng(q);
    return qe.length > 0 && si._ne.indexOf(qe) >= 0;
  }

  function snippet(si, q, max) {
    enrich(si);
    max = max || 90;
    if (hasHebrew(q)) {
      return si.hebrew.length > max ? si.hebrew.slice(0, max) + '…' : si.hebrew;
    }
    var text = si._tr || si.english || '';
    var at = normEng(text).indexOf(normEng(q));
    if (at < 0) return text.slice(0, max) + (text.length > max ? '…' : '');
    var start = Math.max(0, at - 30);
    return (start ? '…' : '') + text.slice(start, start + max) +
           (start + max < text.length ? '…' : '');
  }

  function ready() {
    try {
      if (typeof global.buildSearchIndex === 'function') global.buildSearchIndex();
    } catch (e) {}
    ensureEnglish();
    return global.searchIndex || null;
  }

  function find(q, limit) {
    var idx = ready();
    if (!idx || !q) return [];
    limit = limit || 40;
    var out = [], i;
    for (i = 0; i < idx.length && out.length < limit; i++) {
      if (matches(idx[i], q)) out.push(idx[i]);
    }
    return out;
  }

  function count(q) {
    var idx = ready();
    if (!idx || !q) return 0;
    var n = 0, i;
    for (i = 0; i < idx.length; i++) if (matches(idx[i], q)) n++;
    return n;
  }

  function goTo(hit) {
    if (!hit) return;
    try { if (typeof global.navTo === 'function') global.navTo(hit.chapId); } catch (e) {}
    var key = engKeyOf(hit.ref);
    setTimeout(function () {
      var el = key && document.querySelector('[data-verse-key="' + key + '"]');
      if (!el) {
        var panel = document.getElementById(hit.chapId + '-verses');
        var kids = panel ? panel.querySelectorAll('.verse') : [];
        el = kids[hit.verseIdx] || null;
      }
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('highlighted');
      setTimeout(function () { el.classList.remove('highlighted'); }, 2600);
    }, 350);
  }

  var _preloaded = false, _preloading = false;
  function preload(done) {
    if (_preloaded) { if (done) done(false); return; }
    var loader = global.loadAllBomBooks || global.__swLoadAllVerses;
    if (typeof loader !== 'function') { _preloaded = true; if (done) done(false); return; }
    if (_preloading) return;
    _preloading = true;
    loader(function () {
      _preloaded = true; _preloading = false;
      try { global.searchIndex = null; } catch (e) {}
      if (done) done(true);
    });
  }
  function needsPreload() {
    return !_preloaded && typeof (global.loadAllBomBooks || global.__swLoadAllVerses) === 'function';
  }

  global.SWSearch = {
    preload: preload, needsPreload: needsPreload,
    normHeb: normHeb, normEng: normEng, hasHebrew: hasHebrew,
    enrich: enrich, matches: matches, snippet: snippet,
    find: find, count: count, goTo: goTo, engKeyOf: engKeyOf
  };
})(window);
