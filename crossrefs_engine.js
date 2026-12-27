
(function() {
  'use strict';

  window._crossrefsLoaded = false;
  window._crossrefMap = {};
  var _rootStore = {}, _unresolved = [], _rootsOnRead = false;
  function _resolveRoots() {
    if (!_unresolved.length || !window.getRoot) return;
    var list = _unresolved, i, rt; _unresolved = [];
    for (i = 0; i < list.length; i++) {
      rt = window.getRoot(list[i][0]);
      if (!rt) continue;
      if (!_rootStore[rt]) _rootStore[rt] = [];
      _rootStore[rt].push({ ref: list[i][1], verseKey: list[i][2] });
    }
  }
  try {
    Object.defineProperty(window, '_rootXrefs', { configurable: true, enumerable: true,
      get: function () { _resolveRoots(); return _rootStore; }, set: function (v) { _rootStore = v || {}; } });
    _rootsOnRead = true;
  } catch (e) { window._rootXrefs = _rootStore; }

var _abbrToFullBook = Object.assign({}, (window.SWXref || {}).BOOK_ABBREV,
                                        (window.SWXref || {}).BOM_BOOK_ABBREV);
  var _bookToVolume = {
    'Genesis': { page: 'ot.html', hash: function(c) { return 'genesis-' + c; } },
    'Exodus': { page: 'ot.html', hash: function(c) { return 'exodus-' + c; } },
    'Leviticus': { page: 'ot.html', hash: function(c) { return 'leviticus-' + c; } },
    'Numbers': { page: 'ot.html', hash: function(c) { return 'numbers-' + c; } },
    'Deuteronomy': { page: 'ot.html', hash: function(c) { return 'deuteronomy-' + c; } },
    'Joshua': { page: 'ot.html', hash: function(c) { return 'joshua-' + c; } },
    'Judges': { page: 'ot.html', hash: function(c) { return 'judges-' + c; } },
    'Ruth': { page: 'ot.html', hash: function(c) { return 'ruth-' + c; } },
    '1 Samuel': { page: 'ot.html', hash: function(c) { return '1samuel-' + c; } },
    '2 Samuel': { page: 'ot.html', hash: function(c) { return '2samuel-' + c; } },
    '1 Kings': { page: 'ot.html', hash: function(c) { return '1kings-' + c; } },
    '2 Kings': { page: 'ot.html', hash: function(c) { return '2kings-' + c; } },
    '1 Chronicles': { page: 'ot.html', hash: function(c) { return '1chronicles-' + c; } },
    '2 Chronicles': { page: 'ot.html', hash: function(c) { return '2chronicles-' + c; } },
    'Ezra': { page: 'ot.html', hash: function(c) { return 'ezra-' + c; } },
    'Nehemiah': { page: 'ot.html', hash: function(c) { return 'nehemiah-' + c; } },
    'Esther': { page: 'ot.html', hash: function(c) { return 'esther-' + c; } },
    'Job': { page: 'ot.html', hash: function(c) { return 'job-' + c; } },
    'Psalms': { page: 'ot.html', hash: function(c) { return 'psalms-' + c; } },
    'Proverbs': { page: 'ot.html', hash: function(c) { return 'proverbs-' + c; } },
    'Ecclesiastes': { page: 'ot.html', hash: function(c) { return 'ecclesiastes-' + c; } },
    'Song of Songs': { page: 'ot.html', hash: function(c) { return 'songofsolomon-' + c; } },
    'Isaiah': { page: 'ot.html', hash: function(c) { return 'isaiah-' + c; } },
    'Jeremiah': { page: 'ot.html', hash: function(c) { return 'jeremiah-' + c; } },
    'Lamentations': { page: 'ot.html', hash: function(c) { return 'lamentations-' + c; } },
    'Ezekiel': { page: 'ot.html', hash: function(c) { return 'ezekiel-' + c; } },
    'Daniel': { page: 'ot.html', hash: function(c) { return 'daniel-' + c; } },
    'Hosea': { page: 'ot.html', hash: function(c) { return 'hosea-' + c; } },
    'Joel': { page: 'ot.html', hash: function(c) { return 'joel-' + c; } },
    'Amos': { page: 'ot.html', hash: function(c) { return 'amos-' + c; } },
    'Obadiah': { page: 'ot.html', hash: function(c) { return 'obadiah-' + c; } },
    'Jonah': { page: 'ot.html', hash: function(c) { return 'jonah-' + c; } },
    'Micah': { page: 'ot.html', hash: function(c) { return 'micah-' + c; } },
    'Nahum': { page: 'ot.html', hash: function(c) { return 'nahum-' + c; } },
    'Habakkuk': { page: 'ot.html', hash: function(c) { return 'habakkuk-' + c; } },
    'Zephaniah': { page: 'ot.html', hash: function(c) { return 'zephaniah-' + c; } },
    'Haggai': { page: 'ot.html', hash: function(c) { return 'haggai-' + c; } },
    'Zechariah': { page: 'ot.html', hash: function(c) { return 'zechariah-' + c; } },
    'Malachi': { page: 'ot.html', hash: function(c) { return 'malachi-' + c; } },
    'Matthew': { page: 'nt.html', hash: function(c) { return 'matthew-' + c; } },
    'Mark': { page: 'nt.html', hash: function(c) { return 'mark-' + c; } },
    'Luke': { page: 'nt.html', hash: function(c) { return 'luke-' + c; } },
    'John': { page: 'nt.html', hash: function(c) { return 'john-' + c; } },
    'Acts': { page: 'nt.html', hash: function(c) { return 'acts-' + c; } },
    'Romans': { page: 'nt.html', hash: function(c) { return 'romans-' + c; } },
    '1 Corinthians': { page: 'nt.html', hash: function(c) { return '1corinthians-' + c; } },
    '2 Corinthians': { page: 'nt.html', hash: function(c) { return '2corinthians-' + c; } },
    'Galatians': { page: 'nt.html', hash: function(c) { return 'galatians-' + c; } },
    'Ephesians': { page: 'nt.html', hash: function(c) { return 'ephesians-' + c; } },
    'Philippians': { page: 'nt.html', hash: function(c) { return 'philippians-' + c; } },
    'Colossians': { page: 'nt.html', hash: function(c) { return 'colossians-' + c; } },
    '1 Thessalonians': { page: 'nt.html', hash: function(c) { return '1thessalonians-' + c; } },
    '2 Thessalonians': { page: 'nt.html', hash: function(c) { return '2thessalonians-' + c; } },
    '1 Timothy': { page: 'nt.html', hash: function(c) { return '1timothy-' + c; } },
    '2 Timothy': { page: 'nt.html', hash: function(c) { return '2timothy-' + c; } },
    'Titus': { page: 'nt.html', hash: function(c) { return 'titus-' + c; } },
    'Philemon': { page: 'nt.html', hash: function(c) { return 'philemon-' + c; } },
    'Hebrews': { page: 'nt.html', hash: function(c) { return 'hebrews-' + c; } },
    'James': { page: 'nt.html', hash: function(c) { return 'james-' + c; } },
    '1 Peter': { page: 'nt.html', hash: function(c) { return '1peter-' + c; } },
    '2 Peter': { page: 'nt.html', hash: function(c) { return '2peter-' + c; } },
    '1 John': { page: 'nt.html', hash: function(c) { return '1john-' + c; } },
    '2 John': { page: 'nt.html', hash: function(c) { return '2john-' + c; } },
    '3 John': { page: 'nt.html', hash: function(c) { return '3john-' + c; } },
    'Jude': { page: 'nt.html', hash: function(c) { return 'jude-' + c; } },
    'Revelation': { page: 'nt.html', hash: function(c) { return 'revelation-' + c; } },
    '1 Nephi': { page: 'bom/bom.html', hash: function(c) { return '1-nephi-' + c; } },
    '2 Nephi': { page: 'bom/bom.html', hash: function(c) { return '2-nephi-' + c; } },
    'Jacob': { page: 'bom/bom.html', hash: function(c) { return 'jacob-' + c; } },
    'Enos': { page: 'bom/bom.html', hash: function(c) { return 'enos-' + c; } },
    'Jarom': { page: 'bom/bom.html', hash: function(c) { return 'jarom-' + c; } },
    'Omni': { page: 'bom/bom.html', hash: function(c) { return 'omni-' + c; } },
    'Words of Mormon': { page: 'bom/bom.html', hash: function(c) { return 'words-of-mormon-' + c; } },
    'Mosiah': { page: 'bom/bom.html', hash: function(c) { return 'mosiah-' + c; } },
    'Alma': { page: 'bom/bom.html', hash: function(c) { return 'alma-' + c; } },
    'Helaman': { page: 'bom/bom.html', hash: function(c) { return 'helaman-' + c; } },
    '3 Nephi': { page: 'bom/bom.html', hash: function(c) { return '3-nephi-' + c; } },
    '4 Nephi': { page: 'bom/bom.html', hash: function(c) { return '4-nephi-' + c; } },
    'Mormon': { page: 'bom/bom.html', hash: function(c) { return 'mormon-' + c; } },
    'Ether': { page: 'bom/bom.html', hash: function(c) { return 'ether-' + c; } },
    'Moroni': { page: 'bom/bom.html', hash: function(c) { return 'moroni-' + c; } },
    'D&C': { page: 'dc.html', hash: function(c) { return 'dc' + c; } },
    'Moses': { page: 'pgp.html', hash: function(c) { return 'moses-' + c; } },
    'Abraham': { page: 'pgp.html', hash: function(c) { return 'abraham-' + c; } },
    'JS-H': { page: 'pgp.html', hash: function(c) { return 'js-history-' + c; } },
    'JS-M': { page: 'pgp.html', hash: function(c) { return 'js-matthew-' + c; } },
    'A-of-F': { page: 'pgp.html', hash: function(c) { return 'articles-of-faith-' + c; } }
  };

  function buildCrossVolumeUrl(refKey, sourceVerseKey) {
    if (!refKey) return null;
    var parts = refKey.split('|');
    if (parts.length < 3) return null;
    var book = parts[0], chapter = parts[1];
    var vol = _bookToVolume[book];
    if (!vol) return null;

    if (typeof window.NavEngineRefHref === 'function') {
      var href = window.NavEngineRefHref(book, chapter, parts[2]);
      if (href) return href;
    }

    var currentPage = (window.swPagePath ? swPagePath() : window.location.pathname).split('/').pop() || '';
    if (currentPage === vol.page || currentPage === vol.page.replace('bom/', '')) return null;

    var pagePath = vol.page;
    var basePath = (window.swPagePath ? swPagePath() : window.location.pathname).replace(/[^/]*$/, '');
    if (basePath.match(/\/bom\/$/)) {
      if (pagePath.indexOf('bom/') === 0) {
        pagePath = pagePath.replace('bom/', '');
      } else {
        pagePath = '../' + pagePath;
      }
    }

    var verse = parseInt(parts[2], 10) || 0;
    var deep = vol.hash(chapter);
    if (deep && verse) deep += (_volKeyOf(vol) === 'bom' ? ':' + verse : '&v=' + verse);
    return pagePath + '#' + deep;
  }

  function _volKeyOf(vol) {
    var page = String((vol && vol.page) || '');
    if (page.indexOf('bom') >= 0) return 'bom';
    return page.replace(/^.*\//, '').replace(/\.html?$/, '');
  }

  function buildRefTitleRow(fullRef, refKey, isInternal, sourceVerseKey) {
    return window.SWXref.buildRefTitleRow(fullRef, refDest(refKey, isInternal, sourceVerseKey));
  }
  function refDest(refKey, isInternal, sourceVerseKey) {
    if (!refKey) return null;
    var kp = refKey.split('|');
    var href = (typeof window.NavEngineRefHref === 'function')
      ? window.NavEngineRefHref(kp[0], kp[1], kp[2]) : '';
    if (href && typeof window.NavEngineGoRef === 'function') {
      return { href: href, go: function () { closeXrefPanel(); window.NavEngineGoRef(kp[0], kp[1], kp[2]); } };
    }
    if (isInternal) {
      return { href: '', go: function () { closeXrefPanel(); navigateToVerseKey(refKey); } };
    }
    var url = buildCrossVolumeUrl(refKey, sourceVerseKey || '');
    if (!url) return null;
    return { href: url, go: function () {
      try { if (typeof window.NavEngineMarkReturn === 'function') window.NavEngineMarkReturn(url); } catch (e) {}
      closeXrefPanel();
      window.location.href = url;
    } };
  }

function parseScriptureRef(refText) {
    return window.SWXref.parseScriptureRefWith(_abbrToFullBook, refText);
  }


  function _resolveRefs(list, state, note) {
    var hebrewNumbered = !!(note && (note.category === 'hebrew-echo' || note.category === 'key-word'));
    state = state || { prefix: '' };
    var out = [];
    (list || []).forEach(function (r) {
      var rNorm = String(r || '').replace(/\u00a0/g, ' ').trim();
      if (!rNorm) return;
      var foundPrefix = '';
      for (var abbr in _abbrToFullBook) {
        if (rNorm.indexOf(abbr) === 0) { foundPrefix = abbr; break; }
      }
      var fullRef = rNorm;
      if (foundPrefix) state.prefix = foundPrefix;
      else if (/^\d+:\d/.test(rNorm) && state.prefix) fullRef = state.prefix + ' ' + rNorm;
      var cls = classifyRefText(fullRef, hebrewNumbered);
      if (_clsInEdition(cls)) out.push({ full: fullRef, cls: cls });
    });
    return out;
  }
  function _clsInEdition(cls) {
    if (!window.SW_EDITION || typeof window.swInEdition !== 'function') return true;
    if (cls.type === 'tg' || cls.type === 'bd') return window.swInEdition('bom');
    if (/^JST\b/.test(cls.text || '')) return window.swInEdition('jst');
    if (cls.type !== 'scripture') return true;
    var vol = _bookToVolume[String(cls.key || '').split('|')[0]];
    return !vol || window.swInEdition(_volKeyOf(vol));
  }
  function _footnoteInEdition(ref) {
    if (!window.SW_EDITION || !ref || !ref.refs || !ref.refs.length) return true;
    return _resolveRefs(ref.refs, null, ref).length > 0;
  }

  function classifyRefText(refText, hebrewNumbered) {
    var norm = String(refText || '').replace(/\u00a0/g, ' ').trim();
    if (!norm) return { type: 'unknown', text: '' };
    if (norm.indexOf('TG ') === 0) return { type: 'tg', text: norm.substring(3).trim() };
    if (norm.indexOf('BD ') === 0) return { type: 'bd', text: norm.substring(3).trim() };
    if (norm.indexOf('Bible Dictionary ') === 0) return { type: 'bd', text: norm.substring('Bible Dictionary '.length).trim() };
    var k = window.SWXref.resolveRefKey(_abbrToFullBook, norm, hebrewNumbered);
    if (k) return { type: 'scripture', key: k, text: norm };
    return { type: 'other', text: norm };
  }


  var _verseFileCache = {};

  var _bookToVerseFile = {
    'Genesis': { dir: 'ot_verses', file: 'gen', chPfx: 'gen' },
    'Exodus': { dir: 'ot_verses', file: 'exo', chPfx: 'exo' },
    'Leviticus': { dir: 'ot_verses', file: 'lev', chPfx: 'lev' },
    'Numbers': { dir: 'ot_verses', file: 'num', chPfx: 'num' },
    'Deuteronomy': { dir: 'ot_verses', file: 'deu', chPfx: 'deu' },
    'Joshua': { dir: 'ot_verses', file: 'jos', chPfx: 'jos' },
    'Judges': { dir: 'ot_verses', file: 'jdg', chPfx: 'jdg' },
    'Ruth': { dir: 'ot_verses', file: 'rth', chPfx: 'rth' },
    '1 Samuel': { dir: 'ot_verses', file: '1sa', chPfx: '1sa' },
    '2 Samuel': { dir: 'ot_verses', file: '2sa', chPfx: '2sa' },
    '1 Kings': { dir: 'ot_verses', file: '1ki', chPfx: '1ki' },
    '2 Kings': { dir: 'ot_verses', file: '2ki', chPfx: '2ki' },
    '1 Chronicles': { dir: 'ot_verses', file: '1ch', chPfx: '1ch' },
    '2 Chronicles': { dir: 'ot_verses', file: '2ch', chPfx: '2ch' },
    'Ezra': { dir: 'ot_verses', file: 'ezr', chPfx: 'ezr' },
    'Nehemiah': { dir: 'ot_verses', file: 'neh', chPfx: 'neh' },
    'Esther': { dir: 'ot_verses', file: 'est', chPfx: 'est' },
    'Job': { dir: 'ot_verses', file: 'job', chPfx: 'job' },
    'Psalms': { dir: 'ot_verses', file: 'psa', chPfx: 'psa' },
    'Proverbs': { dir: 'ot_verses', file: 'pro', chPfx: 'pro' },
    'Ecclesiastes': { dir: 'ot_verses', file: 'ecc', chPfx: 'ecc' },
    'Song of Songs': { dir: 'ot_verses', file: 'sos', chPfx: 'sos' },
    'Isaiah': { dir: 'ot_verses', file: 'isa', chPfx: 'isa' },
    'Jeremiah': { dir: 'ot_verses', file: 'jer', chPfx: 'jer' },
    'Lamentations': { dir: 'ot_verses', file: 'lam', chPfx: 'lam' },
    'Ezekiel': { dir: 'ot_verses', file: 'eze', chPfx: 'eze' },
    'Daniel': { dir: 'ot_verses', file: 'dan', chPfx: 'dan' },
    'Hosea': { dir: 'ot_verses', file: 'hos', chPfx: 'hos' },
    'Joel': { dir: 'ot_verses', file: 'joe', chPfx: 'joe' },
    'Amos': { dir: 'ot_verses', file: 'amo', chPfx: 'amo' },
    'Obadiah': { dir: 'ot_verses', file: 'oba', chPfx: 'oba' },
    'Jonah': { dir: 'ot_verses', file: 'jon', chPfx: 'jon' },
    'Micah': { dir: 'ot_verses', file: 'mic', chPfx: 'mic' },
    'Nahum': { dir: 'ot_verses', file: 'nah', chPfx: 'nah' },
    'Habakkuk': { dir: 'ot_verses', file: 'hab', chPfx: 'hab' },
    'Zephaniah': { dir: 'ot_verses', file: 'zep', chPfx: 'zep' },
    'Haggai': { dir: 'ot_verses', file: 'hag', chPfx: 'hag' },
    'Zechariah': { dir: 'ot_verses', file: 'zec', chPfx: 'zec' },
    'Malachi': { dir: 'ot_verses', file: 'mal', chPfx: 'mal' },
    'Matthew': { dir: 'nt_verses', file: 'matt', chPfx: 'matt' },
    'Mark': { dir: 'nt_verses', file: 'mark', chPfx: 'mark' },
    'Luke': { dir: 'nt_verses', file: 'luke', chPfx: 'luke' },
    'John': { dir: 'nt_verses', file: 'john', chPfx: 'john' },
    'Acts': { dir: 'nt_verses', file: 'acts', chPfx: 'acts' },
    'Romans': { dir: 'nt_verses', file: 'rom', chPfx: 'rom' },
    '1 Corinthians': { dir: 'nt_verses', file: '1co', chPfx: '1co' },
    '2 Corinthians': { dir: 'nt_verses', file: '2co', chPfx: '2co' },
    'Galatians': { dir: 'nt_verses', file: 'gal', chPfx: 'gal' },
    'Ephesians': { dir: 'nt_verses', file: 'eph', chPfx: 'eph' },
    'Philippians': { dir: 'nt_verses', file: 'php', chPfx: 'php' },
    'Colossians': { dir: 'nt_verses', file: 'col', chPfx: 'col' },
    '1 Thessalonians': { dir: 'nt_verses', file: '1th', chPfx: '1th' },
    '2 Thessalonians': { dir: 'nt_verses', file: '2th', chPfx: '2th' },
    '1 Timothy': { dir: 'nt_verses', file: '1ti', chPfx: '1ti' },
    '2 Timothy': { dir: 'nt_verses', file: '2ti', chPfx: '2ti' },
    'Titus': { dir: 'nt_verses', file: 'tit', chPfx: 'tit' },
    'Philemon': { dir: 'nt_verses', file: 'phm', chPfx: 'phm' },
    'Hebrews': { dir: 'nt_verses', file: 'heb', chPfx: 'heb' },
    'James': { dir: 'nt_verses', file: 'jas', chPfx: 'jas' },
    '1 Peter': { dir: 'nt_verses', file: '1pe', chPfx: '1pe' },
    '2 Peter': { dir: 'nt_verses', file: '2pe', chPfx: '2pe' },
    '1 John': { dir: 'nt_verses', file: '1jn', chPfx: '1jn' },
    '2 John': { dir: 'nt_verses', file: '2jn', chPfx: '2jn' },
    '3 John': { dir: 'nt_verses', file: '3jn', chPfx: '3jn' },
    'Jude': { dir: 'nt_verses', file: 'jude', chPfx: 'jude' },
    'Revelation': { dir: 'nt_verses', file: 'rev', chPfx: 'rev' },
    '1 Nephi': { dir: 'bom/verses', file: '1nephi', chPfx: '' },
    '2 Nephi': { dir: 'bom/verses', file: '2nephi', chPfx: '2n' },
    'Jacob': { dir: 'bom/verses', file: 'jacob', chPfx: 'jc' },
    'Enos': { dir: 'bom/verses', file: 'enos', chPfx: 'en' },
    'Jarom': { dir: 'bom/verses', file: 'jarom', chPfx: 'jr' },
    'Omni': { dir: 'bom/verses', file: 'omni', chPfx: 'om' },
    'Words of Mormon': { dir: 'bom/verses', file: 'words_of_mormon', chPfx: 'wm' },
    'Mosiah': { dir: 'bom/verses', file: 'mosiah', chPfx: 'mo' },
    'Alma': { dir: 'bom/verses', file: 'alma', chPfx: 'al' },
    'Helaman': { dir: 'bom/verses', file: 'helaman', chPfx: 'he' },
    '3 Nephi': { dir: 'bom/verses', file: '3nephi', chPfx: '3n' },
    '4 Nephi': { dir: 'bom/verses', file: '4nephi', chPfx: '4n' },
    'Mormon': { dir: 'bom/verses', file: 'mormon', chPfx: 'mm' },
    'Ether': { dir: 'bom/verses', file: 'ether', chPfx: 'et' },
    'Moroni': { dir: 'bom/verses', file: 'moroni', chPfx: 'mr' },
    'D&C': { dir: 'dc_verses', chPfx: 'dc', isDC: true },
    'Moses': { dir: 'pgp_verses', file: 'moses', chPfx: 'ms' },
    'Abraham': { dir: 'pgp_verses', file: 'abraham', chPfx: 'ab' },
    'JS-H': { dir: 'pgp_verses', file: 'js_history', chPfx: 'jsh' },
    'JS-M': { dir: 'pgp_verses', file: 'js_matthew', chPfx: 'jsm' },
    'A-of-F': { dir: 'pgp_verses', file: 'articles_of_faith', chPfx: 'aof' }
  };

  var _hebNums = {
    '\u05D0':1,'\u05D1':2,'\u05D2':3,'\u05D3':4,'\u05D4':5,'\u05D5':6,'\u05D6':7,'\u05D7':8,'\u05D8':9,
    '\u05D9':10,'\u05D9\u05D0':11,'\u05D9\u05D1':12,'\u05D9\u05D2':13,'\u05D9\u05D3':14,'\u05D8\u05D5':15,
    '\u05D8\u05D6':16,'\u05D9\u05D6':17,'\u05D9\u05D7':18,'\u05D9\u05D8':19,
    '\u05DB':20,'\u05DB\u05D0':21,'\u05DB\u05D1':22,'\u05DB\u05D2':23,'\u05DB\u05D3':24,'\u05DB\u05D4':25,
    '\u05DB\u05D5':26,'\u05DB\u05D6':27,'\u05DB\u05D7':28,'\u05DB\u05D8':29,
    '\u05DC':30,'\u05DC\u05D0':31,'\u05DC\u05D1':32,'\u05DC\u05D2':33,'\u05DC\u05D3':34,'\u05DC\u05D4':35,
    '\u05DC\u05D5':36,'\u05DC\u05D6':37,'\u05DC\u05D7':38,'\u05DC\u05D8':39,
    '\u05DE':40,'\u05DE\u05D0':41,'\u05DE\u05D1':42,'\u05DE\u05D2':43,'\u05DE\u05D3':44,'\u05DE\u05D4':45,
    '\u05DE\u05D5':46,'\u05DE\u05D6':47,'\u05DE\u05D7':48,'\u05DE\u05D8':49,
    '\u05E0':50,'\u05E0\u05D0':51,'\u05E0\u05D1':52,'\u05E0\u05D2':53,'\u05E0\u05D3':54,'\u05E0\u05D4':55,
    '\u05E0\u05D5':56,'\u05E0\u05D6':57,'\u05E0\u05D7':58,'\u05E0\u05D8':59,
    '\u05E1':60,'\u05E1\u05D0':61,'\u05E1\u05D1':62,'\u05E1\u05D2':63,'\u05E1\u05D3':64,'\u05E1\u05D4':65,
    '\u05E1\u05D5':66,'\u05E1\u05D6':67,'\u05E1\u05D7':68,'\u05E1\u05D8':69,
    '\u05E2':70,'\u05E2\u05D0':71,'\u05E2\u05D1':72,'\u05E2\u05D2':73,'\u05E2\u05D3':74,'\u05E2\u05D4':75,
    '\u05E2\u05D5':76,'\u05E2\u05D6':77,'\u05E2\u05D7':78,'\u05E2\u05D8':79,
    '\u05E4':80,'\u05E4\u05D0':81,'\u05E4\u05D1':82,'\u05E4\u05D2':83,'\u05E4\u05D3':84,'\u05E4\u05D4':85,
    '\u05E4\u05D5':86,'\u05E4\u05D6':87,'\u05E4\u05D7':88,'\u05E4\u05D8':89,
    '\u05E6':90,'\u05E6\u05D0':91,'\u05E6\u05D1':92,'\u05E6\u05D2':93,'\u05E6\u05D3':94,'\u05E6\u05D4':95,
    '\u05E6\u05D5':96,'\u05E6\u05D6':97,'\u05E6\u05D7':98,'\u05E6\u05D8':99,
    '\u05E7':100,'\u05E7\u05D0':101,'\u05E7\u05D1':102,'\u05E7\u05D2':103,'\u05E7\u05D3':104,
    '\u05E7\u05D4':105,'\u05E7\u05D5':106,'\u05E7\u05D6':107,'\u05E7\u05D7':108,'\u05E7\u05D8':109,
    '\u05E7\u05D9':110,'\u05E7\u05D9\u05D0':111,'\u05E7\u05D9\u05D1':112,'\u05E7\u05D9\u05D2':113,
    '\u05E7\u05D9\u05D3':114,'\u05E7\u05D8\u05D5':115,'\u05E7\u05D8\u05D6':116,'\u05E7\u05D9\u05D6':117,
    '\u05E7\u05D9\u05D7':118,'\u05E7\u05D9\u05D8':119,
    '\u05E7\u05DB':120,'\u05E7\u05DB\u05D0':121,'\u05E7\u05DB\u05D1':122,'\u05E7\u05DB\u05D2':123,
    '\u05E7\u05DB\u05D3':124,'\u05E7\u05DB\u05D4':125,'\u05E7\u05DB\u05D5':126,'\u05E7\u05DB\u05D6':127,
    '\u05E7\u05DB\u05D7':128,'\u05E7\u05DB\u05D8':129,
    '\u05E7\u05DC':130,'\u05E7\u05DC\u05D0':131,'\u05E7\u05DC\u05D1':132,'\u05E7\u05DC\u05D2':133,
    '\u05E7\u05DC\u05D3':134,'\u05E7\u05DC\u05D4':135,'\u05E7\u05DC\u05D5':136,'\u05E7\u05DC\u05D6':137,
    '\u05E7\u05DC\u05D7':138,'\u05E7\u05DC\u05D8':139,
    '\u05E7\u05DE':140,'\u05E7\u05DE\u05D0':141,'\u05E7\u05DE\u05D1':142,'\u05E7\u05DE\u05D2':143,
    '\u05E7\u05DE\u05D3':144,'\u05E7\u05DE\u05D4':145,'\u05E7\u05DE\u05D5':146,'\u05E7\u05DE\u05D6':147,
    '\u05E7\u05DE\u05D7':148,'\u05E7\u05DE\u05D8':149,
    '\u05E7\u05E0':150,'\u05E7\u05E0\u05D0':151,'\u05E7\u05E0\u05D1':152,'\u05E7\u05E0\u05D2':153,
    '\u05E7\u05E0\u05D3':154,'\u05E7\u05E0\u05D4':155,'\u05E7\u05E0\u05D5':156,'\u05E7\u05E0\u05D6':157,
    '\u05E7\u05E0\u05D7':158,'\u05E7\u05E0\u05D8':159,
    '\u05E7\u05E1':160,'\u05E7\u05E1\u05D0':161,'\u05E7\u05E1\u05D1':162,'\u05E7\u05E1\u05D2':163,
    '\u05E7\u05E1\u05D3':164,'\u05E7\u05E1\u05D4':165,'\u05E7\u05E1\u05D5':166,'\u05E7\u05E1\u05D6':167,
    '\u05E7\u05E1\u05D7':168,'\u05E7\u05E1\u05D8':169,
    '\u05E7\u05E2':170,'\u05E7\u05E2\u05D0':171,'\u05E7\u05E2\u05D1':172,'\u05E7\u05E2\u05D2':173,
    '\u05E7\u05E2\u05D3':174,'\u05E7\u05E2\u05D4':175,'\u05E7\u05E2\u05D5':176
  };

  function hebNumToArabic(h) {
    if (_hebNums[h] !== undefined) return _hebNums[h];
    return -1;
  }

  function getDCFileName(section) {
    var s = parseInt(section, 10);
    if (s >= 1 && s <= 10) return 'dc1_10';
    if (s >= 11 && s <= 20) return 'dc11_20';
    if (s >= 21 && s <= 30) return 'dc21_30';
    if (s >= 31 && s <= 40) return 'dc31_40';
    if (s >= 41 && s <= 50) return 'dc41_50';
    if (s >= 51 && s <= 60) return 'dc51_60';
    if (s >= 61 && s <= 70) return 'dc61_70';
    if (s >= 71 && s <= 80) return 'dc71_80';
    if (s >= 81 && s <= 90) return 'dc81_90';
    if (s >= 91 && s <= 100) return 'dc91_100';
    if (s >= 101 && s <= 110) return 'dc101_110';
    if (s >= 111 && s <= 120) return 'dc111_120';
    if (s >= 121 && s <= 130) return 'dc121_130';
    if (s >= 131 && s <= 138) return 'dc131_138';
    return null;
  }

  function getVerseFileUrl(book, chapter) {
    var info = _bookToVerseFile[book];
    if (!info) return null;
    var basePath = (window.swPagePath ? swPagePath() : window.location.pathname).replace(/[^/]*$/, '');
    if (basePath.match(/\/bom\/$/)) basePath = basePath.replace(/bom\/$/, '');
    if (info.isDC) {
      var fn = getDCFileName(chapter);
      if (!fn) return null;
      return basePath + info.dir + '/' + fn + '.js';
    }
    return basePath + info.dir + '/' + info.file + '.js';
  }

  function getChapterTargetId(book, chapter) {
    var info = _bookToVerseFile[book];
    if (!info) return null;
    if (info.isDC) return 'dc' + chapter + '-ch1-verses';
    var pfx = info.chPfx;
    if (pfx === '') return 'ch' + chapter + '-verses';
    return pfx + '-ch' + chapter + '-verses';
  }

  var _verseLoadQueue = [];
  var _verseLoadActive = false;
  function _drainVerseLoadQueue() {
    if (_verseLoadActive) return;
    var job = _verseLoadQueue.shift();
    if (!job) return;
    var url = job.url, callback = job.callback;
    if (_verseFileCache[url]) { callback(_verseFileCache[url]); _drainVerseLoadQueue(); return; }
    _verseLoadActive = true;
    var captured = {};
    var prevRVS = window.renderVerseSet;
    var prevRW = window.renderWords;
    window.renderVerseSet = function(data, targetId) { captured[targetId] = data; };
    window.renderWords = function() {};
    var el = document.createElement('script');
    el.src = url;
    el.async = true;
    function finish(ok) {
      window.renderVerseSet = prevRVS;
      window.renderWords = prevRW;
      if (el.parentNode) el.parentNode.removeChild(el);
      _verseFileCache[url] = ok ? captured : null;
      _verseLoadActive = false;
      try { callback(_verseFileCache[url]); }
      finally { _drainVerseLoadQueue(); }
    }
    el.onload = function() { finish(true); };
    el.onerror = function() { console.warn('Verse file load error:', url); finish(false); };
    document.head.appendChild(el);
  }
  function loadVerseFileAsync(url, callback) {
    if (_verseFileCache[url]) { callback(_verseFileCache[url]); return; }
    _verseLoadQueue.push({ url: url, callback: callback });
    _drainVerseLoadQueue();
  }

  function renderInterlinearHtml(verseData) {
    return (verseData && verseData.words)
      ? window.SWXref.renderInterlinear(verseData.words, { sep: true, dehyphen: true })
      : '';
  }

  function loadExternalInterlinear(refKey, container, hits) {
    if (!refKey) return;
    var parts = refKey.split('|');
    if (parts.length < 3) return;
    var book = parts[0], chapter = parts[1], verse = parseInt(parts[2], 10);
    var url = getVerseFileUrl(book, chapter);
    var targetId = getChapterTargetId(book, chapter);
    if (!url || !targetId) return;

    var insertPoint = container.children[1] || null;
    var loadingEl = document.createElement('div');
    loadingEl.className = 'xref-ref-loading';
    loadingEl.textContent = 'Loading Hebrew\u2026';
    loadingEl.style.cssText = 'font-size:0.8em;color:var(--ink-light,#888);font-style:italic;padding:4px 0;';
    container.insertBefore(loadingEl, insertPoint);

    loadVerseFileAsync(url, function(data) {
      var afterLoading = loadingEl.nextSibling;
      if (loadingEl.parentNode) loadingEl.parentNode.removeChild(loadingEl);
      if (!data || !data[targetId]) return;
      var verses = data[targetId];
      var verseData = null;
      if (verse >= 1 && verse <= verses.length) {
        verseData = verses[verse - 1];
      } else {
        for (var i = 0; i < verses.length; i++) {
          if (hebNumToArabic(verses[i].num) === verse) { verseData = verses[i]; break; }
        }
      }
      if (verseData) {
        var html = renderInterlinearHtml(verseData);
        if (html) {
          var div = document.createElement('div');
          div.innerHTML = html;
          container.insertBefore(div, afterLoading);
          if (hits && hits.length) window.SWXref.markStudied(div, hits);
        }
      }
    });
  }

  function getExternalVerseHtml(refText) {
    return '';
  }

  function getInternalVerseHtml(verseKey) {
    var verseDiv = document.querySelector('[data-verse-key="' + verseKey + '"]');
    if (!verseDiv) return '';
    var wordUnits = verseDiv.querySelectorAll('.word-unit');
    if (wordUnits.length === 0) return '';
    var words = [];
    wordUnits.forEach(function(wu) {
      var hwEl = wu.querySelector('.hw');
      var glEl = wu.querySelector('.gl');
      if (hwEl) words.push([_hwText(hwEl), glEl ? glEl.textContent : '']);
    });
    return window.SWXref.renderInterlinear(words, { sep: true });
  }

  var _foldedKeys = Object.create(null);
  function loadCrossRefs() {
    if (!window._volumeCrossrefsData) {
      console.warn('Cross-refs: No data found (window._volumeCrossrefsData not set)');
      return;
    }
    var raw = window._volumeCrossrefsData;
    var filtered = window._crossrefMap || (window._crossrefMap = {});
    var added = 0;
    for (var key in raw) {
      if (_foldedKeys[key]) continue;
      _foldedKeys[key] = 1;
      added++;
      var entries = raw[key];
      var kept = [];
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].category === 'tg') continue;
        var e = _keyWordNote(entries[i], key);
        if (e.refs) {
          var cleanRefs = [];
          for (var j = 0; j < e.refs.length; j++) {
            if (e.refs[j].indexOf('TG ') !== 0) cleanRefs.push(e.refs[j]);
          }
          if (cleanRefs.length === 0 && e.refs.length > 0) continue;
          if (cleanRefs.length !== e.refs.length) {
            e = { marker: e.marker, text: e.text, refs: cleanRefs, category: e.category };
          }
        }
        kept.push(e);
      }
      if (kept.length > 0) filtered[key] = kept;
    }
    window._crossrefsLoaded = true;
    if (!added) return;
    console.log('Cross-references loaded:', Object.keys(window._crossrefMap).length, 'verses',
                '(+' + added + ')');
    seedRootXrefsFromData();
    addCrossRefMarkers();
  }
  window.__swCrossrefsArrived = function () { if (adoptVolumeData()) loadCrossRefs(); };

  var _seededVerseKeys = Object.create(null);
  function seedRootXrefsFromData() {
    if (!window._verseRegistry || !window.getBookChapter || !window.getRoot) return;
    var map = window._crossrefMap || {};
    try {
      for (var ri = 0; ri < window._verseRegistry.length; ri++) {
        var reg = window._verseRegistry[ri];
        var bk = window.getBookChapter(reg.chapId);
        if (!bk || !reg.verses) continue;
        for (var vi = 0; vi < reg.verses.length; vi++) {
          var row = window.numberedRow ? window.numberedRow(reg.verses, vi) : vi + 1;
          if (!row) continue;
          var key = bk.book + '|' + bk.chapter + '|' + row;
          var refs = map[key];
          if (!refs || !refs.length) continue;
          if (_seededVerseKeys[key]) continue;
          _seededVerseKeys[key] = 1;
          var words = reg.verses[vi].words || [];
          var glosses = [];
          for (var wi = 0; wi < words.length; wi++) {
            glosses.push((words[wi][1] || '').toLowerCase().replace(/-/g, ' ').trim());
          }
          for (var fi = 0; fi < refs.length; fi++) {
            var ref = refs[fi];
            if (!ref.text) continue;
            var st = ref.text.toLowerCase().trim();
            var hit = -1;
            if (ref.w && ref.w.length) {
              for (var wj = 0, wc = 0; wj < words.length; wj++) {
                if (words[wj][0] === '׃') continue;
                if (wc++ === ref.w[0]) { hit = wj; break; }
              }
            }
            for (var gi = 0; hit < 0 && gi < glosses.length; gi++) {
              var gl = glosses[gi];
              if (!gl || gl.length < 2) continue;
              if (gl === st || gl.indexOf(st) !== -1 || (gl.length >= 3 && st.indexOf(gl) !== -1)) { hit = gi; break; }
            }
            if (hit < 0) continue;
            _unresolved.push([words[hit][0] || '', ref, key]);
          }
        }
      }
    } catch (e) { console.warn('CrossRefs: root seed failed', e); }
    if (!_rootsOnRead) { _rootStore = window._rootXrefs || _rootStore; _resolveRoots(); window._rootXrefs = _rootStore; }
  }

  var simpleStem = window.simpleStem;


  function siteGlossFor(hNum) {
    try {
      var rf = window.rootFreq && window.rootFreq[hNum];
      if (!rf || !rf.glosses) return '';
      var pairs = Object.keys(rf.glosses).map(function(k){ return [k, rf.glosses[k]]; })
        .sort(function(a,b){ return b[1]-a[1]; });
      var seen = {}, out = [];
      for (var i = 0; i < pairs.length && out.length < 3; i++) {
        var m = pairs[i][0].replace(/^(and |the |to |in |from |as |that |by |for |with |a |an |his |her |their |my |our |your |its )+/g, '').trim();
        if (m && m.length > 1 && !seen[m]) { seen[m] = true; out.push(m); }
      }
      return out.join(', ');
    } catch(e) { return ''; }
  }
  window.siteGlossFor = siteGlossFor;

  function getLemmaStrongs(hw) {
    if (!window._strongsLookup || !hw) return '';
    var bare = function(s) { return String(s).replace(/[\u0591-\u05C7]/g, ''); };
    var L = window._strongsLookup;
    var layers = (window.RootEngine && window.RootEngine.stripLayers) ? window.RootEngine.stripLayers(hw)
      : [hw, (typeof window.stripPrefixes === 'function') ? window.stripPrefixes(hw) : hw];
    var s = '', i;
    for (i = 0; i < layers.length && !s; i++) s = L[layers[i]] || '';
    for (i = 0; i < layers.length && !s; i++) s = L[bare(layers[i])] || '';
    return s;
  }
  window.getLemmaStrongs = getLemmaStrongs;

  function addCrossRefMarkers() {
    if (!window._crossrefsLoaded) return;

    var allVerses = document.querySelectorAll('[data-verse-key]');
    allVerses.forEach(function(verseDiv) {
      var key = verseDiv.getAttribute('data-verse-key');
      var refKey = verseDiv.hasAttribute('data-ref-key') ? verseDiv.getAttribute('data-ref-key') : key;
      if (!refKey) return;
      var refs = window._crossrefMap[refKey];
      if (refs && window.SW_EDITION) refs = refs.filter(_footnoteInEdition);
      if (!refs || refs.length === 0) return;

      var wordFlow = verseDiv.querySelector('.word-flow');
      if (!wordFlow) return;
      var wordUnits = wordFlow.querySelectorAll('.word-unit');
      if (wordUnits.length === 0) return;

      if (wordFlow.getAttribute('data-xrefs-applied')) return;
      wordFlow.setAttribute('data-xrefs-applied', '1');

      var glossList = [];
      for (var gi = 0; gi < wordUnits.length; gi++) {
        var glEl = wordUnits[gi].querySelector('.gl');
        glossList.push(glEl ? glEl.textContent.toLowerCase().replace(/-/g, ' ').trim() : '');
      }

      function attachMarker(wu, ref) {
        var sup = document.createElement('sup');
        sup.className = 'xref-marker';
        sup.setAttribute('data-marker', ref.marker);
        sup.textContent = ref.marker;
        var hwEl = wu.querySelector('.hw');
        var wuRoot = '';
        if (hwEl) {
          wuRoot = getLemmaStrongs(_hwText(hwEl)) ||
            (window.getRoot ? window.getRoot(_hwText(hwEl)) : '');
        }
        sup.onclick = (function(r, rt, k) {
          return function(e) {
            e.stopPropagation();
            openXrefPanel(r, k, rt);
          };
        })(ref, wuRoot, key);
        wu.appendChild(sup);
        wu.classList.add('xref-linked');

        if (!wu.getAttribute('data-xref-ref')) {
          wu.setAttribute('data-xref-ref', JSON.stringify(ref));
          wu.setAttribute('data-xref-key', key);
        }

        if (!_seededVerseKeys[refKey] && hwEl && window.getRoot) {
          var root = window.getRoot(_hwText(hwEl));
          if (root) {
            if (!window._rootXrefs[root]) window._rootXrefs[root] = [];
            window._rootXrefs[root].push({ ref: ref, verseKey: key });
          }
        }
      }

      refs.forEach(function(ref) {
        if (ref.w && ref.w.length && wordUnits[ref.w[0]]) { attachMarker(wordUnits[ref.w[0]], ref); return; }
        var at = window.SWXref.placeNote(glossList, ref.text, refs.indexOf(ref), refs.length, function (wi) {
          return !wordUnits[wi].querySelector('.xref-marker[data-marker="' + ref.marker + '"]');
        });
        if (at >= 0) attachMarker(wordUnits[at], ref);
      });
    });
  }

  var _lemmaByConsCache = null;
  function _deFinal(s) {
    return String(s).replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ');
  }
  function _pointedLemmaFor(consRoot) {
    if (!window._strongsRoots || !/^[א-ת]+$/.test(consRoot)) return null;
    if (!_lemmaByConsCache) {
      _lemmaByConsCache = {};
      for (var n in window._strongsRoots) {
        var e = window._strongsRoots[n];
        if (!e || !e.w) continue;
        var c = _deFinal(String(e.w).replace(/[֑-ׇ]/g, ''));
        var prev = _lemmaByConsCache[c];
        if (!prev || (e.p !== undefined && prev.p === undefined)) _lemmaByConsCache[c] = e;
      }
    }
    return _lemmaByConsCache[_deFinal(consRoot)] || null;
  }


  function appendInverseCitationCards(refsContainer, verseKeys) {
    var data = window._bomInverseXrefsData;
    if (!data || !refsContainer) return;
    var keys = Array.isArray(verseKeys) ? verseKeys : (verseKeys ? [verseKeys] : []);
    var collected = [], seen = {};
    keys.forEach(function (vk) {
      if (!vk || !data[vk]) return;
      data[vk].forEach(function (row) {
        var id = row.dedupeId || (row.sourceKey + '|' + (row.marker || '') + '|' + (row.anchorText || ''));
        if (seen[id]) return;
        seen[id] = true;
        collected.push(row);
      });
    });
    if (!collected.length) return;

    var heading = document.createElement('div');
    heading.className = 'xref-cat-heading';
    heading.textContent = 'Cited in ' + ((window.SW_EDITION && window.SW_EDITION.short) || 'Standard Works') + ' footnotes (' + collected.length + ')';
    refsContainer.appendChild(heading);

    collected.forEach(function (row) {
      var displayRef = row.displayRef || '';
      var card = document.createElement('div');
      card.className = 'xref-ref-card';
      card.appendChild(buildRefTitleRow(displayRef, row.sourceKey || '', false, ''));

      var bits = [];
      if (row.volumeTag) bits.push(row.volumeTag);
      if (row.marker) bits.push('marker ' + row.marker);
      if (row.anchorText) bits.push('\u201c' + row.anchorText + '\u201d');
      if (bits.length) {
        var meta = document.createElement('div');
        meta.className = 'xref-ref-meta';
        meta.textContent = bits.join(' \u00b7 ');
        card.appendChild(meta);
      }

      var extHtml = getExternalVerseHtml(displayRef);
      if (extHtml) {
        var extDiv = document.createElement('div');
        extDiv.innerHTML = extHtml;
        card.appendChild(extDiv);
      }
      refsContainer.appendChild(card);
    });
  }

  function _keyWordNote(e, verseKey) {
    if (!e || e.category !== 'key-word' || e.groups) return e;
    var K = window._bomKeyWords && window._bomKeyWords[e.kw];
    if (!K) return e;
    var p = String(verseKey || '').split('|'), short = { 'JS-Matthew': 'JS—M', 'JS-History': 'JS—H', 'Articles of Faith': 'A of F' };
    var self = p.length === 3 ? (short[p[0]] || p[0]) + ' ' + p[1] + ':' + p[2] : '';
    var groups = [], refs = [];
    K.groups.forEach(function (g) {
      var list = g[1].filter(function (r) { return r !== self; });
      if (!list.length) return;
      groups.push([g[0], list]); refs = refs.concat(list);
    });
    e.refs = refs; e.groups = groups; e.tw = K.tw; e.he = K.he; e.en = K.en; e.conc = K.conc; e.n = K.n; e.own = K.own; e.page = K.page;
   
    e.label = K.label; e.line = K.line;
    return e;
  }

  var _ECHO_KIND = { saying: 'Saying', formula: 'Formula', echo: 'Rare Word', pair: 'Word Pair', quotation: 'Quotation', root: 'Same Root' };
  function _echoWhy(e) {
    var n = e.n;
    var tail = !n ? ' in the Hebrew Old and New Testaments.'
      : (n === 1 ? ' in only one verse' : (e.kind === 'formula' ? ' in ' + n + ' verses' : ' in only ' + n + ' verses'))
        + ' of the Hebrew Old and New Testaments.';
    switch (e.kind) {
      case 'saying':    return 'The same words, found' + tail;
      case 'formula':   return 'An Israelite way of speaking, found' + tail;
      case 'echo':      return 'A rare word, found' + tail;
      case 'pair':      return 'Two words that stand together' + tail;
      case 'quotation': return 'Most of the Hebrew of this verse is in the verse below.';
      case 'root':      return e.note || 'The same Hebrew root.';
    }
    return '';
  }

  function openXrefPanel(ref, sourceVerseKey, hebrewRoot) {
    var panel = document.getElementById('xref-panel');
    if (!panel) return;
    var keyWord = !!(ref && ref.category === 'key-word');
    if (keyWord) _keyWordNote(ref, sourceVerseKey);

    var displayText = ref.text || '';
    var engMeaning = '';
    var xrefTranslit = '';
    var rootNote = '';
    if (hebrewRoot) {
      displayText = hebrewRoot;
      if (/^H\d+$/.test(hebrewRoot) && window._strongsRoots && window._strongsRoots[hebrewRoot]) {
        var sEntry = window._strongsRoots[hebrewRoot];
        displayText = sEntry.w || hebrewRoot;
        xrefTranslit = (typeof transliterateHtml === 'function' && sEntry.w ? transliterateHtml(sEntry.w) : '') || sEntry.x || '';
        var glossEntry = window._rootGlossaryData && window._rootGlossaryData[displayText];
        if (!glossEntry) {
          var stripped = displayText.replace(/[\u0591-\u05C7]/g, '');
          glossEntry = window._rootGlossaryData && window._rootGlossaryData[stripped];
        }
        engMeaning = (glossEntry && glossEntry.meaning) || siteGlossFor(hebrewRoot) || sEntry.g || '';
      } else {
        var glossEntry = window._rootGlossaryData && window._rootGlossaryData[hebrewRoot];
        engMeaning = glossEntry ? glossEntry.meaning : '';
        var pl = _pointedLemmaFor(hebrewRoot);
        if (pl) {
          displayText = pl.w;
          xrefTranslit = (typeof transliterateHtml === 'function' ? transliterateHtml(pl.w) : '') || pl.x || '';
          if (!engMeaning) engMeaning = pl.g || '';
        } else {
          xrefTranslit = (typeof transliterateHtml === 'function') ? transliterateHtml(hebrewRoot) : '';
        }
      }
    }
    var translitHtml = xrefTranslit
      ? ' <span style="font-weight:400;font-size:0.75em;opacity:0.7;">' + xrefTranslit + '</span>'
      : '';
    panel.querySelector('.xref-panel-word').innerHTML = displayText + translitHtml +
      (engMeaning ? ' <span style="font-weight:400;font-size:0.8em;color:var(--ink-light,#888);">\u00b7 ' + engMeaning + '</span>' : '') +
      (rootNote ? '<span style="display:block;font-weight:400;font-size:0.7em;color:var(--ink-light,#888);opacity:0.85;margin-top:2px;">' + rootNote + '</span>' : '');

    var echo = (ref.category === 'hebrew-echo' || keyWord) ? ref : ref.echo;
    var echoPhrase = null;
    if (echo && echo.w && echo.w.length) {
      var srcVerse = document.querySelector('[data-verse-key="' + sourceVerseKey + '"]');
      var srcUnits = srcVerse ? srcVerse.querySelectorAll('.word-flow .word-unit') : [];
      var eHe = [], eGl = [];
      echo.w.forEach(function (wi, n) {
        var u = srcUnits[wi];
        if (!u) return;
        if (n > 0 && wi !== echo.w[n - 1] + 1) { eHe.push('…'); eGl.push('…'); }
        eHe.push(u.getAttribute('data-h') || _hwText(u.querySelector('.hw')));
        var g = u.querySelector('.gl');
        if (g && g.textContent) eGl.push(g.textContent);
      });
      if (eHe.length) echoPhrase = { he: eHe.join(' '), gl: eGl.join(' ') };
    }
    if (echoPhrase && (ref.category === 'hebrew-echo' || keyWord)) {
      var wordEl = panel.querySelector('.xref-panel-word');
      wordEl.textContent = '';
      var pHe = document.createElement('span');
      pHe.lang = 'he'; pHe.dir = 'rtl'; pHe.textContent = echoPhrase.he;
      pHe.style.cssText = "font-family:'David Libre',serif;font-size:1.15em;";
      var pGl = document.createElement('span');
      pGl.textContent = echoPhrase.gl;
      pGl.style.cssText = 'display:block;font-weight:400;font-size:0.8em;color:var(--ink-light,#888);margin-top:2px;';
      wordEl.appendChild(pHe); wordEl.appendChild(pGl);
    }

    var catLabel = keyWord ? 'Key Word · ' + (ref.he || '') + (ref.label ? ' · ' + ref.label : '') :
      ref.category === 'hebrew-echo' ? 'Hebrew Echo · ' + (_ECHO_KIND[ref.kind] || 'Echo') :
      ref.category === 'cross-ref' ? 'Cross-Reference' :
      ref.category === 'heb' ? 'Hebrew/Greek' :
      ref.category === 'ie' ? 'Explanation' :
      ref.category === 'or' ? 'Alternate Translation' :
      ref.category === 'trn' ? 'Translation Note' :
      (ref.category || 'Cross-Reference');
    panel.querySelector('.xref-panel-category').textContent = catLabel;

    var refsContainer = document.getElementById('xref-panel-refs');
    refsContainer.innerHTML = '';
    if (keyWord) {
      var kwWhy = document.createElement('div');
      kwWhy.className = 'xref-echo-why';
      kwWhy.style.cssText = 'padding:10px 16px 4px;font-size:0.85em;line-height:1.5;color:var(--ink-light,#888);';
      var kwHe = document.createElement('span');
      kwHe.lang = 'he'; kwHe.dir = 'rtl'; kwHe.textContent = ref.he || '';
      kwHe.style.cssText = "font-family:'David Libre',serif;font-size:1.2em;";
      if (ref.line) kwWhy.textContent = ref.line;
      else {
        kwWhy.appendChild(kwHe);
        kwWhy.appendChild(document.createTextNode(' (' + (ref.en || '') + ') stands in ' + (ref.n || '') +
          ' verses of the Book of Mormon' + (ref.own ? ' and ' + ref.own[0] + ' of the ' + ref.own[1] : '') + ', one word throughout. The verses below say what it means and where it meets the other covenant words.'));
      }
      refsContainer.appendChild(kwWhy);
    } else if (echo) {
      var why = document.createElement('div');
      why.className = 'xref-echo-why';
      why.style.cssText = 'padding:10px 16px 4px;font-size:0.85em;line-height:1.5;color:var(--ink-light,#888);';
      if (echoPhrase && ref.category !== 'hebrew-echo') {
        var wHe = document.createElement('span');
        wHe.lang = 'he'; wHe.dir = 'rtl'; wHe.textContent = echoPhrase.he;
        wHe.style.cssText = "font-family:'David Libre',serif;font-size:1.2em;color:var(--gold-bright,inherit);";
        why.appendChild(document.createTextNode('Hebrew echo: '));
        why.appendChild(wHe);
        why.appendChild(document.createTextNode(' “' + echoPhrase.gl + '”. '));
      }
      why.appendChild(document.createTextNode(_echoWhy(echo)));
      refsContainer.appendChild(why);
    }

    if (ref.refs && ref.refs.length > 0) {
      var studyHelps = { tg: {}, bd: {}, other: {} };
      var threadOf = {}, threadShown = -1;
      if (keyWord && ref.groups) ref.groups.forEach(function (g, gi) { g[1].forEach(function (r) { if (!(r in threadOf)) threadOf[r] = gi; }); });
      _resolveRefs(ref.refs, null, ref).forEach(function(rr) {
        var fullRef = rr.full, cls = rr.cls;
        if (keyWord && (fullRef in threadOf) && threadOf[fullRef] !== threadShown) {
          threadShown = threadOf[fullRef];
          var th = document.createElement('div');
          th.className = 'xref-kw-thread';
          th.style.cssText = 'padding:14px 16px 4px;font-size:0.8em;font-weight:600;letter-spacing:0.03em;color:var(--ink-light,#888);';
          th.textContent = ref.groups[threadShown][0];
          refsContainer.appendChild(th);
        }
        if (cls.type !== 'scripture') {
          var bucket = (cls.type === 'tg' || cls.type === 'bd') ? cls.type : 'other';
          if (cls.text) studyHelps[bucket][cls.text] = true;
          return;
        }

        var card = document.createElement('div');
        card.className = 'xref-ref-card';


        var refKey = cls.key;
        var isInternal = refKey && window._crossrefMap[refKey];

        var titleDiv = buildRefTitleRow(fullRef, refKey, isInternal, sourceVerseKey);
        card.appendChild(titleDiv);

        var hasInterlinear = false;
        if (isInternal) {
          var intHtml = getInternalVerseHtml(refKey);
          if (intHtml) {
            var intDiv = document.createElement('div');
            intDiv.innerHTML = intHtml;
            card.appendChild(intDiv);
            hasInterlinear = true;
          }
        }
        var extHtml = getExternalVerseHtml(fullRef);
        if (extHtml) {
          var extDiv = document.createElement('div');
          extDiv.innerHTML = extHtml;
          card.appendChild(extDiv);
        }

        if (refKey && !hasInterlinear) {
          loadExternalInterlinear(refKey, card, echo && echo.tw && echo.tw[refKey]);
        }

        refsContainer.appendChild(card);
      });

    } else {
      var noData = document.createElement('div');
      noData.className = 'xref-ref-nodata';
      noData.textContent = 'No additional references available.';
      refsContainer.appendChild(noData);
    }

    if (keyWord && ref.conc) {
      var conc = document.createElement('a');
      conc.className = 'xref-kw-conc';
      conc.href = _jstFileBase() + (ref.page || 'concordance.html') + '#r=' + encodeURIComponent(ref.conc);
      conc.style.cssText = 'display:block;padding:14px 16px;min-height:44px;box-sizing:border-box;font-size:0.9em;';
      conc.appendChild(document.createTextNode('Every verse of '));
      var cHe = document.createElement('span');
      cHe.lang = 'he'; cHe.dir = 'rtl'; cHe.textContent = ref.he || '';
      conc.appendChild(cHe);
      conc.appendChild(document.createTextNode(' in the Root Concordance \u2192'));
      refsContainer.appendChild(conc);
    }

    appendInverseCitationCards(refsContainer, sourceVerseKey);

    panel.scrollTop = 0;
    panel.classList.add('open');
  }

  var _jstTargets = null;
  function _jstTargeted(chapId, pos) {
    if (!_jstTargets) {
      _jstTargets = {};
      var X = window._jstCrossrefs || {};
      for (var c in X) for (var v in X[c]) {
        var t = X[c][v];
        (_jstTargets[t[0]] || (_jstTargets[t[0]] = {}))[t[1]] = 1;
      }
    }
    return !!(_jstTargets[chapId] && _jstTargets[chapId][pos]);
  }
  function _jstFileBase() {
    return (window.swPagePath ? swPagePath() : window.location.pathname).replace(/[^/]*$/, '').replace(/bom\/$/, '');
  }
  function _ensureJstCompare(cb) {
    if (window._jstCompare) { cb(); return; }
    var el = document.createElement('script');
    el.src = _jstFileBase() + 'jst_compare.js';
    el.async = true;
    el.onload = el.onerror = function () { if (el.parentNode) el.parentNode.removeChild(el); cb(); };
    document.head.appendChild(el);
  }
  function openJstPanel(chapId, pos) {
    var panel = document.getElementById('xref-panel');
    if (!panel || !chapId) return false;
    if (typeof window.setXrefStudyTab === 'function') { try { window.setXrefStudyTab('refs'); } catch (e) {} }
    var href = 'jst.html#' + chapId + '&v=' + pos;
    var dest = { href: href, go: function () {
      try { if (typeof window.NavEngineMarkReturn === 'function') window.NavEngineMarkReturn(href); } catch (e) {}
      closeXrefPanel();
      window.location.href = href;
    } };
    var wordEl = panel.querySelector('.xref-panel-word');
    var catEl = panel.querySelector('.xref-panel-category');
    wordEl.textContent = 'Joseph Smith Translation';
    catEl.textContent = '';
    var refsContainer = document.getElementById('xref-panel-refs');
    refsContainer.innerHTML = '';
    var card = document.createElement('div');
    card.className = 'xref-ref-card';
    var loading = document.createElement('div');
    loading.className = 'xref-ref-loading';
    loading.textContent = 'Loading Hebrew…';
    loading.style.cssText = 'font-size:0.8em;color:var(--ink-light,#888);font-style:italic;padding:4px 0;';
    card.appendChild(loading);
    refsContainer.appendChild(card);
    panel.scrollTop = 0;
    panel.classList.add('open');

    var url = _jstFileBase() + 'jst_verses/' + chapId.replace(/-ch\d+$/, '') + '.js';
    _ensureJstCompare(function () {
      loadVerseFileAsync(url, function (data) {
        if (card.parentNode !== refsContainer) return;
        var verses = data && data[chapId + '-verses'];
        var rows = (window._jstCompare && window._jstCompare[chapId]) || [];
        var head = null, nextAt = Infinity;
        rows.forEach(function (r) {
          if (r.at <= pos && (!head || r.at >= head.at)) head = r;
          if (r.at > pos && r.at < nextAt) nextAt = r.at;
        });
        var shown = [];
        if (verses) {
          for (var p = pos; p <= verses.length && p < nextAt; p++) {
            if (p > pos && _jstTargeted(chapId, p)) break;
            shown.push(verses[p - 1]);
          }
        }
        var nums = shown.map(function (vd) { return hebNumToArabic(vd.num); })
          .filter(function (n) { return n > 0; });
        var numText = !nums.length ? '' : nums.length === 1 ? String(nums[0])
          : nums[0] + '–' + nums[nums.length - 1];
        var bookCh = head && head.ref.match(/^(.*?\d+):/);
        var label = bookCh && numText ? bookCh[1] + ':' + numText
          : head ? head.ref : 'JST' + (numText ? ' ' + numText : '');
        if (head) {
          catEl.textContent = 'Compare ' + head.to.map(function (t) {
            return typeof t === 'string' ? t : t[0];
          }).join('');
        }
        card.innerHTML = '';
        card.appendChild(window.SWXref.buildRefTitleRow(label, dest));
        if (!shown.length) {
          var none = document.createElement('div');
          none.className = 'xref-ref-nodata';
          none.textContent = 'The JST page has this verse.';
          card.appendChild(none);
          return;
        }
        shown.forEach(function (vd) {
          var n = hebNumToArabic(vd.num);
          if (shown.length > 1 && n > 0) {
            var vn = document.createElement('div');
            vn.className = 'xref-jst-vnum';
            vn.textContent = String(n);
            vn.style.cssText = 'font-size:0.8em;font-weight:600;color:var(--ink-light,#888);padding:6px 0 0;text-align:right;';
            card.appendChild(vn);
          }
          var div = document.createElement('div');
          div.innerHTML = renderInterlinearHtml(vd);
          card.appendChild(div);
        });
      });
    });
    return true;
  }

  function navigateToVerseKey(verseKey) {
    var parts = verseKey.split('|');
    if (parts.length < 3) return;

    try {
      if (typeof window.NavEngineMarkReturn === 'function') {
        var _v = _bookToVolume[parts[0]];
        window.NavEngineMarkReturn(_v && _v.hash ? '#' + _v.hash(parts[1]) : '');
      }
    } catch (eXR) {}

    var existing = document.querySelector('[data-verse-key="' + verseKey + '"]');
    if (existing) {
      var parentPanel = existing.closest('.chapter-panel');
      if (parentPanel && window.getComputedStyle(parentPanel).display === 'none') {
        var vol = _bookToVolume[parts[0]];
        if (vol) {
          if (window.SWRoute) SWRoute.go(vol.hash(parts[1])); else window.location.hash = vol.hash(parts[1]);
          setTimeout(function() {
            var v = document.querySelector('[data-verse-key="' + verseKey + '"]');
            if (v) {
              v.scrollIntoView({ behavior: 'smooth', block: 'center' });
              v.style.transition = 'background 0.3s';
              v.style.background = 'color-mix(in srgb, var(--here) 20%, transparent)';
              setTimeout(function() { v.style.background = ''; }, 2000);
            }
          }, 600);
          return;
        }
      }
      existing.scrollIntoView({ behavior: 'smooth', block: 'center' });
      existing.style.transition = 'background 0.3s';
      existing.style.background = 'color-mix(in srgb, var(--here) 20%, transparent)';
      setTimeout(function() { existing.style.background = ''; }, 2000);
      return;
    }

    var panels = document.querySelectorAll('.chapter-panel');
    for (var i = 0; i < panels.length; i++) {
      var panelId = panels[i].id;
      if (!panelId || panelId === 'panel-landing') continue;

      var chapId = panelId.replace('panel-', '');

      if (typeof getBookChapter === 'function') {
        var bc = getBookChapter(chapId);
        if (bc && bc.book === parts[0] && String(bc.chapter) === parts[1]) {
          if (typeof _ensureChapterRendered === 'function') {
            _ensureChapterRendered(chapId);
          }
          panels[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
          setTimeout(function() {
            var v = document.querySelector('[data-verse-key="' + verseKey + '"]');
            if (v) {
              v.scrollIntoView({ behavior: 'smooth', block: 'center' });
              v.style.transition = 'background 0.3s';
              v.style.background = 'color-mix(in srgb, var(--here) 20%, transparent)';
              setTimeout(function() { v.style.background = ''; }, 2000);
            }
          }, 300);
          return;
        }
      }
    }

    var vol = _bookToVolume[parts[0]];
    if (vol) {
      var targetHash = vol.hash(parts[1]);
      if (window.SWRoute) SWRoute.go(targetHash); else window.location.hash = targetHash;
      setTimeout(function() {
        var v = document.querySelector('[data-verse-key="' + verseKey + '"]');
        if (v) {
          v.scrollIntoView({ behavior: 'smooth', block: 'center' });
          v.style.transition = 'background 0.3s';
          v.style.background = 'color-mix(in srgb, var(--here) 20%, transparent)';
          setTimeout(function() { v.style.background = ''; }, 2000);
        }
      }, 800);
    }
  }

  function collectRootRefs(entries) {
    var scripture = {}, helps = { tg: {}, bd: {}, other: {} }, state = { prefix: '' };
    (entries || []).forEach(function(e) {
      if (!e || !e.ref || !e.ref.refs) return;
      _resolveRefs(e.ref.refs, state, e.ref).forEach(function(rr) {
        var cls = rr.cls;
        if (cls.type === 'scripture') {
          if (!scripture[cls.text]) scripture[cls.text] = { key: cls.key, text: cls.text, sourceVerseKey: e.verseKey };
        } else {
          var bucket = (cls.type === 'tg' || cls.type === 'bd') ? cls.type : 'other';
          if (cls.text) helps[bucket][cls.text] = true;
        }
      });
    });
    return { scripture: scripture, helps: helps };
  }
  window.CrossrefsRootRefCount = function (root) {
    var entries = (window._rootXrefs && window._rootXrefs[root]) || [];
    if (!entries.length) return 0;
    var agg = collectRootRefs(entries);
    return Object.keys(agg.scripture).length +
           Object.keys(agg.helps.tg).length +
           Object.keys(agg.helps.bd).length +
           Object.keys(agg.helps.other).length;
  };

  function openRootXrefPanel(root) {
    var entries = window._rootXrefs[root] || [];

    var panel = document.getElementById('xref-panel');
    if (!panel) return;

    var displayRoot = root;
    var engMeaning = '';
    var rootTranslit = '';
    if (/^H\d+$/.test(root) && window._strongsRoots && window._strongsRoots[root]) {
      var sEntry = window._strongsRoots[root];
      displayRoot = sEntry.w || root;
      rootTranslit = (typeof transliterateHtml === 'function' && sEntry.w ? transliterateHtml(sEntry.w) : '') || sEntry.x || '';
      var glossEntry = window._rootGlossaryData && window._rootGlossaryData[displayRoot];
      if (!glossEntry) {
        var stripped = displayRoot.replace(/[\u0591-\u05C7]/g, '');
        glossEntry = window._rootGlossaryData && window._rootGlossaryData[stripped];
      }
      engMeaning = (glossEntry && glossEntry.meaning) || sEntry.g || '';
    } else {
      var glossEntry = window._rootGlossaryData && window._rootGlossaryData[root];
      engMeaning = glossEntry ? glossEntry.meaning : '';
      var pl = _pointedLemmaFor(root);
      if (pl) {
        displayRoot = pl.w;
        rootTranslit = (typeof transliterateHtml === 'function' ? transliterateHtml(pl.w) : '') || pl.x || '';
        if (!engMeaning) engMeaning = pl.g || '';
      } else {
        rootTranslit = (typeof transliterateHtml === 'function') ? transliterateHtml(root) : '';
      }
    }
    panel.querySelector('.xref-panel-word').innerHTML = displayRoot +
      (rootTranslit ? ' <span style="font-weight:400;font-size:0.75em;opacity:0.7;">' + rootTranslit + '</span>' : '') +
      (engMeaning ? ' <span style="font-weight:400;font-size:0.8em;color:var(--ink-light,#888);">\u00b7 ' + engMeaning + '</span>' : '');
    panel.querySelector('.xref-panel-category').textContent = 'Study footnotes (' + entries.length + ' markers)';

    var refsContainer = document.getElementById('xref-panel-refs');
    refsContainer.innerHTML = '';

  (function() {
    if (!window.RootScorecard || !window.RootScorecard.ensure) return;
    window.RootScorecard.ensure(function() {
      var conc = window._rootConcordance;
      if (!conc || !window.RootScorecard.openPanel) return;
      var ci = conc.keys.indexOf(root);
      if (ci < 0) return;
      var e = conc.roots[ci], total = 0, verses = 0;
      (e.c || []).forEach(function(n) { total += n; });
      (e.vc || []).forEach(function(n) { verses += n; });
      if (!total) return;
      if (window.RootScorecard && RootScorecard.listable && !RootScorecard.listable(total)) return;
      if (refsContainer.querySelector('.rsc-occ-card')) return;
      var card = document.createElement('div');
      card.className = 'xref-ref-card rsc-occ-card';
      card.style.cssText = 'cursor:pointer;';
      card.innerHTML = '<div class="rsc-occ-title">' +
        'All ' + (window.RootScorecard && RootScorecard.num ? RootScorecard.num(total) : total) +
        ' occurrences in ' + (window.RootScorecard && RootScorecard.num ? RootScorecard.num(verses) : verses) +
        ' verses \u2192</div>' +
        '<div style="opacity:0.75;font-size:0.85em;margin-top:2px;">' +
        'every place this root appears across the scriptures</div>';
      card.addEventListener('click', function(ev) {
        ev.stopPropagation();
        window.RootScorecard.openPanel(ci);
      });
      refsContainer.insertBefore(card, refsContainer.firstChild);
    });
  })();

    var agg = collectRootRefs(entries);
    var seenScripture = agg.scripture, studyHelps = agg.helps;

    Object.keys(seenScripture).sort().forEach(function(fullRef) {
      var info = seenScripture[fullRef];
      var card = document.createElement('div');
      card.className = 'xref-ref-card';
      var titleDiv = buildRefTitleRow(fullRef, info.key, false, info.sourceVerseKey || '');
      card.appendChild(titleDiv);

      var extHtml = getExternalVerseHtml(fullRef);
      if (extHtml) {
        var extDiv = document.createElement('div');
        extDiv.innerHTML = extHtml;
        card.appendChild(extDiv);
      }

      if (info.key) loadExternalInterlinear(info.key, card);

      refsContainer.appendChild(card);
    });


    panel.scrollTop = 0;
    panel.classList.add('open');
  }

  function closeXrefPanel() {
    var panel = document.getElementById('xref-panel');
    if (panel) panel.classList.remove('open');
  }

  document.addEventListener('click', function(e) {
    var panel = document.getElementById('xref-panel');
    if (e.target.closest && e.target.closest('#word-popup')) return;
    if (panel && panel.classList.contains('open') && !panel.contains(e.target) && !e.target.classList.contains('xref-marker')) {
      closeXrefPanel();
    }
  });

  if (window.SW_EDITION && window.SW_EDITION.crossrefs === false) {
    var dropXrefButton = function () { var b = document.getElementById('sel-btn-xref'); if (b) b.remove(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dropXrefButton);
    else dropXrefButton();
  }
  function selToolbarXref() {
    var candidates = [];
    if (window._selWordUnits && window._selWordUnits.length > 0) {
      for (var i = 0; i < window._selWordUnits.length; i++) candidates.push(window._selWordUnits[i]);
    }
    if (window._popupWordUnit) candidates.push(window._popupWordUnit);

    for (var c = 0; c < candidates.length; c++) {
      var wu = candidates[c];
      var xrefData = wu.getAttribute('data-xref-ref');
      var xrefKey = wu.getAttribute('data-xref-key');
      if (xrefData && xrefKey) {
        var hw = wu.querySelector('.hw');
        if (hw && window.getRoot) {
          var root = window.getRoot(_hwText(hw));
          if (root && window._rootXrefs && window._rootXrefs[root]) {
            if (typeof _hideSelToolbar === 'function') _hideSelToolbar();
            openRootXrefPanel(root);
            return;
          }
        }
        if (typeof _hideSelToolbar === 'function') _hideSelToolbar();
        openXrefPanel(JSON.parse(xrefData), xrefKey, '');
        return;
      }
      var hw2 = wu.querySelector('.hw');
      if (hw2 && window.getRoot) {
        var root2 = window.getRoot(_hwText(hw2));
        if (root2 && window._rootXrefs && window._rootXrefs[root2]) {
          if (typeof _hideSelToolbar === 'function') _hideSelToolbar();
          openRootXrefPanel(root2);
          return;
        }
      }
    }

    var verseEl = null;
    if (candidates.length > 0) verseEl = candidates[0].closest('[data-verse-key]');
    if (verseEl) {
      var verseXref = verseEl.querySelector('.xref-linked');
      if (verseXref) {
        var hw3 = verseXref.querySelector('.hw');
        if (hw3 && window.getRoot) {
          var root3 = window.getRoot(_hwText(hw3));
          if (root3 && window._rootXrefs && window._rootXrefs[root3]) {
            if (typeof _hideSelToolbar === 'function') _hideSelToolbar();
            openRootXrefPanel(root3);
            return;
          }
        }
        var xd = verseXref.getAttribute('data-xref-ref');
        var xk = verseXref.getAttribute('data-xref-key');
        if (xd && xk) {
          if (typeof _hideSelToolbar === 'function') _hideSelToolbar();
          openXrefPanel(JSON.parse(xd), xk, '');
          return;
        }
      }
    }

    if (typeof _hideSelToolbar === 'function') _hideSelToolbar();
    var active = document.querySelector('.chapter-panel[style*="block"]');
    if (active) {
      var firstXref = active.querySelector('.xref-linked');
      if (firstXref) {
        var hw4 = firstXref.querySelector('.hw');
        if (hw4 && window.getRoot) {
          var root4 = window.getRoot(_hwText(hw4));
          if (root4 && window._rootXrefs && window._rootXrefs[root4]) { openRootXrefPanel(root4); return; }
        }
        var xd2 = firstXref.getAttribute('data-xref-ref');
        var xk2 = firstXref.getAttribute('data-xref-key');
        if (xd2 && xk2) { openXrefPanel(JSON.parse(xd2), xk2, ''); return; }
      }
    }

    var panel = document.getElementById('xref-panel');
    if (panel) {
      panel.querySelector('.xref-panel-word').textContent = '';
      panel.querySelector('.xref-panel-category').textContent = 'No cross-references found';
      document.getElementById('xref-panel-refs').innerHTML = '<div style="padding:16px;color:#888;font-style:italic;">Tap a blue word to view its cross-references.</div>';
      panel.scrollTop = 0;
      panel.classList.add('open');
    }
  }

  window.loadCrossRefs = loadCrossRefs;
  window.addCrossRefMarkers = addCrossRefMarkers;
  window.openXrefPanel = openXrefPanel;
  window.openRootXrefPanel = openRootXrefPanel;
  window.openJstPanel = openJstPanel;
  window.getVerseFileUrl = getVerseFileUrl;
  window.getChapterTargetId = getChapterTargetId;
  window.loadVerseFileAsync = loadVerseFileAsync;
  window.renderInterlinearHtml = renderInterlinearHtml;
  window.hebNumToArabic = hebNumToArabic;
  window.closeXrefPanel = closeXrefPanel;
  window.navigateToVerseKey = navigateToVerseKey;
  window.selToolbarXref = selToolbarXref;

  function crossrefDataFile() {
    if (window.READER && typeof window.READER.crossrefsFile === 'string') return window.READER.crossrefsFile;
    var vol = (window.READER && window.READER.vol) || '';
    return vol ? vol + '_crossrefs.js' : '';
  }

  function adoptVolumeData() {
    if (window._volumeCrossrefsData) return true;
    var vol = (window.READER && window.READER.vol) || '';
    var g = (vol && window['_' + vol + 'CrossrefsData']) || window._crossrefsData;
    if (g) { window._volumeCrossrefsData = g; return true; }
    return false;
  }

  function ensureCrossrefData(cb) {
    var R = window.READER || {};
    if (typeof R.ensureCrossrefsFor === 'function') {
      R.ensureCrossrefsFor(window.currentChapterId || '', function () { adoptVolumeData(); cb(); });
      return;
    }
    if (window.__swHasCrossrefChunks && window.__swHasCrossrefChunks()) {
      window.__swEnsureCrossrefsRendered(function () { adoptVolumeData(); cb(); });
      return;
    }
    if (adoptVolumeData()) { cb(); return; }
    var file = crossrefDataFile();
    if (!file) { cb(); return; }
    var el = document.createElement('script');
    el.src = file;
    el.async = true;
    el.onload = function () { adoptVolumeData(); cb(); };
    el.onerror = function () { cb(); };
    document.head.appendChild(el);
  }

  function kickCrossRefs() {
    ensureCrossrefData(function () { loadCrossRefs(); });
  }

  window.__swCrossrefsForChapter = function (chapId) {
    if (!chapId || !window.__swHasCrossrefChunks || !window.__swHasCrossrefChunks()) return;
    window.__swEnsureCrossrefs(chapId, function () {
      if (adoptVolumeData()) loadCrossRefs();
      addCrossRefMarkers();
    });
  };

  function scheduleCrossRefs() {
    if ('requestIdleCallback' in window) requestIdleCallback(kickCrossRefs, { timeout: 3000 });
    else setTimeout(kickCrossRefs, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleCrossRefs);
  } else {
    scheduleCrossRefs();
  }


})();
