(function (global) {
  'use strict';

  var MEM_NOT_FROM = {};
  ([
    '\u05DE\u05D0\u05D4', '\u05DE\u05D0\u05D5\u05EA', '\u05DE\u05D0\u05D4\u05D0\u05DC\u05E3',
    '\u05DE\u05EA', '\u05DE\u05EA\u05D4', '\u05DE\u05EA\u05D5', '\u05DE\u05EA\u05D9\u05DD', '\u05DE\u05EA\u05D9', '\u05DE\u05EA\u05D9\u05D5', '\u05DE\u05EA\u05D9\u05D4', '\u05DE\u05EA\u05D9\u05D4\u05DD', '\u05DE\u05EA\u05D9\u05DB\u05DD', '\u05DE\u05EA\u05D9\u05E0\u05D5',
    '\u05DE\u05D9', '\u05DE\u05D9\u05DE\u05D9', '\u05DE\u05D9\u05DE\u05D9\u05D5', '\u05DE\u05D9\u05DE\u05D9\u05D4', '\u05DE\u05D9\u05E8\u05D0\u05E9',
    '\u05DE\u05D9\u05EA\u05E8', '\u05DE\u05D9\u05EA\u05E8\u05D9\u05DD', '\u05DE\u05D9\u05EA\u05E8\u05D9\u05D5', '\u05DE\u05D9\u05EA\u05E8\u05D9\u05D4', '\u05DE\u05D9\u05EA\u05E8\u05D9\u05DA', '\u05DE\u05D9\u05EA\u05E8\u05D9\u05DB\u05DD',
    '\u05DE\u05D9\u05DE\u05D9\u05DA', '\u05DE\u05D9\u05DE\u05D9\u05DB\u05DD', '\u05DE\u05D9\u05DE\u05D9\u05D4\u05DD', '\u05DE\u05D9\u05DE\u05D9\u05E0\u05D5', '\u05DE\u05D9\u05DE\u05D9\u05D9',
    '\u05DE\u05EA\u05DA', '\u05DE\u05EA\u05D9\u05DA',
    '\u05DE\u05E2\u05D9', '\u05DE\u05E2\u05D9\u05D5', '\u05DE\u05E2\u05D9\u05D4', '\u05DE\u05E2\u05D9\u05DA', '\u05DE\u05E2\u05D9\u05DB\u05DD', '\u05DE\u05E2\u05D9\u05E0\u05D5',
    '\u05DE\u05D0\u05DF', '\u05DE\u05D0\u05E0\u05D4', '\u05DE\u05D0\u05E0\u05D5', '\u05DE\u05D0\u05E0\u05EA', '\u05DE\u05D0\u05E0\u05EA\u05DD',
    '\u05DE\u05D1\u05D9\u05D0', '\u05DE\u05D1\u05D9\u05D0\u05D4', '\u05DE\u05D1\u05D9\u05D0\u05D9\u05DD', '\u05DE\u05D1\u05D9\u05DF', '\u05DE\u05D1\u05D9\u05E0\u05D4', '\u05DE\u05D1\u05D9\u05E0\u05D9\u05DD', '\u05DE\u05D1\u05D9\u05E9',
    '\u05DE\u05E2\u05D9\u05D3', '\u05DE\u05E2\u05D9\u05D3\u05D4', '\u05DE\u05E2\u05D9\u05D3\u05D9\u05DD', '\u05DE\u05E9\u05D9\u05D1', '\u05DE\u05E9\u05D9\u05D1\u05D4', '\u05DE\u05E9\u05D9\u05DD', '\u05DE\u05E7\u05D9\u05DD', '\u05DE\u05E7\u05D9\u05DE\u05D4',
    '\u05DE\u05DB\u05D9\u05DF', '\u05DE\u05DB\u05D9\u05E0\u05D4', '\u05DE\u05E1\u05D9\u05E8', '\u05DE\u05E1\u05D9\u05E8\u05D4', '\u05DE\u05E1\u05D1', '\u05DE\u05E1\u05D1\u05D9\u05DD', '\u05DE\u05E1\u05D9\u05EA', '\u05DE\u05D7\u05DC',
    '\u05DE\u05D9\u05D8\u05D9\u05D1', '\u05DE\u05E0\u05D9\u05E3', '\u05DE\u05D0\u05D9\u05E8', '\u05DE\u05D0\u05D9\u05E8\u05D4', '\u05DE\u05E2\u05D9\u05E8', '\u05DE\u05D9\u05E0\u05D9\u05E7\u05EA', '\u05DE\u05D9\u05E0\u05D9\u05E7\u05EA\u05D9\u05DA', '\u05DE\u05DC\u05D9\u05E5', '\u05DE\u05DC\u05D9\u05E6\u05D4',
    '\u05DE\u05D9\u05D6\u05DD', '\u05DE\u05D9\u05D6\u05DE\u05D9\u05DD', '\u05DE\u05D9\u05E9\u05E8\u05D9\u05DD', '\u05DE\u05D9\u05D8\u05D1', '\u05DE\u05E8\u05E2',
    '\u05DE\u05D9\u05E9\u05DA', '\u05DE\u05D9\u05D3\u05D1\u05D0',
    '\u05DE\u05E2\u05D5\u05DC\u05DD', '\u05DE\u05D7\u05D3\u05E9', '\u05DE\u05E8\u05D0\u05E9', '\u05DE\u05E2\u05E9\u05D5\u05EA',
    '\u05DE\u05DE\u05E9\u05DC', '\u05DE\u05DE\u05DB\u05E8', '\u05DE\u05DE\u05DB\u05E8\u05D5', '\u05DE\u05DE\u05DB\u05E8\u05D9\u05D5', '\u05DE\u05DE\u05DB\u05E8\u05EA', '\u05DE\u05DE\u05E9\u05D7', '\u05DE\u05DE\u05E1\u05DA', '\u05DE\u05DE\u05E9\u05E7',
    '\u05DE\u05D0\u05D9\u05E8\u05D9\u05DD', '\u05DE\u05D1\u05D9', '\u05DE\u05D2\u05D9\u05D7', '\u05DE\u05D6\u05D9\u05DF', '\u05DE\u05D9\u05D8\u05D1\u05D9', '\u05DE\u05D9\u05D8\u05D9\u05D1\u05D9', '\u05DE\u05D9\u05D8\u05D9\u05D1\u05D9\u05DD', '\u05DE\u05D9\u05E0\u05D9\u05E7\u05D5\u05EA', '\u05DE\u05D9\u05E0\u05E7\u05EA', '\u05DE\u05DB\u05D9\u05DC', '\u05DE\u05DE\u05D9\u05EA', '\u05DE\u05E0\u05D9\u05D7', '\u05DE\u05E1\u05D9\u05DA', '\u05DE\u05E2\u05D9\u05E7', '\u05DE\u05E4\u05D9\u05E5', '\u05DE\u05E4\u05D9\u05E7', '\u05DE\u05E4\u05E8', '\u05DE\u05E6\u05D9\u05E5', '\u05DE\u05E6\u05DC', '\u05DE\u05E7\u05D9\u05E5', '\u05DE\u05E8\u05D9\u05DD', '\u05DE\u05D6\u05D7', '\u05DE\u05D7\u05D9\u05DD', '\u05DE\u05D9\u05EA\u05E8\u05D9\u05D4\u05DD', '\u05DE\u05E8\u05E2\u05D4\u05D5', '\u05DE\u05E8\u05E2\u05D9\u05DD', '\u05DE\u05D0\u05EA', '\u05DE\u05D9\u05D3\u05D3', '\u05DE\u05D9\u05E9\u05E2', '\u05DE\u05E8\u05D1', '\u05DE\u05E8\u05D5\u05D6', '\u05DE\u05E8\u05D5\u05DD', '\u05DE\u05D9\u05D2\u05F3\u05D5\u05E8'
  ]).forEach(function (w) { MEM_NOT_FROM[w] = 1; });

  function augmentGlossWithPrefixes(heb, gloss) {
    if (!gloss || !heb) return gloss;
    var g = String(gloss).trim();
    if (!g || /\b(from|than)\b/i.test(g)) return g;
    if (/^(?:out[\s-]+of|off|of)\b/i.test(g)) return g;
    if (/^(?:is|are|was|were|am)[\s-]+(?:out[\s-]+of|off|of)\b/i.test(g)) return g;

    if (/^(?:on|by|because|for|to|in|at|with|upon|after|over|into|through|since|about|against|concerning)\b/i.test(g)) return g;

    if (/^(?:above|beneath|below|underneath)\b/i.test(g)) return g;

    if (/^(?:without|so[\s-]+that|that|until|there[\s-]+(?:is|are|was|were)|lest|and[\s-]+not|is[\s-]+nothing|none|some|any|one|both|whether|or|among|part|certain|which|such|what|belonging|touching|before|toward|towards|opposite|beside|near|unto|earthly|heavenly|biblical|loftily|willingly|partly|down|up|away|past|when|where|whence|as|owing|all|now|it[\s-]+remains|wrought|made|be|was|were|are|is)\b/i.test(g)) return g;
    if (/^(?:thereof|therefrom|whereof|afterwards?|belongs?[\s-]+to)\b/i.test(g)) return g;
    if (/\b(?:among|without)\b/i.test(g)) return g;

    var h = String(heb).replace(/\u05C3/g, '');
    var bare = h.replace(/[\u0591-\u05C7]/g, '').replace(/־/g, '');

    var head = bare;
    if (h.indexOf('־') >= 0) head = String(heb).split('־')[0].replace(/[\u0591-\u05C7]/g, '');
    var notFrom = MEM_NOT_FROM[bare] || MEM_NOT_FROM[head];
    if (/^(?:beyond|across)\b/i.test(g) && !/^\u05DE\u05E2\u05D1\u05E8/.test(bare)) return g;

    if (/^מִן/.test(h) || /^מִמ/.test(h)) {
      if (/^ממחרת/.test(bare)) return g;
      if (notFrom) return g;
      return 'from ' + g;
    }

    if (/^מֵ/.test(h)) {
      if (/^מאז/.test(bare) || /^מה/.test(bare)) return g;
      if (notFrom) return g;
      return 'from ' + g;
    }

    return g;
  }

  function appendWordGroup(container, group) {
    if (!container || !group) return;
    if (container.lastChild) container.appendChild(document.createTextNode(' '));
    container.appendChild(group);
    queueGlossFit(group);
  }

  var _fitQueue = [], _fitRaf = 0;
  function _glossLines(g, lh) { return Math.round(g.getBoundingClientRect().height / lh); }
  function fitGlossLines(root) {
    var gls = (root || document).querySelectorAll('.gl:not(.gl-nw)');
    if (!gls.length) return;
    gls.forEach(function (g) { if (g.style.maxWidth) g.style.maxWidth = ''; });
    var over = [];
    gls.forEach(function (g) {
      var cs = getComputedStyle(g), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.35;
      if (lh && _glossLines(g, lh) > 2) over.push([g, lh, parseFloat(cs.fontSize) * 0.75]);
    });
    over.forEach(function (p) {
      var g = p[0], lh = p[1], step = p[2], w = g.getBoundingClientRect().width;
      for (var i = 0; i < 14 && _glossLines(g, lh) > 2; i++) { w += step; g.style.maxWidth = Math.ceil(w) + 'px'; }
    });
  }
  function queueGlossFit(group) {
    _fitQueue.push(group);
    if (_fitRaf) return;
    _fitRaf = requestAnimationFrame(function () {
      _fitRaf = 0;
      var q = _fitQueue, roots = []; _fitQueue = [];
      q.forEach(function (g) { var r = g.parentNode; if (r && roots.indexOf(r) < 0) roots.push(r); });
      roots.forEach(fitGlossLines);
    });
  }
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { fitGlossLines(document); });
  }

  function phraseTail(heb, gloss) {
    if (String(gloss == null ? '' : gloss).trim()) return false;
    var h = String(heb || '');
    if (!/[\u05D0-\u05EA]/.test(h) || /[()\[\]]/.test(h)) return false;
    var b = h.replace(/[^\u05D0-\u05EA]/g, '');
    return b !== '\u05D0\u05EA' && b !== '\u05D5\u05D0\u05EA';
  }

  global.phraseTail = phraseTail;
  global.augmentGlossWithPrefixes = augmentGlossWithPrefixes;
  global.appendWordGroup = appendWordGroup;
  global.fitGlossLines = fitGlossLines;
})(typeof window !== 'undefined' ? window : global);
