(function () {
  'use strict';
  function T(x) {
    var u = window.SW_UI, a = arguments;
    if (u) return u.t.apply(u, a);
    return String(x).replace(/\{(\d)\}/g, function (m, k) { var v = a[+k + 1]; return v == null ? '' : v; });
  }

  var SPEEDS = [0.3, 0.4, 0.5, 0.6, 0.75, 1.0];
  var RATE = 0.3;
  var PHRASE_GAP = 420;
  var COMMA_GAP = 240;

  var PITCH_TOP  = 1.06;
  var PITCH_STEP = 0.03;
  var PITCH_MIN  = 0.94;
  var PITCH_END  = 0.88;
  var RATE_END   = 0.92;

  var ASK_HE    = /^\u05D4\u05B2/;
  var ASK_GLOSS = /^(is|are|was|were|am|do|does|did|can|could|shall|will|would|has|have|had|why|what|who|whom|whose|where|when|how|whether|should)\b/i;
  var ASK_ALWAYS = { '\u05D4\u05B2\u05DC\u05B9\u05D0': 1,
                     '\u05D4\u05B2\u05DC\u05D5\u05B9\u05D0': 1,
                     '\u05D4\u05B2\u05DB\u05B4\u05D9': 1 };

  var ASK_WORD = { '\u05DC\u05DE\u05D4':1, '\u05DE\u05D3\u05D5\u05E2':1, '\u05DE\u05D9':1,
                   '\u05DE\u05D4':1, '\u05D0\u05D9\u05DA':1, '\u05D0\u05D9\u05DB\u05D4':1,
                   '\u05D0\u05D9\u05D4':1, '\u05D0\u05E0\u05D4':1, '\u05DE\u05EA\u05D9':1,
                   '\u05DB\u05DE\u05D4':1, '\u05D0\u05D9':1, '\u05D1\u05DE\u05D4':1,
                   '\u05DC\u05DE\u05D9':1 };
  var ASK_WORD_GLOSS = /\b(why|who|whom|whose|what|how|where|when|whither|wherein|wherewith|wherefore)\b/i;
  var POINTS_ANY = /[\u0591-\u05BD\u05BF-\u05C7]/g;

  function opensQuestion(el) {
    var h = el.getAttribute('data-h') || '';
    var seg = h.split('\u05BE')[0];
    var g = ((el.querySelector('.gl') || {}).textContent || '').replace(/-/g, ' ').trim();
    if (ASK_HE.test(seg)) {
      if (ASK_ALWAYS[seg]) return true;
      return ASK_GLOSS.test(g);
    }
    if (ASK_WORD[seg.replace(POINTS_ANY, '')]) return ASK_WORD_GLOSS.test(g);
    return false;
  }

  function asksNothing(key) {
    var k = String(key || ''), all = window.SW_ASK_ALL, inside = window.SW_ASK_IN || {};
    if (!all || !all[k.split('|')[0]]) return false;
    return !(window.SW_ASK && window.SW_ASK[k]) && !(k in inside);
  }

  var PITCH_CMD  = 1.14;
  var RATE_CMD   = 0.94;
  var PITCH_CMD_END = 0.84;

  var NOT_CMD = /^(he|she|they|i|we|it)\b|^and (he|she|they|i|we|it)\b|\b(hath|hast|has|had|was|were|shall|will|would|is|are|am|did|does)\b|\b(?:i|we|they|you|ye|he|she|it) have\b/i;
  var OK_ED   = /\b(heed|feed|speed|need|exceed|proceed|succeed|indeed|seed|deed)\b/i;

  function isCommand(el) {
    var t = window.SW_IMPERATIVE;
    if (!t || !window.RootEngine || !RootEngine.pointedKey) return false;
    var h = el.getAttribute('data-h') || '';
    var parts = h.split('\u05BE');
    var form = false;
    for (var i = 0; i < parts.length && !form; i++) form = !!t[RootEngine.pointedKey(parts[i])];
    if (!form) return false;
    var g = ((el.querySelector('.gl') || {}).textContent || '').replace(/-/g, ' ').trim();
    if (!g || NOT_CMD.test(g)) return false;
    var lastWord = g.split(/\s+/).pop() || '';
    if (/ed$/.test(lastWord) && !OK_ED.test(g)) return false;
    return true;
  }

  var PITCH_ASK  = 1.22;
  var RATE_ASK   = 1.0;
  var MAX_PHRASE = 9;
  var MIN_PHRASE = 4;

  try {
    var stored = parseFloat(localStorage.getItem('sw-read-rate'));
    if (stored > 0) RATE = stored;
  } catch (e) {}

  var BREAK_BEFORE = [
    /^וְעַתָּה/, /^לָכֵן/, /^עַל־?כֵּן/, /^וַיְהִי/, /^יַעַן/,
    /^וְאַף/, /^פֶּן/, /^כִּי/, /^ו?ְ?הִנֵּה/,
    /^ו[ַָ][איתנ]/
  ];
  var BINDS_HEB = [/^אֵת/, /^אֶת/, /^כׇּל/, /^כָּל/];
  var BINDS = /\b(of|in|to|unto|with|from|upon|on|all|the|a|under|over|before|after|against|among|between|into|through|beneath|above|beside|toward|towards|about|and)$/i;

  var SUBST = [
    [/יְהוָה/g, 'אֲדֹנָי'],
    [/יְהוִה/g, 'אֱלֹהִים']
  ];

  var YAV = /\u05B8\u05D9\u05D5$/;
  var QATAN = /[\u05C7\u05B3]/g;
  var HOLAM_VAV    = /\u05BA/g;
  var SILENT_MARKS = /[\u05BF\u05C4\u05C5]/g;
  var POINTS = /[\u0591-\u05BD\u05BF-\u05C7]/g;

  var ADONAI = '\u05D0\u05B2\u05D3\u05B9\u05E0\u05B8\u05D9';
  var ELOHIM = '\u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD';
  var NAME_PREFIXED = /^([\u05D1\u05DB\u05DC\u05DE\u05D5\u05D4\u05E9][\u0591-\u05C7]*)\u05D9[\u0591-\u05C7]*\u05D4[\u0591-\u05C7]*\u05D5([\u0591-\u05C7]*)\u05D4[\u0591-\u05C7]*$/;
  var SAY_AS = {
    '\u05DE\u05B0\u05E6\u05B7\u05D5\u05B6\u05BC\u05D4':
      '\u05DE\u05B4\u05E6\u05B0\u05D5\u05B6\u05D4',
    '\u05D5\u05BC\u05DE\u05B0\u05E6\u05B7\u05D5\u05B6\u05BC\u05D4':
      '\u05D5\u05BC\u05DE\u05B4\u05E6\u05B0\u05D5\u05B6\u05D4',
    '\u05DB\u05C7\u05BC\u05DC': '\u05DB\u05D5\u05DC',
    '\u05D5\u05B7\u05D9\u05B0\u05D4\u05B4\u05D9': '\u05D5\u05B7\u05D9\u05B0\u05D4\u05B4\u05D9',

    '\u05DB\u05B8\u05BC\u05DC': '\u05DB\u05D5\u05DC',

    '\u05D9\u05BB\u05DC\u05B7\u05BC\u05D3\u05B0\u05EA\u05B4\u05BC\u05D9':
      '\u05D9\u05BB\u05DC\u05B7\u05D3\u0020\u05EA\u05B4\u05D9',

    '\u05D5\u05BC\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05D4':
      '\u05D5\u05BC\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05E2',
    '\u05DC\u05B4\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05D4':
      '\u05DC\u05B4\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05E2',
    '\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05D4':
      '\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05E2',

  };

  var LETTER = /[\u05D0-\u05EA]/;
  var MARK   = /[\u0591-\u05C7]/;
  var VOWEL  = /[\u05B0-\u05BB\u05C7]/;
  var HOLAM  = /[\u05B9\u05BA]/;
  var DAGESH = '\u05BC';

  function units(w) {
    var out = [], i = 0;
    while (i < w.length) {
      if (!LETTER.test(w[i])) { i++; continue; }
      var j = i + 1;
      while (j < w.length && MARK.test(w[j])) j++;
      out.push([w[i], w.slice(i + 1, j)]);
      i = j;
    }
    return out;
  }

  function deGeminateVav(w) {
    if (w.indexOf(' ') >= 0) return w.split(' ').map(deGeminateVav).join(' ');
    var u = units(w), out = '';
    for (var i = 0; i < u.length; i++) {
      var ch = u[i][0], m = u[i][1];
      if (ch === '\u05D5' && m.indexOf(DAGESH) >= 0 &&
          (VOWEL.test(m) || (i > 0 && VOWEL.test(u[i - 1][1])))) {
        m = m.split(DAGESH).join('');
      }
      out += ch + m;
    }
    return out;
  }

  function ktivMale(w) {
    var u = units(w), out = '';
    for (var i = 0; i < u.length; i++) {
      var ch = u[i][0], m = u[i][1];
      var prevVowel = i > 0 && VOWEL.test(u[i - 1][1]);
      if (ch === '\u05D5') {
        if (i === 0) out += ch;
        else if (m.indexOf('\u05BA') >= 0) out += '\u05D5\u05D5';
        else if (HOLAM.test(m) || m === DAGESH || m === '')
          out += prevVowel ? '\u05D5\u05D5' : '\u05D5';
        else out += '\u05D5\u05D5';
      } else if (HOLAM.test(m) || m.indexOf('\u05BB') >= 0) {
        out += ch + '\u05D5';
      } else {
        out += ch;
      }
    }
    return out;
  }


  var SAY_BARE = {
    '\u05D9\u05D7\u05D3\u05D5': '\u05D9\u05D7\u05D3\u05D9\u05D5',
    '\u05E2\u05E9\u05D5': '\u05E2\u05E9\u05D9\u05D5'
  };

  function endsInV(w) {
    var u = units(w);
    if (u.length < 2) return false;
    var last = u[u.length - 1];
    return last[0] === '\u05D5' && last[1] === '' && VOWEL.test(u[u.length - 2][1]);
  }

  function _units(w) {
    var out = [], i, j, m;
    for (i = 0; i < w.length; i++) {
      if (!/[\u05D0-\u05EA]/.test(w[i])) continue;
      for (j = i + 1, m = ''; j < w.length && /[\u0591-\u05C7]/.test(w[j]); j++) m += w[j];
      out.push({ c: w[i], marks: m, at: i, end: j });
    }
    return out;
  }
  var _LONG = /[\u05B8]/;
  function voiceShevaNa(w) {
    if (w.indexOf(' ') >= 0)
      return w.split(' ').map(voiceShevaNa).join(' ');
    var u = _units(w), out = w, edits = [], n, cur, prev, next, na;
    for (n = 0; n < u.length; n++) {
      cur = u[n];
      if (cur.marks.indexOf('\u05B0') < 0) continue;
      prev = n > 0 ? u[n - 1] : null;
      next = n < u.length - 1 ? u[n + 1] : null;
      na = false;
      if (n === u.length - 1) na = false;
      else if (n === 0)
        na = cur.marks.indexOf('\u05BC') >= 0 &&
             '\u05D1\u05DB\u05E4'.indexOf(cur.c) < 0;
      else if (cur.marks.indexOf('\u05BC') >= 0 &&
               prev && /[\u05B1-\u05BB\u05C7]/.test(prev.marks)) na = true;
      else if (prev && prev.marks.indexOf('\u05B0') >= 0) na = true;
      else if (next && next.c === cur.c) na = true;
      else if (prev && _LONG.test(prev.marks.replace(/\u05BC/g, ''))) na = true;
      if (na && cur.marks.indexOf('\u05BC') >= 0 &&
          '\u05D1\u05DB\u05E4'.indexOf(cur.c) >= 0 &&
          prev && prev.marks.indexOf('\u05B0') >= 0 &&
          !/[\u05B1-\u05BB\u05C7]/.test(prev.marks)) na = false;
      if (na) edits.push(cur);
    }
    for (n = edits.length - 1; n >= 0; n--) {
      cur = edits[n];
      out = out.slice(0, cur.at + 1) +
            cur.marks.replace('\u05B0', '\u05B6').replace('\u05BC', '') + ' ' +
            out.slice(cur.end);
    }
    return out;
  }

  function spoken(heb) {
    var s = heb;
    for (var i = 0; i < SUBST.length; i++) s = s.replace(SUBST[i][0], SUBST[i][1]);
    s = s.replace(/[\[\]()]/g, '');
    s = s.replace(/^[\u05BE\s]+|[\u05BE\s]+$/g, '');
    var seps = s.match(/[\u05BE\s]+/g) || [];
    var parts = s.split(/[\u05BE\s]+/);
    for (var k = 0; k < parts.length; k++) {
      if (SAY_AS[parts[k]]) { parts[k] = SAY_AS[parts[k]]; continue; }
      var pfx = NAME_PREFIXED.exec(parts[k]);
      if (pfx) { parts[k] = pfx[1] + (/\u05B4/.test(pfx[2]) ? ELOHIM : ADONAI); continue; }
      parts[k] = (function (w) {
        var b = w.replace(/[\u0591-\u05C7]/g, '');
        return /\u05D0\u05DC\u05D4\u05D9\u05DD$/.test(b)
          ? b.replace(/\u05D0\u05DC\u05D4\u05D9\u05DD$/, '\u05D0\u05DC\u05D5\u05D4\u05D9\u05DD')
          : w;
      })(parts[k]);
      parts[k] = parts[k].replace(
        /^(\u05D5\u05B7[\u05D9\u05EA])(?:\u05BC\u05B9|\u05B9\u05BC)\u05D0/,
        '$1 \u05D0\u05B9');
      parts[k] = (function (w) {
        var out = '', prevMarks = null, i = 0, c, j, marks;
        while (i < w.length) {
          c = w.charAt(i);
          if (c < '\u05D0' || c > '\u05EA') {
            if (c === ' ') prevMarks = null;
            out += c; i++; continue;
          }
          for (j = i + 1, marks = ''; j < w.length &&
               w.charAt(j) >= '\u0591' && w.charAt(j) <= '\u05C7'; j++) marks += w.charAt(j);
          if (marks.indexOf('\u05BC') >= 0) {
            var bare = marks.replace('\u05BC', '');
            var shureq = c === '\u05D5' && !/[\u05B0-\u05BB\u05C7]/.test(bare);
            var forte = prevMarks !== null && /[\u05B1-\u05BB\u05C7]/.test(prevMarks);
            if (forte && !shureq && bare.indexOf('\u05B0') < 0 &&
                '\u05D1\u05DB\u05E4'.indexOf(c) < 0) marks = bare;
          }
          out += c + marks; prevMarks = marks; i = j;
        }
        return out;
      })(parts[k]);
      parts[k] = parts[k].replace(/\u05E4\u05B0\u05BC\u05E0\u05B5/g,
                                  '\u05E4\u05BC\u05B5\u05E0\u05B5');
      parts[k] = voiceShevaNa(parts[k]);
      parts[k] = (function (w) {
        if (/^(\u05DC\u05B0)?\u05D1\u05BC?\u05B4\u05DC\u05B0\u05EA/.test(w)) return w;
        return w.replace(/\u05B0\u05EA[\u05BC\u05B4]{0,2}\u05D9$/, ' \u05EA\u05B4\u05D9');
      })(parts[k]);
      parts[k] = parts[k].replace(
        /([\u05D0-\u05EA])\u05B0(\u05D5[\u05B9\u05BA])/g, '$1\u05B0\u05D5$2');
      parts[k] = parts[k].replace(QATAN, '\u05B9');

      parts[k] = parts[k].replace(HOLAM_VAV, '\u05B9').replace(SILENT_MARKS, '');
      parts[k] = parts[k].replace(/^\u05D5\u05B7\u05D9\u05B0/, '\u05D5\u05B7\u05D9\u05B6');
      parts[k] = deGeminateVav(parts[k]);
      if (YAV.test(parts[k])) { parts[k] = parts[k].replace(YAV, '\u05B8\u05D1'); continue; }
      if (endsInV(parts[k])) {
        var bare = parts[k].replace(POINTS, ''), named = false;
        for (var b in SAY_BARE) {
          if (bare.length >= b.length && bare.slice(-b.length) === b) {
            parts[k] = bare.slice(0, -b.length) + SAY_BARE[b];
            named = true;
            break;
          }
        }
        if (!named) parts[k] = parts[k].replace(/\u05D5$/, '\u05D1');
        continue;
      }
    }
    var out = parts[0] || '';
    for (var j = 1; j < parts.length; j++) {
      if (!parts[j]) continue;
      var sep = (seps[j - 1] || ' ').indexOf('\u05BE') >= 0 ? '\u05BE' : ' ';
      out += (out ? sep : '') + parts[j];
    }
    return out.replace(/\s+/g, ' ').replace(/\u05BE+/g, '\u05BE').trim();
  }

  function opensClause(heb) {
    if (bindsBack(heb)) return false;
    for (var i = 0; i < BREAK_BEFORE.length; i++) {
      if (BREAK_BEFORE[i].test(heb)) return true;
    }
    return false;
  }
  function bindsBack(heb) {
    for (var i = 0; i < BINDS_HEB.length; i++) if (BINDS_HEB[i].test(heb)) return true;
    return false;
  }
  function relative(el) {
    var h = String((el && el.getAttribute && el.getAttribute('data-h')) || '').split('\u05BE')[0];
    return h.replace(/[\u0591-\u05C7]/g, '') === '\u05D0\u05E9\u05E8' && h.indexOf('\u05D0\u05B2') === 0;
  }

  var KETIV = /^\([^()]*\)?$|^[^()]*\)$/;
  function ketiv(heb) {
    return KETIV.test(heb || '') && !/[\u05B0-\u05BB\u05BD\u05BF\u05C1\u05C2\u05C7]/.test(heb);
  }

  function readForm(heb) {
    return String(heb || '').replace(/\(([^()]*)\)\u05BE?/g, function (all, inside) {
      return /[\u05B0-\u05BB\u05BD\u05BF\u05C1\u05C2\u05C7]/.test(inside) ? all : '';
    }).replace(/\u05BE$/, '');
  }

  function silent(heb) { return !/[א-ת]/.test(heb || '') || ketiv(heb); }

  function phrases(units, verseKey) {
    var exact = verseKey && window.SW_BREAKS && window.SW_BREAKS[verseKey];
    var out = [], cur = [], k;
    if (exact && exact.length) {
      var speakable = [];
      for (k = 0; k < units.length; k++) {
        if (!silent(units[k].getAttribute('data-h') || '')) speakable.push(units[k]);
      }
      var from = 0, joined = false, held = -1;
      for (k = 0; k < exact.length; k++) {
        var at = exact[k], w = 2, english = false;
        if (at && at.length) { w = at[1]; at = at[0]; english = true; }
        if (at >= from && at < speakable.length - 1) {
          if (english && relative(speakable[at + 1])) { joined = true; if (held < 0) held = at + 1; continue; }
          if (held >= 0 && tooShort(speakable.slice(held, at + 1))) continue;
          cur = speakable.slice(from, at + 1);
          cur.gap = w === 1 ? COMMA_GAP : PHRASE_GAP;
          cur.stop = (w !== 1);
          held = -1;
          if (joined) { cur.whole = true; joined = false; }
          out.push(cur);
          from = at + 1;
        }
      }
      if (from < speakable.length) {
        cur = speakable.slice(from);
        if (joined) cur.whole = true;
        out.push(cur);
      }
    }

    if (!out.length) {
      cur = [];
      var run = 0;
      units.forEach(function (el, i) {
        var heb = el.getAttribute('data-h') || '';
        var gloss = (el.querySelector('.gl') || {}).textContent || '';
        if (i > 0 && run >= MIN_PHRASE && opensClause(heb)) {
          out.push(cur); cur = []; run = 0;
        }
        if (silent(heb)) return;
        cur.push(el); run++;
        if (/[,;:—]\s*$/.test(gloss) && run >= MIN_PHRASE) {
          var nx = i + 1;
          while (nx < units.length && silent(units[nx].getAttribute('data-h') || '')) nx++;
          if (nx < units.length && relative(units[nx])) { cur.whole = true; run = 0; return; }
          cur.stop = /[;:.]\s*$/.test(gloss); out.push(cur); cur = []; run = 0;
        }
      });
      if (cur.length) out.push(cur);
    }

    var split = [];
    out.forEach(function (p) {
      if (p.length <= MAX_PHRASE || p.whole) { split.push(p); return; }
      var mid = Math.floor(p.length / 2), best = -1;
      for (var d = 0; d < p.length && best < 0; d++) {
        var cands = [mid + d, mid - d];
        for (var k = 0; k < 2; k++) {
          var j = cands[k];
          if (j <= 0 || j >= p.length) continue;
          if (bindsBack(p[j].getAttribute('data-h') || '')) continue;
          var prevGloss = (p[j - 1].querySelector('.gl') || {}).textContent || '';
          if (BINDS.test(prevGloss.replace(/[,;:—]\s*$/, '').trim())) continue;
          best = j; break;
        }
      }
      if (best < 0 || relative(p[best])) { split.push(p); return; }
      var head = p.slice(0, best), tail = p.slice(best);
      head.gap = COMMA_GAP;
      head.stop = false;
      tail.gap = p.gap;
      tail.stop = p.stop;
      split.push(head, tail);
    });

    var ENDS_UTTERANCE = ['\u05D5\u05B0\u05D4\u05B8\u05D0\u05B7\u05D7\u05B2\u05E8\u05B4\u05D9\u05EA'];

    var ART_HEAD  = /^(?:[\u05D5\u05E9][\u05B0-\u05BC]*)?\u05D4([\u05B7\u05B8\u05B6])([\u05D0-\u05EA])([\u05B0-\u05BC]*)/;
    var ART_PLAIN = /[\u05D0\u05E2\u05E8]/;
    var ART_GUTT  = /[\u05D4\u05D7]/;
    var ART_HATAF = /[\u05B1\u05B2\u05B3]/;
    var NOT_ARTICLE = [
    '\u05D4\u05B7\u05DB\u05BC\u05D5\u05B9\u05EA',
    '\u05D4\u05B7\u05D2\u05B4\u05BC\u05D9\u05D3\u05D5\u05BC',
    '\u05D4\u05B8\u05E8\u05B8\u05D4',
    '\u05D5\u05B0\u05D4\u05B7\u05D2\u05B4\u05BC\u05D9\u05D3\u05D5\u05BC',
    '\u05D4\u05B7\u05D8\u05B5\u05BC\u05D4\u05BE\u05DC\u05D5\u05B9',
    '\u05D4\u05B7\u05E6\u05B4\u05BC\u05D9\u05DC\u05B5\u05E0\u05D5\u05BC',
    '\u05D5\u05B0\u05D4\u05B7\u05D7\u05B2\u05E8\u05B7\u05DE\u05B0\u05EA\u05B4\u05BC\u05D9',
    '\u05D5\u05B0\u05D4\u05B8\u05E8\u05B7\u05E1\u05B0\u05EA\u05B4\u05BC\u05D9',
    '\u05D4\u05B7\u05D2\u05B6\u05BC\u05D3\u05BE\u05DC\u05B4\u05D9',
    '\u05D4\u05B7\u05EA\u05B9\u05BC\u05D0\u05DE\u05B7\u05E8',
    '\u05D5\u05B0\u05D4\u05B7\u05D2\u05B5\u05BC\u05D3',
    '\u05D4\u05B7\u05D2\u05B5\u05BC\u05D3',
    '\u05D5\u05B0\u05D4\u05B7\u05DC\u05B9\u05BC\u05D0',
    ];
    function isArticle(h) {
      var m = ART_HEAD.exec(h);
      if (!m) return false;
      var vowel = m[1], next = m[2], marks = m[3];
      if (marks.indexOf('\u05B0') >= 0) return false;
      if (vowel === '\u05B6' && ART_HATAF.test(marks)) return false;
      if (ART_PLAIN.test(next)) { if (vowel !== '\u05B8') return false; }
      else if (!ART_GUTT.test(next) && marks.indexOf('\u05BC') < 0) return false;
      for (var i = 0; i < NOT_ARTICLE.length; i++) if (h === NOT_ARTICLE[i]) return false;
      return true;
    }
    function mustEnd(h) {
      for (var i = 0; i < ENDS_UTTERANCE.length; i++) if (h === ENDS_UTTERANCE[i]) return true;
      return false;
    }
    var forced = [];
    split.forEach(function (p) {
      var rest = p;
      while (rest.length) {
        var cut = -1, i;
        for (i = 0; i < rest.length - 1; i++) {
          if (mustEnd(rest[i].getAttribute('data-h') || '')) { cut = i + 1; break; }
        }
        if (cut < 0) { forced.push(rest); break; }
        var head = rest.slice(0, cut);
        head.gap = 0;
        head.stop = false;
        forced.push(head);
        rest = rest.slice(cut);
        rest.gap = p.gap;
        rest.stop = p.stop;
      }
    });
    return forced;
  }


  var _voice = null;
  function hebrewVoice() {
    if (_voice) return _voice;
    var vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    for (var i = 0; i < vs.length; i++) {
      if (/^he\b|^he-/i.test(vs[i].lang)) { _voice = vs[i]; return _voice; }
    }
    return null;
  }


  function ensureStyle() {
    if (document.getElementById('ra-style')) return;
    var s = document.createElement('style');
    s.id = 'ra-style';
    s.textContent =
      '.ra-speaking{background:var(--highlight,rgba(0,0,0,.08));border-radius:4px;' +
      'box-shadow:inset 0 -3px 0 var(--here,#7A5412);transition:background .1s}' +
      '.ra-btn{font-family:inherit;font-size:.82em;letter-spacing:.04em;cursor:pointer;' +
      'background:transparent;color:var(--here,#7A5412);border:1px solid var(--rule,#DCCDB2);' +
      'border-radius:999px;padding:5px 15px;margin:6px 0 2px;display:inline-flex;' +
      'align-items:center;gap:7px;direction:ltr}' +
      '.ra-btn:hover{background:var(--highlight,rgba(0,0,0,.06))}' +
      '.ra-btn.ra-arm{animation:ra-arm 1.1s ease-in-out 3}' +
      '@keyframes ra-arm{50%{box-shadow:0 0 0 5px var(--highlight,rgba(0,0,0,.08));border-color:var(--here,#7A5412)}}' +
      '.ra-btn[aria-pressed="true"]{background:var(--highlight,rgba(0,0,0,.1));' +
      'border-color:var(--here,#7A5412)}' +
      '.ra-speed,.ra-voice{font-family:inherit;font-size:.74em;letter-spacing:.03em;cursor:pointer;' +
      'background:transparent;color:var(--here,#7A5412);border:1px solid var(--rule,#DCCDB2);' +
      'border-radius:999px;padding:4px 11px;margin:6px 0 2px 8px;direction:ltr;min-width:44px}' +
      '.ra-speed:hover,.ra-voice:hover{background:var(--highlight,rgba(0,0,0,.06))}' +
      '.ra-bar{display:flex;align-items:center;justify-content:center;gap:0;'+
      'margin:2px 0 14px;direction:ltr}' +
      '#ra-float{position:fixed;left:50%;transform:translateX(-50%);' +
      'bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:var(--z-chrome,60);' +
      'display:none;align-items:stretch;direction:ltr;border-radius:999px;overflow:hidden;' +
      'background:var(--accent-fill,#7A5412);color:var(--on-fill,#FFF);' +
      'box-shadow:0 6px 20px rgba(0,0,0,.28)}' +
      '#ra-float.on{display:flex}' +
      '#ra-float button{font-family:inherit;font-size:.95em;font-weight:600;' +
      'cursor:pointer;display:flex;align-items:center;gap:7px;min-height:44px;' +
      'padding:0 18px;background:transparent;color:inherit;border:0}' +
      '#ra-float button:active{background:rgba(0,0,0,.16)}' +
      '#ra-stop,#ra-pause,#ra-back,#ra-rate{border-left:1px solid rgba(255,255,255,.34)}' +
      '#ra-rate{padding:0 14px;font-variant-numeric:tabular-nums;letter-spacing:.02em}' +
      '@media (max-width:420px){#ra-float button{padding:0 12px}' +
      '#ra-back,#ra-fwd,#ra-rate{padding:0 10px}}' +
      '#ra-back span:last-child,#ra-fwd span:last-child{font-size:.82em;opacity:.9}' +
      '#ra-back,#ra-fwd{padding:0 14px;gap:4px}';
    document.head.appendChild(s);
  }


  var state = { on: false, paused: false, token: 0, btn: null, mark: null, touched: 0,
                list: [], at: 0, seek: null, inSentence: 0, panel: null, rec: null, live: false,
                advancing: false };
  function setLive(on) {
    if (state.live === on) return;
    state.live = on;
    try { document.dispatchEvent(new Event('sw-read-own')); } catch (e) {}
  }
  function handTaken() { state.touched = Date.now(); }
  window.addEventListener('wheel', handTaken, { passive: true });
  window.addEventListener('touchmove', handTaken, { passive: true });

  function mark(el) {
    if (state.mark && state.mark !== el) state.mark.classList.remove('ra-speaking');
    state.mark = el || null;
    if (el) { el.classList.add('ra-speaking'); keepInView(el); }
  }

  var lastScrolled = 0;
  function keepInView(el) {
    if (Date.now() - state.touched < 4000) return;
    if (Date.now() - lastScrolled < 600) return;
    var h = window.innerHeight || document.documentElement.clientHeight;
    var r = el.getBoundingClientRect();
    if (r.top >= h * 0.22 && r.bottom <= h * 0.62) return;
    lastScrolled = Date.now();
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function clearMarks() {
    mark(null);
    var m = document.querySelectorAll('.ra-speaking');
    for (var i = 0; i < m.length; i++) m[i].classList.remove('ra-speaking');
  }

  function ensureFloat() {
    var f = document.getElementById('ra-float');
    if (f) return f;
    f = document.createElement('div');
    f.id = 'ra-float';

    var fwd = document.createElement('button');
    fwd.type = 'button';
    fwd.id = 'ra-fwd';
    fwd.innerHTML = '<span aria-hidden="true">\u21BA</span><span>10</span>';
    fwd.setAttribute('aria-label', T('Forward ten seconds'));
    fwd.addEventListener('click', function () { skip(10); });
    f.appendChild(fwd);

    var p = document.createElement('button');
    p.type = 'button';
    p.id = 'ra-pause';
    p.addEventListener('click', function () { pause(!state.paused); });
    f.appendChild(p);

    var s2 = document.createElement('button');
    s2.type = 'button';
    s2.id = 'ra-stop';
    s2.innerHTML = '<span aria-hidden="true">\u25A0</span><span>' + T('Stop') + '</span>';
    s2.addEventListener('click', function () { stop(); });
    f.appendChild(s2);

    var back = document.createElement('button');
    back.type = 'button';
    back.id = 'ra-back';
    back.innerHTML = '<span aria-hidden="true">\u21BB</span><span>10</span>';
    back.setAttribute('aria-label', T('Back ten seconds'));
    back.addEventListener('click', function () { skip(-10); });
    f.appendChild(back);

    var rt = document.createElement('button');
    rt.type = 'button';
    rt.id = 'ra-rate';
    rt.innerHTML = '<span></span>';
    rt.lastChild.textContent = speedText();
    rt.setAttribute('aria-label', T('Reading speed {0}. Tap for the next speed', speedText()));
    rt.addEventListener('click', cycleSpeed);
    f.appendChild(rt);

    document.body.appendChild(f);
    setPauseLabel();
    return f;
  }

  function setPauseLabel() {
    var p = document.getElementById('ra-pause');
    if (!p) return;
    p.innerHTML = state.paused
      ? '<span aria-hidden="true">\u25B6</span><span>' + T('Resume') + '</span>'
      : '<span aria-hidden="true">\u2758\u2758</span><span>' + T('Pause') + '</span>';
    p.setAttribute('aria-pressed', state.paused ? 'true' : 'false');
    try { document.dispatchEvent(new Event('sw-read-paused')); } catch (e) {}
  }

  function pause(on) {
    if (!state.on || state.paused === on) return;
    state.paused = on;
    try { on ? speechSynthesis.pause() : speechSynthesis.resume(); } catch (e) {}
    if (N.el && N.cut) {
      try { if (on) N.el.pause(); else { var p = N.el.play(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
    }
    setPauseLabel();
  }

  var spaceTaken = false, tabbed = false;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') tabbed = true;
    if (e.key !== ' ' || !state.on || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (tabbed && t && t.closest && t.closest('button,summary,[role="button"],[tabindex]')) return;
    e.preventDefault();
    e.stopPropagation();
    spaceTaken = true;
    if (!e.repeat) pause(!state.paused);
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.key !== ' ' || !spaceTaken) return;
    spaceTaken = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  document.addEventListener('pointerdown', function () { tabbed = false; }, true);

  function gap(ms, token) {
    return new Promise(function (resolve) {
      var left = ms, last = Date.now();
      (function tick() {
        if (token !== state.token) return;
        var now = Date.now();
        if (!state.paused) left -= now - last;
        last = now;
        if (left <= 0) return resolve();
        setTimeout(tick, left < 60 ? left : 60);
      })();
    });
  }

  function setButton(on) {
    var was = state.on;
    state.on = on;
    ensureFloat().classList.toggle('on', on);
    if (was !== on) { try { document.dispatchEvent(new Event('sw-read-paused')); } catch (e) {} }
    if (!state.btn) return;
    state.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    state.btn.querySelector('.ra-label').textContent = on ? T('Stop') : T('Read aloud');
    state.btn.querySelector('.ra-icon').textContent = on ? '■' : '▶';
  }

  var SAY_STOP = [
    '\u05D0\u05B6\u05EA\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05B2\u05D3\u05B9\u05E0\u05B8\u05D9',
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05B8\u05D1\u05B4\u05D9\u05E0\u05D5\u05BC',
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D5\u05B0\u05DB\u05B9\u05D7\u05B7',
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05E0\u05B0\u05E4\u05B4\u05D9\u05DC\u05B7\u05EA',
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05DE\u05B0\u05E8\u05B4\u05D9',
    '\u05DC\u05B7\u05DE\u05B6\u0020\u05D3\u05B5\u05DD\u0020\u05DC\u05B0\u05D4\u05B4\u05DB\u05B8\u05BC\u05E0\u05B7\u05E2',
    '\u05DC\u05B7\u05DE\u05B6\u0020\u05D3\u05B5\u05DD\u0020\u05DC\u05B0\u05D1\u05B4\u05DC\u05B0\u05EA\u05B4\u05BC\u05D9',
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05D0\u05B1\u05DE\u05B6\u05EA',
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05E2\u05B5\u05EA',
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05DE\u05B0\u05D6\u05B4\u05DE\u05B8\u05EA\u05B8\u05DD',
    '\u05D1\u05B9\u05D0\u0020\u05DC\u05B0\u05D4\u05B4\u05DC\u05B8\u05D7\u05B5\u05DD',
    '\u05D2\u05B4\u05D3\u0020\u05D4\u05B8\u05D0\u05B5\u05DC\u05B6\u05D4',
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05B2\u05D7\u05B4\u05D9',
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05D0\u05B5\u05D1\u05B6\u05DC',
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05E2\u05B8\u05DD',
    '\u05D5\u05B7\u05D9\u05B4\u05E4\u05B0\u05E7\u05B6\u0020\u05D3\u05B5\u05DD\u0020\u05D0\u05B2\u05D3\u05B9\u05E0\u05B8\u05D9',
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05B2\u05D1\u05D5\u05B9\u05EA\u05B8\u05D1',
    '\u05D1\u05B0\u05BC\u05E9\u05B6\u05C1\u05D1\u05B6\u05EA\u0020\u05D0\u05B8\u05D1\u05B4\u05D9',
    '\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05D0\u05B7\u05D7\u05B2\u05E8\u05D5\u05B9\u05DF',
    '\u05D2\u05B4\u05D3\u0020\u05D5\u05B0\u05D8\u05B5\u05D0\u05D5\u05B9\u05DE\u05B0\u05E0\u05B6\u05E8',
    '\u05D3\u05B7\u05DD\u0020\u05D0\u05B8\u05D7\u05B4\u05D9\u05DA\u05B8'
      ,
    '\u05D0\u05B6\u05EA\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05DC\u05D5\u05D4\u05D9\u05DD',
    '\u05D5\u05B0\u05D2\u05B7\u05DD\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05DC\u05D5\u05D4\u05D9\u05DD',
  ];

  var _stopSet = null;
  function sayJoin(prev, next) {
    if (!_stopSet) {
      _stopSet = {};
      for (var j = 0; j < SAY_STOP.length; j++) _stopSet[nfc(SAY_STOP[j])] = 1;
    }
    return _stopSet[nfc(prev + ' ' + next)] ? '. ' : ' ';
  }
  function nfc(s) { return s.normalize ? s.normalize('NFC') : s; }

  var CLOCK = { boundaries: false, at: {} };

  function fit(rate) {
    var a = CLOCK.at[rate.toFixed(2)];
    if (!a) return null;
    if (a.n < 2) return { cps: a.sy ? a.sx / (a.sy / 1000) : 0, lead: 0 };
    var d = a.n * a.sxx - a.sx * a.sx;
    if (!d) return { cps: a.sx / (a.sy / 1000), lead: 0 };
    var b = (a.n * a.sxy - a.sx * a.sy) / d;
    var c = (a.sy - b * a.sx) / a.n;
    if (!(b > 0)) return { cps: a.sx / (a.sy / 1000), lead: 0 };
    return { cps: 1000 / b, lead: c > 0 ? Math.min(c, 1200) : 0 };
  }

  function speedFor(rate) { var f = fit(rate); return f ? f.cps : 0; }

  var following = null;

  function followByClock(spans, rate, token) {
    var f = fit(rate);
    var cps = (f && f.cps) || 12 * rate;
    var lead = f ? f.lead : 0;
    mark(spans[0].el);

    var last = Date.now(), chars = 0, i = 0, waited = 0;
    var stopped = false, ending = false, spent = 0;

    function step() { if (i < spans.length - 1) { i++; mark(spans[i].el); } }

    (function tick() {
      if (stopped || token !== state.token || CLOCK.boundaries) return;
      var now = Date.now();
      if (!state.paused) {
        var dt = now - last;
        if (waited < lead) { waited += dt; dt -= Math.min(dt, lead - waited + dt); }
        if (dt > 0) chars += dt / 1000 * cps;
      }
      last = now;
      if (ending) {
        if (i >= spans.length - 1 || ++spent > 20) return;
        step();
      } else if (cps && chars >= spans[i + 1 < spans.length ? i + 1 : i].start) {
        step();
      }
      setTimeout(tick, 25);
    })();

    return {
      stop: function () { stopped = true; },
      finish: function () { ending = true; }
    };
  }

  function measureSpeed(chars, ms, rate) {
    if (!ms || ms < 400 || !chars) return;
    var cps = chars / (ms / 1000);
    if (!(cps > 0.5 && cps < 80)) return;
    var k = rate.toFixed(2), a = CLOCK.at[k];
    if (!a) a = CLOCK.at[k] = { n: 0, sx: 0, sy: 0, sxx: 0, sxy: 0 };
    a.n++; a.sx += chars; a.sy += ms; a.sxx += chars * chars; a.sxy += chars * ms;
  }

  function speakPhrase(els, token, pitch, rate, ask) {
    return new Promise(function (resolve) {
      var text = '', spans = [], prev = '';
      els.forEach(function (el, i) {
        var w = spoken(readForm(el.getAttribute('data-h')));
        if (i) text += sayJoin(prev, w);
        spans.push({ start: text.length, end: text.length + w.length, el: el });
        text += w;
        prev = w;
      });
      if (!text.trim()) return resolve();

      if (ask) text += '?';

      var u = new SpeechSynthesisUtterance(text);
      var v = hebrewVoice();
      if (v) u.voice = v;
      u.lang = 'he-IL';
      u.rate = RATE * (rate || 1);
      u.pitch = pitch || 1;

      var began = 0, held = false, unclock = null, walking = false;
      var wasPaused = function () { if (state.paused) held = true; };
      var holdWatch = setInterval(wasPaused, 100);

      function walk() {
        if (walking || CLOCK.boundaries || token !== state.token) return;
        walking = true;
        if (following) following.stop();
        unclock = following = followByClock(spans, u.rate, token);
      }

      function done() {
        clearInterval(holdWatch);
        if (unclock) unclock.finish();
        if (!CLOCK.boundaries && !held && began)
          measureSpeed(text.length, Date.now() - began, u.rate);
        resolve();
      }

      u.onboundary = function (e) {
        CLOCK.boundaries = true;
        if (unclock) { unclock.stop(); unclock = null; }
        if (token !== state.token) return;
        for (var i = 0; i < spans.length; i++) {
          if (e.charIndex >= spans[i].start && e.charIndex < spans[i].end) {
            mark(spans[i].el);
            return;
          }
        }
      };
      u.onstart = function () { began = Date.now(); walk(); };
      u.onend = done;
      u.onerror = done;
      speechSynthesis.speak(u);

      if (!CLOCK.boundaries) setTimeout(function () {
        if (!began) began = Date.now();
        walk();
      }, 300);
    });
  }

  var VOICE_KEY = 'sw-read-voice';
  var VOICE = 'michael';
  try {
    var sv = localStorage.getItem(VOICE_KEY);
    if (sv === 'device' || sv === 'michael') VOICE = sv;
  } catch (e) {}
  var RA_BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[^\/]*$/, '');
  var PHON_IDS = {" ":3,"!":4,"\"":150,"#":149,"$":2,"'":5,"(":6,")":7,",":8,"-":9,".":10,"0":130,"1":131,"2":132,"3":133,"4":134,"5":135,"6":136,"7":137,"8":138,"9":139,":":11,";":12,"?":13,"X":156,"^":1,"_":0,"a":14,"b":15,"c":16,"d":17,"e":18,"f":19,"g":154,"h":20,"i":21,"j":22,"k":23,"l":24,"m":25,"n":26,"o":27,"p":28,"q":29,"r":30,"s":31,"t":32,"u":33,"v":34,"w":35,"x":36,"y":37,"z":38,"æ":39,"ç":40,"ð":41,"ø":42,"ħ":43,"ŋ":44,"œ":45,"ǀ":46,"ǁ":47,"ǂ":48,"ǃ":49,"ɐ":50,"ɑ":51,"ɒ":52,"ɓ":53,"ɔ":54,"ɕ":55,"ɖ":56,"ɗ":57,"ɘ":58,"ə":59,"ɚ":60,"ɛ":61,"ɜ":62,"ɞ":63,"ɟ":64,"ɠ":65,"ɡ":66,"ɢ":67,"ɣ":68,"ɤ":69,"ɥ":70,"ɦ":71,"ɧ":72,"ɨ":73,"ɪ":74,"ɫ":75,"ɬ":76,"ɭ":77,"ɮ":78,"ɯ":79,"ɰ":80,"ɱ":81,"ɲ":82,"ɳ":83,"ɴ":84,"ɵ":85,"ɶ":86,"ɸ":87,"ɹ":88,"ɺ":89,"ɻ":90,"ɽ":91,"ɾ":92,"ʀ":93,"ʁ":94,"ʂ":95,"ʃ":96,"ʄ":97,"ʈ":98,"ʉ":99,"ʊ":100,"ʋ":101,"ʌ":102,"ʍ":103,"ʎ":104,"ʏ":105,"ʐ":106,"ʑ":107,"ʒ":108,"ʔ":109,"ʕ":110,"ʘ":111,"ʙ":112,"ʛ":113,"ʜ":114,"ʝ":115,"ʟ":116,"ʡ":117,"ʢ":118,"ʦ":155,"ʰ":145,"ʲ":119,"ˈ":120,"ˌ":121,"ː":122,"ˑ":123,"˞":124,"ˤ":146,"̃":141,"̧":140,"̩":144,"̪":142,"̯":143,"̺":152,"̻":153,"β":125,"ε":147,"θ":126,"χ":127,"ᵻ":128,"↑":151,"↓":148,"ⱱ":129};
  var N = { worker: null, loading: null, failed: false, seq: 0, wait: {},
            el: null, cut: null };

  function recordCapable() {
    return !!(window.Blob && window.URL && window.HTMLAudioElement && window.fetch && window.Uint8Array) &&
           !(window.SW_EDITION && window.SW_EDITION.sold);
  }
  function neuralCapable() {
    return recordCapable() && !!(window.Worker && window.WebAssembly) &&
           !window.AndroidShell && !window.SMTTS;
  }

  function makeWorker() {
    var url = RA_BASE + 'voice_worker.js?v=6';
    if (location.protocol !== 'file:') return Promise.resolve(new Worker(url));
    return new Promise(function (resolve, reject) {
      function start() {
        try {
          var blob = new Blob([window.SW_VOICE_WORKER_SRC], { type: 'text/javascript' });
          resolve(new Worker(URL.createObjectURL(blob)));
        } catch (e) { reject(e); }
      }
      if (window.SW_VOICE_WORKER_SRC) { start(); return; }
      var s = document.createElement('script');
      s.src = url;
      s.onload = function () { window.SW_VOICE_WORKER_SRC ? start() : reject(new Error('no worker source')); };
      s.onerror = function () { reject(new Error('voice_worker.js did not load')); };
      document.head.appendChild(s);
    });
  }
  function useNeural() { return VOICE === 'michael' && !N.failed && neuralCapable(); }

  var SILENT_WAV = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
  function speaker() {
    if (!N.el) {
      N.el = document.createElement('audio');
      N.el.setAttribute('playsinline', '');
      N.el.preload = 'auto';
    }
    return N.el;
  }
  function unlockSpeaker() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    var a = speaker();
    if (N.cut) return;
    try {
      a.src = SILENT_WAV;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function wavClip(pcm, from, to, gain, sr, tailMs) {
    var n = to - from, len = n + Math.round(sr * (tailMs || 0) / 1000), i;
    var v = new DataView(new ArrayBuffer(44 + len * 2));
    function tag(at, t) { for (var j = 0; j < 4; j++) v.setUint8(at + j, t.charCodeAt(j)); }
    tag(0, 'RIFF'); v.setUint32(4, 36 + len * 2, true); tag(8, 'WAVE');
    tag(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    tag(36, 'data'); v.setUint32(40, len * 2, true);
    for (i = 0; i < n; i++) {
      var x = pcm[from + i] * gain;
      v.setInt16(44 + i * 2, (x > 1 ? 1 : x < -1 ? -1 : x) * 32767, true);
    }
    return new Blob([v.buffer], { type: 'audio/wav' });
  }

  var IPA_VOWEL = { 'a':'a', 'ā':'a', 'ă':'a', 'â':'a', 'e':'e', 'ē':'e', 'ĕ':'e', 'ê':'e',
                    'i':'i', 'ī':'i', 'î':'i', 'o':'o', 'ō':'o', 'ŏ':'o', 'ô':'o', 'u':'u', 'ū':'u', 'û':'u' };
  var IPA_PAIR = { sh:'ʃ', ts:'ts', ch:'χ', kh:'χ' };
  var IPA_CONS = { b:'b', d:'d', f:'f', g:'ɡ', h:'h', k:'k', l:'l', m:'m', n:'n', p:'p', s:'s', t:'t', v:'v', z:'z',
                   y:'j', r:'ʁ', q:'k', 'ʾ':'ʔ', 'ʿ':'ʔ',
                   '\u01F0':'dʒ', '\u017E':'ʒ', '\u010D':'tʃ',
                   'ĭ':'j' };
  function sylIPA(s, stressed) {
    var out = '', i = 0, marked = false, c;
    s = s.toLowerCase();
    while (i < s.length) {
      if (IPA_PAIR[s.substr(i, 2)]) { out += IPA_PAIR[s.substr(i, 2)]; i += 2; continue; }
      c = s[i++];
      if (IPA_VOWEL[c]) { if (stressed && !marked) { out += 'ˈ'; marked = true; } out += IPA_VOWEL[c]; }
      else if (IPA_CONS[c]) out += IPA_CONS[c];
    }
    return out;
  }
  function partIPA(p, unstressed) {
    var st = unstressed ? -1 : p.stressed >= 0 ? p.stressed : p.syls.length - 1, s = '', k;
    for (k = 0; k < p.syls.length; k++) s += sylIPA(p.syls[k], k === st);
    return s.replace(/ʔ$/, '');
  }
  var NAME = /^([בכלמוהש][֑-ׇ]*)?י[֑-ׇ]*ה[֑-ׇ]*ו([֑-ׇ]*)ה[֑-ׇ]*$/;
  function nameIPA(part) {
    var m = NAME.exec(part);
    if (!m) return null;
    var pre = m[1] ? window.SWTranslit.syllables(m[1]).map(function (p) { return partIPA(p, true); }).join('') : '';
    return pre + (/ִ/.test(m[2] || '') ? 'ʔelohhˈim' : 'ʔadonˈaj');
  }
  function said(p) {
    p = p.replace(/(^|[^aeiouˈ])h(?!ʰ)/g, '$1hʰ').replace(/h(?=$|[^aeiouˈʰ ])/g, 'hʰ');
    p = p.replace(/([aeiou])h(?=ˈ?[aeiou])/g, '$1hh');
    return p.replace(/aj(?=[^aeiouˈʰ ])/g, 'aɪ');
  }
  var IPA_MEMO = {};
  function ipaOf(h, at, old) {
    var memo = h, occ = at && window.SWTranslit && SWTranslit.occurrence && SWTranslit.occurrence(at);
    if (occ) memo = h + '\n' + at;
    else if (at && !old && window.SWTranslit && SWTranslit.isNumber && SWTranslit.isNumber(h)) memo = h + '\n#';
    else at = null;
    h = old ? memo + '\n~' : memo;
    if (IPA_MEMO[h] !== undefined) return IPA_MEMO[h];
    var w = h.split('\n')[0] || '';
    if (ketiv(w)) return (IPA_MEMO[h] = '');
    if (w.indexOf('(') >= 0) w = readForm(w);
    w = w.replace(/[\[\]()]/g, '').normalize('NFC').replace(/[֑-ֽ֯׀׃]/g, '').replace(/\s+/g, ' ').trim();
    if (!/[א-ת]/.test(w) || !window.SWTranslit) return (IPA_MEMO[h] = '');
    var out = '';
    w.split(' ').forEach(function (word, wi) {
      var pieces = word.split('־'), parts = window.SWTranslit.syllables(word, at, old), s = '', k, pk = 0;
      for (k = 0; k < parts.length; k++) {
        var p = nameIPA(pieces[pk] || '') || partIPA(parts[k]);
        if (k > 0) s += (parts[k - 1].after === '־' && p.replace(/[^aeiou]/g, '').length === 1) ? '' : ' ';
        s += p;
        if (parts[k].after === '־' || parts[k].after === ' ') pk++;
      }
      out += (wi ? ' ' : '') + s;
    });
    return (IPA_MEMO[h] = said(out.replace(/\s+/g, ' ').trim()));
  }

  function saidThen(h, at, p) { return p === ipaOf(h, at) || p === ipaOf(h, at, true); }

  function neuralReady(onProgress) {
    N.onProgress = onProgress || null;
    if (N.loading) return N.loading;
    N.fraction = 0;
    var ready = makeWorker().then(function (w) { return new Promise(function (resolve, reject) {
      N.worker = w;
      w.onmessage = function (e) {
        var m = e.data || {};
        if (m.type === 'progress') { N.fraction = m.got / m.total; if (N.onProgress) N.onProgress(N.fraction); }
        else if (m.type === 'ready') { N.fraction = null; resolve(); }
        else if (m.type === 'audio' && N.wait[m.id]) { N.wait[m.id].res(m); delete N.wait[m.id]; }
        else if (m.type === 'error') {
          if (m.id && N.wait[m.id]) { N.wait[m.id].rej(new Error(m.message)); delete N.wait[m.id]; }
          else reject(new Error(m.message));
        }
      };
      w.onerror = function (e) { reject(new Error(e.message || 'voice worker failed')); };
      w.postMessage({ type: 'load' });
    }); });
    N.loading = ready;
    N.loading.catch(function () { N.loading = null; N.fraction = null; });
    return N.loading;
  }

  function neuralLength(rate) { return 1.65 * Math.sqrt(0.3 / RATE) / (rate || 1); }

  var MODEL_LENGTH = 1.1;

  function phraseRate(g, i) {
    var last = (i === state.list.length - 1) || g.stop;
    return g.ask ? RATE_ASK : g.cmd ? RATE_CMD : last ? RATE_END : 1;
  }

  var OPENS_FULL = /^[אע][֑-ֽ֯]*[ִ-ׇֻ]/;
  function openVowel(w) {
    if (!OPENS_FULL.test(w.el.getAttribute('data-h') || '')) return w.p;
    return w.p.replace(/^ʔ([aeiou])/, 'ʔ$1$1');
  }

  function voiceText(g, ask) {
    var words = [];
    for (var i = 0; i < g.length; i++) {
      var p = ipaOf(g[i].getAttribute('data-h') || '', g[i].getAttribute('data-wid'));
      if (p) words.push({ el: g[i], p: p, mark: (g.marks && g.marks[i]) || '' });
    }
    var text = words.map(function (w, k) { return (k ? openVowel(w) : w.p) + w.mark; }).join(' ') +
               (ask ? '?' : (g.stop || g.verseEnd) ? '.' : ',');
    return { words: words, text: text };
  }

  function neuralAudio(g, rate, ask) {
    var vt = voiceText(g, ask), words = vt.words, text = vt.text;
    var pace = neuralLength(rate), length = Math.min(pace, MODEL_LENGTH), stretch = pace / length;
    var key = text + '|' + pace.toFixed(3);
    if (g._voice && g._voice.key === key) return g._voice;
    var ids = [PHON_IDS['^'], PHON_IDS['_']], syms = ['^', '_'];
    for (var c = 0; c < text.length; c++) {
      if (PHON_IDS[text[c]] !== undefined) { ids.push(PHON_IDS[text[c]], PHON_IDS['_']); syms.push(text[c], '_'); }
    }
    ids.push(PHON_IDS['$']); syms.push('$');
    var promise = !words.length ? Promise.resolve(null) : new Promise(function (res, rej) {
      var id = ++N.seq;
      N.wait[id] = { res: res, rej: rej };
      N.worker.postMessage({ type: 'synth', id: id, ids: ids, syms: syms, scale: length, stretch: stretch });
    });
    promise.catch(function () {});
    g._voice = { key: key, words: words, promise: promise };
    return g._voice;
  }

  function prefetchNeural(i) {
    var g = state.list[i];
    if (g) neuralAudio(g, phraseRate(g, i), g.ask);
  }

  function speakPhraseNeural(g, token, rate, ask, tailMs) {
    var v = neuralAudio(g, rate, ask);
    return v.promise.then(function (m) {
      if (!m || token !== state.token) return;
      return playPhrase(m.pcm, m.rate, v.words, token, tailMs);
    }, function () {  });
  }

  function stopNeural() {
    if (N.el) { try { N.el.pause(); } catch (e) {} }
    if (N.cut) N.cut();
  }

  function playPhrase(pcm, sr, words, token, tailMs) {
    return new Promise(function (resolve) {
      var n = pcm.length, peak = 0, i;
      for (i = 0; i < n; i++) { var a = pcm[i] < 0 ? -pcm[i] : pcm[i]; if (a > peak) peak = a; }
      if (!(peak > 0)) { resolve(); return; }
      var thr = peak * 0.03, first = 0, last = n - 1;
      while (first < n && Math.abs(pcm[first]) < thr) first++;
      while (last > first && Math.abs(pcm[last]) < thr) last--;
      var from = Math.max(0, first - Math.round(sr * 0.02)), to = Math.min(n, last + Math.round(sr * 0.06));
      var gain = Math.min(3, 0.9 / peak);
      var lead = (first - from) / sr, voiced = (last - first) / sr, total = 0, at = [], k;
      function span(w) { return w.p.replace(/ˈ/g, '').length + 1 + (w.mark ? 4 : 0); }
      for (k = 0; k < words.length; k++) total += span(words[k]);
      for (k = 0, i = 0; k < words.length; k++) {
        at.push(lead + voiced * i / total);
        i += span(words[k]);
      }
      playClip(URL.createObjectURL(wavClip(pcm, from, to, gain, sr, tailMs)),
               words.map(function (w) { return w.el; }), at, token, 1).then(resolve);
    });
  }

  function playClip(url, els, at, token, speed) {
    return new Promise(function (resolve) {
      var el = speaker();
      var next = 0, done = false;
      function follow() {
        var t = el.currentTime;
        while (next < els.length && t >= at[next]) { mark(els[next]); next++; }
      }
      function finish() {
        if (done) return;
        done = true;
        el.onended = el.ontimeupdate = null;
        if (N.cut === finish) N.cut = null;
        try { URL.revokeObjectURL(url); } catch (e) {}
        resolve();
      }
      N.cut = finish;
      el.onended = finish;
      el.ontimeupdate = follow;
      el.src = url;
      try { el.defaultPlaybackRate = speed; el.playbackRate = speed; } catch (e) {}
      try { el.preservesPitch = true; el.webkitPreservesPitch = true; } catch (e) {}
      if (!state.paused) start();
      function start() {
        var p = el.play();
        if (p && p.catch) p.catch(function () {
          N.failed = true;
          finish();
        });
      }
      (function frame() {
        if (done || token !== state.token) return;
        follow();
        requestAnimationFrame(frame);
      })();
    });
  }

  var REC_HOME = { bom: 'https://lookoutlambe.github.io/sw-audio-bom/',
                   pgp: 'https://lookoutlambe.github.io/sw-audio-pgp/',
                   dc: 'https://lookoutlambe.github.io/sw-audio-dc/',
                   nt: 'https://lookoutlambe.github.io/sw-audio-nt/',
                   ot: 'https://lookoutlambe.github.io/sw-audio-ot/',
                   ot2: 'https://lookoutlambe.github.io/sw-audio-ot2/' };
  var REC_ON = { bom: true, pgp: true, dc: true, nt: true, ot: /^gen-/, ot2: /^(isa|psa)-/ };
  function recOn(home, id) { var on = REC_ON[home]; return on === true || !!(on && id && on.test(id)); }
  try {
    var recDev = localStorage.getItem('sw-voice-audio');
  } catch (e) {}
  var REC = { by: {}, keys: [] };
  function recHome(id) {
    var vol = (window.READER && window.READER.vol) || '';
    return vol === 'ot' && id && !/^(gen|exo|lev|num|deu|jos|jdg|1sa|2sa|1ki|2ki)-/.test(id) ? 'ot2' : vol;
  }
  function recBase(id) {
    var home = recHome(id);
    if (recDev) return recDev + home + '/';
    if (!id && home === 'ot' && !REC_ON.ot && REC_ON.ot2) home = 'ot2';
    return (id ? recOn(home, id) : REC_ON[home]) ? REC_HOME[home] || '' : '';
  }
  function useRecorded() {
    return VOICE === 'michael' && !!recBase() && recordCapable();
  }
  function recForget(key) {
    var e = REC.by[key];
    if (!e) return;
    delete REC.by[key];
    REC.keys = REC.keys.filter(function (k) { return k !== key; });
    if (e.stop) { try { e.stop.abort(); } catch (x) {} }
  }
  function recSilentFrame(m) {
    var perFrame = m.spf / m.sr, prev = null;
    for (var key in m.verses) {
      var rows = m.verses[key];
      for (var i = 0; i < rows.length; i++) {
        if (prev && rows[i].a - prev.b > 0.2) return Math.ceil((prev.b + m.delay / m.sr) / perFrame) + 4;
        prev = rows[i];
      }
    }
    return m.frames - 4;
  }
  function recManifest(base, id, opt) {
    return fetch(base + id + '.json', opt || {}).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (man) {
      return man && man.v === 1 && man.fb && man.frames >= 8 && man.verses ? man : null;
    });
  }
  function recLoad(panel) {
    var id = String((panel && panel.id) || '').replace(/^panel-/, ''), base = recBase(id);
    if (!id || !base) return Promise.resolve(null);
    var key = base + id, e = REC.by[key];
    if (!e) {
      while (REC.keys.length >= 2) recForget(REC.keys[0]);
      var stop = window.AbortController ? new AbortController() : null, opt = stop ? { signal: stop.signal } : {};
      e = REC.by[key] = recManifest(base, id, opt).then(function (man) {
        if (!man) return null;
        return fetch(base + id + '.mp3', opt).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          var size = man.frames * man.fb, said = +r.headers.get('content-length');
          if (said && said !== size) throw new Error('not the file the manifest is of');
          var rec = { man: man, bytes: new Uint8Array(size), got: 0, lost: false, silentAt: recSilentFrame(man), waiting: [] };
          function wake() {
            var w = rec.waiting;
            rec.waiting = [];
            for (var i = 0; i < w.length; i++) w[i]();
          }
          function lose() { rec.lost = true; if (REC.by[key] === e) recForget(key); wake(); }
          function take(chunk) {
            if (rec.got + chunk.length > size) { lose(); return false; }
            rec.bytes.set(chunk, rec.got);
            rec.got += chunk.length;
            wake();
            return true;
          }
          if (r.body && r.body.getReader) {
            var reader = r.body.getReader();
            (function pump() {
              reader.read().then(function (x) {
                if (x.done) { if (rec.got !== size) lose(); return; }
                if (take(x.value)) pump();
                else { try { reader.cancel(); } catch (err) {} }
              }, lose);
            })();
          } else {
            r.arrayBuffer().then(function (b) { take(new Uint8Array(b)); if (rec.got !== size) lose(); }, lose);
          }
          return rec;
        });
      }).catch(function () {
        if (REC.by[key] === e) recForget(key);
        return null;
      });
      e.stop = stop;
      REC.keys.push(key);
    }
    return Promise.race([e, new Promise(function (res) { setTimeout(function () { res(null); }, 6000); })]);
  }
  function asRecorded(rec, list) {
    var out = [];
    list.forEach(function (g) {
      var prev = out[out.length - 1];
      if (prev && verseOf(prev) === verseOf(g) && !endsInRecording(rec.man.verses, prev)) out[out.length - 1] = joined(prev, g);
      else out.push(g);
    });
    return out;
  }
  function endsInRecording(verses, g) {
    for (var i = g.length - 1; i >= 0; i--) {
      var wid = g[i].getAttribute('data-wid') || '', cut = wid.lastIndexOf('|'), rows = verses[wid.slice(0, cut)] || [], n = +wid.slice(cut + 1);
      for (var r = 0; r < rows.length; r++) {
        for (var k = 0; k < rows[r].w.length; k++) if (rows[r].w[k][0] === n) return k === rows[r].w.length - 1;
      }
    }
    return true;
  }
  function recCovers(rec, list) {
    var m = rec.man, perFrame = m.spf / m.sr, push = m.delay / m.sr;
    for (var i = 0; i < list.length; i++) {
      var g = list[i], words = voiceText(g, g.ask).words, heard = words.filter(function (x) {
        return ipaOf(x.el.getAttribute('data-h') || '', x.el.getAttribute('data-wid'), true);
      });
      if (heard.length !== words.length) {
        var row0 = (words[0].el.getAttribute('data-wid') || ''), all = m.verses[row0.slice(0, row0.lastIndexOf('|'))] || [], has = {};
        all.forEach(function (x) { x.w.forEach(function (y) { has[y[0]] = 1; }); });
        words = words.filter(function (x) { var d = x.el.getAttribute('data-wid') || ''; return heard.indexOf(x) >= 0 || has[+d.slice(d.lastIndexOf('|') + 1)]; });
      }
      if (!words.length) { g._rec = null; continue; }
      var wid = words[0].el.getAttribute('data-wid') || '', cut = wid.lastIndexOf('|');
      var rows = cut > 0 && m.verses[wid.slice(0, cut)];
      if (!rows) return false;
      var first = +wid.slice(cut + 1), r = 0, k = 0, a = -1, b = -1, at = [];
      while (r < rows.length && !(rows[r].w.length && rows[r].w[0][0] === first)) r++;
      for (; r < rows.length && k < words.length; r++) {
        var row = rows[r];
        if (a < 0) a = row.a;
        for (var j = 0; j < row.w.length; j++, k++) {
          var w = words[k], id = w && (w.el.getAttribute('data-wid') || '');
          if (!w || +id.slice(id.lastIndexOf('|') + 1) !== row.w[j][0] || (w.p !== row.w[j][2] && !saidThen(w.el.getAttribute('data-h') || '', id, row.w[j][2]))) return false;
          at.push(row.w[j][1]);
        }
        b = row.b;
      }
      if (k !== words.length || a < 0) return false;
      var f0 = Math.max(0, Math.floor((a + push) / perFrame) - 1), f1 = Math.min(m.frames, Math.ceil((b + push) / perFrame) + 1);
      g._rec = { f0: f0, f1: f1, els: words.map(function (x) { return x.el; }),
                 at: at.map(function (t) { return Math.max(0, t + push - f0 * perFrame); }) };
    }
    return true;
  }
  function speakPhraseRecorded(rec, g, token, tailMs) {
    var r = g._rec, m = rec.man;
    if (!r) return Promise.resolve();
    var need = Math.max(r.f1, rec.silentAt + 2) * m.fb;
    return new Promise(function (resolve) {
      var queued = false, timer = 0;
      (function wait() {
        clearTimeout(timer);
        if (token !== state.token || state.seek !== null) { resolve(); return; }
        if (rec.got >= need) { resolve(play()); return; }
        if (rec.lost) { resolve('lost'); return; }
        if (!queued) { queued = true; rec.waiting.push(function () { queued = false; wait(); }); }
        timer = setTimeout(wait, 250);
      })();
    });
    function play() {
      var speed = Math.pow(RATE / 0.5, Math.log(0.75) / Math.log(0.6));
      var parts = [rec.bytes.subarray(r.f0 * m.fb, r.f1 * m.fb)];
      var k = rec.silentAt, quiet = rec.bytes.subarray(k * m.fb, (k + 1) * m.fb), after = rec.bytes.subarray((k + 1) * m.fb, (k + 2) * m.fb);
      var same = true;
      for (var j = 4; j < m.fb; j++) if (quiet[j] !== after[j]) { same = false; break; }
      if (same) for (var q = Math.round((tailMs || 0) / 1000 * speed * m.sr / m.spf); q > 0; q--) parts.push(quiet);
      return playClip(URL.createObjectURL(new Blob(parts, { type: 'audio/mpeg' })), r.els, r.at, token, speed);
    }
  }

  function wordsOf(verse) {
    return Array.prototype.slice.call(verse.querySelectorAll('.word-unit'));
  }

  function activePanel() {
    var a = document.querySelector('.chapter-panel.active');
    if (a) return a;
    var ps = document.querySelectorAll('.chapter-panel');
    for (var i = 0; i < ps.length; i++) if (ps[i].offsetParent !== null) return ps[i];
    return null;
  }

  function paintBtn(btn, on) {
    if (!btn) return;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    var l = btn.querySelector('.ra-label'), i = btn.querySelector('.ra-icon');
    if (l) l.textContent = on ? T('Stop') : T('Read aloud');
    if (i) i.textContent = on ? '\u25A0' : '\u25B6';
  }

  function play(scope) {
    var panel = scope || activePanel();
    if (!panel) return;
    var token = ++state.token;
    state.seek = null; state.inSentence = 0;
    state.paused = false;
    setPauseLabel();
    setButton(true);
    if (useRecorded()) {
      unlockSpeaker();
      readPanel(panel, token);
      return;
    }
    if (useNeural()) {
      unlockSpeaker();
      var label = state.btn && state.btn.querySelector('.ra-label');
      neuralReady(function (f) {
        if (label && token === state.token) label.textContent = T('Loading voice {0}%', Math.round(f * 100));
      }).then(function () {
        if (token !== state.token) return;
        setButton(true);
        readPanel(panel, token);
      }, function () {
        N.failed = true;
        try { console.warn('read aloud: Michael did not load; using the device voice'); } catch (e) {}
        if (token !== state.token) return;
        setButton(true);
        readPanel(panel, token);
      });
      return;
    }
    readPanel(panel, token);
  }

  function tooShort(g) {
    var words = 0, sounds = 0;
    for (var i = 0; i < g.length; i++) {
      var p = ipaOf(g[i].getAttribute('data-h') || '', g[i].getAttribute('data-wid'), true);
      if (p) { words++; sounds += p.replace(/[ˈ ]/g, '').length; }
    }
    return words > 0 && (words < 2 || sounds < 8);
  }
  function verseOf(g) { return g.length ? g[0].closest('.verse') : null; }
  function seamOf(g) { return g.ask ? '?' : g.stop ? '.' : ','; }
  function joined(a, b) {
    var m = a.concat(b), k;
    m.marks = {};
    for (k in (a.marks || {})) m.marks[k] = a.marks[k];
    var end = a.length - 1;
    while (end > 0 && !ipaOf(a[end].getAttribute('data-h') || '', a[end].getAttribute('data-wid'))) end--;
    m.marks[end] = seamOf(a);
    for (k in (b.marks || {})) m.marks[+k + a.length] = b.marks[k];
    m.gap = b.gap; m.stop = b.stop; m.ask = b.ask; m.cmd = b.cmd; m.verseEnd = b.verseEnd;
    return m;
  }
  function joinShort(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var g = list[i], next = list[i + 1], prev = out[out.length - 1];
      if (tooShort(g) && next && verseOf(next) === verseOf(g)) { list[i + 1] = joined(g, next); continue; }
      if (tooShort(g) && prev && verseOf(prev) === verseOf(g)) { out[out.length - 1] = joined(prev, g); continue; }
      out.push(g);
    }
    return out;
  }

  function planVerse(verse) {
    var key = verse.getAttribute('data-verse-key');
    var gs = phrases(wordsOf(verse), key);
    var mayAsk = !asksNothing(key);
    for (var q = 0; mayAsk && q < gs.length; q++) {
      for (var w = 1; w < gs[q].length; w++) {
        if (!opensQuestion(gs[q][w])) continue;
        var tail = gs[q].slice(w);
        tail.gap = gs[q].gap; tail.stop = gs[q].stop;
        var head = gs[q].slice(0, w);
        head.gap = COMMA_GAP; head.stop = false;
        gs.splice(q, 1, head, tail);
        q++;
        break;
      }
    }
    for (var q = 0; mayAsk && q < gs.length; q++) {
      var opens = false;
      for (var w = 0; w < gs[q].length && !opens; w++) opens = opensQuestion(gs[q][w]);
      if (!opens) continue;
      var k = q;
      while (k < gs.length - 1 && !gs[k].stop) k++;
      gs[k].ask = true;
    }
    if (gs.length && window.SW_ASK && window.SW_ASK[key]) gs[gs.length - 1].ask = true;
    if (gs.length) gs[gs.length - 1].verseEnd = true;
    for (var c = 0; c < gs.length; c++) {
      for (var y = 0; y < gs[c].length; y++) {
        if (isCommand(gs[c][y])) { gs[c].cmd = true; break; }
      }
    }
    return gs;
  }

  function panelPhrases(panel) {
    var verses = Array.prototype.slice.call(
      panel.querySelectorAll('.verse[data-verse-key]'));
    if (!verses.length) return null;
    var all = [];
    for (var i = 0; i < verses.length; i++) {
      var gs = planVerse(verses[i]);
      for (var j = 0; j < gs.length; j++) all.push(gs[j]);
    }
    return all;
  }
  function recorded(panel) {
    var id = String((panel && panel.id) || '').replace(/^panel-/, ''), base = recBase(id), all = panelPhrases(panel);
    if (!id || !base || !all) return Promise.resolve('none');
    return recManifest(base, id).then(function (man) {
      return !man ? 'none' : recCovers({ man: man }, asRecorded({ man: man }, joinShort(all))) ? 'ok' : 'stale';
    }, function () { return 'none'; });
  }

  function readPanel(panel, token) {
    var all = panelPhrases(panel);
    if (!all) { advance(panel, token); return; }
    state.list = (useNeural() || useRecorded()) ? joinShort(all) : all;
    state.at = 0;
    state.panel = panel;
    state.advancing = false;
    state.rec = null;
    watchChapter();
    try { document.dispatchEvent(new Event('sw-read-chapter')); } catch (e) {}
    if (!useRecorded()) { step(token); return; }
    setLive(false);
    recLoad(panel).then(function (rec) {
      if (token !== state.token) return;
      var cut = rec && asRecorded(rec, state.list);
      state.rec = cut && recCovers(rec, cut) ? rec : null;
      if (state.rec) state.list = cut;
      if (state.rec) step(token);
      else liveVoice(token);
    });
  }
  function liveVoice(token) {
    state.rec = null;
    setLive(true);
    if (!useNeural() || N.worker) { step(token); return; }
    var label = state.btn && state.btn.querySelector('.ra-label');
    neuralReady(function (f) {
      if (label && token === state.token) label.textContent = T('Loading voice {0}%', Math.round(f * 100));
    }).then(function () {
      if (token !== state.token) return;
      setButton(true);
      step(token);
    }, function () {
      N.failed = true;
      if (token === state.token) { setButton(true); step(token); }
    });
  }

  var wps = 2.2;
  function estimate(g) { return (g.length / wps) + (typeof g.gap === 'number' ? g.gap : PHRASE_GAP) / 1000; }

  function step(token) {
    if (token !== state.token) return;
    var g = state.list[state.at];
    if (!g) { advance(state.panel, token); return; }
    if (g.length) keepInView(g[0]);
    var last = (state.at === state.list.length - 1) || g.stop;
    var pitch = Math.max(PITCH_MIN, PITCH_TOP - PITCH_STEP * state.inSentence);
    var rate = 1;
    if (g.ask) { pitch = PITCH_ASK; rate = RATE_ASK; state.inSentence = 0; }
    else if (g.cmd && last) { pitch = PITCH_CMD_END; rate = RATE_CMD; state.inSentence = 0; }
    else if (g.cmd) { pitch = PITCH_CMD; rate = RATE_CMD; state.inSentence++; }
    else if (last) { pitch = PITCH_END; rate = RATE_END; state.inSentence = 0; }
    else state.inSentence++;
    var t0 = Date.now();
    var pauseAfter = typeof g.gap === 'number' ? g.gap : PHRASE_GAP;
    var rec = state.rec, neural = rec || useNeural();
    var run = rec ? flowRun(state.at) : null;
    if (run) pauseAfter = run.gap;
    var said = rec ? speakPhraseRecorded(rec, run ? run.g : g, token, pauseAfter)
             : neural ? speakPhraseNeural(g, token, rate, g.ask, pauseAfter)
                      : speakPhrase(g, token, pitch, rate, g.ask);
    if (neural && !rec) prefetchNeural(state.at + 1);
    said.then(function (how) {
      if (token !== state.token) return;
      if (how === 'lost' && state.seek === null) { liveVoice(token); return; }
      var secs = (Date.now() - t0) / 1000;
      if (secs > 0.25 && g.length) {
        wps = wps * 0.8 + (g.length / secs) * 0.2;
      }
      if (state.seek !== null) {
        state.at = state.seek; state.seek = null; state.inSentence = 0;
        step(token); return;
      }
      state.at = run ? run.last + 1 : state.at + 1;
      gap(neural ? 0 : pauseAfter, token).then(function () { step(token); });
    });
  }

  function flowRun(at) {
    var list = state.list, first = list[at], r0 = first && first._rec;
    if (!r0 || !r0.els.length) return null;
    var verseOf = function (gr) { var w = gr.els[0].getAttribute('data-wid') || ''; return w.slice(0, w.lastIndexOf('|')); };
    var key = verseOf(r0), m = state.rec.man, perFrame = m.spf / m.sr;
    var els = r0.els.slice(), times = r0.at.slice(), f1 = r0.f1, last = at;
    for (var j = at + 1; j < list.length; j++) {
      var r = list[j] && list[j]._rec;
      if (!r || !r.els.length || verseOf(r) !== key) break;
      for (var k = 0; k < r.els.length; k++) { els.push(r.els[k]); times.push(r.at[k] + (r.f0 - r0.f0) * perFrame); }
      f1 = r.f1; last = j;
    }
    var gl = list[last];
    return { g: { _rec: { f0: r0.f0, f1: f1, els: els, at: times } }, last: last,
             gap: typeof gl.gap === 'number' ? gl.gap : PHRASE_GAP };
  }

  function skip(secs) {
    if (!state.on || !state.list.length) return;
    var i = state.at, budget = Math.abs(secs);
    while (budget > 0) {
      var j = secs < 0 ? i - 1 : i + 1;
      if (j < 0) { i = 0; break; }
      if (j >= state.list.length) { i = state.list.length - 1; break; }
      i = j;
      budget -= estimate(state.list[i]);
    }
    state.seek = i;
    state.paused = false; setPauseLabel();
    try { speechSynthesis.resume(); speechSynthesis.cancel(); } catch (e) {}
    stopNeural();
  }

  var BOOK_GAP = 3000;
  function bookOf(id) { return String(id || '').replace(/-ch\d+$/, ''); }

  function advance(from, token) {
    if (token !== state.token) return;
    if (typeof window.goNext !== 'function') { stop(); return; }
    var wasId = window.currentChapterId, wasBook = bookOf(wasId);
    paintBtn(from.querySelector('.ra-btn'), false);
    if (from && from.id && wasId && from.id !== 'panel-' + wasId) { followChapter(true); return; }
    state.advancing = true;
    window.goNext();
    var t0 = Date.now();
    (function wait() {
      if (token !== state.token) return;
      var moved = window.currentChapterId !== wasId;
      if (!moved && Date.now() - t0 > 1500) { stop(); return; }
      var p = activePanel();
      if (moved && p && p !== from && p.querySelector('.verse[data-verse-key]')) {
        state.btn = p.querySelector('.ra-btn') || state.btn;
        paintBtn(state.btn, true);
        if (bookOf(window.currentChapterId) !== wasBook) {
          gap(BOOK_GAP, token).then(function () { readPanel(p, token); });
        } else {
          readPanel(p, token);
        }
        return;
      }
      if (Date.now() - t0 > 20000) { stop(); return; }
      setTimeout(wait, 180);
    })();
  }

  function stop() {
    state.token++;
    state.advancing = false;
    clearTimeout(chapterTimer);
    try { speechSynthesis.resume(); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {}
    stopNeural();
    state.paused = false;
    setPauseLabel();
    clearMarks();
    setButton(false);
  }

  var chapterTimer = 0;
  function watchChapter() {
    clearTimeout(chapterTimer);
    if (!state.on) return;
    chapterTimer = setTimeout(function () {
      if (!state.on) return;
      var id = window.currentChapterId;
      if (id === undefined) return;
      if (!state.advancing && state.panel && state.panel.id !== 'panel-' + id) followChapter(false);
      else watchChapter();
    }, 300);
  }
  function followChapter(fromEnd) {
    var id = window.currentChapterId;
    if (!id || (state.paused && !fromEnd)) { stop(); return; }
    var token = ++state.token;
    try { speechSynthesis.resume(); speechSynthesis.cancel(); } catch (e) {}
    stopNeural();
    clearMarks();
    state.seek = null; state.inSentence = 0;
    state.advancing = true;
    if (state.panel) paintBtn(state.panel.querySelector('.ra-btn'), false);
    var t0 = Date.now();
    (function wait() {
      if (token !== state.token) return;
      if (window.currentChapterId !== id) { followChapter(fromEnd); return; }
      var p = document.getElementById('panel-' + id);
      if (p && p.querySelector('.verse[data-verse-key]')) {
        state.btn = p.querySelector('.ra-btn') || state.btn;
        paintBtn(state.btn, true);
        readPanel(p, token);
        return;
      }
      if (Date.now() - t0 > 20000) { stop(); return; }
      setTimeout(wait, 180);
    })();
  }
  function turn(dir) {
    if (dir < 0 ? typeof window.goPrev !== 'function' : typeof window.goNext !== 'function') return;
    if (state.paused) pause(false);
    if (dir < 0) window.goPrev(); else window.goNext();
    if (state.on) followChapter(false);
  }
  function seekTo(f) {
    if (!state.on || !state.list.length) return;
    var i = Math.max(0, Math.min(state.list.length - 1, Math.floor(f * state.list.length)));
    state.seek = i;
    state.paused = false; setPauseLabel();
    try { speechSynthesis.resume(); speechSynthesis.cancel(); } catch (e) {}
    stopNeural();
  }


  function buildBar(panel) {
    var bar = document.createElement('div');
    bar.className = 'ra-bar';

    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ra-btn';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<span class="ra-icon" aria-hidden="true">▶</span>' +
                  '<span class="ra-label">' + T('Read aloud') + '</span>';
    b.addEventListener('click', function () {
      if (state.on) { stop(); return; }
      state.btn = b;
      play(panel);
    });
    bar.appendChild(b);

    var sp = document.createElement('button');
    sp.type = 'button';
    sp.className = 'ra-speed';
    sp.title = T('Reading speed');
    sp.textContent = speedText();
    sp.addEventListener('click', cycleSpeed);
    bar.appendChild(sp);

    if (neuralCapable() || (recordCapable() && !!recBase())) {
      var vc = document.createElement('button');
      vc.type = 'button';
      vc.className = 'ra-voice';
      paintVoice(vc);
      vc.addEventListener('click', function () {
        if (state.on) stop();
        VOICE = VOICE === 'michael' ? 'device' : 'michael';
        try { localStorage.setItem(VOICE_KEY, VOICE); } catch (e) {}
        var all = document.querySelectorAll('.ra-voice');
        for (var k = 0; k < all.length; k++) paintVoice(all[k]);
      });
      bar.appendChild(vc);
    }
    return bar;
  }

  function speedOf(r) { return Math.pow(r / 0.5, Math.log(0.75) / Math.log(0.6)); }
  function speedText(r) {
    var x = speedOf(r === undefined ? RATE : r);
    x = Math.round(x * 20) / 20;
    return String(+x.toFixed(2)) + '\u00d7';
  }

  function cycleSpeed() {
    var n = SPEEDS.indexOf(RATE);
    RATE = SPEEDS[(n + 1) % SPEEDS.length];
    try { localStorage.setItem('sw-read-rate', String(RATE)); } catch (e) {}
    showSpeed();
  }
  function showSpeed() {
    var chips = document.querySelectorAll('.ra-speed');
    for (var k = 0; k < chips.length; k++) chips[k].textContent = speedText();
    var r = document.getElementById('ra-rate');
    if (r) {
      r.lastChild.textContent = speedText();
      r.setAttribute('aria-label', T('Reading speed {0}. Tap for the next speed', speedText()));
    }
  }

  function paintVoice(el) {
    var m = VOICE === 'michael', rec = m && useRecorded(), name = rec ? 'Narrator' : 'Michael';
    el.textContent = m ? T(name) : T('Device voice');
    el.setAttribute('aria-label', m ? T('Voice: {0}. Switch to this device’s voice', T(name))
                                    : T('Voice: this device’s. Switch to {0}', T(name)));
    el.title = rec ? 'Voice: a recorded reading in an ElevenLabs voice. ' +
                     (neuralCapable() ? 'Michael (Phonikud TTS) reads a chapter that has no recording yet. '
                                      : 'This device’s voice reads a chapter that has no recording yet. ') +
                     'Tap for this device’s voice.'
             : m ? 'Voice: Michael, an open Hebrew voice (Phonikud TTS, non-commercial licence). ' +
                   'Tap for this device’s voice.'
                 : 'Voice: this device’s Hebrew voice. Tap for ' + name + '.';
  }

  function mount() {
    if (!window.speechSynthesis) return;
    ensureStyle();
    var heads = document.querySelectorAll('.chapter-heading');
    for (var i = 0; i < heads.length; i++) {
      var head = heads[i];
      var panel = head.closest('.chapter-panel') || head.parentNode;
      var bar = panel.querySelector('.ra-bar') || buildBar(panel);

      var first = panel.querySelector('.verse[data-verse-key]') ||
                  panel.querySelector('.verse');
      if (first && first.parentNode) {
        var above = first.previousElementSibling;
        var at = (above && above.classList.contains('jst-compare')) ? above : first;
        if (bar.nextElementSibling !== at) at.parentNode.insertBefore(bar, at);
      } else if (head.lastElementChild !== bar) {
        head.appendChild(bar);
      }
    }
    armFromHash();
  }

  var armed = false;
  function armFromHash() {
    if (armed || !/[#&]listen(=1)?(&|$)/.test((window.swHash ? swHash() : window.location.hash))) return;
    var panel = activePanel();
    var btn = panel && panel.querySelector('.ra-btn');
    if (!btn) return;
    armed = true;
    btn.classList.add('ra-arm');
    try { btn.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { try { btn.scrollIntoView(); } catch (e2) {} }
    setTimeout(function () { btn.classList.remove('ra-arm'); }, 4000);
  }

  if (window.speechSynthesis) {
    speechSynthesis.addEventListener('voiceschanged', function () { _voice = null; });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
  var mo = new MutationObserver(function () { mount(); });
  if (document.body) mo.observe(document.body, { childList: true, subtree: true });

  window.SWReadAloud = { play: play, stop: stop, phrases: phrases,
                         skip: skip, turn: turn, seekTo: seekTo,
                         pause: function (on) { pause(on === undefined ? !state.paused : !!on); },
                         get paused() { return state.paused; },
                         get progress() { return state.on && state.list.length ? { at: state.at, of: state.list.length } : null; },
                         get chapter() { return state.panel ? String(state.panel.id).replace(/^panel-/, '') : null; }, spoken: spoken, recorded: recorded, audioHome: recHome, ipaOf: ipaOf, saidThen: saidThen,
                         sayJoin: sayJoin, ktivMale: ktivMale,
                         mount: mount, speeds: SPEEDS,
                         setRate: function (r) {
                           RATE = r;
                           try { localStorage.setItem('sw-read-rate', String(r)); } catch (e) {}
                           showSpeed();
                         },
                         get rate() { return RATE; },
                         speedText: speedText,
                         get voice() { return (useNeural() || useRecorded()) ? 'michael' : 'device'; },
                         get ownAudio() { return useNeural() || (useRecorded() && !state.live); },
                         get voiceName() {
                           if (!useNeural() && !useRecorded()) return null;
                           var v = state.rec && state.rec.man ? String(state.rec.man.voice || '') : '';
                           if (/5ZuCTWWvxNUUVgzchR0n|^knnvc-v:eilai</.test(v)) return 'Eilai';
                           if (v) return 'Narrator';
                           if (state.on) return useNeural() ? 'Michael' : null;
                           return useRecorded() ? 'Narrator' : 'Michael';
                         },
                         voicePlan: function (verse) {
                           var gs = joinShort(planVerse(verse));
                           return gs.map(function (g, i) {
                             var last = i === gs.length - 1;
                             var rate = g.ask ? RATE_ASK : g.cmd ? RATE_CMD : (last || g.stop) ? RATE_END : 1;
                             var vt = voiceText(g, g.ask), pace = neuralLength(rate);
                             return { text: vt.text, pace: pace, length: Math.min(pace, MODEL_LENGTH),
                                      gap: typeof g.gap === 'number' ? g.gap : PHRASE_GAP,
                                      words: vt.words.map(function (w) {
                                        var el = w.el, f = function (c) { var e = el.querySelector(c); return e ? e.textContent : ''; };
                                        return { h: readForm(el.getAttribute('data-h')), wid: el.getAttribute('data-wid'), shown: f('.hw'), tl: window.SWTranslit ? SWTranslit.lineOf(el.querySelector('.tl')) : f('.tl'), gl: f('.gl'), ipa: w.p, mark: w.mark };
                                      }) };
                           });
                         },
                         get loading() { return typeof N.fraction === 'number' ? N.fraction : null; },
                         get playing() { return state.on; } };
})();
