(function() {
  'use strict';
  var RSC_V = '414';
  var TRANSLIT_TERMS = {"אדםאונדיאהמן":"Adam-ondi-Ahman","אהמן":"Ahman","שדולמק":"Shedolamak","אנישגואוןדוש":"Enish-go-on-dosh","יוגהיועי":"Jah-oh-eh","כעעענטרש":"Kae-e-vanrash","פלועיש":"Floeese","קליפלוסאיסאס":"Kli-flos-is-es","טימס":"Times","אנד":"and","סיזנס":"Seasons","סיזונס":"Seasons","ונטורת":"Wentworth","פרנקלין":"Franklin","סיטי":"City","נאבו":"Nauvoo","מסטר":"Mr.","כריס":"Chris","לאמב":"Lambe","איפון":"iPhone","וינדזור":"Windsor","אירופה":"Europe"};
  var ACRONYM_TERMS = {"תנך":"תּוֹרָה, נְבִיאִים, כְּתוּבִים"};
  var NUM_LETTERS = /^[\u05D0-\u05EA]{1,4}$/;
  function initialNote(surface, glossText) {
    var g = String(glossText || '').trim().replace(/,$/, '');
    if (!/^[A-Z]\.$/.test(g)) return '';
    if (ttSkel(surface).length !== 1) return '';
    return '<span class="tt-note"><b>' + esc(g) + '</b>: ' +
      'an initial: the letter stands in for a name, so it has no Hebrew root and no Strong\u2019s number.</span>';
  }
  function numeralNote(surface, glossText) {
    var g = String(glossText || '').trim().replace(/^and[\s-]+/i, '').replace(/^No\.\s*/i, '').replace(/[.,;:]+$/, '');
    var digits = ttSkel(surface);
    var pfx = /^([\u05D0-\u05EA])[\u05B0-\u05BC\u05C1\u05C2\u05C7]*\u05BE(.+)$/.exec(String(surface).trim());
    var barePfx = '';
    if (pfx && /^[\d,]{1,13}$/.test(pfx[2])) { barePfx = pfx[1]; digits = ttSkel(pfx[2]); }
    if (/^\d{1,9}$/.test(digits)) {
      var lead = barePfx
        ? 'a number with its prefix ' + esc(barePfx) + '\u05BE attached: the figure itself has no Hebrew root'
        : 'a number, not a word: it has no Hebrew root';
      return '<span class="tt-note"><b>' + esc(String(surface).trim()) + '</b>: ' +
        lead + ' and no Strong\u2019s number.</span>';
    }
    var ORD = {first:'1st',second:'2nd',third:'3rd',fourth:'4th',fifth:'5th',sixth:'6th',seventh:'7th',eighth:'8th',ninth:'9th',tenth:'10th'};
    if (ORD[g.toLowerCase()]) {
      if (ttSkel(surface).replace(/[-\u05BE]/g, '').length > 2) return '';
      g = ORD[g.toLowerCase()];
    }
    if (!/^\d{1,4}(st|nd|rd|th)?([\s\u2013\u2014-]+\d{1,4})?$/i.test(g)) return '';
    if (/\d(st|nd|rd|th)$/i.test(g) && ttSkel(surface).replace(/[-\u05BE]/g, '').length > 2) return '';
    var raw = ttSkel(surface);
    if (/^\d{1,3}(,\d{3})*([\s\u2013\u2014-]+\d{1,3}(,\d{3})*)?$/.test(raw) || /^\d{1,7}([\s\u2013\u2014-]+\d{1,7})?$/.test(raw)) {
      return '<span class="tt-note"><b>' + esc(raw) + '</b>: ' +
        'a number, not a word: a summary\u2019s pointer to the verses it covers, with no Hebrew root and no Strong\u2019s number.</span>';
    }
    var sk = raw.replace(/[-\u05BE]/g, '');
    if (!NUM_LETTERS.test(sk)) return '';
    return '<span class="tt-note"><b>' + esc(g) + '</b>: ' +
      'a Hebrew numeral: the letters stand for the number, so it has no Hebrew root and no Strong\u2019s number.</span>';
  }
  function ttSkel(s) { return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/[׃\[\]"'`.,;:?!()*\u05F3\u05F4]/g, ''); }
  function ttKey(part) {
    if (TRANSLIT_TERMS[part] || ACRONYM_TERMS[part]) return part;
    var tail = part.slice(1);
    if (/^[בכלמוהש]/.test(part) && (TRANSLIT_TERMS[tail] || ACRONYM_TERMS[tail])) return tail;
    return '';
  }
  function translitTermParts(surface) {
    var raw = String(surface || '').replace(/[׃\[\]*]/g, '').split(/[־\s]+/).filter(Boolean);
    var whole = ttSkel(raw.join(''));
    if (raw.length > 1 && ttKey(whole)) return { all: true, parts: [raw.join('־')] };
    var parts = [];
    for (var i = 0; i < raw.length; i++) if (ttKey(ttSkel(raw[i]))) parts.push(raw[i]);
    return { all: raw.length > 0 && parts.length === raw.length, parts: parts };
  }
  function isTranslitTerm(surface) { return translitTermParts(surface).parts.length > 0; }
  function ttNoteHtml(surface) {
    var tt = translitTermParts(surface);
    return tt.parts.map(function(p) {
      var key = ttKey(ttSkel(p.split(/[־\s]+/).join('')));
      var acro = ACRONYM_TERMS[key];
      if (acro) {
        return '<span class="tt-note"><b>' + esc(acro) + '</b>: ' +
          'an acronym, not a word: its letters stand for those three, so it has no Hebrew root and no Strong\u2019s number.</span>';
      }
      var name = TRANSLIT_TERMS[key] || '';
      return '<span class="tt-note">' + (name ? '<b>' + esc(name) + '</b>: ' : '') +
        'transliterated term: carried over from the English as it sounds, not a Hebrew word. It has no Hebrew root and no Strong\u2019s number.</span>';
    }).join('<br>');
  }

  var cfg = { vol: '', base: '' };
  var keyIdx = null;
  var pendingFills = [];
  var loadState = 0;
  var refsState = 0;
  var refsWaiters = [];

  var PAGES = { ot: 'ot.html', nt: 'nt.html', bom: 'bom/bom.html', dc: 'dc.html', pgp: 'pgp.html', jst: 'jst.html' };

  var REF_CAP = 800;

  var WARM_ON = ['touchstart', 'wheel', 'pointerdown', 'keydown'];
  function metered() {
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!c) return false;
    if (c.saveData) return true;
    return /(^|-)(2g|slow-2g)$/.test(c.effectiveType || '');
  }
  (function scheduleWarmup() {
    var done = false;
    function kick() {
      if (done) return;
      done = true;
      WARM_ON.forEach(function (ev) { window.removeEventListener(ev, kick, true); });
      if (metered()) return;
      var run = function () {
        try {
          if (!wcOn()) ensure(function () {});
          else if (loadState === 0) wcLight(function () {});
        } catch (e) {}
      };
      if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 8000 });
      else setTimeout(run, 2000);
    }
    WARM_ON.forEach(function (ev) {
      window.addEventListener(ev, kick, { capture: true, passive: true });
    });
    setTimeout(kick, 15000);
  })();

  var VOL_ORDER = ['ot', 'nt', 'bom', 'dc', 'pgp', 'jst'];

  var loadingNow = {};
  function loadScript(src, cb) {
    if (loadingNow[src]) { loadingNow[src].push(cb); return; }
    var waiters = loadingNow[src] = [cb];
    var fin = function () {
      delete loadingNow[src];
      waiters.forEach(function (f) { f && f(); });
    };
    var el = document.createElement('script');
    el.src = src; el.async = true;
    el.onload = fin;
    el.onerror = function() { console.warn('[RootScorecard] failed to load', src); fin(); };
    document.head.appendChild(el);
  }

  function dataFiles(light) {
    var need = [];
    if (!light && !window._strongsLookup) need.push('strongs_lookup.js?v=6');
    if (!window._strongsRoots)    need.push('strongs_roots.js?v=2');
    if (!window._bdbRoots)        need.push('bdb_roots.js?v=4');
    if (!window._rootProperNames) need.push('root_names.js?v=20');
    if (!window._shoroshimRoots)  need.push('shoroshim_roots.js?v=3');
    if (!window._rootGlossaryData) need.push('roots_glossary.js?v=' + RSC_V);
    if (!light && !window._attestedForms) need.push('attested_forms.js?v=' + RSC_V);
    return need;
  }

  function ensureStrongs(cb) {
    if (typeof window.ensureStrongsData === 'function' && !(window._strongsLookup && window._strongsRoots)) {
      window.ensureStrongsData(function () { ensureStrongs(cb); });
      return;
    }
    var need = dataFiles(false);
    if (!need.length) { cb(); return; }
    var n = 0;
    function done() { if (++n >= need.length) cb(); }
    need.forEach(function (f) { loadScript(cfg.base + f, done); });
  }

  function ensure(cb) {
    if (loadState === 2) { cb(); return; }
    pendingFills.ensureCbs = pendingFills.ensureCbs || [];
    pendingFills.ensureCbs.push(cb);
    if (loadState === 1) return;
    loadState = 1;
    ensureStrongs(function() {
      var n = 0;
      function done() {
        if (++n < 2) return;
        if (!window.RootEngine && WC.engine) window.RootEngine = WC.engine;
        if (window._rootConcordance && window.RootEngine) {
          keyIdx = {};
          var keys = window._rootConcordance.keys;
          for (var i = 0; i < keys.length; i++) keyIdx[keys[i]] = i;
          loadState = 2;
        } else {
          loadState = 0;
        }
        var cbs = pendingFills.ensureCbs || [];
        pendingFills.ensureCbs = [];
        cbs.forEach(function(f) { try { f(); } catch (e) {} });
      }
      if (!window.RootEngine && WC.engine) window.RootEngine = WC.engine;
      if (window.RootEngine) { n++; } else loadScript(cfg.base + 'root_engine.js?v=' + RSC_V, done);
      if (window._rootConcordance) { n++; } else loadScript(cfg.base + 'root_concordance.js?v=' + RSC_V, done);
      if (n >= 2) done();
    });
  }

  var WC_K = 512, WC_BLOCK = 32;
  function wcShardOf(k) {
    var s = String(k).replace(/[֑-ׇ]/g, '')
      .replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ')
      .replace(/ף/g, 'פ').replace(/ץ/g, 'צ');
    if (!/[א-ת]/.test(s)) return -1;
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % WC_K;
  }
  var WC = { on: null, light: 0, lightCbs: [], k: {}, r: {}, asked: {}, waiters: {}, engine: null, view: null,
             keyIdx: null, miss: null, after: false, cards: 0, whole: 0, rounds: 0 };
  var WC_MISS = { wcMiss: true };
  var WC_MAX_ROUNDS = 24, WC_MAX_PIECES = 48;

  function wcOn() {
    if (WC.on !== null) return WC.on;
    if (typeof window.swInApp !== 'function') return false;
    var ok = false;
    try {
      ok = typeof Proxy === 'function' && typeof Math.imul === 'function' && !window.swInApp() &&
           /^https?:$/.test(location.protocol) && !/[?&]wc=0(&|$)/.test(location.search || '');
    } catch (e) { ok = false; }
    WC.on = ok;
    return ok;
  }

  window._wcPut = function (kind, id, stamp, data) {
    var c = window._wcCore;
    var good = !!c && stamp === (kind === 'k' ? c.ks : c.rs);
    if (good) (kind === 'k' ? WC.k : WC.r)[id] = data;
    WC.asked[kind + id] = good ? 2 : 3;
  };

  function wcLight(cb) {
    if (WC.light === 2) { cb(true); return; }
    if (WC.light === 3) { cb(false); return; }
    WC.lightCbs.push(cb);
    if (WC.light === 1) return;
    WC.light = 1;
    var need = dataFiles(true), lazyEngine = !window.RootEngine, n = 0;
    if (!window._wcCore) need.push('wc/core.js?v=' + RSC_V);
    if (lazyEngine) need.push('root_engine.js?v=' + RSC_V);
    function finish() {
      var c = window._wcCore;
      var ok = !!(c && c.conc && c.conc.keys && c.K === WC_K && c.block === WC_BLOCK && window.RootEngine &&
                  window._strongsRoots && window._rootProperNames && window._rootGlossaryData);
      if (ok) {
        WC.engine = window.RootEngine;
        if (lazyEngine && loadState !== 2) { try { delete window.RootEngine; } catch (e) { window.RootEngine = undefined; } }
        WC.keyIdx = {};
        for (var i = 0; i < c.conc.keys.length; i++) WC.keyIdx[c.conc.keys[i]] = i;
      }
      WC.light = ok ? 2 : 3;
      var cbs = WC.lightCbs; WC.lightCbs = [];
      cbs.forEach(function (f) { try { f(ok); } catch (e) {} });
    }
    function done() { if (++n >= need.length) finish(); }
    if (!need.length) finish();
    else need.forEach(function (f) { loadScript(cfg.base + f, done); });
  }

  function wcLoad(ks, rs, cb) {
    var c = window._wcCore, left = 1, ok = true;
    function fin() { if (--left === 0) cb(ok); }
    function one(kind, id, stamp) {
      var key = kind + id, st = WC.asked[key];
      if (st === 2) return;
      if (st === 3) { ok = false; return; }
      left++;
      var mine = function () { if (WC.asked[key] !== 2) ok = false; fin(); };
      if (st === 1) { WC.waiters[key].push(mine); return; }
      WC.asked[key] = 1; WC.waiters[key] = [mine];
      loadScript(cfg.base + 'wc/' + kind + '/' + ('00' + id).slice(-3) + '.js?v=' + stamp, function () {
        if (WC.asked[key] !== 2) WC.asked[key] = 3;
        var w = WC.waiters[key] || []; delete WC.waiters[key];
        w.forEach(function (f) { f(); });
      });
    }
    var i;
    for (i = 0; i < ks.length; i++) one('k', ks[i], c.ks);
    for (i = 0; i < rs.length; i++) one('r', rs[i], c.rs);
    fin();
  }

  function wcGuess(surface) {
    var out = {}, parts = cleanSurface(surface).split('־');
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].replace(/[֑-ׇ]/g, '');
      for (var j = 0; j < 3 && p.length >= 2; j++) {
        var s = wcShardOf(p);
        if (s >= 0) out[s] = 1;
        if ('והבכלמש'.indexOf(p.charAt(0)) < 0) break;
        p = p.slice(1);
      }
    }
    return Object.keys(out);
  }

  function wcViews() {
    if (WC.view) return WC.view;
    var c = window._wcCore, own = Object.prototype.hasOwnProperty, NONE = {};
    function miss(kind, id) {
      var m = WC.miss;
      if (m) { if (kind === null) m.full = true; else (kind === 'k' ? m.k : m.r)[id] = 1; m.n++; }
      throw WC_MISS;
    }
    function walk() { miss(null); }
    function keyed(t) {
      function tab(key) {
        if (typeof key !== 'string') return null;
        var s = wcShardOf(key), src = s < 0 ? c.misc : WC.k[s];
        if (!src) miss('k', s);
        return own.call(src[t], key) ? src[t] : null;
      }
      return new Proxy({}, {
        get: function (tg, key) { var x = tab(key); return x ? x[key] : NONE[key]; },
        has: function (tg, key) { return tab(key) ? true : (key in NONE); },
        getOwnPropertyDescriptor: function (tg, key) {
          var x = tab(key);
          return x ? { value: x[key], writable: true, enumerable: true, configurable: true } : undefined;
        },
        ownKeys: walk, set: walk, defineProperty: walk, deleteProperty: walk
      });
    }
    var roots = new Proxy([], {
      get: function (tg, key) {
        if (key === 'length') return c.n;
        if (typeof key !== 'string' || !/^\d+$/.test(key)) walk();
        var i = +key;
        if (i >= c.n) return undefined;
        var b = Math.floor(i / c.block), blk = WC.r[b];
        if (!blk) miss('r', b);
        return blk[i - b * c.block];
      },
      has: function (tg, key) { return key === 'length' || (typeof key === 'string' && /^\d+$/.test(key) && +key < c.n); },
      ownKeys: walk, set: walk, defineProperty: walk, deleteProperty: walk, getOwnPropertyDescriptor: walk
    });
    var conc = {};
    for (var f in c.conc) conc[f] = c.conc[f];
    conc.roots = roots;
    WC.view = {
      L: keyed('L'), A: keyed('A'), conc: conc,
      forms: new Proxy({}, { get: walk, has: walk, ownKeys: walk, set: walk, getOwnPropertyDescriptor: walk }),
      ix: { sci: keyed('sci'), sciAll: keyed('sciAll'), ski: keyed('ski'), skiAll: keyed('skiAll'), bli: keyed('bli'),
            bin: c.ix.bin, aram: c.ix.aram, gem: c.ix.gem, vs: c.ix.vs, gender: c.ix.gender }
    };
    return WC.view;
  }

  var WC_GLOBALS = ['_strongsLookup', '_attestedForms', '_rootConcordance', '_rootWordForms', '_wcIndex', 'RootEngine'];
  function wcRun(run) {
    var W = window, v = wcViews(), keep = [], i, err = null;
    for (i = 0; i < WC_GLOBALS.length; i++) keep.push(W[WC_GLOBALS[i]]);
    var keepState = loadState, keepIdx = keyIdx;
    var m = WC.miss = { k: {}, r: {}, full: false, n: 0 };
    W._strongsLookup = v.L; W._attestedForms = v.A; W._rootConcordance = v.conc; W._rootWordForms = v.forms;
    W._wcIndex = v.ix; W.RootEngine = WC.engine;
    loadState = 2; keyIdx = WC.keyIdx;
    try { run(); } catch (e) { if (e !== WC_MISS) err = e; }
    loadState = keepState; keyIdx = keepIdx;
    for (i = 0; i < WC_GLOBALS.length; i++) {
      if (keep[i] !== undefined) W[WC_GLOBALS[i]] = keep[i];
      else { try { delete W[WC_GLOBALS[i]]; } catch (e2) { W[WC_GLOBALS[i]] = undefined; } }
    }
    WC.miss = null;
    if (err && !m.n) throw err;
    if (m.full) return false;
    if (m.n) return { k: Object.keys(m.k), r: Object.keys(m.r) };
    return null;
  }

  function wcWhole(run) { WC.whole++; ensure(run); }
  function wcTry(run, slotEl, round, pieces) {
    if (loadState === 2) { run(); return; }
    var was = slotEl.innerHTML;
    var need = wcRun(run);
    WC.rounds++;
    if (need === null) { WC.cards++; wcAfter(); return; }
    if (slotEl.innerHTML !== was) slotEl.innerHTML = was;
    var n = need ? need.k.length + need.r.length : 0;
    if (need === false || round >= WC_MAX_ROUNDS || pieces + n > WC_MAX_PIECES) { wcWhole(run); return; }
    wcLoad(need.k, need.r, function (ok) {
      if (!ok) { wcWhole(run); return; }
      wcTry(run, slotEl, round + 1, pieces + n);
    });
  }
  function wcFill(run, surface, slotEl) {
    wcLight(function (ok) {
      if (!ok) { wcWhole(run); return; }
      wcLoad(wcGuess(surface), [], function () { wcTry(run, slotEl, 0, 0); });
    });
  }
  function wcAfter() {
    if (WC.after) return;
    WC.after = true;
    if (metered()) return;
    var go = function () { try { ensure(function () {}); } catch (e) {} };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 1500);
  }

  function ensureRefs(cb) {
    if (refsState === 2 || window._rootConcordanceRefs) { refsState = 2; cb(); return; }
    refsWaiters.push(cb);
    if (refsState === 1) return;
    refsState = 1;
    loadScript(cfg.base + 'root_concordance_refs.js?v=' + RSC_V, function() {
      refsState = window._rootConcordanceRefs ? 2 : 0;
      var w = refsWaiters; refsWaiters = [];
      w.forEach(function(f) { try { f(); } catch (e) {} });
    });
  }

  function T(s) {
    var u = window.SW_UI, a = arguments;
    if (u) return u.t.apply(u, a);
    return String(s).replace(/\{(\d)\}/g, function (m, i) { var v = a[+i + 1]; return v == null ? '' : v; });
  }
  function VOL(vk) {
    var conc = window._rootConcordance || {}, en = (conc.volNames || {})[vk] || vk.toUpperCase(), u = window.SW_UI;
    return (u && u.he && u.book(en)) || en;
  }
  var MORPH_HE = [
    ['sequential imperfect (wayyiqtol)', 'עתיד מהופך'], ['sequential perfect', 'עבר מהופך'],
    ['infinitive absolute', 'מקור מוחלט'], ['infinitive construct', 'מקור נטוי'],
    ['passive participle', 'בינוני פעול'], ['qal passive', 'קל סביל'], ['proper name', 'שם פרטי'],
    ['with the article', 'עם ה״א הידיעה'], ['directional he', 'ה״א המגמה'], ['paragogic he', 'ה״א נוספת'],
    ['paragogic nun', 'נו״ן נוספת'], ['pronominal suffix', 'כינוי חבור'], ['definite article', 'ה״א הידיעה'],
    ['object marker', 'מילת המושא'],
    ['hithpalpel', 'הִתְפַּלְפֵּל'], ['hishtaphel', 'הִשְׁתַּפְעֵל'], ['hithpolel', 'הִתְפּוֹלֵל'], ['nithpalel', 'נִתְפַּעְלֵל'],
    ['nithpoel', 'נִתְפּוֹעֵל'], ['hithpoel', 'הִתְפּוֹעֵל'], ['hithpael', 'הִתְפַּעֵל'], ['nithpael', 'נִתְפַּעֵל'],
    ['hothpaal', 'הָתְפְּעַל'], ['niphal', 'נִפְעַל'], ['hiphil', 'הִפְעִיל'], ['hophal', 'הֻפְעַל'], ['piel', 'פִּעֵל'],
    ['pual', 'פֻּעַל'], ['polel', 'פּוֹלֵל'], ['polal', 'פּוֹלַל'], ['poel', 'פּוֹעֵל'], ['poal', 'פּוֹעַל'],
    ['palel', 'פַּעְלֵל'], ['pulal', 'פֻּעְלַל'], ['pilpel', 'פִּלְפֵּל'], ['polpal', 'פֻּלְפַּל'], ['pealal', 'פְּעַלְעַל'],
    ['pilel', 'פִּעְלֵל'], ['tiphil', 'תִּפְעִיל'], ['qal', 'קַל'],
    ['peal', 'פְּעַל'], ['peil', 'פְּעִיל'], ['hithpeel', 'הִתְפְּעֵל'], ['ithpeel', 'אִתְפְּעֵל'], ['pael', 'פַּעֵל'],
    ['hithpaal', 'הִתְפַּעַל'], ['ithpaal', 'אִתְפַּעַל'], ['haphel', 'הַפְעֵל'], ['aphel', 'אַפְעֵל'], ['shaphel', 'שַׁפְעֵל'],
    ['saphel', 'סַפְעֵל'], ['hithaphel', 'הִתְהַפְעַל'], ['ishtaphel', 'אִשְׁתַּפְעַל'], ['ithpoel', 'אִתְפּוֹעֵל'],
    ['perfect', 'עבר'], ['imperfect', 'עתיד'], ['cohortative', 'עתיד מוארך'], ['jussive', 'עתיד מקוצר'],
    ['imperative', 'ציווי'], ['participle', 'בינוני'],
    ['adjective', 'שם תואר'], ['conjunction', 'מילת חיבור'], ['adverb', 'תואר הפועל'], ['noun', 'שם עצם'],
    ['pronoun', 'כינוי'], ['preposition', 'מילת יחס'], ['suffix', 'סיומת'], ['particle', 'מילית'], ['verb', 'פועל'],
    ['cardinal', 'מספר יסודי'], ['ordinal', 'מספר סודר'], ['gentilic', 'שם יחס'], ['demonstrative', 'רומז'],
    ['indefinite', 'סתמי'], ['interrogative', 'שאלה'], ['personal', 'גוף'], ['relative', 'זיקה'],
    ['affirmation', 'חיוב'], ['exhortation', 'זירוז'], ['interjection', 'מילת קריאה'], ['negative', 'שלילה'],
    ['1st', 'גוף ראשון'], ['2nd', 'גוף שני'], ['3rd', 'גוף שלישי'], ['masc.', 'זכר'], ['fem.', 'נקבה'],
    ['common', 'זכר ונקבה'], ['both', 'זכר ונקבה'], ['sing.', 'יחיד'], ['plur.', 'רבים'], ['dual', 'זוגי'],
    ['absolute', 'נפרד'], ['construct', 'נסמך'], ['determined', 'מיודע'], ['Aramaic', 'ארמית']
  ];
  function morphShown(en) {
    var u = window.SW_UI;
    if (!u || !u.he) return en;
    return String(en).split(' + ').map(function (seg) {
      var out = [], rest = ' ' + seg + ' ';
      while (rest.trim()) {
        var hit = null;
        for (var i = 0; i < MORPH_HE.length && !hit; i++) {
          if (rest.indexOf(' ' + MORPH_HE[i][0] + ' ') === 0) hit = MORPH_HE[i];
        }
        if (hit) { out.push(hit[1]); rest = ' ' + rest.slice(hit[0].length + 2); }
        else { var w = rest.trim().split(' ')[0]; out.push(w); rest = ' ' + rest.trim().slice(w.length) + ' '; }
      }
      return out.join(' ');
    }).join(' + ');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function num(n) {
    return String(n == null ? '' : n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function cons(x) {
    return String(x || '').replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '').trim();
  }
  function cleanSurface(s) {
    return String(s || '').replace(/[׃\[\]*]/g, '').trim();
  }

  function lookup(surface) {
    if (loadState !== 2) return null;
    var s = cleanSurface(surface);
    if (!s) return null;
    var root = window.RootEngine.getRoot(s);
    var idx = keyIdx[root];
    if (idx === undefined) return null;
    return { idx: idx, key: root, entry: window._rootConcordance.roots[idx] };
  }

  function lookupAll(surface, glossText) {
    if (loadState !== 2) return [];
    var s = cleanSurface(surface);
    if (!s) return [];
    var parts = (window.RootEngine && window.RootEngine.getRoots)
      ? window.RootEngine.getRoots(s, glossText) : [{ part: s, root: window.RootEngine.getRoot(s) }];
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var idx = keyIdx[parts[i].root];
      if (idx === undefined) continue;
      out.push({ part: parts[i].part, idx: idx, key: parts[i].root,
                 entry: window._rootConcordance.roots[idx] });
    }
    return out;
  }

  function _strongsConsIdx() {
    if (window._strongsConsIdxCache) return window._strongsConsIdxCache;
    var idx = {}, S = window._strongsRoots || {};
    var fin = { 'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ' };
    var strip = function (w) { return String(w || '').replace(/[\u0591-\u05C7]/g, '')
                             .replace(/[ךםןףץ]/g, function (c) { return fin[c]; }); };
    for (var n in S) {
      var c = strip(S[n].w);
      if (!c) continue;
      var cur = idx[c];
      if (!cur) { idx[c] = n; continue; }
      var better = (S[n].p && !S[cur].p) ||
                   (!!S[n].p === !!S[cur].p && S[n].g && !S[cur].g);
      if (better) idx[c] = n;
    }
    var idx2 = {};
    for (var n2 in S) {
      var c2 = strip(S[n2].w);
      if (!c2) continue;
      var d = c2.charAt(0) + c2.slice(1).replace(/[וי]/g, '');
      if (d.length < 3 || idx2[d]) continue;
      idx2[d] = idx[c2] || n2;
    }
    window._strongsConsIdxCache = { exact: idx, demater: idx2 };
    return window._strongsConsIdxCache;
  }
  var ROOT_STRONGS = {
    '\u05D0\u05B6\u05DC': 'H0413',
    '\u05E2\u05B4\u05DD': 'H5973',
    '\u05D0\u05B7\u05DC': 'H0408',
    '\u05D1\u05B5\u05BC\u05D9\u05DF': 'H0996',
    '\u05D3\u05B4\u05BC\u05D9': 'H1768',
    '\u05E8\u05B9\u05E2\u05B6\u05D4': 'H7462',
    '\u05D0\u05B2\u05D1\u05B8\u05DC': 'H0061',
    '\u05D4\u05B5\u05E0\u05B8\u05BC\u05D4': 'H2007',
    '\u05E4\u05B9\u05BC\u05D4': 'H6311',
    '\u05E2\u05B4\u05D5\u05B5\u05BC\u05E8': 'H5787',
    '\u05D7\u05B8\u05DC\u05B8\u05DC': 'H2491',
    '\u05DC\u05D5\u05BC': 'H3863',
    '\u05E9\u05B8\u05C2\u05E2\u05B4\u05D9\u05E8': 'H8163',
    '\u05E2\u05B9\u05DC': 'H5923',
    '\u05D7\u05B8\u05DC\u05B8\u05D1': 'H2461',
    '\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05D4': 'H8304',
    '\u05D9\u05B0\u05E4\u05BB\u05E0\u05B6\u05BC\u05D4': 'H3312',
    '\u05DE\u05B8\u05DB\u05B4\u05D9\u05E8': 'H4353',
    '\u05D1\u05B0\u05BC\u05DE\u05D5\u05B9': 'H1119',
    '\u05DC\u05B0\u05DE\u05D5\u05B9': 'H3926',
  };
  function _strongsForCons(key) {
    if (ROOT_STRONGS[key]) return ROOT_STRONGS[key];
    var c = _strongsConsIdx();
    var fin = { 'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ' };
    var k = String(key || '').replace(/[ךםןףץ]/g, function (ch) { return fin[ch]; });
    if (c.exact[k]) return c.exact[k];
    var d = k.charAt(0) + k.slice(1).replace(/[וי]/g, '');
    return d.length >= 3 ? c.demater[d] : null;
  }
  function _familyNumbers(key) {
    var cache = window._rscFamilyNumsCache;
    if (!cache) {
      var S = window._strongsRoots, RE = window.RootEngine;
      if (!S || !RE || !RE.familyOf) return [];
      cache = {};
      for (var n in S) {
        var fk = '';
        try { fk = RE.familyOf(n); } catch (e) { fk = ''; }
        if (fk) (cache[fk] = cache[fk] || []).push(n);
      }
      window._rscFamilyNumsCache = cache;
    }
    return cache[key] || [];
  }
  function _familyRootNumber(key) {
    var nums = _familyNumbers(key), S = window._strongsRoots || {};
    if (nums.length === 1) return nums[0];
    var prim = nums.filter(function (n) { return S[n] && !S[n].r && !S[n].u; });
    if (prim.length !== 1) return '';
    var P = prim[0];
    for (var i = 0; i < nums.length; i++) {
      var e = S[nums[i]];
      if (nums[i] !== P && !(e && (e.u === P || e.r === P))) return '';
    }
    return P;
  }
  function _strongsGloss(num) {
    var S = window._strongsRoots || {};
    var seen = {};
    while (num && S[num] && !seen[num]) {
      seen[num] = 1;
      if (S[num].g) return S[num].g;
      num = S[num].r || S[num].u;
    }
    return '';
  }
  function _isNameEntry(e) {
    var x = String(e && e.x || '').replace(/^[^A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+/, ''), c = x.charAt(0);
    return !!c && c === c.toUpperCase() && c !== c.toLowerCase();
  }
  var _NAME_STOP = /^(The|And|Of|To|Unto|In|Into|From|With|For|By|Upon|On|At|Against|Before|After|Over|Under|Through|Toward|Towards|Between|Among|Out|Son|Sons|Daughter|Daughters|Children|King|Kings|Queen|Land|House|Men|Man|People|City|Cities|River|Mount|Mountain|Wife|Brother|Brethren|Father|Fathers|Mother|God|Lord|LORD|O|Even|Also|All|But|That|Which|Who|Nor|Or|As|Like|Till|Until|His|Her|Their|My|Our|Your|Is|Was|Be|It|This|These|Those|Not|No|A|An|Now|Behold|Yea|Thus|So|Then|When|If|Because|Therefore|Wherefore|Every|Each|Some|Many|Other|Another|Same|Own|Great|Holy|Whole|Half|Both)$/;
  function _corpusName(key) {
    var rc = window._rootConcordance;
    if (!rc || !keyIdx || keyIdx[key] === undefined) return '';
    var g = rc.roots[keyIdx[key]].g || {}, tally = {}, total = 0, best = '', bn = 0;
    for (var gl in g) {
      var n = g[gl]; total += n;
      var ws = gl.replace(/[^A-Za-z'\-]+/g, ' ').split(' ').filter(Boolean);
      for (var k = 0; k < ws.length; k++) {
        var w = ws[k].replace(/^-+|-+$/g, '');
        if (w.length < 2 || !/^[A-Z]/.test(w) || _NAME_STOP.test(w)) continue;
        tally[w] = (tally[w] || 0) + n;
        if (tally[w] > bn) { bn = tally[w]; best = w; }
        break;
      }
    }
    return (best && bn * 2 >= total) ? best : '';
  }
  function rootDisplay(key) {
    var heb = key, translit = '', meaning = '';
    if (/^H\d+$/.test(key) && window._strongsRoots && window._strongsRoots[key]) {
      var e = window._strongsRoots[key];
      heb = e.w || key; meaning = e.g || _strongsGloss(e.r || e.u) || '';
      if (typeof window.transliterateHtml === 'function') { try { translit = window.transliterateHtml(heb); } catch (eT) {} }
      if (!translit) translit = esc(e.x || '');
      var gd = window._rootGlossaryData || {};
      var cur = gd[key];
      if (!cur) {
        var cons = heb.replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '');
        var rc = window._rootConcordance;
        var claimed = rc && rc.keys && rc.keys.indexOf(cons) >= 0;
        if (!claimed && !_isNameEntry(e)) cur = gd[cons];
      }
      if (cur && cur.meaning) meaning = cur.meaning;
      else if (_isNameEntry(e)) { var cn = _corpusName(key); if (cn) meaning = cn; }
    } else {
      var _pf = (window._bdbRootForms || {})[key];
      if (_pf && /[\u05B0-\u05BC\u05C7]/.test(_pf)) heb = _pf;
      else if (window.RootEngine && window.RootEngine.toSofit) heb = window.RootEngine.toSofit(key);
      var cur2 = (window._rootGlossaryData || {})[key], _lineFace = false;
      if (cur2 && cur2.meaning) {
        meaning = cur2.meaning;
        var _m1 = /^\s*\(([^)]+)\)/.exec(cur2.meaning);
        if (_m1) { var _f1 = _m1[1].split(/[,·;]/)[0].replace(/\s+(I|II|III|IV)\s*$/, '').trim(); if (/^[\u0591-\u05F4]+$/.test(_f1)) { heb = _f1; _lineFace = /[\u05B0-\u05BC\u05C7]/.test(_f1); } }
        if (_consOf(heb) !== _consOf(key) && /^\s*\([^)]*\)\s*to\s/i.test(cur2.meaning) &&
            _pf && /[\u05B0-\u05BC\u05C7]/.test(_pf) && _consOf(_pf) === _consOf(key) && _hidesRoot(heb, key)) heb = _pf;
      }
      else if (window._rootProperNames && window.RootEngine && window._rootProperNames[window.RootEngine.normFinals(key)]) {
        var cn2 = _corpusName(key); if (cn2) meaning = cn2;
      }
      if (!meaning || heb === key) {
        var cn0 = _corpusName(key);
        if (cn0) { if (!meaning) meaning = cn0; }
        else {
        var sNum = _strongsForCons(key);
        if (sNum) {
          if (!meaning) meaning = window._strongsRoots[sNum].g || _strongsGloss(sNum);
          if (heb === key && !_lineFace && window._strongsRoots[sNum].w) heb = window._strongsRoots[sNum].w;
        }
        }
      }
      if (heb === key && !_lineFace) {
        try {
          var rc2 = window._rootConcordance;
          var ix2 = rc2 && rc2.keys ? rc2.keys.indexOf(key) : -1;
          if (ix2 >= 0 && rc2.roots[ix2] && rc2.roots[ix2].f) {
            var bf = '', bn = -1, bl = 1e9, fmap = rc2.roots[ix2].f;
            for (var fk in fmap) {
              var fl = fk.replace(/[֑-ׇ]/g, '').length;
              if (fl < bl || (fl === bl && fmap[fk] > bn)) { bl = fl; bn = fmap[fk]; bf = fk; }
            }
            if (bf) heb = bf;
          }
        } catch (e3) {}
      }
      if (typeof window.transliterateHtml === 'function') { try { translit = window.transliterateHtml(heb); } catch (e2) {} }
    }
    return { heb: heb, translit: translit, meaning: meaning };
  }

  function bookNameFor(vol, chapId) {
    if (vol === 'dc') {
      var md = chapId.match(/^dc(\d+)/);
      if (md) return 'D&C ' + md[1];
      var mo = chapId.match(/^od(\d+)/);
      if (mo) return 'OD ' + mo[1];
      return chapId;
    }
    var list = (window._rootConcordance.books || {})[vol] || [];
    for (var i = 0; i < list.length; i++) {
      if (chapId.indexOf(list[i].p) === 0) return list[i].n;
    }
    return chapId;
  }
  function chapterLabel(vol, chapId) {
    var book = bookNameFor(vol, chapId);
    if (vol === 'dc') return book;
    var mf = chapId.match(/fac(\d+)$/);
    if (mf) return book + ' Facsimile ' + mf[1];
    var mc = chapId.match(/ch(\d+)$/);
    return mc ? book + ' ' + mc[1] : book + ' ' + chapId;
  }
  function refHref(vol, chapId, v) {
    var hash = (typeof window.NavEngineHashFor === 'function')
      ? window.NavEngineHashFor(vol, chapId) : chapId;
    var deep = vol === 'bom' ? (hash + (v ? ':' + v : '')) : (hash + (v ? '&v=' + v : ''));
    if (vol === cfg.vol) return '#' + deep;
    return cfg.base + PAGES[vol] + '#' + deep;
  }

  var MORPH_STEM = { q: 'qal', N: 'niphal', p: 'piel', P: 'pual', h: 'hiphil', H: 'hophal', t: 'hithpael',
    o: 'polel', O: 'polal', r: 'hithpolel', m: 'poel', M: 'poal', k: 'palel', K: 'pulal', Q: 'qal passive',
    l: 'pilpel', L: 'polpal', f: 'hithpalpel', D: 'nithpael', j: 'pealal', i: 'pilel', u: 'hothpaal',
    c: 'tiphil', v: 'hishtaphel', w: 'nithpalel', y: 'nithpoel', z: 'hithpoel' };
  var MORPH_STEM_A = { q: 'peal', Q: 'peil', u: 'hithpeel', p: 'pael', P: 'ithpaal', M: 'hithpaal', a: 'aphel',
    h: 'haphel', s: 'saphel', e: 'shaphel', H: 'hophal', i: 'ithpeel', t: 'hishtaphel', v: 'ishtaphel',
    w: 'hithaphel', o: 'polel', z: 'ithpoel', r: 'hithpolel', f: 'hithpalpel' };
  var MORPH_CONJ = { p: 'perfect', q: 'sequential perfect', i: 'imperfect', w: 'sequential imperfect (wayyiqtol)',
    h: 'cohortative', j: 'jussive', v: 'imperative', r: 'participle', s: 'passive participle',
    a: 'infinitive absolute', c: 'infinitive construct' };
  var MORPH_POS = { A: 'adjective', C: 'conjunction', D: 'adverb', N: 'noun', P: 'pronoun', R: 'preposition',
    S: 'suffix', T: 'particle', V: 'verb' };
  var MORPH_TYPE = { A: { a: '', c: 'cardinal', g: 'gentilic', o: 'ordinal' },
    N: { c: '', g: 'gentilic', p: 'proper name' },
    P: { d: 'demonstrative', f: 'indefinite', i: 'interrogative', p: 'personal', r: 'relative' },
    R: { d: 'with the article' },
    S: { d: 'directional he', h: 'paragogic he', n: 'paragogic nun', p: 'pronominal suffix' },
    T: { a: 'affirmation', d: 'definite article', e: 'exhortation', i: 'interrogative', j: 'interjection',
         m: 'demonstrative', n: 'negative', o: 'object marker', r: 'relative' } };
  var MORPH_PGN = { '1': '1st', '2': '2nd', '3': '3rd', m: 'masc.', f: 'fem.', c: 'common', b: 'both',
    s: 'sing.', p: 'plur.', d: 'dual', a: 'absolute', 'c_': 'construct', 'd_': 'determined' };
  function morphSeg(code, aramaic) {
    if (!code) return '';
    var pos = code.charAt(0), rest = code.slice(1), out = [];
    if (pos === 'V') {
      out.push((aramaic ? MORPH_STEM_A : MORPH_STEM)[rest.charAt(0)] || '');
      out.push(MORPH_CONJ[rest.charAt(1)] || '');
      var pgn = rest.slice(2);
      var f = [];
      for (var i = 0; i < pgn.length; i++) {
        var ch = pgn.charAt(i);
        if (i === 0 && /[123]/.test(ch)) f.push(MORPH_PGN[ch]);
        else if (/[mfcb]/.test(ch) && f.length < 2 && !/plur|sing|dual/.test(f.join(' '))) f.push(MORPH_PGN[ch]);
        else if (/[spd]/.test(ch) && !/plur|sing|dual/.test(f.join(' '))) f.push(MORPH_PGN[ch]);
        else if (/[acd]/.test(ch)) f.push(ch === 'c' ? 'construct' : ch === 'd' ? 'determined' : 'absolute');
      }
      return (out.join(' ') + ' ' + f.join(' ')).replace(/\s+/g, ' ').trim();
    }
    var name = MORPH_POS[pos] || pos, t = (MORPH_TYPE[pos] || {})[rest.charAt(0)];
    var tail = rest.slice(1), g = [], numbered = false;
    if (t !== undefined) { if (t) g.push(t); } else tail = rest;
    for (var k = 0; k < tail.length; k++) {
      var c2 = tail.charAt(k), pos_ = k;
      if (/[123]/.test(c2)) g.push(MORPH_PGN[c2]);
      else if (/[mfcb]/.test(c2) && pos_ <= 1) g.push(MORPH_PGN[c2]);
      else if (/[spd]/.test(c2) && pos_ <= 2 && !numbered) { g.push(MORPH_PGN[c2]); numbered = true; }
      else if (/[acd]/.test(c2)) g.push(c2 === 'c' ? 'construct' : c2 === 'd' ? 'determined' : 'absolute');
    }
    if (pos === 'S' && t) name = '';
    return (name + ' ' + g.join(' ')).replace(/\s+/g, ' ').trim();
  }
  var _nounGender = null;
  function nounGenderIndex(A) {
    var out = {}, seen = {};
    for (var k in A) {
      var e = A[k];
      if (!e || !e[0] || !e[1]) continue;
      var segs = String(e[1]).replace(/^[HA]/, '').split('/');
      var s = seen[e[0]] || (seen[e[0]] = { m: 0, f: 0, b: 0, x: 0 });
      for (var i = 0; i < segs.length; i++) {
        var m = /^Nc([mfb])s/.exec(segs[i]);
        if (m) s[m[1]] += (+e[3] || 1);
        if (/^(A|V|Np)/.test(segs[i])) s.x += (+e[3] || 1);
      }
    }
    for (var h in seen) {
      var g = seen[h];
      var w = g.m > g.f ? 'm' : 'f', rest = g.m + g.f - g[w] + g.x;
      if (g[w] > 2 && g[w] * 2 > g.b && rest * 25 <= g[w]) out[h] = w;
    }
    return out;
  }
  function nounGender(strongs) {
    if (!strongs) return '';
    var pre = !_nounGender && window._wcIndex && window._wcIndex.gender;
    if (pre) return pre[strongs] || '';
    if (!_nounGender) _nounGender = nounGenderIndex(window._attestedForms || {});
    return _nounGender[strongs] || '';
  }
  function morphLabel(code, strongs) {
    var segs = String(code || '').replace(/^[HA]/, '').split('/');
    var lang = /^A/.test(code) ? 'Aramaic ' : '';
    var gen = nounGender(strongs);
    return lang + segs.map(function (sg) {
      if (gen && /^Nc([mf][pd]|b)/.test(sg)) sg = 'Nc' + gen + sg.slice(3);
      return morphSeg(sg, !!lang);
    }).filter(Boolean).join(' + ');
  }
  var _PAST = {}, _NOT_PAST = {};
  ('was were had did said went came saw gave took brought sent spake spoke made stood sat fell heard told knew found kept left ' +
   'slept wept laid led fled fed bore begat built bought brake broke burnt caught chose clave dealt drew drank drove dwelt ate ' +
   'fought forgot forgat forsook gat got grew held lost met paid ran rose sang sank sought sold shook shot shone slew smote ' +
   'sware swore taught tore thought threw trod understood wrote won wrought withheld overcame overtook became began arose ' +
   'awoke abode felt beheld besought clothed crept flew froze hung knelt lent meant overthrew rang rode stole struck strove ' +
   'swam swept wore wove blew forgave withdrew withstood stuck befell').split(' ').forEach(function (w) { _PAST[w] = 1; });
  ('need feed heed speed bleed breed proceed succeed exceed seed weed shed wed bed red hundred indeed naked wicked sacred ' +
   'kindred').split(' ').forEach(function (w) { _NOT_PAST[w] = 1; });
  var _LEAD = /^(and|but|for|then|now|so|that|when|if|as|because|therefore|wherefore|yea|behold|or|nor|neither|not|who|which|whom|what|whatsoever|whosoever|after|before|until|while|though|lest|even|also|moreover|how|why|where|o|surely|again|only|let|shall|will|shalt|wilt|may|might|can|could|would|should|must|do|did|does|have|has|hath|had|am|is|are|was|were)$/;
  function glossSays(gloss) {
    var w = String(gloss || '').toLowerCase().replace(/\bi[ -](pray|beseech)([ -](you|thee|thy))?\b/g, ' ').match(/[a-z]+/g) || [];
    var who = '', i, SUBJ = { i: '1s', we: '1p', thou: '2', ye: '2', he: '3s', she: '3s', they: '3p' };
    for (i = 0; i < w.length && !who; i++) {
      if (SUBJ.hasOwnProperty(w[i])) who = SUBJ[w[i]];
      else if ((w[i] === 'you' || w[i] === 'it') && i + 1 < w.length && w.slice(0, i).every(function (x) { return _LEAD.test(x); })) who = w[i] === 'you' ? '2' : '3s';
    }
    var rest = w.filter(function (x) { return !SUBJ.hasOwnProperty(x) && x !== 'you' && x !== 'it' && x !== 'not' && x !== 'also' && x !== 'there'; });
    while (rest.length && /^(and|but|for|then|now|so|that|when|if|as|because|therefore|wherefore|yea|behold|or|nor|neither|who|which|whom|what|whatsoever|whosoever|after|before|until|while|though|lest|even|moreover|how|why|where|o|surely|again|only)$/.test(rest[0])) rest.shift();
    var v = rest[0] || '', later = w.some(function (x) { return /^(shall|shalt|will|wilt|may|might|let|should|would|can|could)$/.test(x); });
    return { who: who, to: v === 'to', later: later, be: /^(am|is|are|was|were|be|been|art)$/.test(v), have: /^(have|has|had|hath|hast)$/.test(w.filter(function (x) { return !/^(no|none|not|any|it|them|also|a|an|the)$/.test(x); }).pop() || ''),
      done: !later && (_PAST[v] === 1 || (/..ed$/.test(v) && !_NOT_PAST[v])) };
  }
  function _verbSeg(code) {
    var s = String(code || '').replace(/^[HA]/, '').split('/');
    for (var i = 0; i < s.length; i++) if (s[i].charAt(0) === 'V') return s[i];
    return '';
  }
  function _readingFits(code, says) {
    var v = _verbSeg(code), c = v.charAt(2), p = v.charAt(3), n = v.slice(-1), who = says.who;
    if (!v) return who && !says.be && !/(^[HA]|\/)(A|D|Pp)/.test(code) ? -1 : 0;
    if (c === 'r' || c === 's') return 0;
    if (c === 'a') return 0;
    if (c === 'c') return says.to ? 1 : 0;
    if (c === 'v') return (who && who !== '2') || says.done || says.to ? -1 : 0;
    if (who && who.charAt(0) !== p) return -1;
    if (c === 'q' && says.done) return -1;
    if (who === '1s' && n === 'p' || who === '1p' && n === 's') return -1;
    return who || (says.done && c === 'p') ? 1 : 0;
  }
  function _twins(code, points) {
    var v = _verbSeg(code), stem = v.charAt(1), c = v.charAt(2), pgn = v.slice(3), out = [];
    var put = function (nv) { out.push(code.replace(v, nv)); };
    var bare = points.replace(/^ו[ְ-ּ]*/, '');
    var mirror = /^[torflmzwy]$/.test(stem) || (stem === 'h' && /^ה(וֹ|ֹו|ֵי)/.test(bare));
    var vav = /^[HA]C\//.test(code), done = vav ? 'q' : 'p';
    if (/^[iwj]$/.test(c) && pgn === '3fs') put('V' + stem + c + '2ms');
    if (/^[iwj]$/.test(c) && pgn === '2ms') put('V' + stem + c + '3fs');
    if (/^[iwj]$/.test(c) && pgn === '2fp') put('V' + stem + c + '3fp');
    if (mirror && c === 'v' && pgn === '2mp') { put('V' + stem + 'p3cp'); if (vav) put('V' + stem + 'q3cp'); }
    if (mirror && /^[pq]$/.test(c) && pgn === '3cp') put('V' + stem + 'v2mp');
    if (mirror && stem !== 'h' && c === 'v' && pgn === '2ms') {
      if (/\/Sh$/.test(code)) out.push(code.replace(v, 'V' + stem + 'p3fs').replace(/\/Sh$/, ''));
      else { put('V' + stem + 'p3ms'); if (vav) put('V' + stem + 'q3ms'); }
    }
    if (mirror && stem !== 'h' && /^[pq]$/.test(c) && pgn === '3ms') put('V' + stem + 'v2ms');
    if (c === 'v' && pgn === '2ms' && stem !== 'h') put('V' + stem + 'c');
    if (c === 'q') put('V' + stem + 'p' + pgn);
    var ni = /^\u05E0\u05B4/.test(bare);
    if (ni && stem === 'N' && /^(p3ms|rmsa)$/.test(c + pgn)) put('Vqi1cp');
    if (ni && stem === 'N' && c + pgn === 'p3fs') put('Vqh1cp');
    if (ni && v === 'Vqi1cp' && code.indexOf('/S') < 0) put(/ֶה$/.test(points) ? 'VNrmsa' : 'VNp3ms');
    return out;
  }
  function parseByGloss(pz, gloss, points, joined) {
    if (!pz || !pz.morph || !gloss) return pz;
    if (joined && !_verbSeg(pz.morph)) return pz;
    var says = glossSays(gloss);
    if (!says.who && !says.done && !says.to && !says.later) return pz;
    if (says.have) return pz;
    if (_readingFits(pz.morph, says) >= 0) return pz;
    var list = String(pz.parses || '').split(';').filter(Boolean).map(function (r) { r = r.split('|'); return { morph: r[0], strongs: r[1], segments: r[2] || '' }; });
    var all = list.slice();
    [pz].concat(list).forEach(function (r) { if (!_verbSeg(r.morph)) return; _twins(r.morph, points || '').forEach(function (m) { all.push({ morph: m, strongs: r.strongs, segments: r.segments }); }); });
    var best = null, top = _verbSeg(pz.morph) ? -1 : 0, num = { '1s': 's', '3s': 's', '1p': 'p', '3p': 'p' }[says.who] || '';
    all.forEach(function (r) {
      if (r.morph.charAt(0) !== pz.morph.charAt(0)) return;
      if (!_verbSeg(pz.morph) && num && /^V.[^rs]/.test(_verbSeg(r.morph)) && _verbSeg(r.morph).slice(-1) !== num) return;
      if (says.be && /Vqi1cp|Vqh1cp/.test(r.morph)) return;
      var f = _readingFits(r.morph, says);
      if (f > top || (f === top && best && best.strongs !== pz.strongs && r.strongs === pz.strongs)) { top = f; best = r; }
    });
    return best ? { strongs: best.strongs, morph: best.morph, segments: best.segments.split('/').length === best.morph.split('/').length ? best.segments : '', n: pz.n, alts: pz.alts, parses: pz.parses } : pz;
  }
  function wordParse(piece, gloss, whole) {
    var RE = window.RootEngine, pz = null;
    try { pz = RE && RE.parse ? RE.parse(piece) : null; } catch (e) { pz = null; }
    return pz ? parseByGloss(pz, gloss, RE.pointedKey(piece), /[\u05BE]/.test(String(whole || '').replace(/^\u05BE+|\u05BE+$/g, ''))) : null;
  }

  function _hidesRoot(head, key) {
    var h = _consOf(head).replace(/^(הת|הו|ה|נ|ת)/, '').replace(/[וי]/g, ''), k = _consOf(key), i = 0;
    for (var j = 0; j < h.length; j++) { i = k.indexOf(h.charAt(j), i); if (i < 0) return false; i++; }
    return true;
  }
  function _consOf(heb) {
    return String(heb || '').replace(/[\u0591-\u05C7]/g, '').replace(/[ךםןףץ]/g, function (c) { return { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }[c]; });
  }
  function narrowSense(sense, glossText) {
    if (!sense || !glossText) return sense;
    var m = /^(\s*\([^)]+\)\s*)([^—]*)$/.exec(sense);
    if (!m) return sense;
    var head = m[1], alts = m[2].split(/,\s*/).map(function (a) { return a.trim(); }).filter(Boolean);
    if (alts.length < 2) return sense;
    var g = ' ' + String(glossText).toLowerCase().replace(/[^a-z' ]/g, ' ') + ' ';
    var stem = function (w) { return w.toLowerCase().replace(/(ies|es|s|ed|ing)$/, ''); };
    var gw = g.split(/\s+/).filter(Boolean).map(stem);
    var found = alts.filter(function (a) {
      return a.split(/\s+/).some(function (w) { var sw = stem(w.replace(/[^a-z']/gi, '')); return sw.length >= 3 && gw.indexOf(sw) >= 0; });
    });
    return found.length === 1 ? head + found[0] : sense;
  }
  function senseFor(meaning, lemma, glossText, isVerb) {
    if (!meaning) return '';
    var dash = meaning.indexOf(' — ');
    var body = dash >= 0 ? meaning.slice(0, dash) : meaning, refs = dash >= 0 ? meaning.slice(dash) : '';
    var parts = body.split(/;\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
    var want = lemma ? _consOf(lemma) : '';
    var points = function (s) { s = String(s || '').replace(/[\u0591-\u05AF\u05BD]/g, ''); return s.normalize ? s.normalize('NFC') : s; };
    var verbal = function (p) { return /^\s*\([^)]*\)\s*to\s/i.test(p); };
    var hits = [], exact = [];
    if (want) {
      for (var i = 0; i < parts.length; i++) {
        var m = /^\s*\(([^)]+)\)/.exec(parts[i]);
        if (!m) continue;
        var forms = m[1].split(/[,·]/).map(function (f) { return f.replace(/\s+(I|II|III|IV)\s*$/, '').trim(); });
        if (forms.some(function (f) { return points(f) === points(lemma); })) exact.push(parts[i]);
        if (forms.some(function (f) { return _consOf(f) === want; })) hits.push(parts[i]);
      }
    }
    if (parts.length >= 2 && exact.length === 1) return narrowSense(exact[0], glossText) + refs;
    if (parts.length >= 2 && hits.length === 1 && isVerb != null && verbal(hits[0]) !== isVerb) {
      var kind = isVerb ? parts.filter(verbal) : [];
      if (kind.length === 1) return narrowSense(kind[0], glossText) + refs;
      return meaning;
    }
    if (parts.length >= 2 && hits.length === 1) return narrowSense(hits[0], glossText) + refs;
    if (parts.length === 1) return narrowSense(parts[0], glossText) + refs;
    return meaning;
  }

  var _FUNCTION_MORPH = /^(T[ocrndmi]|Rd?|C|D|Pi|Pp[0-9a-z]*|Sp[0-9a-z]*)$/;
  function isFunctionWord(morph) {
    if (!morph) return false;
    var segs = String(morph).replace(/^H/, '').split('/').filter(Boolean);
    if (!segs.length) return false;
    for (var i = 0; i < segs.length; i++) {
      if (!_FUNCTION_MORPH.test(segs[i].replace(/^H/, ''))) return false;
    }
    return true;
  }

  function isParticle(pz) {
    return !!(pz && pz.morph && isFunctionWord(pz.morph) && !/(^|;)[^|;]*Ac[mfb]/.test(pz.parses || ''));
  }

  function detailHtml(found, surface, glossText) {
    var entry = found.entry;
    var d = rootDisplay(found.key);
    var conc = window._rootConcordance;
    var total = 0, totalVerses = 0;
    entry.c.forEach(function(n) { total += n; });
    entry.vc.forEach(function(n) { totalVerses += n; });
    var h = '';
    var pzEarly = wordParse(found.part || surface, glossText, surface);
    var isFn = isParticle(pzEarly);
    var pieceSurface = found.part || cleanSurface(surface) || surface;
    var pz = wordParse(pieceSurface, glossText, surface);
    var hgNum = '';
    try { hgNum = (window.RootEngine && window.RootEngine.homographNumber) ? window.RootEngine.homographNumber(pieceSurface, glossText) : ''; } catch (eH) { hgNum = ''; }
    if (hgNum && pz && pz.strongs && pz.strongs !== hgNum) pz = null;
    var _RE = window.RootEngine, _SR = window._strongsRoots || {};
    var _kc = found.key ? (/^H\d{4}$/.test(found.key) ? _consOf(_SR[found.key] && _SR[found.key].w) : _consOf(found.key)) : '';
    var _hgOther = '';
    try { _hgOther = (_RE && _RE.homographOther) ? _RE.homographOther(pieceSurface, glossText) : ''; } catch (eK) { _hgOther = ''; }
    var _otherWord = function (num) {
      if (!num || !/^H[0-8]/.test(num) || !found.key || !_RE || !_RE.familyOf) return false;
      if (_RE.familyOf(num) === found.key) return false;
      if (_hgOther && _hgOther === _RE.familyOf(num)) return true;
      if (_RE.isNameEntry && _RE.isNameEntry(num)) return true;
      var lw = _consOf(_SR[num] && _SR[num].w);
      return !!lw && String(_kc || '').indexOf(lw) < 0;
    };
    if (pz && pz.strongs && (/(^[HA]|\/)Np/.test(pz.morph || '') && !(_RE && _RE.isNameEntry && _RE.isNameEntry(pz.strongs) && _RE.familyOf(pz.strongs) === found.key) || _otherWord(pz.strongs))) pz = null;
    var wordNum = hgNum || (pz && pz.strongs) ||
      (window._strongsLookup && (window._strongsLookup[pieceSurface] || window._strongsLookup[surface])) || '';
    if (wordNum && !hgNum && _otherWord(wordNum)) wordNum = '';
    var famNums = (!wordNum && !isFn && found.key) ? _familyNumbers(found.key) : [];
    if (famNums.length === 1) wordNum = famNums[0];
    var rootNum = (!wordNum && !isFn && found.key) ? _familyRootNumber(found.key) : '';
    var wordLemma =wordNum && window._strongsRoots && window._strongsRoots[wordNum] ? window._strongsRoots[wordNum].w : '';
    var isVerb = pz && pz.morph ? String(pz.morph).replace(/^[HA]/, '').split('/').some(function (sg) { return sg.charAt(0) === 'V'; }) : null;
    var meaningLine = senseFor(d.meaning, wordLemma, glossText, isVerb);
    if (meaningLine) {
      var _here = cons(found.part || cleanSurface(surface));
      meaningLine = meaningLine.replace(/\s*\(([^()]*)\)\s*$/, function (m, inner) {
        if (/[a-z0-9]/i.test(inner)) return m;
        if (!/[\u05D0-\u05EA]/.test(inner)) return m;
        return cons(inner).split(/[,\u00b7;]\s*/).indexOf(_here) >= 0 ? '' : m;
      }).trim();
    }

    if (pz && pz.morph) {
      h += '<div class="rsc-parse">' + esc(morphShown(morphLabel(pz.morph, pz.strongs))) +
        (pz.segments ? ' · <span style="font-family:\'David Libre\',serif">' + esc(pz.segments.replace(/\//g, ' · ')) + '</span>' : '') +
        (pz.n ? ' <span class="rsc-dim">(' + T('{0}× in the Tanakh', num(pz.n)) + ')</span>' : '') + '</div>';
    }

    var strongsChip = function (n, title) {
      return '<span class="rsc-strongs" role="button" tabindex="0" data-strongs="' +
        esc(n) + '" title="' + esc(title) + '">' + esc(n) + '</span>';
    };
    var showRootLine = !isFn && cons(d.heb) && cons(d.heb) !== cons(found.part || cleanSurface(surface));
    var meaningNum = wordNum || (showRootLine ? '' : rootNum);
    if (meaningLine || meaningNum) {
      h += '<div class="rsc-meaning">' + (meaningLine ? esc(meaningLine) : '') +
        (meaningNum ? strongsChip(meaningNum, T('Open in the dictionary')) : '') + '</div>';
    }
    if (showRootLine) {
      h += '<div class="rsc-rootline"><span class="rsc-root">' +
        '<span style="font-family:\'David Libre\',serif">' + esc(d.heb) + '</span>' +
        (d.translit ? ' <span class="rsc-dim">(' + d.translit + ')</span>' : '') +
        '</span>' + (rootNum ? strongsChip(rootNum, T('The root’s entry in the dictionary')) : '') + '</div>';
    }
    if (!isFn) {
      var SHOW_ORDER = ['bom', 'dc', 'pgp', 'ot', 'nt', 'jst'];
      var volN = function (vk) { var vi = VOL_ORDER.indexOf(vk); return vi >= 0 ? (entry.c[vi] || 0) : 0; };
      var volLabel = VOL;
      var present = SHOW_ORDER.filter(function (vk) { return volN(vk) > 0; });
      if (present.length) {
        h += '<div class="rsc-strip" role="img" aria-label="' + T('Where it occurs:') + ' ' +
          esc(present.map(function (vk) { return volLabel(vk) + ' ' + num(volN(vk)); }).join(', ')) + '">';
        present.forEach(function (vk) {
          h += '<span class="rsc-seg rsc-v-' + vk + (vk === cfg.vol ? ' rsc-seg-here' : '') + '" style="flex-grow:' + volN(vk) + '"></span>';
        });
        h += '</div>';
      }
      h += '<div class="rsc-chips">';
      present.forEach(function (vk) {
        h += '<span class="rsc-chip rsc-v-' + vk + (vk === cfg.vol ? ' rsc-chip-here' : '') + '">' + esc(volLabel(vk)) + ' ' + num(volN(vk)) + '</span>';
      });
      h += '</div>';
    }
    var senseKey = '';
    var senseSurface = found.part || cleanSurface(surface) || surface;
    try { senseKey = (window.RootEngine && window.RootEngine.senseClass) ? window.RootEngine.senseClass(senseSurface) : ''; } catch (eS) {}
    var sense = (!isFn && senseKey && entry.s && entry.s[senseKey]) || null;
    if (sense && sense.n && sense.n < total) {
      var pct = Math.round((sense.n / total) * 100);
      h += '<div class="rsc-sense">' + esc(sense.g) +
           '<span class="rsc-dim"> · ' + T('{0}% of this root’s uses', pct) + '</span></div>';
    } else {
      sense = null;
    }
    if (isFn) return h;
    if ((sense ? sense.n : total) <= REF_CAP) {
      h += '<button type="button" class="rsc-refs-link rsc-refs-btn"' +
           (sense ? ' data-sense="' + esc(senseKey) + '"' : '') + '>' +
           T('View all {0} references →', num(sense ? sense.n : total)) + '</button>';
    }
    if (!window.SW_EDITION && !/dictionary\.html$/.test(location.pathname)) {
      h += '<a class="rsc-dict-link" href="' + esc(cfg.base + 'dictionary.html#' + encodeURIComponent(found.key)) + '">' + T('Full entry in the dictionary') + '</a>';
    }
    return h;
  }

  var fillToken = 0;
  function fill(slotEl, surface, glossText) {
    surface = String(surface || '').replace(/^[\s.,;:?!()]+|[\s.,;:?!()]+$/g, '');
    if (!slotEl) return;
    var card = slotEl.closest && slotEl.closest('#word-popup');
    if (card) {
      card.scrollTop = 0;
      requestAnimationFrame(function () { card.scrollTop = 0; });
    }
    var tt = translitTermParts(surface);
    if (tt.all) { slotEl.innerHTML = ttNoteHtml(surface); return; }
    var numNote = numeralNote(surface, glossText);
    if (numNote) { slotEl.innerHTML = numNote; return; }
    var initNote = initialNote(surface, glossText);
    if (initNote) { slotEl.innerHTML = initNote; return; }
    var ttHtml = tt.parts.length ? tt.parts.map(function(p) {
      return '<div class="rsc-block"><div class="rsc-part"><span style="font-family:\'David Libre\',serif">' + esc(p) + '</span></div>' + ttNoteHtml(p) + '</div>';
    }).join('') : '';
    var token = ++fillToken;
    var doFill = function() {
      if (token !== fillToken) return;
      if (!document.contains(slotEl)) return;
      if (loadState !== 2) return;
      var all = lookupAll(surface, glossText);
      if (!all.length) {
        var s2 = cleanSurface(surface);
        var parts2 = (s2 && window.RootEngine && window.RootEngine.getRoots)
          ? window.RootEngine.getRoots(s2, glossText) : [];
        var mini = '';
        for (var pi2 = 0; pi2 < parts2.length; pi2++) {
          var k2 = parts2[pi2].root;
          if (!k2) continue;
          var d2 = rootDisplay(k2);
          if (!d2.meaning) continue;
          var heb2 = d2.heb, tr2 = d2.translit;
          if (!/[ְ-ׇּׁׂ]/.test(heb2)) {
            heb2 = parts2[pi2].part;
            tr2 = '';
            if (typeof window.transliterateHtml === 'function') { try { tr2 = window.transliterateHtml(heb2); } catch (eT2) {} }
          }
          mini += '<div class="rsc-block">' +
            '<span class="rsc-root"><span style="font-family:\'David Libre\',serif">' + esc(heb2) + '</span>' +
            (tr2 ? ' <span style="font-size:0.85em;opacity:0.7;">(' + tr2 + ')</span>' : '') + '</span>' +
            '<br><span style="font-style:italic;opacity:0.85;font-size:0.9em;">' + esc(d2.meaning) + '</span>' +
            '<div style="font-size:0.8em;opacity:0.6;margin-top:0.3em;">Chapter-heading vocabulary: no verse occurrences</div>' +
            '</div>';
        }
        if (mini || ttHtml) slotEl.innerHTML = mini + ttHtml;
        return;
      }
      if (all.length > 1) {
        var contentful = [];
        for (var fi = 0; fi < all.length; fi++) {
          var pzF = null;
          try { pzF = window.RootEngine && window.RootEngine.parse && window.RootEngine.parse(all[fi].part || surface); } catch (eF) { pzF = null; }
          if (!isParticle(pzF)) contentful.push(all[fi]);
        }
        if (contentful.length) all = contentful;
      }
      var html = '';
      for (var bi = 0; bi < all.length; bi++) {
        html += '<div class="rsc-block" data-rsc-block="' + bi + '">';
        if (all.length > 1) {
          html += '<div class="rsc-part"><span style="font-family:\'David Libre\',serif">' +
                  esc(all[bi].part) + '</span></div>';
        }
        html += detailHtml(all[bi], surface, glossText) + '</div>';
      }
      slotEl.innerHTML = html + ttHtml;
      var blocks = slotEl.querySelectorAll('.rsc-block');
      for (var bj = 0; bj < blocks.length; bj++) {
        (function(blk, found) {
          var rootLink = blk.querySelector('.rsc-root');
          if (rootLink && typeof window.openGlossaryAtRoot === 'function') {
            rootLink.addEventListener('click', function(ev) {
              ev.stopPropagation();
              window.openGlossaryAtRoot(found.key);
            });
          }
          var sNums = blk.querySelectorAll('.rsc-strongs');
          if (typeof window.openGlossaryAtRoot === 'function') {
            Array.prototype.forEach.call(sNums, function (sNum) {
              var openDict = function (ev) {
                ev.stopPropagation();
                ev.preventDefault();
                window.openGlossaryAtRoot(sNum.getAttribute('data-strongs') || '');
              };
              sNum.addEventListener('click', openDict);
              sNum.addEventListener('keydown', function (ev) {
                if (ev.key === 'Enter' || ev.key === ' ') openDict(ev);
              });
            });
          }
          var refsLink = blk.querySelector('.rsc-refs-link');
          if (refsLink) {
            refsLink.addEventListener('click', function(ev) {
              ev.stopPropagation();
              if (typeof window.closePopup === 'function') { try { window.closePopup(); } catch (e) {} }
              openPanel(found.idx, refsLink.getAttribute('data-sense') || '', found.key);
            });
          }
        })(blocks[bj], all[bj]);
      }
    };
    if (loadState === 2) { doFill(); return; }
    if (wcOn()) { wcFill(doFill, surface, slotEl); return; }
    ensure(doFill);
  }

  var panelEl = null;
  function buildPanel() {
    if (panelEl && !document.body.contains(panelEl)) panelEl = null;
    if (panelEl) return panelEl;
    panelEl = document.createElement('div');
    panelEl.id = 'rsc-panel';
    panelEl.innerHTML =
      '<div class="rsc-panel-backdrop"></div>' +
      '<div class="rsc-panel-card" role="dialog" aria-label="' + T('All references') + '">' +
        '<div class="rsc-panel-head">' +
          '<div class="rsc-panel-title"></div>' +
          '<button type="button" class="rsc-panel-close" aria-label="' + T('Close') + '">×</button>' +
        '</div>' +
        '<div class="rsc-panel-body"></div>' +
      '</div>';
    document.body.appendChild(panelEl);
    panelEl.querySelector('.rsc-panel-backdrop').addEventListener('click', closePanel);
    panelEl.querySelector('.rsc-panel-close').addEventListener('click', closePanel);
    panelEl.addEventListener('click', function(e) {
      var a = e.target.closest ? e.target.closest('a.rsc-ref') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (typeof window.NavEngineFollow === 'function') {
        e.preventDefault();
        closePanel();
        window.NavEngineFollow(href);
        return;
      }
      try {
        if (typeof window.NavEngineMarkReturn === 'function') window.NavEngineMarkReturn(href);
      } catch (eR) {}
      if (href.charAt(0) === '#') {
        closePanel();
        setTimeout(function () {
          try { if (typeof window.NavEngineShowReturn === 'function') window.NavEngineShowReturn(); } catch (eS) {}
        }, 400);
      }
    });
    return panelEl;
  }
  function closePanel() {
    if (panelEl) panelEl.classList.remove('open');
  }


  function canRenderRef(book, ch) {
    if (!book || !ch) return false;
    return !!(window.SWVerses && window.SWVerses.has(book, ch));
  }


  function collectVerseRefs(refs, order) {
    var out = [];
    if (!refs || refs._b) return out;
    order.forEach(function(vk) {
      var chObj = refs[vk];
      if (!chObj) return;
      Object.keys(chObj).forEach(function(chapId) {
        var m = chapId.match(/ch(\d+)/) || chapId.match(/(\d+)/);
        var ch = m ? parseInt(m[1], 10) : null;
        if (!ch) return;
        var book = bookNameFor(vk, chapId);
        if (!canRenderRef(book, ch)) return;
        (chObj[chapId] || []).forEach(function(v) {
          out.push({ vol: vk, book: book, ch: ch, v: v });
        });
      });
    });
    return out;
  }

  function studiedMatcher(rootKey, senseKey) {
    var RE = window.RootEngine;
    if (!RE || !RE.getRoots) return null;
    var cache = {};
    return function(hw) {
      if (hw in cache) return cache[hw];
      var hit = false;
      try {
        var parts = RE.getRoots(hw) || [];
        for (var i = 0; i < parts.length; i++) {
          if (parts[i].root !== rootKey) continue;
          if (!senseKey) { hit = true; break; }
          if (RE.senseClass && RE.senseClass(parts[i].part) === senseKey) { hit = true; break; }
        }
      } catch (e) { hit = false; }
      cache[hw] = hit;
      return hit;
    };
  }

  function renderOneVerse(host, r, markFn) {
    if (!window.SWVerses) return;
    var card = document.createElement('div');
    card.className = 'rsc-il-card';
    var place = r.book + ' ' + r.ch + ':' + r.v;
    card.innerHTML = '<div class="rsc-il-ref">' + esc(window.SW_UI ? window.SW_UI.ref(place) : place) + '</div>' +
                     '<div class="rsc-il-body"><span class="rsc-il-load">' + T('Loading Hebrew…') + '</span></div>';
    host.appendChild(card);
    window.SWVerses.get(r.book, r.ch, r.v, function(words) {
      var html = window.SWVerses.interlinearHtml(words, markFn);
      if (!html) { if (card.parentNode) card.parentNode.removeChild(card); return; }
      card.querySelector('.rsc-il-body').innerHTML = html;
    });
  }

  function appendInterlinearSection(body, refs, order, markFn) {
    if (!window.SWVerses) return;
    var list = collectVerseRefs(refs, order);
    if (!list.length) return;
    var wrap = document.createElement('div');
    wrap.className = 'rsc-il-wrap';
    var head = document.createElement('div');
    head.className = 'rsc-vol-title';
    head.textContent = T('The verses ({0})', list.length);
    wrap.appendChild(head);
    var host = document.createElement('div');
    host.className = 'rsc-il-host';
    wrap.appendChild(host);
    var more = document.createElement('button');
    more.className = 'rsc-il-more';
    wrap.appendChild(more);
    body.insertBefore(wrap, body.firstChild);
    var i = 0, FIRST = 25, BATCH = 25;
    function renderNext() {
      var end = Math.min(i + (i === 0 ? FIRST : BATCH), list.length);
      for (; i < end; i++) renderOneVerse(host, list[i], markFn);
      if (i >= list.length) { more.style.display = 'none'; return; }
      more.textContent = T('Show {0} more of {1} remaining', Math.min(BATCH, list.length - i), list.length - i);
    }
    more.addEventListener('click', function(ev) { ev.stopPropagation(); renderNext(); });
    renderNext();
  }

  function openPanel(idx, senseKey, key) {
    if (loadState !== 2) {
      var p0 = buildPanel();
      p0.querySelector('.rsc-panel-title').innerHTML = '';
      p0.querySelector('.rsc-panel-body').innerHTML = '<div class="rsc-loading">' + T('Loading references…') + '</div>';
      p0.classList.add('open');
      ensure(function () {
        if (loadState !== 2 || !p0.classList.contains('open')) return;
        var i2 = key != null && keyIdx[key] !== undefined ? keyIdx[key] : idx;
        openPanel(i2, senseKey);
      });
      return;
    }
    var conc = window._rootConcordance;
    var entry = conc.roots[idx];
    var senseRec = (senseKey && entry.s && entry.s[senseKey]) || null;
    var d = rootDisplay(conc.keys[idx]);
    var p = buildPanel();
    p.querySelector('.rsc-panel-title').innerHTML =
      '<span style="font-family:\'David Libre\',serif;font-size:1.25em;">' + esc(d.heb) + '</span>' +
      (d.translit ? ' <span style="opacity:0.75;font-size:0.85em;">' + d.translit + '</span>' : '') +
      (d.meaning ? '<div class="rsc-panel-meaning">' + esc(d.meaning) + '</div>' : '');
    var body = p.querySelector('.rsc-panel-body');
    body.innerHTML = '<div class="rsc-loading">' + T('Loading references…') + '</div>';
    p.classList.add('open');
    ensureRefs(function() {
      var senseAll = (window._rootSenseRefs || [])[idx];
      var refs = (senseKey && senseAll && senseAll[senseKey]) ||
                 (window._rootConcordanceRefs || [])[idx];
      var scoped = !!(senseKey && senseAll && senseAll[senseKey]);
      if (!refs) { body.innerHTML = '<div class="rsc-loading">' + T('No references found.') + '</div>'; return; }
      var h = '';
      if (scoped && senseRec) {
        h += '<div class="rsc-note">' + T('Showing only where this word means {0}: {1} uses in {2} verses, of {3} for the whole root.',
             '<b>' + esc(senseRec.g) + '</b>', senseRec.n, senseRec.v,
             (entry.c || []).reduce(function(a, b) { return a + b; }, 0)) + '</div>';
      }
      var order = [cfg.vol].concat(VOL_ORDER.filter(function(v) { return v !== cfg.vol; }));
      if (refs._b) {
        h += '<div class="rsc-note">' + T(scoped ? 'This sense appears too often to list verse by verse. The card’s volume counts show where it is concentrated.'
             : 'This root appears too often to list verse by verse. The card’s volume counts show where it is concentrated.') + '</div>';
      } else {
        order.forEach(function(vk) {
          var chObj = refs[vk];
          if (!chObj) return;
          var vi = VOL_ORDER.indexOf(vk);
          h += '<div class="rsc-vol"><div class="rsc-vol-title">' + esc(VOL(vk)) +
               ' <span class="rsc-vol-count">' + T('{0} uses · {1} verses', entry.c[vi], entry.vc[vi]) + '</span></div>';
          var byBook = {};
          var bookOrder = [];
          Object.keys(chObj).forEach(function(chapId) {
            var bn = bookNameFor(vk, chapId);
            if (!byBook[bn]) { byBook[bn] = []; bookOrder.push(bn); }
            byBook[bn].push(chapId);
          });
          bookOrder.forEach(function(bn) {
            h += '<div class="rsc-book"><span class="rsc-book-name">' + esc(window.SW_UI ? window.SW_UI.ref(bn) : bn) + '</span> ';
            var parts = [];
            byBook[bn].forEach(function(chapId) {
              var mc = chapId.match(/ch(\d+)$/);
              var mf = chapId.match(/fac(\d+)$/);
              var chNum = vk === 'dc' ? '' : (mf ? ('F' + mf[1]) : (mc ? mc[1] : chapId));
              var verses = chObj[chapId];
              var links = verses.map(function(v) {
                return '<a class="rsc-ref" href="' + esc(refHref(vk, chapId, v)) + '">' + v + '</a>';
              }).join(', ');
              parts.push((chNum ? chNum + ':' : '') + links);
            });
            h += parts.join(' · ') + '</div>';
          });
          h += '</div>';
        });
      }
      body.innerHTML = h;
      appendInterlinearSection(body, refs, order, studiedMatcher(conc.keys[idx], scoped ? senseKey : ''));
    });
  }



  var glossaryCache = null;
  function glossaryEntries(excludeSet) {
    if (loadState !== 2) return null;
    if (glossaryCache) return glossaryCache;
    var conc = window._rootConcordance;
    var curated = window._rootGlossaryData || {};
    var out = [];
    for (var i = 0; i < conc.keys.length; i++) {
      var key = conc.keys[i];
      if (excludeSet && excludeSet.has && excludeSet.has(key)) continue;
      var entry = conc.roots[i];
      var total = 0;
      for (var v = 0; v < entry.c.length; v++) total += entry.c[v];
      var d = rootDisplay(key);
      var cons = d.heb.replace(/[֑-ֽֿ-׀׃-ׇ]/g, '');
      var cInfo = curated[key] || curated[cons] || {};
      var meaning = cInfo.meaning || d.meaning;
      if (!meaning) {
        var topG = '', topN = 0;
        for (var g in entry.g) if (entry.g[g] > topN) { topN = entry.g[g]; topG = g; }
        meaning = topG.replace(/^(and |the |to |in |from |as |that |by |for |with |a |an )+/g, '');
      }
      var chips = '<div class="rsc-chips">';
      VOL_ORDER.forEach(function(vk, vi) {
        var n = entry.c[vi];
        if (!n) return;
        chips += '<span class="rsc-chip' + (vk === cfg.vol ? ' rsc-chip-here' : '') + '">' +
          esc(VOL(vk)) + ' ' + n + '</span>';
      });
      chips += '</div><span class="rsc-gloss-refs" data-rsc-idx="' + i +
        '">' + T('View all references →') + '</span>';
      out.push({
        root: key,
        displayHeb: d.heb,
        displayTranslit: d.translit,
        meaning: meaning || '',
        category: cInfo.category || 'Uncategorized',
        count: total,
        forms: entry.f || {},
        glosses: entry.g || {},
        exampleVerse: '',
        verseRefs: {},
        biblicalRefs: cInfo.biblicalRefs || [],
        _rscIdx: i,
        _rscChips: chips
      });
    }
    glossaryCache = out;
    return out;
  }
  document.addEventListener('click', function(e) {
    var el = e.target && e.target.closest ? e.target.closest('.rsc-gloss-refs') : null;
    if (!el) return;
    e.stopPropagation();
    openPanel(parseInt(el.getAttribute('data-rsc-idx'), 10));
  }, true);

  window.RootScorecard = {
    init: function(options) {
      cfg.vol = options.vol || '';
      cfg.base = options.base || '';
    },
    ensure: ensure,
    ensureRefs: ensureRefs,
    ready: function() { return loadState === 2; },
    pieces: function () {
      return { on: wcOn(), light: WC.light, cards: WC.cards, whole: WC.whole, rounds: WC.rounds, asked: Object.keys(WC.asked).length,
               drop: function () { WC.k = {}; WC.r = {}; WC.asked = {}; } };
    },
    lookup: lookup,
    fill: fill,
    display: rootDisplay,
    glossaryEntries: glossaryEntries,
    isTranslitTerm: isTranslitTerm,
    translitTermParts: translitTermParts,
    ttNoteHtml: ttNoteHtml,
    openPanel: openPanel,
    closePanel: closePanel,
    listable: function(n) { return (parseInt(n, 10) || 0) <= REF_CAP; },
    num: num
  };
})();
