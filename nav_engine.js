

/* ══════════════════════════════════════════════════════
   NAV ENGINE — Unified Navigation for Standard Works
   ══════════════════════════════════════════════════════ */
/* ── THE EDITION ──────────────────────────────────────────────────────────
   The website carries all six volumes, and so does the Sefer Mormon app. The
   Hebrew Bible app (the user, 2026-10-26: "an additional Bible App for the
   Hebrew only for the Old and New Testament") is the same site as an EDITION
   of it: before any page script runs, that app sets
       window.SW_EDITION = { key: 'bible', name: 'Hebrew Interlinear Bible',
                             short: 'Hebrew Bible', volumes: ['ot', 'nt'],
                             home: 'ot.html', summaries: false, crossrefs: false,
                             sold: true }
   (AppShell.swift, the app's one home of what it carries). Every place that
   lists, links or counts a volume asks swInEdition(vol); with no SW_EDITION,
   which is the website and the Sefer Mormon app, every volume is in and
   nothing changes. Here, because nav_engine.js is the one script every page
   loads, and the registry below is where a volume is said to exist.
   An edition has no landing of its own (the landing is Sefer Mormon's: its
   mark, its daily verse, its six books, its store), so `home` is the page the
   mark and the "Home" links go to and the app opens on, and `short` is how a
   heading names the shelf ("Cited in Hebrew Bible footnotes"). The scripts
   that run before this one (reader_core.js builds a volume's landing as it
   loads; the app's boot script runs at document start) read SW_EDITION.home
   themselves. The user, 2026-10-26: "this is a specific app that ONLY for OT
   and NT": an edition SHIPS only what it carries (tools/build_edition.sh);
   nothing of the other volumes is merely hidden. */
window.swInEdition = function (vol) {
  var e = window.SW_EDITION;
  return !e || !e.volumes || e.volumes.indexOf(vol) >= 0;
};

(function() {
  'use strict';

  /* THE INTERFACE'S WORDS (app-shell/ui_lang.js, his word 2026-12-04): the drawer's and the chapter's labels ask
     there, so a Hebrew browser reads them in Hebrew; with no SW_UI (the apps) the English stands. REF shows a place
     ("1 Nephi 3") in the interface's language; the English label stays the key everything is built from. */
  function T(s) { var u = window.SW_UI; return u ? u.t.apply(u, arguments) : String(s).replace(/\{0\}/g, arguments[1]); }
  function uiHe() { return !!(window.SW_UI && window.SW_UI.he); }
  function REF(s) { var u = window.SW_UI; return u ? u.ref(s) : s; }

  // ── Hebrew Numerals ──
  /* The JST translates scattered chapters, so a book's Nth entry is not its
     Nth chapter: jstgen-ch3 is Genesis 14. Label the cells with the chapter
     each passage actually translates. */
  var JST_CHAPTER_REF = {"jst1ch-ch1": "21", "jst1co-ch1": "1", "jst1co-ch10": "11", "jst1co-ch11": "14", "jst1co-ch12": "15", "jst1co-ch13": "16", "jst1co-ch2": "2", "jst1co-ch3": "3", "jst1co-ch4": "4", "jst1co-ch5": "5", "jst1co-ch6": "6", "jst1co-ch7": "7", "jst1co-ch8": "8", "jst1co-ch9": "10", "jst1jn-ch1": "1", "jst1jn-ch2": "2", "jst1jn-ch3": "3", "jst1jn-ch4": "4", "jst1jn-ch5": "5", "jst1ki-ch1": "11", "jst1ki-ch2": "13", "jst1ki-ch3": "15", "jst1pe-ch1": "1", "jst1pe-ch2": "3", "jst1pe-ch3": "4", "jst1sa-ch1": "15", "jst1sa-ch2": "16", "jst1sa-ch3": "18", "jst1sa-ch4": "19", "jst1th-ch1": "1", "jst1th-ch2": "4", "jst1th-ch3": "5", "jst1ti-ch1": "2", "jst1ti-ch2": "3", "jst1ti-ch3": "5", "jst1ti-ch4": "6", "jst2ch-ch1": "18", "jst2ch-ch2": "22", "jst2co-ch1": "5", "jst2co-ch2": "6", "jst2co-ch3": "11", "jst2co-ch4": "13", "jst2pe-ch1": "1", "jst2pe-ch2": "3", "jst2sa-ch1": "12", "jst2sa-ch2": "24", "jst2th-ch1": "1", "jst2th-ch2": "2", "jst2ti-ch1": "3", "jst2ti-ch2": "4", "jstacts-ch1": "1", "jstacts-ch10": "22", "jstacts-ch11": "23", "jstacts-ch2": "2", "jstacts-ch3": "3", "jstacts-ch4": "5", "jstacts-ch5": "7", "jstacts-ch6": "9", "jstacts-ch7": "13", "jstacts-ch8": "17", "jstacts-ch9": "20", "jstamo-ch1": "3", "jstamo-ch2": "7", "jstcol-ch1": "1", "jstcol-ch2": "2", "jstdan-ch1": "5", "jstdeu-ch1": "10", "jstdeu-ch2": "14", "jsteph-ch1": "4", "jstexo-ch1": "3", "jstexo-ch10": "21", "jstexo-ch11": "22", "jstexo-ch12": "23", "jstexo-ch13": "32", "jstexo-ch14": "33", "jstexo-ch15": "34", "jstexo-ch2": "4", "jstexo-ch3": "6", "jstexo-ch4": "7", "jstexo-ch5": "9", "jstexo-ch6": "10", "jstexo-ch7": "11", "jstexo-ch8": "14", "jstexo-ch9": "18", "jsteze-ch1": "14", "jsteze-ch2": "23", "jsteze-ch3": "36", "jsteze-ch4": "48", "jstgal-ch1": "1", "jstgal-ch2": "2", "jstgal-ch3": "3", "jstgen-ch1": "1–8", "jstgen-ch10": "19", "jstgen-ch11": "21", "jstgen-ch12": "24", "jstgen-ch13": "39", "jstgen-ch14": "48", "jstgen-ch15": "50", "jstgen-ch2": "8", "jstgen-ch3": "9", "jstgen-ch4": "11", "jstgen-ch5": "13", "jstgen-ch6": "14", "jstgen-ch7": "15", "jstgen-ch8": "17", "jstgen-ch9": "18", "jstheb-ch1": "1", "jstheb-ch2": "4", "jstheb-ch3": "6", "jstheb-ch4": "7", "jstheb-ch5": "8", "jstheb-ch6": "9", "jstheb-ch7": "10", "jstheb-ch8": "11", "jsthos-ch1": "11", "jstisa-ch1": "29", "jstisa-ch2": "34", "jstisa-ch3": "42", "jstisa-ch4": "52", "jstisa-ch5": "60", "jstisa-ch6": "63", "jstjas-ch1": "1", "jstjas-ch2": "2", "jstjas-ch3": "3", "jstjdg-ch1": "2", "jstjer-ch1": "2", "jstjer-ch2": "26", "jstjer-ch3": "30", "jstjer-ch4": "42", "jstjob-ch1": "1", "jstjob-ch2": "2", "jstjoe-ch1": "2", "jstjohn-ch1": "1", "jstjohn-ch10": "10", "jstjohn-ch11": "11", "jstjohn-ch12": "12", "jstjohn-ch13": "13", "jstjohn-ch14": "14", "jstjohn-ch15": "16", "jstjohn-ch16": "19", "jstjohn-ch17": "20", "jstjohn-ch2": "2", "jstjohn-ch3": "3", "jstjohn-ch4": "4", "jstjohn-ch5": "5", "jstjohn-ch6": "6", "jstjohn-ch7": "7", "jstjohn-ch8": "8", "jstjohn-ch9": "9", "jstjon-ch1": "3", "jstjos-ch1": "2", "jstjude-ch1": "1", "jstluke-ch1": "1", "jstluke-ch10": "11", "jstluke-ch11": "12", "jstluke-ch12": "13", "jstluke-ch13": "14", "jstluke-ch14": "15", "jstluke-ch15": "16", "jstluke-ch16": "17", "jstluke-ch17": "18", "jstluke-ch18": "19", "jstluke-ch19": "20", "jstluke-ch2": "2", "jstluke-ch20": "21", "jstluke-ch21": "22", "jstluke-ch22": "23", "jstluke-ch23": "24", "jstluke-ch3": "3", "jstluke-ch4": "4", "jstluke-ch5": "5", "jstluke-ch6": "6", "jstluke-ch7": "8", "jstluke-ch8": "9", "jstluke-ch9": "10", "jstmark-ch1": "1", "jstmark-ch10": "11", "jstmark-ch11": "12", "jstmark-ch12": "13", "jstmark-ch13": "14", "jstmark-ch14": "15", "jstmark-ch15": "16", "jstmark-ch2": "2", "jstmark-ch3": "3", "jstmark-ch4": "4", "jstmark-ch5": "6", "jstmark-ch6": "7", "jstmark-ch7": "8", "jstmark-ch8": "9", "jstmark-ch9": "10", "jstmatt-ch1": "1", "jstmatt-ch10": "10", "jstmatt-ch11": "11", "jstmatt-ch12": "12", "jstmatt-ch13": "13", "jstmatt-ch14": "16", "jstmatt-ch15": "17", "jstmatt-ch16": "18", "jstmatt-ch17": "19", "jstmatt-ch18": "21", "jstmatt-ch19": "22", "jstmatt-ch2": "2", "jstmatt-ch20": "23", "jstmatt-ch21": "24", "jstmatt-ch22": "25", "jstmatt-ch23": "26", "jstmatt-ch24": "27", "jstmatt-ch25": "28", "jstmatt-ch3": "3", "jstmatt-ch4": "4", "jstmatt-ch5": "5", "jstmatt-ch6": "6", "jstmatt-ch7": "7", "jstmatt-ch8": "8", "jstmatt-ch9": "9", "jstneh-ch1": "6", "jstneh-ch2": "10", "jstnum-ch1": "16", "jstphp-ch1": "1", "jstphp-ch2": "3", "jstphp-ch3": "4", "jstpro-ch1": "18", "jstpsa-ch1": "11", "jstpsa-ch10": "138", "jstpsa-ch11": "141", "jstpsa-ch2": "14", "jstpsa-ch3": "15", "jstpsa-ch4": "19", "jstpsa-ch5": "24", "jstpsa-ch6": "30", "jstpsa-ch7": "32", "jstpsa-ch8": "50", "jstpsa-ch9": "109", "jstrev-ch1": "1", "jstrev-ch10": "19", "jstrev-ch11": "20", "jstrev-ch2": "2", "jstrev-ch3": "3", "jstrev-ch4": "4", "jstrev-ch5": "5", "jstrev-ch6": "6", "jstrev-ch7": "9", "jstrev-ch8": "12", "jstrev-ch9": "13", "jstrom-ch1": "1", "jstrom-ch10": "16", "jstrom-ch2": "3", "jstrom-ch3": "4", "jstrom-ch4": "6", "jstrom-ch5": "7", "jstrom-ch6": "8", "jstrom-ch7": "9", "jstrom-ch8": "13", "jstrom-ch9": "14", "jsttit-ch1": "1", "jsttit-ch2": "2", "jstzec-ch1": "8"};
  var JST_CHAPTER_REF_HEB = {"jst1ch-ch1": "כא", "jst1co-ch1": "א", "jst1co-ch10": "יא", "jst1co-ch11": "יד", "jst1co-ch12": "טו", "jst1co-ch13": "טז", "jst1co-ch2": "ב", "jst1co-ch3": "ג", "jst1co-ch4": "ד", "jst1co-ch5": "ה", "jst1co-ch6": "ו", "jst1co-ch7": "ז", "jst1co-ch8": "ח", "jst1co-ch9": "י", "jst1jn-ch1": "א", "jst1jn-ch2": "ב", "jst1jn-ch3": "ג", "jst1jn-ch4": "ד", "jst1jn-ch5": "ה", "jst1ki-ch1": "יא", "jst1ki-ch2": "יג", "jst1ki-ch3": "טו", "jst1pe-ch1": "א", "jst1pe-ch2": "ג", "jst1pe-ch3": "ד", "jst1sa-ch1": "טו", "jst1sa-ch2": "טז", "jst1sa-ch3": "יח", "jst1sa-ch4": "יט", "jst1th-ch1": "א", "jst1th-ch2": "ד", "jst1th-ch3": "ה", "jst1ti-ch1": "ב", "jst1ti-ch2": "ג", "jst1ti-ch3": "ה", "jst1ti-ch4": "ו", "jst2ch-ch1": "יח", "jst2ch-ch2": "כב", "jst2co-ch1": "ה", "jst2co-ch2": "ו", "jst2co-ch3": "יא", "jst2co-ch4": "יג", "jst2pe-ch1": "א", "jst2pe-ch2": "ג", "jst2sa-ch1": "יב", "jst2sa-ch2": "כד", "jst2th-ch1": "א", "jst2th-ch2": "ב", "jst2ti-ch1": "ג", "jst2ti-ch2": "ד", "jstacts-ch1": "א", "jstacts-ch10": "כב", "jstacts-ch11": "כג", "jstacts-ch2": "ב", "jstacts-ch3": "ג", "jstacts-ch4": "ה", "jstacts-ch5": "ז", "jstacts-ch6": "ט", "jstacts-ch7": "יג", "jstacts-ch8": "יז", "jstacts-ch9": "כ", "jstamo-ch1": "ג", "jstamo-ch2": "ז", "jstcol-ch1": "א", "jstcol-ch2": "ב", "jstdan-ch1": "ה", "jstdeu-ch1": "י", "jstdeu-ch2": "יד", "jsteph-ch1": "ד", "jstexo-ch1": "ג", "jstexo-ch10": "כא", "jstexo-ch11": "כב", "jstexo-ch12": "כג", "jstexo-ch13": "לב", "jstexo-ch14": "לג", "jstexo-ch15": "לד", "jstexo-ch2": "ד", "jstexo-ch3": "ו", "jstexo-ch4": "ז", "jstexo-ch5": "ט", "jstexo-ch6": "י", "jstexo-ch7": "יא", "jstexo-ch8": "יד", "jstexo-ch9": "יח", "jsteze-ch1": "יד", "jsteze-ch2": "כג", "jsteze-ch3": "לו", "jsteze-ch4": "מח", "jstgal-ch1": "א", "jstgal-ch2": "ב", "jstgal-ch3": "ג", "jstgen-ch1": "א–ח", "jstgen-ch10": "יט", "jstgen-ch11": "כא", "jstgen-ch12": "כד", "jstgen-ch13": "לט", "jstgen-ch14": "מח", "jstgen-ch15": "נ", "jstgen-ch2": "ח", "jstgen-ch3": "ט", "jstgen-ch4": "יא", "jstgen-ch5": "יג", "jstgen-ch6": "יד", "jstgen-ch7": "טו", "jstgen-ch8": "יז", "jstgen-ch9": "יח", "jstheb-ch1": "א", "jstheb-ch2": "ד", "jstheb-ch3": "ו", "jstheb-ch4": "ז", "jstheb-ch5": "ח", "jstheb-ch6": "ט", "jstheb-ch7": "י", "jstheb-ch8": "יא", "jsthos-ch1": "יא", "jstisa-ch1": "כט", "jstisa-ch2": "לד", "jstisa-ch3": "מב", "jstisa-ch4": "נב", "jstisa-ch5": "ס", "jstisa-ch6": "סג", "jstjas-ch1": "א", "jstjas-ch2": "ב", "jstjas-ch3": "ג", "jstjdg-ch1": "ב", "jstjer-ch1": "ב", "jstjer-ch2": "כו", "jstjer-ch3": "ל", "jstjer-ch4": "מב", "jstjob-ch1": "א", "jstjob-ch2": "ב", "jstjoe-ch1": "ב", "jstjohn-ch1": "א", "jstjohn-ch10": "י", "jstjohn-ch11": "יא", "jstjohn-ch12": "יב", "jstjohn-ch13": "יג", "jstjohn-ch14": "יד", "jstjohn-ch15": "טז", "jstjohn-ch16": "יט", "jstjohn-ch17": "כ", "jstjohn-ch2": "ב", "jstjohn-ch3": "ג", "jstjohn-ch4": "ד", "jstjohn-ch5": "ה", "jstjohn-ch6": "ו", "jstjohn-ch7": "ז", "jstjohn-ch8": "ח", "jstjohn-ch9": "ט", "jstjon-ch1": "ג", "jstjos-ch1": "ב", "jstjude-ch1": "א", "jstluke-ch1": "א", "jstluke-ch10": "יא", "jstluke-ch11": "יב", "jstluke-ch12": "יג", "jstluke-ch13": "יד", "jstluke-ch14": "טו", "jstluke-ch15": "טז", "jstluke-ch16": "יז", "jstluke-ch17": "יח", "jstluke-ch18": "יט", "jstluke-ch19": "כ", "jstluke-ch2": "ב", "jstluke-ch20": "כא", "jstluke-ch21": "כב", "jstluke-ch22": "כג", "jstluke-ch23": "כד", "jstluke-ch3": "ג", "jstluke-ch4": "ד", "jstluke-ch5": "ה", "jstluke-ch6": "ו", "jstluke-ch7": "ח", "jstluke-ch8": "ט", "jstluke-ch9": "י", "jstmark-ch1": "א", "jstmark-ch10": "יא", "jstmark-ch11": "יב", "jstmark-ch12": "יג", "jstmark-ch13": "יד", "jstmark-ch14": "טו", "jstmark-ch15": "טז", "jstmark-ch2": "ב", "jstmark-ch3": "ג", "jstmark-ch4": "ד", "jstmark-ch5": "ו", "jstmark-ch6": "ז", "jstmark-ch7": "ח", "jstmark-ch8": "ט", "jstmark-ch9": "י", "jstmatt-ch1": "א", "jstmatt-ch10": "י", "jstmatt-ch11": "יא", "jstmatt-ch12": "יב", "jstmatt-ch13": "יג", "jstmatt-ch14": "טז", "jstmatt-ch15": "יז", "jstmatt-ch16": "יח", "jstmatt-ch17": "יט", "jstmatt-ch18": "כא", "jstmatt-ch19": "כב", "jstmatt-ch2": "ב", "jstmatt-ch20": "כג", "jstmatt-ch21": "כד", "jstmatt-ch22": "כה", "jstmatt-ch23": "כו", "jstmatt-ch24": "כז", "jstmatt-ch25": "כח", "jstmatt-ch3": "ג", "jstmatt-ch4": "ד", "jstmatt-ch5": "ה", "jstmatt-ch6": "ו", "jstmatt-ch7": "ז", "jstmatt-ch8": "ח", "jstmatt-ch9": "ט", "jstneh-ch1": "ו", "jstneh-ch2": "י", "jstnum-ch1": "טז", "jstphp-ch1": "א", "jstphp-ch2": "ג", "jstphp-ch3": "ד", "jstpro-ch1": "יח", "jstpsa-ch1": "יא", "jstpsa-ch10": "קלח", "jstpsa-ch11": "קמא", "jstpsa-ch2": "יד", "jstpsa-ch3": "טו", "jstpsa-ch4": "יט", "jstpsa-ch5": "כד", "jstpsa-ch6": "ל", "jstpsa-ch7": "לב", "jstpsa-ch8": "נ", "jstpsa-ch9": "קט", "jstrev-ch1": "א", "jstrev-ch10": "יט", "jstrev-ch11": "כ", "jstrev-ch2": "ב", "jstrev-ch3": "ג", "jstrev-ch4": "ד", "jstrev-ch5": "ה", "jstrev-ch6": "ו", "jstrev-ch7": "ט", "jstrev-ch8": "יב", "jstrev-ch9": "יג", "jstrom-ch1": "א", "jstrom-ch10": "טז", "jstrom-ch2": "ג", "jstrom-ch3": "ד", "jstrom-ch4": "ו", "jstrom-ch5": "ז", "jstrom-ch6": "ח", "jstrom-ch7": "ט", "jstrom-ch8": "יג", "jstrom-ch9": "יד", "jsttit-ch1": "א", "jsttit-ch2": "ב", "jstzec-ch1": "ח"};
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

  // ── Volume Registry ──
  /* IN CANONICAL ORDER, the Book of Mormon first (the redesign, 2026-10-28):
     this literal's order is THE volume order. VOL_KEYS below walks it, and
     the iPhone and Android apps read it as text (LibraryRegistry), so the
     drawer, the native Library and the Search scopes all follow it. */
  var VOLUMES = {
    bom: {
      key: 'bom', short: 'BoM', name: 'Book of Mormon', heb:'\u05E1\u05E4\u05E8 \u05DE\u05D5\u05E8\u05DE\u05D5\u05DF', abbr:'\u05E1\u05D5\u05F4\u05DE',
      page: 'bom/bom.html',
      divisions: [
        { name: '\u05D4\u05E7\u05D3\u05DE\u05D5\u05EA \u00B7 Front Matter', books: [
          { id:'intro', en:'About this volume', heb:'\u05E2\u05DC \u05D4\u05DB\u05E8\u05DA \u05D4\u05D6\u05D4', ch:1, prefix:'intro', isFront:true },
          { id:'front-translator', en:"Translator's Preface", heb:'\u05D4\u05E7\u05D3\u05DE\u05EA \u05D4\u05DE\u05EA\u05E8\u05D2\u05DD', ch:1, prefix:'front-translator', isFront:true },
          { id:'front-titlepage', en:'Title Page', heb:'\u05D3\u05E3 \u05D4\u05E9\u05E2\u05E8', ch:1, prefix:'front-titlepage', isFront:true },
          { id:'front-introduction', en:'Introduction', heb:'\u05DE\u05D1\u05D5\u05D0', ch:1, prefix:'front-introduction', isFront:true },
          { id:'front-three', en:'Three Witnesses', heb:'\u05E9\u05DC\u05E9\u05EA \u05D4\u05E2\u05D3\u05D9\u05DD', ch:1, prefix:'front-three', isFront:true },
          { id:'front-eight', en:'Eight Witnesses', heb:'\u05E9\u05DE\u05D5\u05E0\u05D4 \u05E2\u05D3\u05D9\u05DD', ch:1, prefix:'front-eight', isFront:true },
          { id:'front-js', en:'Joseph Smith', heb:'\u05D9\u05D5\u05E1\u05E3 \u05E1\u05DE\u05D9\u05EA', ch:1, prefix:'front-js', isFront:true },
          { id:'front-brief', en:'Brief Explanation', heb:'\u05D4\u05E1\u05D1\u05E8 \u05E7\u05E6\u05E8', ch:1, prefix:'front-brief', isFront:true },
        ]},
        { name: '\u05DC\u05D5\u05D7\u05D5\u05EA \u05E7\u05D8\u05E0\u05D9\u05DD \u00B7 Small Plates', books: [
          { id:'1ne', en:'1 Nephi', heb:"\u05E0\u05E4\u05D9 \u05D0\u05F3", ch:22, prefix:'ch' },
          { id:'2ne', en:'2 Nephi', heb:"\u05E0\u05E4\u05D9 \u05D1\u05F3", ch:33, prefix:'2n-ch' },
          { id:'jac', en:'Jacob', heb:'\u05D9\u05E2\u05E7\u05D1', ch:7, prefix:'jc-ch' },
          { id:'eno', en:'Enos', heb:'\u05D0\u05E0\u05D5\u05E9', ch:1, prefix:'en-ch' },
          { id:'jar', en:'Jarom', heb:'\u05D9\u05E8\u05D5\u05DD', ch:1, prefix:'jr-ch' },
          { id:'omn', en:'Omni', heb:'\u05E2\u05DE\u05E0\u05D9', ch:1, prefix:'om-ch' }
        ]},
        { name: '\u05DC\u05D5\u05D7\u05D5\u05EA \u05D2\u05D3\u05D5\u05DC\u05D9\u05DD \u00B7 Large Plates', books: [
          { id:'wom', en:'Words of Mormon', heb:'\u05D3\u05D1\u05E8\u05D9 \u05DE\u05D5\u05E8\u05DE\u05D5\u05DF', ch:1, prefix:'wm-ch' },
          { id:'mos', en:'Mosiah', heb:'\u05DE\u05D5\u05E9\u05D9\u05D4', ch:29, prefix:'mo-ch' },
          { id:'alm', en:'Alma', heb:'\u05D0\u05DC\u05DE\u05D0', ch:63, prefix:'al-ch' },
          { id:'hel', en:'Helaman', heb:'\u05D4\u05D9\u05DC\u05DE\u05DF', ch:16, prefix:'he-ch' },
          { id:'3ne', en:'3 Nephi', heb:"\u05E0\u05E4\u05D9 \u05D2\u05F3", ch:30, prefix:'3n-ch' },
          { id:'4ne', en:'4 Nephi', heb:"\u05E0\u05E4\u05D9 \u05D3\u05F3", ch:1, prefix:'4n-ch' }
        ]},
        { name: '\u05DC\u05D5\u05D7\u05D5\u05EA \u05DE\u05D5\u05E8\u05DE\u05D5\u05DF \u00B7 Plates of Mormon', books: [
          { id:'mrm', en:'Mormon', heb:'\u05DE\u05D5\u05E8\u05DE\u05D5\u05DF', ch:9, prefix:'mm-ch' },
          { id:'eth', en:'Ether', heb:'\u05E2\u05EA\u05E8', ch:15, prefix:'et-ch' },
          { id:'mro', en:'Moroni', heb:'\u05DE\u05D5\u05E8\u05D5\u05E0\u05D9', ch:10, prefix:'mr-ch' }
        ]}
      ]
    },
    dc: {
      key: 'dc', short: 'D&C', name: 'D&C', heb:'הלקח והבריתות', abbr:'\u05DC.\u05D1',
      page: 'dc.html',
      divisions: [
        { name: '\u05D4\u05E7\u05D3\u05DE\u05D5\u05EA \u00B7 Front Matter', books: [
          { id:'dc-intro', en:'Introduction', heb:'\u05DE\u05D1\u05D5\u05D0', ch:1, prefix:'dc-intro', isFront:true },
          { id:'dc-chron', en:'Chronological Order', heb:'\u05E1\u05D3\u05E8 \u05DB\u05E8\u05D5\u05E0\u05D5\u05DC\u05D5\u05D2\u05D9', ch:1, prefix:'dc-chron', isFront:true }
        ]},
        { name: '\u05E1\u05E2\u05D9\u05E4\u05D9\u05DD \u00B7 Sections', books: (function() {
          var books = [];
          for (var i = 1; i <= 138; i++) {
            books.push({ id:'dc'+i, en:'Section '+i, heb:'\u05E1\u05E2\u05D9\u05E3 '+toHebNum(i), ch:1, prefix:'dc'+i+'-ch', isSection:true, secNum:i });
          }
          return books;
        })()},
        { name: '\u05D4\u05DB\u05E8\u05D6\u05D5\u05EA \u00B7 Official Declarations', books: [
          { id:'od1', en:'OD 1', heb:'\u05D4\u05DB\u05E8\u05D6\u05D4 \u05D0', ch:1, prefix:'od1-ch' },
          { id:'od2', en:'OD 2', heb:'\u05D4\u05DB\u05E8\u05D6\u05D4 \u05D1', ch:1, prefix:'od2-ch' }
        ]}
      ]
    },
    pgp: {
      key: 'pgp', short: 'PGP', name: 'Pearl of Great Price', heb:'פנינת המחיר הגדול', abbr:'\u05E4\u05E0\u05F4\u05D4',
      page: 'pgp.html',
      divisions: [
        { name: '\u05D4\u05E7\u05D3\u05DE\u05D5\u05EA \u00B7 Front Matter', books: [
          { id:'pgp-intro', en:'Introduction', heb:'\u05DE\u05D1\u05D5\u05D0', ch:1, prefix:'pgp-intro', isFront:true }
        ]},
        { name: '', books: [
          { id:'ms', en:'Moses', heb:'\u05DE\u05D5\u05E9\u05D4', ch:8, prefix:'ms-ch' },
          { id:'ab', en:'Abraham', heb:'\u05D0\u05D1\u05E8\u05D4\u05DD', ch:5, prefix:'ab-ch' },
          { id:'abfac', en:'Facsimiles', heb:'\u05E4\u05E7\u05E1\u05D9\u05DE\u05D9\u05DC\u05D9\u05D4', ch:3, prefix:'ab-fac' },
          { id:'jsm', en:'JS\u2014Matthew', heb:'\u05D9\u05D5\u05E1\u05E3 \u05E1\u05DE\u05D9\u05EA\u2014\u05DE\u05EA\u05EA\u05D9\u05D4\u05D5', ch:1, prefix:'jsm-ch' },
          { id:'jsh', en:'JS\u2014History', heb:'\u05D9\u05D5\u05E1\u05E3 \u05E1\u05DE\u05D9\u05EA\u2014\u05D4\u05D9\u05E1\u05D8\u05D5\u05E8\u05D9\u05D4', ch:1, prefix:'jsh-ch' },
          { id:'aof', en:'Articles of Faith', heb:'\u05E2\u05E7\u05E8\u05D9 \u05D4\u05D0\u05DE\u05D5\u05E0\u05D4', ch:1, prefix:'aof-ch' }
        ]}
      ]
    },
    ot: {
      key: 'ot', short: 'OT', name: 'Old Testament', heb: '\u05EA\u05E0\u05F4\u05DA', abbr: '\u05EA\u05E0\u05F4\u05DA',
      page: 'ot.html',
      divisions: [
        { name: '\u05EA\u05D5\u05E8\u05D4 \u00B7 Torah', books: [
          { id:'gen', en:'Genesis', heb:'\u05D1\u05E8\u05D0\u05E9\u05D9\u05EA', ch:50, prefix:'gen-ch' },
          { id:'exo', en:'Exodus', heb:'\u05E9\u05DE\u05D5\u05EA', ch:40, prefix:'exo-ch' },
          { id:'lev', en:'Leviticus', heb:'\u05D5\u05D9\u05E7\u05E8\u05D0', ch:27, prefix:'lev-ch' },
          { id:'num', en:'Numbers', heb:'\u05D1\u05DE\u05D3\u05D1\u05E8', ch:36, prefix:'num-ch' },
          { id:'deu', en:'Deuteronomy', heb:'\u05D3\u05D1\u05E8\u05D9\u05DD', ch:34, prefix:'deu-ch' }
        ]},
        { name: "\u05E0\u05D1\u05D9\u05D0\u05D9\u05DD \u00B7 Nevi'im", books: [
          { id:'jos', en:'Joshua', heb:'\u05D9\u05D4\u05D5\u05E9\u05E2', ch:24, prefix:'jos-ch' },
          { id:'jdg', en:'Judges', heb:'\u05E9\u05D5\u05E4\u05D8\u05D9\u05DD', ch:21, prefix:'jdg-ch' },
          { id:'1sa', en:'1 Samuel', heb:'\u05E9\u05DE\u05D5\u05D0\u05DC \u05D0', ch:31, prefix:'1sa-ch' },
          { id:'2sa', en:'2 Samuel', heb:'\u05E9\u05DE\u05D5\u05D0\u05DC \u05D1', ch:24, prefix:'2sa-ch' },
          { id:'1ki', en:'1 Kings', heb:'\u05DE\u05DC\u05DB\u05D9\u05DD \u05D0', ch:22, prefix:'1ki-ch' },
          { id:'2ki', en:'2 Kings', heb:'\u05DE\u05DC\u05DB\u05D9\u05DD \u05D1', ch:25, prefix:'2ki-ch' },
          { id:'isa', en:'Isaiah', heb:'\u05D9\u05E9\u05E2\u05D9\u05D4\u05D5', ch:66, prefix:'isa-ch' },
          { id:'jer', en:'Jeremiah', heb:'\u05D9\u05E8\u05DE\u05D9\u05D4\u05D5', ch:52, prefix:'jer-ch' },
          { id:'eze', en:'Ezekiel', heb:'\u05D9\u05D7\u05D6\u05E7\u05D0\u05DC', ch:48, prefix:'eze-ch' },
          { id:'hos', en:'Hosea', heb:'\u05D4\u05D5\u05E9\u05E2', ch:14, prefix:'hos-ch' },
          { id:'joe', en:'Joel', heb:'\u05D9\u05D5\u05D0\u05DC', ch:4, prefix:'joe-ch' },
          { id:'amo', en:'Amos', heb:'\u05E2\u05DE\u05D5\u05E1', ch:9, prefix:'amo-ch' },
          { id:'oba', en:'Obadiah', heb:'\u05E2\u05D5\u05D1\u05D3\u05D9\u05D4', ch:1, prefix:'oba-ch' },
          { id:'jon', en:'Jonah', heb:'\u05D9\u05D5\u05E0\u05D4', ch:4, prefix:'jon-ch' },
          { id:'mic', en:'Micah', heb:'\u05DE\u05D9\u05DB\u05D4', ch:7, prefix:'mic-ch' },
          { id:'nah', en:'Nahum', heb:'\u05E0\u05D7\u05D5\u05DD', ch:3, prefix:'nah-ch' },
          { id:'hab', en:'Habakkuk', heb:'\u05D7\u05D1\u05E7\u05D5\u05E7', ch:3, prefix:'hab-ch' },
          { id:'zep', en:'Zephaniah', heb:'\u05E6\u05E4\u05E0\u05D9\u05D4', ch:3, prefix:'zep-ch' },
          { id:'hag', en:'Haggai', heb:'\u05D7\u05D2\u05D9', ch:2, prefix:'hag-ch' },
          { id:'zec', en:'Zechariah', heb:'\u05D6\u05DB\u05E8\u05D9\u05D4', ch:14, prefix:'zec-ch' },
          { id:'mal', en:'Malachi', heb:'\u05DE\u05DC\u05D0\u05DB\u05D9', ch:3, prefix:'mal-ch' }
        ]},
        { name: '\u05DB\u05EA\u05D5\u05D1\u05D9\u05DD \u00B7 Ketuvim', books: [
          { id:'psa', en:'Psalms', heb:'\u05EA\u05D4\u05DC\u05D9\u05DD', ch:150, prefix:'psa-ch' },
          { id:'pro', en:'Proverbs', heb:'\u05DE\u05E9\u05DC\u05D9', ch:31, prefix:'pro-ch' },
          { id:'job', en:'Job', heb:'\u05D0\u05D9\u05D5\u05D1', ch:42, prefix:'job-ch' },
          { id:'sos', en:'Song of Songs', heb:'\u05E9\u05D9\u05E8 \u05D4\u05E9\u05D9\u05E8\u05D9\u05DD', ch:8, prefix:'sos-ch' },
          { id:'rth', en:'Ruth', heb:'\u05E8\u05D5\u05EA', ch:4, prefix:'rth-ch' },
          { id:'lam', en:'Lamentations', heb:'\u05D0\u05D9\u05DB\u05D4', ch:5, prefix:'lam-ch' },
          { id:'ecc', en:'Ecclesiastes', heb:'\u05E7\u05D4\u05DC\u05EA', ch:12, prefix:'ecc-ch' },
          { id:'est', en:'Esther', heb:'\u05D0\u05E1\u05EA\u05E8', ch:10, prefix:'est-ch' },
          { id:'dan', en:'Daniel', heb:'\u05D3\u05E0\u05D9\u05D0\u05DC', ch:12, prefix:'dan-ch' },
          { id:'ezr', en:'Ezra', heb:'\u05E2\u05D6\u05E8\u05D0', ch:10, prefix:'ezr-ch' },
          { id:'neh', en:'Nehemiah', heb:'\u05E0\u05D7\u05DE\u05D9\u05D4', ch:13, prefix:'neh-ch' },
          { id:'1ch', en:'1 Chronicles', heb:'\u05D3\u05D1\u05E8\u05D9 \u05D4\u05D9\u05DE\u05D9\u05DD \u05D0', ch:29, prefix:'1ch-ch' },
          { id:'2ch', en:'2 Chronicles', heb:'\u05D3\u05D1\u05E8\u05D9 \u05D4\u05D9\u05DE\u05D9\u05DD \u05D1', ch:36, prefix:'2ch-ch' }
        ]}
      ]
    },
    nt: {
      key: 'nt', short: 'NT', name: 'New Testament', heb:'\u05D4\u05D1\u05E8\u05D9\u05EA \u05D4\u05D7\u05D3\u05E9\u05D4', abbr:'\u05D1\u05F4\u05D7',
      page: 'nt.html',
      divisions: [
        { name: '\u05D1\u05E9\u05D5\u05E8\u05D5\u05EA \u00B7 Gospels', books: [
          { id:'matt', en:'Matthew', heb:'\u05DE\u05EA\u05D9', ch:28, prefix:'matt-ch' },
          { id:'mark', en:'Mark', heb:'\u05DE\u05E8\u05E7\u05D5\u05E1', ch:16, prefix:'mark-ch' },
          { id:'luke', en:'Luke', heb:'\u05DC\u05D5\u05E7\u05E1', ch:24, prefix:'luke-ch' },
          { id:'john', en:'John', heb:'\u05D9\u05D5\u05D7\u05E0\u05DF', ch:21, prefix:'john-ch' }
        ]},
        { name: '\u05DE\u05E2\u05E9\u05D9\u05DD \u00B7 Acts', books: [
          { id:'acts', en:'Acts', heb:'\u05DE\u05E2\u05E9\u05D9 \u05D4\u05E9\u05DC\u05D9\u05D7\u05D9\u05DD', ch:28, prefix:'acts-ch' }
        ]},
        { name: '\u05D0\u05D2\u05E8\u05D5\u05EA \u05E4\u05D5\u05DC\u05D5\u05E1 \u00B7 Pauline Epistles', books: [
          { id:'rom', en:'Romans', heb:'\u05E8\u05D5\u05DE\u05D9\u05DD', ch:16, prefix:'rom-ch' },
          { id:'1co', en:'1 Corinthians', heb:'\u05E7\u05D5\u05E8\u05E0\u05EA\u05D9\u05DD \u05D0', ch:16, prefix:'1co-ch' },
          { id:'2co', en:'2 Corinthians', heb:'\u05E7\u05D5\u05E8\u05E0\u05EA\u05D9\u05DD \u05D1', ch:13, prefix:'2co-ch' },
          { id:'gal', en:'Galatians', heb:'\u05D2\u05DC\u05D8\u05D9\u05DD', ch:6, prefix:'gal-ch' },
          { id:'eph', en:'Ephesians', heb:'\u05D0\u05E4\u05E1\u05D9\u05DD', ch:6, prefix:'eph-ch' },
          { id:'php', en:'Philippians', heb:'\u05E4\u05D9\u05DC\u05E4\u05D9\u05DD', ch:4, prefix:'php-ch' },
          { id:'col', en:'Colossians', heb:'\u05E7\u05D5\u05DC\u05D5\u05E1\u05D9\u05DD', ch:4, prefix:'col-ch' },
          { id:'1th', en:'1 Thessalonians', heb:'\u05EA\u05E1\u05DC\u05D5\u05E0\u05D9\u05E7\u05D9\u05DD \u05D0', ch:5, prefix:'1th-ch' },
          { id:'2th', en:'2 Thessalonians', heb:'\u05EA\u05E1\u05DC\u05D5\u05E0\u05D9\u05E7\u05D9\u05DD \u05D1', ch:3, prefix:'2th-ch' },
          { id:'1ti', en:'1 Timothy', heb:'\u05D8\u05D9\u05DE\u05D5\u05EA\u05D0\u05D5\u05E1 \u05D0', ch:6, prefix:'1ti-ch' },
          { id:'2ti', en:'2 Timothy', heb:'\u05D8\u05D9\u05DE\u05D5\u05EA\u05D0\u05D5\u05E1 \u05D1', ch:4, prefix:'2ti-ch' },
          { id:'tit', en:'Titus', heb:'\u05D8\u05D9\u05D8\u05D5\u05E1', ch:3, prefix:'tit-ch' },
          { id:'phm', en:'Philemon', heb:'\u05E4\u05D9\u05DC\u05D9\u05DE\u05D5\u05DF', ch:1, prefix:'phm-ch' }
        ]},
        { name: '\u05D0\u05D2\u05E8\u05D5\u05EA \u05DB\u05DC\u05DC\u05D9\u05D5\u05EA \u00B7 General Epistles', books: [
          { id:'heb', en:'Hebrews', heb:'\u05E2\u05D1\u05E8\u05D9\u05DD', ch:13, prefix:'heb-ch' },
          { id:'jas', en:'James', heb:'\u05D9\u05E2\u05E7\u05D1', ch:5, prefix:'jas-ch' },
          { id:'1pe', en:'1 Peter', heb:'\u05E4\u05D8\u05E8\u05D5\u05E1 \u05D0', ch:5, prefix:'1pe-ch' },
          { id:'2pe', en:'2 Peter', heb:'\u05E4\u05D8\u05E8\u05D5\u05E1 \u05D1', ch:3, prefix:'2pe-ch' },
          { id:'1jn', en:'1 John', heb:'\u05D9\u05D5\u05D7\u05E0\u05DF \u05D0', ch:5, prefix:'1jn-ch' },
          { id:'2jn', en:'2 John', heb:'\u05D9\u05D5\u05D7\u05E0\u05DF \u05D1', ch:1, prefix:'2jn-ch' },
          { id:'3jn', en:'3 John', heb:'\u05D9\u05D5\u05D7\u05E0\u05DF \u05D2', ch:1, prefix:'3jn-ch' },
          { id:'jude', en:'Jude', heb:'\u05D9\u05D4\u05D5\u05D3\u05D4', ch:1, prefix:'jude-ch' }
        ]},
        { name: '\u05D7\u05D6\u05D5\u05DF \u00B7 Prophecy', books: [
          { id:'rev', en:'Revelation', heb:'\u05D7\u05D6\u05D5\u05DF \u05D9\u05D5\u05D7\u05E0\u05DF', ch:22, prefix:'rev-ch' }
        ]}
      ]
    },
    jst: {
      key: 'jst', short: 'JST', name: 'JST', heb:'\u05EA\u05E8\u05D2\u05D5\u05DD \u05D9\u05D5\u05E1\u05E3 \u05E1\u05DE\u05D9\u05EA', abbr:'\u05EA\u05D2\u05F4\u05E1',
      page: 'jst.html',
      divisions: [
        { name: '\u05D4\u05E7\u05D3\u05DE\u05D5\u05EA \u00B7 Front Matter', books: [
          { id:'jst-intro', en:'Introduction', heb:'\u05DE\u05D1\u05D5\u05D0', ch:1, prefix:'jst-intro', isFront:true }
        ]},
        { name: '\u05EA\u05E0\u05F4\u05DA \u00B7 Old Testament', books: [
          { id:'jstgen', en:'Genesis', heb:'\u05D1\u05E8\u05D0\u05E9\u05D9\u05EA', ch:15, prefix:'jstgen-ch' },
          { id:'jstexo', en:'Exodus', heb:'\u05E9\u05DE\u05D5\u05EA', ch:15, prefix:'jstexo-ch' },
          { id:'jstnum', en:'Numbers', heb:'\u05D1\u05DE\u05D3\u05D1\u05E8', ch:1, prefix:'jstnum-ch' },
          { id:'jstdeu', en:'Deuteronomy', heb:'\u05D3\u05D1\u05E8\u05D9\u05DD', ch:2, prefix:'jstdeu-ch' },
          { id:'jstjos', en:'Joshua', heb:'\u05D9\u05D4\u05D5\u05E9\u05E2', ch:1, prefix:'jstjos-ch' },
          { id:'jstjdg', en:'Judges', heb:'\u05E9\u05D5\u05E4\u05D8\u05D9\u05DD', ch:1, prefix:'jstjdg-ch' },
          { id:'jst1sa', en:'1 Samuel', heb:'\u05E9\u05DE\u05D5\u05D0\u05DC \u05D0', ch:4, prefix:'jst1sa-ch' },
          { id:'jst2sa', en:'2 Samuel', heb:'\u05E9\u05DE\u05D5\u05D0\u05DC \u05D1', ch:2, prefix:'jst2sa-ch' },
          { id:'jst1ki', en:'1 Kings', heb:'\u05DE\u05DC\u05DB\u05D9\u05DD \u05D0', ch:3, prefix:'jst1ki-ch' },
          { id:'jst1ch', en:'1 Chronicles', heb:'\u05D3\u05D1\u05E8\u05D9 \u05D4\u05D9\u05DE\u05D9\u05DD \u05D0', ch:1, prefix:'jst1ch-ch' },
          { id:'jst2ch', en:'2 Chronicles', heb:'\u05D3\u05D1\u05E8\u05D9 \u05D4\u05D9\u05DE\u05D9\u05DD \u05D1', ch:2, prefix:'jst2ch-ch' },
          { id:'jstneh', en:'Nehemiah', heb:'\u05E0\u05D7\u05DE\u05D9\u05D4', ch:2, prefix:'jstneh-ch' },
          { id:'jstjob', en:'Job', heb:'\u05D0\u05D9\u05D5\u05D1', ch:2, prefix:'jstjob-ch' },
          { id:'jstpsa', en:'Psalms', heb:'\u05EA\u05D4\u05DC\u05D9\u05DD', ch:11, prefix:'jstpsa-ch' },
          { id:'jstpro', en:'Proverbs', heb:'\u05DE\u05E9\u05DC\u05D9', ch:1, prefix:'jstpro-ch' },
          { id:'jstisa', en:'Isaiah', heb:'\u05D9\u05E9\u05E2\u05D9\u05D4\u05D5', ch:6, prefix:'jstisa-ch' },
          { id:'jstjer', en:'Jeremiah', heb:'\u05D9\u05E8\u05DE\u05D9\u05D4\u05D5', ch:4, prefix:'jstjer-ch' },
          { id:'jsteze', en:'Ezekiel', heb:'\u05D9\u05D7\u05D6\u05E7\u05D0\u05DC', ch:4, prefix:'jsteze-ch' },
          { id:'jstdan', en:'Daniel', heb:'\u05D3\u05E0\u05D9\u05D0\u05DC', ch:1, prefix:'jstdan-ch' },
          { id:'jsthos', en:'Hosea', heb:'\u05D4\u05D5\u05E9\u05E2', ch:1, prefix:'jsthos-ch' },
          { id:'jstjoe', en:'Joel', heb:'\u05D9\u05D5\u05D0\u05DC', ch:1, prefix:'jstjoe-ch' },
          { id:'jstamo', en:'Amos', heb:'\u05E2\u05DE\u05D5\u05E1', ch:2, prefix:'jstamo-ch' },
          { id:'jstjon', en:'Jonah', heb:'\u05D9\u05D5\u05E0\u05D4', ch:1, prefix:'jstjon-ch' },
          { id:'jstzec', en:'Zechariah', heb:'\u05D6\u05DB\u05E8\u05D9\u05D4', ch:1, prefix:'jstzec-ch' }
        ]},
        { name: '\u05D1\u05E8\u05D9\u05EA \u05D4\u05D7\u05D3\u05E9\u05D4 \u00B7 New Testament', books: [
          { id:'jstmatt', en:'Matthew', heb:'\u05DE\u05EA\u05EA\u05D9\u05D4\u05D5', ch:25, prefix:'jstmatt-ch' },
          { id:'jstmark', en:'Mark', heb:'\u05DE\u05E8\u05E7\u05D5\u05E1', ch:15, prefix:'jstmark-ch' },
          { id:'jstluke', en:'Luke', heb:'\u05DC\u05D5\u05E7\u05E1', ch:23, prefix:'jstluke-ch' },
          { id:'jstjohn', en:'John', heb:'\u05D9\u05D5\u05D7\u05E0\u05DF', ch:17, prefix:'jstjohn-ch' },
          { id:'jstacts', en:'Acts', heb:'\u05DE\u05E2\u05E9\u05D9', ch:11, prefix:'jstacts-ch' },
          { id:'jstrom', en:'Romans', heb:'\u05E8\u05D5\u05DE\u05D9\u05D9\u05DD', ch:10, prefix:'jstrom-ch' },
          { id:'jst1co', en:'1 Corinthians', heb:'\u05E7\u05D5\u05E8\u05E0\u05EA\u05D9\u05DD \u05D0', ch:13, prefix:'jst1co-ch' },
          { id:'jst2co', en:'2 Corinthians', heb:'\u05E7\u05D5\u05E8\u05E0\u05EA\u05D9\u05DD \u05D1', ch:4, prefix:'jst2co-ch' },
          { id:'jstgal', en:'Galatians', heb:'\u05D2\u05DC\u05D8\u05D9\u05DD', ch:3, prefix:'jstgal-ch' },
          { id:'jsteph', en:'Ephesians', heb:'\u05D0\u05E4\u05E1\u05D9\u05DD', ch:1, prefix:'jsteph-ch' },
          { id:'jstphp', en:'Philippians', heb:'\u05E4\u05D9\u05DC\u05E4\u05D9\u05DD', ch:3, prefix:'jstphp-ch' },
          { id:'jstcol', en:'Colossians', heb:'\u05E7\u05D5\u05DC\u05D5\u05E1\u05D9\u05DD', ch:2, prefix:'jstcol-ch' },
          { id:'jst1th', en:'1 Thessalonians', heb:'\u05EA\u05E1\u05DC\u05D5\u05E0\u05D9\u05E7\u05D9\u05DD \u05D0', ch:3, prefix:'jst1th-ch' },
          { id:'jst2th', en:'2 Thessalonians', heb:'\u05EA\u05E1\u05DC\u05D5\u05E0\u05D9\u05E7\u05D9\u05DD \u05D1', ch:2, prefix:'jst2th-ch' },
          { id:'jst1ti', en:'1 Timothy', heb:'\u05D8\u05D9\u05DE\u05D5\u05EA\u05D0\u05D5\u05E1 \u05D0', ch:4, prefix:'jst1ti-ch' },
          { id:'jst2ti', en:'2 Timothy', heb:'\u05D8\u05D9\u05DE\u05D5\u05EA\u05D0\u05D5\u05E1 \u05D1', ch:2, prefix:'jst2ti-ch' },
          { id:'jsttit', en:'Titus', heb:'\u05D8\u05D9\u05D8\u05D5\u05E1', ch:2, prefix:'jsttit-ch' },
          { id:'jstheb', en:'Hebrews', heb:'\u05E2\u05D1\u05E8\u05D9\u05DD', ch:8, prefix:'jstheb-ch' },
          { id:'jstjas', en:'James', heb:'\u05D9\u05E2\u05E7\u05D1', ch:3, prefix:'jstjas-ch' },
          { id:'jst1pe', en:'1 Peter', heb:'\u05E4\u05D8\u05E8\u05D5\u05E1 \u05D0', ch:3, prefix:'jst1pe-ch' },
          { id:'jst2pe', en:'2 Peter', heb:'\u05E4\u05D8\u05E8\u05D5\u05E1 \u05D1', ch:2, prefix:'jst2pe-ch' },
          { id:'jst1jn', en:'1 John', heb:'\u05D9\u05D5\u05D7\u05E0\u05DF \u05D0', ch:5, prefix:'jst1jn-ch' },
          { id:'jstjude', en:'Jude', heb:'\u05D9\u05D4\u05D5\u05D3\u05D4', ch:1, prefix:'jstjude-ch' },
          { id:'jstrev', en:'Revelation', heb:'\u05D7\u05D6\u05D5\u05DF', ch:11, prefix:'jstrev-ch' }
        ]}
      ]
    }
  };
  /* THE VOLUMES THIS EDITION CARRIES, in canonical order. Everything below
     that walks the volumes walks VOL_KEYS, and a volume the edition does not
     carry is taken out of the registry itself, so no list, tab, search hit or
     reference can lead to a page the edition does not have. (The literal
     above stays whole: the apps read it as text, LibraryRegistry.swift.) */
  var VOL_KEYS = Object.keys(VOLUMES).filter(function (k) { return window.swInEdition(k); });
  ['ot', 'nt', 'bom', 'dc', 'pgp', 'jst'].forEach(function (k) { if (!window.swInEdition(k)) delete VOLUMES[k]; });

  // ── State ──
  var _config = null;
  var _sidebarEl = null;
  var _overlayEl = null;
  var _breadcrumbEl = null;
  var _searchInput = null;
  var _searchResults = null;
  var _libraryEl = null;
  var _tabsRowEl = null;
  var _bookListEl = null;
  var _activeVolTab = null;
  var _expandedBook = null;
  var _searchIdx = -1;
  var _focusedBookId = null;
  var _viewMode = 'library'; // 'library' | 'books'

  // ── Build flat search index ──
  var _searchIndex = [];
  (function buildSearchIndex() {
    var volKeys = VOL_KEYS;
    volKeys.forEach(function(vk) {
      var vol = VOLUMES[vk];
      vol.divisions.forEach(function(div) {
        div.books.forEach(function(book) {
          if (book.isSection) {
            // D&C sections — add as single entry per section
            _searchIndex.push({
              en: 'D&C ' + book.secNum, heb: book.heb, vol: vk,
              volName: vol.name, page: vol.page, prefix: book.prefix,
              ch: 1, chId: book.prefix + '1'
            });
          } else {
            var od = /^OD (\d+)$/.exec(book.en || '');   // an Official Declaration is found by its full name too
            _searchIndex.push({
              en: book.en, heb: book.heb, vol: vk,
              volName: vol.name, page: vol.page, prefix: book.prefix,
              ch: book.ch, id: book.id, alt: od ? 'official declaration ' + od[1] : ''
            });
          }
        });
      });
    });
  })();

  // ── Search ──
  /* THE CHAPTER A SEARCH HIT OPENS (2026-12-24): ONE HOME. The home page and the reader's own search each worked out
     a hit's chapter for themselves, and each got some wrong: the home page put a second "-ch" into 1 Nephi's chapters
     (they are ch1..ch22) and opened the title page; both numbered a Joseph Smith Translation chapter by its place in
     the file list, so "Genesis 9" opened the ninth excerpt (Genesis 18); and a number typed after "D&C" was hung on
     every section ("D&C 1 76"). chapterIdOf() gives the chapter's id, or '' when the entry has no such chapter. */
  function chapterIdOf(entry, n) {
    if (!entry) return '';
    if (entry.chId) return entry.chId;                       // a section: the entry is the place
    n = +n || 0; if (n < 1) return '';
    if (entry.vol === 'jst') {                               // its files are numbered by position, its chapters by the Bible's own number
      var map = window.SW_ROUTE_MAP, books = map && map.vols && map.vols.jst && map.vols.jst.books, i, j, id;
      if (!books) return n <= (entry.ch || 1) ? entry.prefix + n : '';   // (no map: the file's place, as before)
      for (i = 0; i < books.length; i++) for (j = 0; j < books[i][1].length; j++) {
        id = String(books[i][1][j][0]);
        if (books[i][1][j][1] === n && id.indexOf(entry.prefix) === 0 && /^\d+$/.test(id.slice(entry.prefix.length))) return id;
      }
      return '';
    }
    return n <= (entry.ch || 1) ? entry.prefix + n : '';
  }
  /* what a link to the entry alone opens: its first chapter */
  function firstChapterIdOf(entry) {
    if (!entry) return '';
    if (entry.chId) return entry.chId;
    if (entry.vol === 'jst') {
      var map = window.SW_ROUTE_MAP, books = map && map.vols && map.vols.jst && map.vols.jst.books || [], i, j, id;
      for (i = 0; i < books.length; i++) for (j = 0; j < books[i][1].length; j++) {
        id = String(books[i][1][j][0]);
        if (id.indexOf(entry.prefix) === 0 && /^\d+$/.test(id.slice(entry.prefix.length))) return id;
      }
    }
    return entry.prefix + '1';
  }
  function searchBooks(query) {
    if (!query || query.length < 1) return [];
    var q = query.toLowerCase().trim();
    // Parse "Book", "Book Chapter", or "Book Chapter:Verse" / "Book Chapter.Verse"
    var refMatch = q.match(/^(.+?)(?:\s+(\d+)(?:[:.](\d+))?)?$/);
    var bookQ = refMatch ? refMatch[1] : q;
    var chNum = refMatch && refMatch[2] ? parseInt(refMatch[2], 10) : 0;
    var verseNum = refMatch && refMatch[3] ? parseInt(refMatch[3], 10) : 0;
    var bare = bookQ.replace(/[.\s]/g, '');

    var results = [];
    _searchIndex.forEach(function(entry) {
      var names = [entry.en.toLowerCase()], score = 0, ch = chNum, v = verseNum, k, enLower, unit, id = '';
      if (entry.alt) names.push(entry.alt);
      for (k = 0; k < names.length && !score; k++) {
        enLower = names[k];
        /* AN ENTRY THAT IS ITSELF A NUMBERED PLACE (a section "D&C 76", a declaration "OD 1"): a number typed after its
           name is ITS number, so only that one answers, under its own name; what follows is a verse. Without a number
           ("d&c") the sections answer in their order, as before. */
        unit = entry.ch === 1 ? /^(.*\S)\s+(\d+)$/.exec(enLower) : null;
        if (unit) {
          if (enLower === q) { score = 101; ch = 0; }
          else if (enLower === bookQ) { score = 101; v = verseNum || chNum; ch = 0; }      // "d&c 76 22"
          else if (chNum) {
            if (+unit[2] === chNum && (unit[1].indexOf(bookQ) === 0 || (entry.chId && /^(d&c|dc|doctrineandcovenants|section|sec)$/.test(bare)))) { score = 101; ch = 0; }
          }
          else if (enLower.indexOf(bookQ) === 0) score = 80;
          else if (enLower.indexOf(bookQ) >= 0) score = 60;
          continue;
        }
        if (enLower === q) score = 101;
        else if (enLower === bookQ) score = 100;
        else if (enLower.indexOf(bookQ) === 0) score = 80;
        else if (enLower.indexOf(bookQ) >= 0) score = 60;
      }
      if (!score && entry.heb.indexOf(q) >= 0) score = 70;
      if (!score) return;
      if (ch) {
        id = chapterIdOf(entry, ch);
        if (!id) { if (entry.vol === 'jst') return; ch = 0; v = 0; }   // a chapter the translation has no excerpt of is not offered; a chapter a book does not have is not named
      } else if (entry.chId) id = entry.chId;
      results.push({ entry: entry, score: score, chNum: ch, verseNum: v, chId: id, openId: id || firstChapterIdOf(entry),
                     label: entry.en + (ch ? ' ' + ch : '') });
    });
    results.sort(function(a, b) { return b.score - a.score; });
    return results.slice(0, 8);
  }

  // ── Create DOM ──
  function getTopBar() {
    return (typeof window.swHeaderBar === 'function' && window.swHeaderBar()) ||
      document.querySelector('.controls-top');
  }

  /** Reserve space for fixed header + optional breadcrumb + footer (iOS PWA / Safari). */
  function syncReaderPageChromePadding() {
    var pageEl = document.querySelector('.page');
    var ct = getTopBar();
    var cb = document.querySelector('.controls-bottom');
    if (!pageEl || !ct) return;
    var bc = document.getElementById('nav-breadcrumb');
    var topPx;
    if (bc && bc.classList.contains('visible')) {
      topPx = ct.offsetHeight + bc.offsetHeight + 16;
    } else {
      topPx = ct.offsetHeight + 12;
    }
    pageEl.style.paddingTop = topPx + 'px';
    var footerEl = getReaderFooter();
    if (footerEl) {
      var footerH = 0;
      try {
        var stF = window.getComputedStyle(footerEl);
        if (stF.display !== 'none' && stF.visibility !== 'hidden') footerH = footerEl.offsetHeight || 0;
      } catch (eFoot) {}
      pageEl.style.paddingBottom = (footerH + 20) + 'px';
    } else if (cb) {
      pageEl.style.paddingBottom = (cb.offsetHeight + 20) + 'px';
    }
  }

  function createSidebar() {
    // Overlay
    _overlayEl = document.createElement('div');
    _overlayEl.id = 'nav-overlay';
    _overlayEl.addEventListener('click', function(e) {
      // Only close if clicking directly on the overlay, not on sidebar content
      if (e.target === _overlayEl) closeSidebar();
    });
    document.body.appendChild(_overlayEl);


    // Sidebar
    _sidebarEl = document.createElement('div');
    _sidebarEl.id = 'nav-sidebar';
    // Prevent clicks inside sidebar from propagating to overlay or page handlers
    _sidebarEl.addEventListener('click', function(e) { e.stopPropagation(); });
    /* THE PICKER FROM THE KEYBOARD (2026-12-18). The volume tabs, the book rows, the chapter numbers and the search
       results are drawn as plain boxes with a click on them, in a dozen places: Tab went past every one, and a screen
       reader never said they could be pressed. ONE rule for all of them, whenever the drawer draws them: each is a
       button to the keyboard (role, a place in the Tab order, a name that says where it goes), and Enter or Space
       presses it. Nothing about how they look or what a click does changes. */
    var PRESS = '.nav-vol-tab, .nav-book-row, .nav-ch-cell, .nav-search-result';
    var dressPressable = function () {
      Array.prototype.forEach.call(_sidebarEl.querySelectorAll(PRESS), function (el) {
        if (el.getAttribute('role') !== 'button') { el.setAttribute('role', 'button'); el.tabIndex = 0; }
        if (el.classList.contains('nav-ch-cell')) {
          var grid = el.parentNode, row = grid && grid.previousElementSibling;
          var book = row && row.querySelector ? row.querySelector('.nb-en') : null, num = el.querySelector('.ch-num');
          var name = ((book ? book.textContent + ' ' : '') + (num ? num.textContent : el.textContent)).replace(/\s+/g, ' ').trim();
          if (el.getAttribute('aria-label') !== name) el.setAttribute('aria-label', name);
          if (el.classList.contains('current')) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
        } else if (el.classList.contains('nav-book-row')) {
          var g = el.nextElementSibling;
          if (g && g.classList && g.classList.contains('nav-ch-grid')) {
            var open = g.classList.contains('open') ? 'true' : 'false';
            if (el.getAttribute('aria-expanded') !== open) el.setAttribute('aria-expanded', open);
          }
        } else if (el.classList.contains('nav-vol-tab')) {
          var on = el.classList.contains('active') ? 'true' : 'false';
          if (el.getAttribute('aria-pressed') !== on) el.setAttribute('aria-pressed', on);
          if (el.title && el.getAttribute('aria-label') !== el.title) el.setAttribute('aria-label', el.title);
        }
      });
    };
    if (window.MutationObserver) new MutationObserver(dressPressable).observe(_sidebarEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    _sidebarEl.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches(PRESS)) { e.preventDefault(); e.target.click(); }
    });

    // Search bar
    var searchWrap = document.createElement('div');
    searchWrap.className = 'nav-search-wrap';

    function goHome() { window.location.href = homeHref(); }
    function goBack() {
      var before = window.location.href;
      try { window.history.back(); } catch (e) { goHome(); return; }
      setTimeout(function() {
        if (window.location.href === before) goHome();
      }, 250);
    }

    var homeBtn = document.createElement('button');
    homeBtn.className = 'nav-icon-btn nav-home-btn';
    homeBtn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></svg>';
    homeBtn.title = T('Home');
    homeBtn.setAttribute('aria-label', T('Home'));
    homeBtn.onclick = goHome;

    _searchInput = document.createElement('input');
    _searchInput.type = 'text';
    _searchInput.id = 'nav-search-input';
    _searchInput.placeholder = T('Search a word, or jump to a verse… (/ or Ctrl+K)');
    _searchInput.oninput = onSearchInput;
    _searchInput.onkeydown = onSearchKeydown;
    var closeBtn = document.createElement('button');
    closeBtn.className = 'nav-close-btn';
    closeBtn.innerHTML = '\u2715';
    closeBtn.title = T('Close');
    closeBtn.setAttribute('aria-label', T('Close'));
    closeBtn.onclick = closeSidebar;
    searchWrap.appendChild(homeBtn);
    /* ONE SEARCH ON THE WEBSITE (his word 2026-12-02, "lets do 1-5"): the
       bottom row's Search (app-shell/pwa_shell.js swOpenSearch) searches every
       volume with its filters and goes to a place; this field searched another
       way. Where the web shell is, the field is a button that opens that one.
       The apps keep the field: they have no such row. */
    if (typeof window.swOpenSearch === 'function') {
      var launch = document.createElement('button');
      launch.type = 'button';
      launch.className = 'nav-search-launch';
      launch.setAttribute('aria-haspopup', 'dialog');
      launch.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>' +
        '<span>' + T('Search a word, or jump to a verse') + '</span>';
      launch.onclick = function () { window.swOpenSearch(); };
      searchWrap.appendChild(launch);
    } else {
      searchWrap.appendChild(_searchInput);
    }
    searchWrap.appendChild(closeBtn);
    _sidebarEl.appendChild(searchWrap);

    // Search results
    _searchResults = document.createElement('div');
    _searchResults.className = 'nav-search-results';
    _sidebarEl.appendChild(_searchResults);

    // Library view container (default)
    _libraryEl = document.createElement('div');
    _libraryEl.id = 'nav-library';
    _libraryEl.className = 'nav-library';
    _sidebarEl.appendChild(_libraryEl);

    // Volume tabs
    _tabsRowEl = document.createElement('div');
    _tabsRowEl.className = 'nav-vol-tabs';
    _tabsRowEl.id = 'nav-vol-tabs';
    var volKeys = VOL_KEYS;
    volKeys.forEach(function(vk) {
      var vol = VOLUMES[vk];
      var tab = document.createElement('div');
      tab.className = 'nav-vol-tab' + (vk === _config.volume ? ' active' : '');
      tab.setAttribute('data-vol', vk);
      tab.title = vol.heb + ' · ' + vol.name;
      tab.innerHTML = '<span class="vt-heb">' + vol.abbr + '</span><span class="vt-en">' + (vol.short || vol.name) + '</span>';
      tab.title = vol.name;   /* the full name is a tooltip, not a truncation */
      tab.onclick = function() { switchVolTab(vk); };
      _tabsRowEl.appendChild(tab);
    });
    _sidebarEl.appendChild(_tabsRowEl);

    // Book list container
    _bookListEl = document.createElement('div');
    _bookListEl.className = 'nav-book-list';
    _bookListEl.id = 'nav-book-list';
    _sidebarEl.appendChild(_bookListEl);

    document.body.appendChild(_sidebarEl);

    // Offline indicator (site-wide when NavEngine is initialized)
    var offBanner = document.createElement('div');
    offBanner.id = 'nav-offline-banner';
    offBanner.setAttribute('role', 'status');
    offBanner.setAttribute('aria-live', 'polite');
    offBanner.style.cssText = 'display:none;position:fixed;bottom:0;left:0;right:0;z-index:6000;padding:10px 16px;text-align:center;font-size:0.88em;line-height:1.35;background:#3d2914;color:#f5e6c8;border-top:1px solid var(--accent,var(--here-chrome));font-family:\'David Libre\',Georgia,serif;';
    // The sentence is in the page only while it is true: hidden text is still read as the page's own words by
    // search engines and page readers, and this one stood on every page (2026-12-20).
    var offText = T('You appear to be offline. Reconnect to load new pages, or open a volume you already saved for offline reading.');
    if (uiHe()) offBanner.setAttribute('dir', 'rtl');
    function syncOfflineBanner() {
      try {
        var off = typeof navigator !== 'undefined' && navigator.onLine === false;
        offBanner.style.display = off ? 'block' : 'none';
        offBanner.textContent = off ? offText : '';
      } catch (e) {}
    }
    window.addEventListener('online', syncOfflineBanner);
    window.addEventListener('offline', syncOfflineBanner);
    document.body.appendChild(offBanner);
    setTimeout(syncOfflineBanner, 0);

    // Study tools live in #xref-panel (right drawer); wired after DOM/markup loads
    setTimeout(function() {
      mountStudyToolsIntoXrefPanel();
      renderBookmarks();
      renderOfflineStatus();
    }, 0);

    // Default: show Library view (reader pages switch to Books when sidebar opens).
    // Some volume landing pages want the hamburger to open directly to Books.
    setViewMode(_config && _config.preferBooksOnOpen ? 'books' : 'library');

    // (breadcrumb bar deleted 2026-08-29 — footer chapter control is the location)
    var _legacyBc = document.getElementById('nav-breadcrumb');
    if (_legacyBc && _legacyBc.parentNode) _legacyBc.parentNode.removeChild(_legacyBc);
    updateBreadcrumb();
    ensureContinueReadingChip();

    // Ensure page padding clears fixed header + breadcrumb + footer (layout varies by screen / iOS safe areas)
    function _fixPagePadding() {
      syncReaderPageChromePadding();
    }
    setTimeout(_fixPagePadding, 50);
    setTimeout(_fixPagePadding, 300);
    window.addEventListener('load', _fixPagePadding);
    window.addEventListener('resize', _fixPagePadding);
  }

  function setViewMode(mode) {
    _viewMode = mode === 'books' ? 'books' : 'library';
    if (_libraryEl) _libraryEl.style.display = (_viewMode === 'library') ? 'block' : 'none';
    if (_tabsRowEl) _tabsRowEl.style.display = (_viewMode === 'books') ? 'flex' : 'none';
    if (_bookListEl) _bookListEl.style.display = (_viewMode === 'books') ? 'block' : 'none';
    if (_viewMode === 'library') renderLibrary();
  }

  function renderLibrary() {
    if (!_libraryEl) return;
    var last = null;
    try { last = localStorage.getItem('sw-last-read'); last = last ? JSON.parse(last) : null; } catch(e) { last = null; }
    var meta = _loadOfflineMeta();
    var bms = loadBookmarks();

    /* the Hebrew interface: the Hebrew name leads, and a Hebrew line that would only repeat it is left out */
    var he = uiHe();
    if (he) _libraryEl.setAttribute('dir', 'rtl'); else _libraryEl.removeAttribute('dir');
    function tile(vk) {
      var v = VOLUMES[vk];
      return '' +
        '<div class="nl-tile" data-vol="' + vk + '" tabindex="0" role="button">' +
          '<div class="nl-top">' +
            (he ? '<div class="nl-name" lang="he">' + v.heb + '</div><div class="nl-heb" dir="ltr" lang="en">' + v.name + '</div>'
                : '<div class="nl-name">' + v.name + '</div><div class="nl-heb" dir="rtl" lang="he">' + v.heb + '</div>') +
          '</div>' +
        '</div>';
    }
    function heLine(text) { return he ? '' : '<div class="nl-card-heb" dir="rtl">' + text + '</div>'; }

    var html = '';
    html += '<div class="nl-sec-title">' + T('Library') + '</div>';

    if (last && last.path) {
      html += '<div class="nl-card nl-last" id="nl-last" tabindex="0" role="button">' +
                '<div class="nl-card-title">' + T('Continue') + '</div>' +
                '<div class="nl-card-text">' + (REF(last.label) || T('Continue reading')) + '</div>' +
                (last.heb && !he ? '<div class="nl-card-heb" dir="rtl">' + String(last.heb).replace(/[֑-ׇ]/g, '') + '</div>' : '') +
              '</div>';
    }

    if (bms && bms.length) {
      html += '<div class="nl-sec-title" style="margin-top:10px">' + T('Bookmarks') + '</div>';
      html += '<div class="nl-bm-list">';
      bms.slice(0, 3).forEach(function(bm) {
        html += '<div class="nl-bm" data-path="' + (bm.path || '').replace(/"/g,'&quot;') + '" tabindex="0" role="button">' +
                  '<div class="nl-bm-title">' + (REF(bm.label) || T('Bookmark')) + '</div>' +
                  (bm.heb && !he ? '<div class="nl-bm-heb" dir="rtl">' + bm.heb + '</div>' : '') +
                '</div>';
      });
      html += '</div>';
    }

    html += '<div class="nl-sec-title" style="margin-top:10px">' + T('Volumes') + '</div>';
    html += '<div class="nl-grid">' + VOL_KEYS.map(tile).join('') + '</div>';

    /* LEARN HEBREW: one path, in order (the redesign, 2026-10-28). The apps'
       Library icon opens this drawer, so the path is here for them too. Not in
       an edition (the Hebrew Bible app): its pages are built over the whole
       shelf and tools/build_edition.sh ships none of them. Nor in the Hebrew
       interface (app-shell/ui_lang.js): its reader reads Hebrew already. */
    if (!window.SW_EDITION && !he) (function () {
      var sets = 0, lettersSeen = false;
      try { sets = ((JSON.parse(localStorage.getItem('sw-vocab-learned') || '{}') || {}).bom || []).length; } catch (eL) {}
      try { lettersSeen = localStorage.getItem('sw-learn-letters') === '1'; } catch (eL2) {}
      var steps = [['The letters and vowels', lettersSeen ? 'Read' : 'Start here', 'hebrew-study.html'],
                   ['The first 300 words', Math.min(300, sets * 25) + ' of 300 learned', 'vocabulary.html']];
      if (VOLUMES.bom) steps.push(['Read 1 Nephi 1', 'Every word glossed, read aloud', VOLUMES.bom.page + '#1-nephi-1']);
      steps.push(['Look up any word', 'The dictionary', 'dictionary.html']);
      html += '<div class="nl-sec-title" style="margin-top:10px">Learn Hebrew</div>';
      steps.forEach(function (st, i) {
        html += '<div class="nl-card nl-learn" data-href="' + st[2] + '" tabindex="0" role="button">' +
                  '<div class="nl-card-title"><span class="nl-step">' + (i + 1) + '</span>' + st[0] + '</div>' +
                  '<div class="nl-card-text">' + st[1] + '</div>' +
                '</div>';
      });
    })();

    html += '<div class="nl-sec-title" style="margin-top:10px">' + T('Study') + '</div>';
    /* EVERY STUDY PAGE, from the one list the bar's study row is drawn from
       (site_chrome.js swStudyGroups; his word 2026-12-02, "lets do 1-5"). The
       Root Concordance had a card of its own here (2026-11-30, the apps' way to
       it); it is "Roots" in that list now. Real links, a rule between groups. */
    var studyGroups = [];
    try { studyGroups = window.swStudyGroups ? window.swStudyGroups() : []; } catch (eSG) {}
    if (studyGroups.length) {
      html += '<nav class="nl-study" aria-label="Study pages">';
      studyGroups.forEach(function (g, gi) {
        if (gi > 0) html += '<div class="nl-study-sep" role="separator"></div>';
        g.forEach(function (pg) {
          html += '<a class="nl-study-link" href="' + (_config && _config.basePath || '') + pg[0] + '">' + T(pg[1]) + '</a>';
        });
      });
      html += '</nav>';
    }
    /* The Topical Guide lives in the Book of Mormon's page and the printed
       books are Sefer Mormon's: an edition without that volume has neither. */
    if (VOLUMES.bom) {
      html += '<div class="nl-card" id="nl-topical" tabindex="0" role="button">' +
                '<div class="nl-card-title">' + T('Topical Guide') + '</div>' +
                '<div class="nl-card-text">' + T('Major themes for study') + '</div>' +
                heLine('מדריך נושאים') +
              '</div>';
      /* without the study list (an older site_chrome.js) the concordance
         keeps its own card: the apps hide the home page's footer columns */
      if (!studyGroups.length) html += '<div class="nl-card" id="nl-concordance" tabindex="0" role="button">' +
                '<div class="nl-card-title">Root Concordance</div>' +
                '<div class="nl-card-text">Every Book of Mormon word under its root</div>' +
                '<div class="nl-card-heb" dir="rtl">קונקורדנציה</div>' +
              '</div>';
      html += '<div class="nl-card" id="nl-print" tabindex="0" role="button">' +
                '<div class="nl-card-title">' + T('In Print') + '</div>' +
                '<div class="nl-card-text">' + T('Paper editions of Sefer Mormon') + '</div>' +
                heLine('בדפוס') +
              '</div>';
    }

    // Reader-page panels — with the study rail gone, the drawer is the touch
    // entry for annotations and the glossary (keyboard still has N / G).
    if (typeof window.openAnnotationsPanel === 'function') {
      html += '<div class="nl-card" id="nl-annotations" tabindex="0" role="button">' +
                '<div class="nl-card-title">' + T('My Annotations') + '</div>' +
                '<div class="nl-card-text">' + T('Highlights, underlines, notes') + '</div>' +
                heLine('הערות') +
              '</div>';
    }
    if (typeof window.openGlossary === 'function') {
      html += '<div class="nl-card" id="nl-glossary" tabindex="0" role="button">' +
                '<div class="nl-card-title">' + T('Glossary') + '</div>' +
                '<div class="nl-card-text">' + T('Roots and vocabulary') + '</div>' +
                heLine('מילון') +
              '</div>';
    }

    _libraryEl.innerHTML = html;

    var lastEl = document.getElementById('nl-last');
    if (lastEl && last) {
      var lastUrl = resolveLastReadUrl(last);
      if (lastUrl) {
        lastEl.onclick = function() { window.location.href = lastUrl; };
        lastEl.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lastEl.click(); } };
      }
    }

    _libraryEl.querySelectorAll('.nl-learn').forEach(function (el) {
      el.onclick = function () {
        var u = (_config && _config.basePath || '') + el.getAttribute('data-href');
        try { markReturnPoint(u); } catch (e) {}
        window.location.href = u;
      };
      el.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } };
    });

    var tgEl = document.getElementById('nl-topical');
    if (tgEl) {
      tgEl.onclick = function() {
        /* Leaving for the Topical Guide is a jump like any other, and it was
           the one kind that left nothing to come back to. */
        var u = (_config && _config.basePath || '') + VOLUMES.bom.page + '#topical-guide';
        try { markReturnPoint(u); } catch (e) {}
        window.location.href = u;
      };
      tgEl.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tgEl.click(); } };
    }

    var ccEl = document.getElementById('nl-concordance');
    if (ccEl) {
      ccEl.onclick = function() {
        var u = (_config && _config.basePath || '') + 'concordance.html';
        try { markReturnPoint(u); } catch (e) {}
        window.location.href = u;
      };
      ccEl.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ccEl.click(); } };
    }

    /* a study page is a jump like the cards': Return brings the reader back */
    _libraryEl.querySelectorAll('.nl-study-link').forEach(function (a) {
      a.addEventListener('click', function () { try { markReturnPoint(a.href); } catch (e) {} });
    });

    var prEl = document.getElementById('nl-print');
    if (prEl) {
      prEl.onclick = function() {
        /* The shop's one home is in-print.html (the storefront, 2026-10-20). */
        var u = (_config && _config.basePath || '') + 'in-print.html';
        try { markReturnPoint(u); } catch (e) {}
        window.location.href = u;
      };
      prEl.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); prEl.click(); } };
    }

    var annEl = document.getElementById('nl-annotations');
    if (annEl) {
      annEl.onclick = function() { closeSidebar(); try { window.openAnnotationsPanel(); } catch (eA) {} };
      annEl.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); annEl.click(); } };
    }
    var glsEl = document.getElementById('nl-glossary');
    if (glsEl) {
      glsEl.onclick = function() { closeSidebar(); try { window.openGlossary(); } catch (eG) {} };
      glsEl.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); glsEl.click(); } };
    }

    _libraryEl.querySelectorAll('.nl-bm').forEach(function(el) {
      el.onclick = function() { var p = el.getAttribute('data-path'); if (p) window.location.href = p; };
      el.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } };
    });
    _libraryEl.querySelectorAll('.nl-tile').forEach(function(el) {
      function go() {
        var vk = el.getAttribute('data-vol');
        if (!vk) return;
        _focusedBookId = null;
        setViewMode('books');
        switchVolTab(vk);
      }
      el.onclick = go;
      el.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
  }

  function _downloadJson(filename, obj) {
    try {
      var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
    } catch(e) {
      alert('Export failed: ' + (e && e.message ? e.message : e));
    }
  }

  async function exportNotes() {
    if (!window.NotesEngine || !window.NotesEngine.exportAll) {
      alert('Notes are not available on this page yet. Open a scripture page and try again.');
      return;
    }
    try {
      var payload = await window.NotesEngine.exportAll();
      var ts = new Date().toISOString().replace(/[:.]/g,'-');
      _downloadJson('standard-works-notes-' + ts + '.json', payload);
    } catch(e) {
      alert('Export failed: ' + (e && e.message ? e.message : e));
    }
  }

  function importNotesPrompt() {
    if (!window.NotesEngine || !window.NotesEngine.importAll) {
      alert('Notes are not available on this page yet. Open a scripture page and try again.');
      return;
    }
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.style.display = 'none';
    input.onchange = function() {
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = async function() {
        try {
          var payload = JSON.parse(reader.result);
          await window.NotesEngine.importAll(payload, { mode: 'merge' });
          alert('Import complete.');
        } catch(e) {
          alert('Import failed: ' + (e && e.message ? e.message : e));
        }
      };
      reader.readAsText(file);
    };
    document.body.appendChild(input);
    input.click();
    setTimeout(function() { try { document.body.removeChild(input); } catch(e) {} }, 0);
  }

  // ── Offline Download (per volume) ──
  var OFFLINE_META_KEY = 'sw-offline-volumes-v1';
  function _loadOfflineMeta() {
    try { return JSON.parse(localStorage.getItem(OFFLINE_META_KEY) || '{}') || {}; } catch(e) { return {}; }
  }
  function _saveOfflineMeta(meta) {
    try { localStorage.setItem(OFFLINE_META_KEY, JSON.stringify(meta || {})); } catch(e) {}
  }
  /* THE VOLUME'S OWN VOICE AND POINTING. A saved volume was verse files and
     English chunks only, and read-aloud's phrasing rode along by accident:
     the service worker precached all five <vol>_phrase_breaks.js tables at
     install, so every reader carried every volume's phrasing whether or not
     they saved anything. That precache is gone — the right table now arrives
     with the page, and belongs in the saved set of the volume it phrases.
     <vol>_stress.js is the same kind of thing for the Transliterate view and
     had the same gap. read_aloud.js is small and makes the volume answer for
     itself across a deploy, when the shell cache is thrown away.
     Read aloud still SPEAKS without the table — phrases() falls through to
     the connective rules — but it speaks the OT without the te'amim and the
     Book of Mormon without the printed English's commas. */
  function READ_ALOUD_ASSETS(vk) {
    if (vk === 'bom') return ['bom/bom_phrase_breaks.js', 'bom/stress.js', 'imperatives.js', 'read_aloud.js'];
    return [vk + '_phrase_breaks.js', vk + '_stress.js', 'imperatives.js', 'read_aloud.js'];
  }

  function _offlineAssetsForCurrentVolume() {
    if (!_config || !_config.volume) return [];
    var vk = _config.volume;
    // The five shared readers fetch books through reader_core.js's
    // VolumeLoader, so the page's manifest says which files exist: the
    // offline set is derived from it — every verse file and the Dual-view
    // English chunk beside it — never typed out here.
    var man = window.READER_VERSE_MANIFEST;
    if (man && man.files && /^(ot|nt|dc|pgp|jst)$/.test(vk)) {
      var list = [vk + '.html', vk + '_verses/manifest.js'].concat(READ_ALOUD_ASSETS(vk));
      if (vk === 'dc') list.push('dc_verses/dc_chron.js');   // a table the page loads statically
      man.files.forEach(function(f) { list.push(vk + '_verses/' + f); });
      (man.english || []).forEach(function(f) { list.push(vk + '_english/' + f); });
      return list;
    }
    /* The Book of Mormon's set comes from bom_book_loader.js's own BOOK_RULES
       (bomOfflineAssets), for the same reason the five above come from the
       manifest: a hand-typed copy goes stale, and this one had — asking for
       official_verses.js and crossrefs.js, which nothing fetches any more,
       while missing every per-book English and cross-reference chunk that
       replaced them. */
    if (vk === 'bom') {
      var books = (typeof window.bomOfflineAssets === 'function') ? window.bomOfflineAssets() : [];
      return ['bom/bom.html'].concat(READ_ALOUD_ASSETS(vk)).concat([
        'roots_glossary.js', 'bom/chapter_headings.js', 'bom/chapter_headings_heb.js',
        'bom/scripture_verses.js', 'bom/topical_guide.js'
      ]).concat(books);
    }
    return [];
  }
  function _postToSW(msg) {
    return new Promise(function(resolve) {
      if (!navigator.serviceWorker) return resolve({ error: 1 });
      var done = false;
      function handler(e) {
        if (done) return;
        var d = e.data || {};
        if (d.type === 'offline:done') {
          done = true;
          navigator.serviceWorker.removeEventListener('message', handler);
          resolve(d);
        }
      }
      navigator.serviceWorker.addEventListener('message', handler);
      var sw = navigator.serviceWorker.controller;
      if (!sw) {
        navigator.serviceWorker.removeEventListener('message', handler);
        return resolve({ error: 1, noController: 1 });
      }
      sw.postMessage(msg);
    });
  }
  function offlineDownloadCurrentVolume() {
    var assets = _offlineAssetsForCurrentVolume();
    if (!assets.length) return;
    var btn = document.getElementById('xref-offline-dl');
    if (btn) { btn.disabled = true; btn.textContent = T('Downloading…'); }
    _postToSW({ type: 'offline:download', assets: assets }).then(function(r) {
      var meta = _loadOfflineMeta();
      meta[_config.volume] = { ts: Date.now(), count: assets.length };
      _saveOfflineMeta(meta);
      if (btn) { btn.disabled = false; btn.textContent = T('Download'); }
      renderOfflineStatus();
      if (r && r.noController) alert(T('Offline download queued. Please refresh once to enable it.'));
    });
  }
  function offlineRemoveCurrentVolume() {
    var assets = _offlineAssetsForCurrentVolume();
    if (!assets.length) return;
    var btn = document.getElementById('xref-offline-rm');
    if (btn) { btn.disabled = true; btn.textContent = T('Removing…'); }
    _postToSW({ type: 'offline:remove', assets: assets }).then(function() {
      var meta = _loadOfflineMeta();
      delete meta[_config.volume];
      _saveOfflineMeta(meta);
      if (btn) { btn.disabled = false; btn.textContent = T('Remove'); }
      renderOfflineStatus();
    });
  }
  function renderOfflineStatus() {
    if (!_config || !_config.volume) return;
    var el = document.getElementById('xref-offline-status');
    if (!el) return;
    var meta = _loadOfflineMeta();
    var m = meta[_config.volume];
    if (!m) el.textContent = T('Not downloaded.');
    else el.textContent = T('Downloaded ({0} files).', m.count || '?');
  }

  /** Wire Study panel buttons (learn / notes migration / bookmarks / backup / offline) — lives in page HTML (#xref-pane-*) */
  function mountStudyToolsIntoXrefPanel() {
    if (!document.getElementById('xref-pane-more')) return;
    function dictHref() {
      var p = (window.location && window.location.pathname) ? (window.swPagePath ? swPagePath() : window.location.pathname) : '';
      return (p.indexOf('/bom/') >= 0 || /\\bom\\/.test(p)) ? '../dictionary.html' : 'dictionary.html';
    }
    /* The dictionary and the vocabulary path are built over the whole shelf,
       so an edition (SW_EDITION: the Hebrew Bible app) ships neither page,
       and the buttons go with them. */
    if (window.SW_EDITION) {
      ['xref-sp-dict', 'xref-sp-vocab'].forEach(function (id) { var b = document.getElementById(id); if (b) b.remove(); });
    }
    var ld = document.getElementById('xref-sp-dict');
    if (ld) ld.onclick = function() { window.location.href = dictHref(); };

    /* The vocabulary path sits beside the dictionary: the dictionary answers
       "what does this word mean", this answers "which word should I learn
       next". Same ../ rule — bom.html is a directory down from both. */
    var lv = document.getElementById('xref-sp-vocab');
    if (lv) lv.onclick = function() {
      var p = (window.location && window.location.pathname) ? (window.swPagePath ? swPagePath() : window.location.pathname) : '';
      var href = (p.indexOf('/bom/') >= 0 || /\\bom\\/.test(p)) ? '../vocabulary.html' : 'vocabulary.html';
      try { if (window.NavEngineMarkReturn) NavEngineMarkReturn(href); } catch (e) {}
      window.location.href = href;
    };

    var ex = document.getElementById('xref-ne-export');
    var im = document.getElementById('xref-ne-import');
    if (ex) ex.onclick = exportNotes;
    if (im) im.onclick = importNotesPrompt;

    var bmAdd = document.getElementById('xref-bm-add');
    var bmClr = document.getElementById('xref-bm-clear');
    if (bmAdd) bmAdd.onclick = addBookmarkCurrent;
    if (bmClr) bmClr.onclick = clearBookmarks;

    var bex = document.getElementById('xref-bk-export');
    var bim = document.getElementById('xref-bk-import');
    if (bex) bex.onclick = exportBackup;
    if (bim) bim.onclick = importBackupPrompt;

    var odl = document.getElementById('xref-offline-dl');
    var orm = document.getElementById('xref-offline-rm');
    if (odl) odl.onclick = offlineDownloadCurrentVolume;
    if (orm) orm.onclick = offlineRemoveCurrentVolume;

    var ann = document.getElementById('xref-open-annotations');
    if (ann) {
      ann.onclick = function() {
        try {
          if (typeof closeXrefPanel === 'function') closeXrefPanel();
        } catch (e) {}
        try {
          if (typeof openAnnotationsPanel === 'function') openAnnotationsPanel();
        } catch (e2) {}
      };
    }
  }

  function scrollNavReadingPositionIntoView() {
    if (!_bookListEl) return;
    var cur = _bookListEl.querySelector('.nav-ch-cell.current');
    if (cur) {
      try { cur.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
      /* the keyboard starts at the chapter being read (a ring shows only to a keyboard: :focus-visible) */
      try { if (_sidebarEl.classList.contains('open')) cur.focus({ preventScroll: true }); } catch (e3) {}
      return;
    }
    var openGrid = _bookListEl.querySelector('.nav-ch-grid.open');
    if (openGrid) {
      try { openGrid.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e2) {}
    }
  }

  // ── Render books for a volume ──
  function renderVolBooks(volKey) {
    var list = document.getElementById('nav-book-list');
    if (!list) return;
    list.innerHTML = '';
    _expandedBook = null;
    _activeVolTab = volKey;

    // Update tab highlight
    var tabs = _sidebarEl.querySelectorAll('.nav-vol-tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('active', tabs[i].getAttribute('data-vol') === volKey);
    }

    var vol = VOLUMES[volKey];
    if (!vol) return;

    // D&C special: show section number grid instead of book list
    if (volKey === 'dc') {
      _focusedBookId = null;
      renderDCSections(list, vol);
      return;
    }

    // Focus mode: show only chapters for one specific book (but keep tabs)
    if (_focusedBookId) {
      var focusRow = document.createElement('div');
      focusRow.className = 'nav-book-row nav-focus-row';
      focusRow.innerHTML = '<span><span class="nb-en">← All books</span></span><span class="nb-heb">הכל</span>';
      focusRow.onclick = function() { _focusedBookId = null; renderVolBooks(volKey); };
      list.appendChild(focusRow);
    }

    vol.divisions.forEach(function(div) {
      if (div.name) {
        var divEl = document.createElement('div');
        divEl.className = 'nav-division';
        divEl.textContent = div.name;
        if (!_focusedBookId) list.appendChild(divEl);
      }
      div.books.forEach(function(book) {
        if (_focusedBookId && book.id !== _focusedBookId) return;
        // Book row
        var row = document.createElement('div');
        row.className = 'nav-book-row' + (book.ch === 1 ? ' single-ch' : '');
        var leftSpan = document.createElement('span');
        leftSpan.innerHTML = (book.ch > 1 ? '<span class="nb-arrow">\u25B8</span>' : '') +
          '<span class="nb-name"><span class="nb-en">' + book.en + '</span>' +
          (book.ch > 1 ? '<span class="nb-ch"> \u00B7 ' + book.ch + '</span>' : '') + '</span>';
        var rightSpan = document.createElement('span');
        rightSpan.className = 'nb-heb';
        rightSpan.textContent = book.heb;
        row.appendChild(leftSpan);
        row.appendChild(rightSpan);

        if (book.ch === 1) {
          // Single chapter — click navigates directly
          // Front matter pages use prefix as-is; regular chapters append '1'
          row.onclick = (function(b) { var cid = b.isFront ? b.prefix : b.prefix + '1'; return function() { navigateToChapter(volKey, cid, b); }; })(book);
        } else {
          // Multi-chapter — click expands grid
          row.onclick = (function(b, r) { return function() { toggleBookGrid(volKey, b, r); }; })(book, row);
        }
        list.appendChild(row);

        // Chapter grid (hidden)
        if (book.ch > 1) {
          var grid = document.createElement('div');
          grid.className = 'nav-ch-grid' + (_focusedBookId ? ' open' : '');
          grid.setAttribute('data-book', book.id);
          for (var c = 1; c <= book.ch; c++) {
            var cell = document.createElement('div');
            cell.className = 'nav-ch-cell';
            var chId = book.prefix + c;
            if (volKey === _config.volume && chId === _config.currentChapter) {
              cell.classList.add('current');
            }
            var chHeb = JST_CHAPTER_REF_HEB[chId] || toHebNum(c);
            var chNumTxt = JST_CHAPTER_REF[chId] || c;
            cell.innerHTML = '<span class="ch-heb">' + chHeb + '</span><span class="ch-num">' + chNumTxt + '</span>';
            cell.onclick = (function(vid, cid, b) { return function(e) { e.stopPropagation(); navigateToChapter(vid, cid, b); }; })(volKey, chId, book);
            grid.appendChild(cell);
          }
          list.appendChild(grid);
        }
      });
    });

    // Auto-expand current book if on this volume
    if (!_focusedBookId && volKey === _config.volume && _config.currentChapter) {
      autoExpandCurrentBook();
    }
  }

  function focusBook(volKey, bookId) {
    _focusedBookId = bookId || null;
    setViewMode('books');
    renderVolBooks(volKey);
    setTimeout(function() {
      var grid = _sidebarEl ? _sidebarEl.querySelector('.nav-ch-grid[data-book="' + bookId + '"]') : null;
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  // ── D&C special rendering (section grid) ──
  function renderDCSections(list, vol) {
    // Front Matter
    var frontDiv = document.createElement('div');
    frontDiv.className = 'nav-division';
    frontDiv.textContent = '\u05D4\u05E7\u05D3\u05DE\u05D5\u05EA \u00B7 Front Matter';
    list.appendChild(frontDiv);

    var introRow = document.createElement('div');
    introRow.className = 'nav-book-row single-ch';
    introRow.innerHTML = '<span><span class="nb-en">Introduction</span></span><span class="nb-heb">\u05DE\u05D1\u05D5\u05D0</span>';
    if ('dc' === _config.volume && 'dc-intro' === _config.currentChapter) introRow.style.background = 'color-mix(in srgb, var(--here) 15%, transparent)';
    introRow.onclick = function() { navigateToChapter('dc', 'dc-intro'); };
    list.appendChild(introRow);

    var chronRow = document.createElement('div');
    chronRow.className = 'nav-book-row single-ch';
    chronRow.innerHTML = '<span><span class="nb-en">Chronological Order</span></span><span class="nb-heb">\u05E1\u05D3\u05E8 \u05DB\u05E8\u05D5\u05E0\u05D5\u05DC\u05D5\u05D2\u05D9</span>';
    if ('dc' === _config.volume && 'dc-chron' === _config.currentChapter) chronRow.style.background = 'color-mix(in srgb, var(--here) 15%, transparent)';
    chronRow.onclick = function() { navigateToChapter('dc', 'dc-chron'); };
    list.appendChild(chronRow);

    // Sections
    var secDiv = document.createElement('div');
    secDiv.className = 'nav-division';
    secDiv.textContent = '\u05E1\u05E2\u05D9\u05E4\u05D9\u05DD \u00B7 Sections';
    list.appendChild(secDiv);

    var grid = document.createElement('div');
    grid.className = 'nav-ch-grid open';
    grid.style.gridTemplateColumns = 'repeat(7, 1fr)';
    for (var i = 1; i <= 138; i++) {
      var cell = document.createElement('div');
      cell.className = 'nav-ch-cell';
      var chId = 'dc' + i + '-ch1';
      if ('dc' === _config.volume && chId === _config.currentChapter) cell.classList.add('current');
      cell.innerHTML = '<span class="ch-heb">' + toHebNum(i) + '</span><span class="ch-num">' + i + '</span>';
      cell.onclick = (function(cid) { return function() { navigateToChapter('dc', cid); }; })(chId);
      grid.appendChild(cell);
    }
    list.appendChild(grid);

    // Official Declarations
    var odDiv = document.createElement('div');
    odDiv.className = 'nav-division';
    odDiv.textContent = '\u05D4\u05DB\u05E8\u05D6\u05D5\u05EA \u00B7 Official Declarations';
    list.appendChild(odDiv);

    ['od1','od2'].forEach(function(od, idx) {
      var row = document.createElement('div');
      row.className = 'nav-book-row single-ch';
      var chId = od + '-ch1';
      row.innerHTML = '<span><span class="nb-en">Official Declaration ' + (idx+1) + '</span></span><span class="nb-heb">\u05D4\u05DB\u05E8\u05D6\u05D4 ' + toHebNum(idx+1) + '</span>';
      if ('dc' === _config.volume && chId === _config.currentChapter) row.style.background = 'color-mix(in srgb, var(--here) 15%, transparent)';
      row.onclick = (function(cid) { return function() { navigateToChapter('dc', cid); }; })(chId);
      list.appendChild(row);
    });
  }

  // ── Toggle book chapter grid ──
  function toggleBookGrid(volKey, book, rowEl) {
    var grid = _sidebarEl.querySelector('.nav-ch-grid[data-book="' + book.id + '"]');
    if (!grid) return;
    var isOpen = grid.classList.contains('open');
    // Close all grids first
    var allGrids = _sidebarEl.querySelectorAll('.nav-ch-grid');
    var allRows = _sidebarEl.querySelectorAll('.nav-book-row');
    for (var i = 0; i < allGrids.length; i++) allGrids[i].classList.remove('open');
    for (var i = 0; i < allRows.length; i++) allRows[i].classList.remove('expanded');
    if (!isOpen) {
      grid.classList.add('open');
      rowEl.classList.add('expanded');
      _expandedBook = book.id;
      // Scroll grid into view
      setTimeout(function() { grid.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 50);
    } else {
      _expandedBook = null;
    }
  }

  // ── Auto-expand the book containing current chapter ──
  function autoExpandCurrentBook() {
    if (!_config.currentChapter) return;
    var vol = VOLUMES[_config.volume];
    if (!vol) return;
    for (var d = 0; d < vol.divisions.length; d++) {
      var books = vol.divisions[d].books;
      for (var b = 0; b < books.length; b++) {
        if (_config.currentChapter.indexOf(books[b].prefix) === 0) {
          var grid = _sidebarEl.querySelector('.nav-ch-grid[data-book="' + books[b].id + '"]');
          var row = grid ? grid.previousElementSibling : null;
          if (grid && row) {
            grid.classList.add('open');
            row.classList.add('expanded');
            _expandedBook = books[b].id;
            setTimeout(function() {
              var cur = grid.querySelector('.current');
              if (cur) cur.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
          }
          return;
        }
      }
    }
  }

  // ── Navigate to a chapter ──
  function navigateToChapter(volKey, chapterId, book, verseNum) {
    closeSidebar();
    // Save reading position
    saveReadingPosition(volKey, chapterId, book);

    // the verse as the pages read it: ":5" in the Book of Mormon, "&v=5" in the others ("-v5" opened the volume's
    // contents page instead of the chapter, 2026-12-15)
    var verseSuffix = (verseNum && verseNum > 0) ? (volKey === 'bom' ? ':' : '&v=') + verseNum : '';

    /* MARK THE RETURN POINT. Every jump that comes through here is a jump AWAY
       from something the reader was in the middle of — a book picked out of the
       drawer, a chapter cell, a search result, the D&C's intro or chronology.
       Only the study references and the JST marks used to mark it, so the
       banner never appeared for any of these; worse, the navTo wrapper below
       CLEARS the stored point on any navigation it has not armed, so jumping a
       book actively destroyed a return point you already had.

       Sequential reading does not reach this function — the ← → chapter arrows
       go through goPrev/goNext — so reading on never raises the banner.
       markReturnPoint() ignores the call when there is nothing to return to
       (the landing page, or no current chapter). */
    if (!(_config && _config.currentChapter === chapterId && volKey === _config.volume)) {
      try {
        var _destHash = buildHash(volKey, chapterId);
        var _destHref = (volKey === (_config && _config.volume) && !(_config && _config.hub))
          ? '#' + _destHash
          : ((_config && _config.basePath || '') + (VOLUMES[volKey] ? VOLUMES[volKey].page : '') + (_destHash ? '#' + _destHash : ''));
        markReturnPoint(_destHref);
      } catch (eMR) {}
    }

    // Home hub (index.html): always load the target volume page
    if (_config && _config.hub) {
      var volHub = VOLUMES[volKey];
      if (!volHub) return;
      var urlHub = (_config.basePath || '') + volHub.page;
      var hashHub = buildHash(volKey, chapterId);
      window.location.href = urlHub + (hashHub ? '#' + hashHub + verseSuffix : '');
      return;
    }

    if (volKey === _config.volume) {
      // Same volume — use page's navTo
      _config.currentChapter = chapterId;
      try {
        if (_config.onNavigate) _config.onNavigate(chapterId, verseNum || 0);
      } catch(e) {
        console.error('NavEngine: navigation error for', chapterId, e);
      }
      updateBreadcrumb();
    } else {
      // Cross-volume — navigate to other page
      var vol = VOLUMES[volKey];
      if (!vol) return;
      var url = _config.basePath + vol.page;
      // Build hash from chapterId
      var hash = buildHash(volKey, chapterId);
      window.location.href = url + (hash ? '#' + hash + verseSuffix : '');
    }
  }

  // ── Build URL hash from chapter ID ──
  /* THE BOM'S URL HASH IS NOT ITS CHAPTER ID. '#alma-32' in the address bar is
     the panel 'al-ch32' in the DOM, and 1 Nephi's chapters are the bare 'ch1'…
     'ch22'. Every other volume is 1:1. Both directions are needed and both were
     not: a href had to be BUILT with the hash (or the BOM opened on nothing),
     and READ BACK into a chapter id (or goToVerse, the landing record and the
     chapter-exists probe were all handed a name no element has). */
  var BOM_HASHES = {
    'ch': '1-nephi-', '2n-ch': '2-nephi-', 'jc-ch': 'jacob-',
    'en-ch': 'enos-', 'jr-ch': 'jarom-', 'om-ch': 'omni-',
    'wm-ch': 'words-of-mormon-', 'mo-ch': 'mosiah-', 'al-ch': 'alma-',
    'he-ch': 'helaman-', '3n-ch': '3-nephi-', '4n-ch': '4-nephi-',
    'mm-ch': 'mormon-', 'et-ch': 'ether-', 'mr-ch': 'moroni-'
  };
  /* Longest prefix first in BOTH tables. 'ch' is a prefix of nothing else here,
     but '1-nephi-' and '2-nephi-'/'3-nephi-'/'4-nephi-' are close enough that
     an unsorted scan is a bug waiting to happen. */
  function _longestFirst(obj) {
    return Object.keys(obj).sort(function (a, b) { return b.length - a.length; });
  }
  function buildHash(volKey, chapterId) {
    chapterId = String(chapterId || '');
    if (volKey !== 'bom' || chapterId.indexOf('-colophon') > 0) return chapterId;
    var keys = _longestFirst(BOM_HASHES);
    for (var i = 0; i < keys.length; i++) {
      if (chapterId.indexOf(keys[i]) === 0) return BOM_HASHES[keys[i]] + chapterId.slice(keys[i].length);
    }
    return chapterId;
  }
  var _BOM_IDS = null;
  /* Exposed: reader_surface.js's handleHash resolves a friendly hash through
     this rather than keeping its own book-name table. The BOM's #alma-32 is
     the only volume that needs translating; every other volume's hash IS its
     chapter id, and this returns it unchanged. */
  window.NavEngineParseHash = function (volKey, hash) { return parseHash(volKey, hash); };
  /* A landing tile, and the Start / Continue button, is a real link: href is
     the chapter's hash, so Tab reaches it, Enter opens it, and Cmd-click or a
     middle click opens the chapter in a new tab. A plain click stays in the
     page through navTo, exactly as the old <div onclick> did. (2026-10-28,
     the web interface guidelines review: the tiles could not be reached
     from a keyboard at all.) It lives here, not in reader_core.js, because
     all six volumes load this file and the Book of Mormon does not load that one. */
  window.landingGo = function (e, id) {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0)) return true;
    if (typeof window.navTo === 'function') window.navTo(id);
    return false;
  };
  /* ...and the other way: a chapter id to the hash a link should carry (the
     landing tiles are links, so the Book of Mormon's read #alma-32). */
  window.NavEngineBuildHash = function (volKey, chapterId) { return buildHash(volKey, chapterId); };
  function parseHash(volKey, hash) {
    hash = String(hash || '');
    if (volKey !== 'bom' || hash.indexOf('-colophon') > 0) return hash;
    if (!_BOM_IDS) {
      _BOM_IDS = {};
      for (var k in BOM_HASHES) _BOM_IDS[BOM_HASHES[k]] = k;
    }
    var keys = _longestFirst(_BOM_IDS);
    for (var i = 0; i < keys.length; i++) {
      if (hash.indexOf(keys[i]) === 0) return _BOM_IDS[keys[i]] + hash.slice(keys[i].length);
    }
    return hash;
  }

  // ── Switch volume tab ──
  function switchVolTab(volKey) {
    _focusedBookId = null;
    renderVolBooks(volKey);
  }

  // ── Open / Close ──
  function openSidebar() {
    if (!_sidebarEl) return;
    // Close any conflicting page panels/overlays that might block the sidebar
    var panelOverlay = document.getElementById('panel-overlay');
    if (panelOverlay) panelOverlay.classList.remove('open');
    var glossary = document.getElementById('glossary-panel');
    if (glossary) glossary.classList.remove('open');
    var annotations = document.getElementById('annotations-panel');
    if (annotations) annotations.classList.remove('open');
    if (!_sidebarEl.classList.contains('open')) _openedFrom = document.activeElement;   /* focus goes back there when it closes */
    _sidebarEl.classList.add('open');
    _overlayEl.classList.add('open');
    document.body.style.overflow = 'hidden';
    var inReader = _config && _config.volume &&
      _config.currentChapter && _config.currentChapter !== 'landing';
    if (inReader) {
      setViewMode('books');
      switchVolTab(_config.volume);
      setTimeout(scrollNavReadingPositionIntoView, 200);
    } else {
      setViewMode('library');
      setTimeout(function() {
        try { _searchInput.focus(); } catch (e) {}
      }, 250);
    }
  }

  var _openedFrom = null;
  function closeSidebar() {
    if (!_sidebarEl) return;
    var hadFocus = _sidebarEl.contains(document.activeElement);
    if (hadFocus && _openedFrom && _openedFrom.focus && document.contains(_openedFrom)) { try { _openedFrom.focus({ preventScroll: true }); } catch (e) {} }
    _openedFrom = null;
    _sidebarEl.classList.remove('open');
    _overlayEl.classList.remove('open');
    document.body.style.overflow = '';
    _searchInput.value = '';
    _searchResults.classList.remove('open');
    _searchResults.innerHTML = '';
    _searchIdx = -1;
  }

  function toggleSidebar() {
    if (_sidebarEl && _sidebarEl.classList.contains('open')) closeSidebar();
    else openSidebar();
  }

  /** Open sidebar and focus the jump search field ( / and Ctrl+K ) */
  function openSidebarAndFocusSearch() {
    if (!_sidebarEl) return;
    var wasOpen = _sidebarEl.classList.contains('open');
    if (!wasOpen) openSidebar();
    setTimeout(function() {
      try {
        if (_searchInput) {
          _searchInput.focus();
          _searchInput.select();
        }
      } catch (e) {}
    }, wasOpen ? 0 : 220);
  }

  function isTypingFocusTarget(el) {
    if (!el || !el.tagName) return false;
    var t = el.tagName.toUpperCase();
    if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return true;
    try {
      if (el.isContentEditable) return true;
    } catch (e) {}
    return false;
  }

  // ── Search input handler ──
  function onSearchInput() {
    var q = _searchInput.value.trim();
    if (q.length < 1) {
      _searchResults.classList.remove('open');
      _searchResults.innerHTML = '';
      _searchIdx = -1;
      return;
    }
    var results = searchBooks(q);
    _searchResults.innerHTML = '';
    _searchIdx = -1;
    if (results.length === 0) {
      appendVerseHits(q);                       // words can still match the text
      if (!_searchResults.children.length) { _searchResults.classList.remove('open'); return; }
      _searchResults.classList.add('open');
      return;
    }
    results.forEach(function(r, idx) {
      var div = document.createElement('div');
      div.className = 'nav-search-result';
      var label = r.label;   // (searchBooks names the hit: the chapter only where the book has it)
      div.innerHTML = '<span><span class="sr-name">' + label + '</span><span class="sr-vol"> ' + r.entry.volName + '</span></span><span class="sr-heb">' + r.entry.heb + '</span>';
      div.onclick = function() { executeSearchResult(r); };
      _searchResults.appendChild(div);
    });
    appendVerseHits(q);
    _searchResults.classList.add('open');
  }

  /** Word search over the verse text, beneath the book/chapter matches.
   *  Hebrew matches with or without nikkud; English matches the gloss and the
   *  translation column. Only a reader page has verse data loaded. */
  function appendVerseHits(q) {
    if (!window.SWSearch || !q || q.length < 2) return;
    var hits = [];
    try { hits = window.SWSearch.find(q, 12) || []; } catch (e) { return; }
    // No hits is the case that most needs widening, not the case to bail on:
    // "creation" finds nothing in Genesis and plenty in the rest of the OT.
    if (!hits.length) { widenSearchToWholeVolume(q); return; }
    var head = document.createElement('div');
    head.className = 'nav-search-section';
    head.textContent = T('In the text');
    head.style.cssText = 'padding:6px 14px;font-size:0.72em;letter-spacing:0.08em;' +
      'text-transform:uppercase;opacity:0.6;border-top:1px solid color-mix(in srgb, var(--here) 25%, transparent);margin-top:4px;';
    _searchResults.appendChild(head);
    hits.forEach(function (hit) {
      var div = document.createElement('div');
      div.className = 'nav-search-result';
      var snip = '';
      try { snip = window.SWSearch.snippet(hit, q, 76); } catch (e) {}
      // the snippet is Hebrew or English depending on the query — set the
      // direction to match, or English reads back to front in an RTL drawer
      var rtl = window.SWSearch.hasHebrew(snip);
      div.innerHTML = '<span style="display:block;"><span class="sr-name" style="display:block;direction:ltr;text-align:left;">' +
        escapeHtml(hit.ref) + '</span>' +
        '<span class="sr-vol" style="display:block;opacity:0.72;font-size:0.85em;line-height:1.45;' +
        'direction:' + (rtl ? 'rtl' : 'ltr') + ';text-align:' + (rtl ? 'right' : 'left') + ';">' +
        escapeHtml(snip) + '</span></span>';
      div.onclick = function () {
        closeDrawer();
        try { window.SWSearch.goTo(hit); } catch (e) {}
      };
      _searchResults.appendChild(div);
    });
    widenSearchToWholeVolume(q);
  }

  /* The volumes load a book at a time, so the search index only ever held the
     books already opened — a fresh Old Testament page searches Genesis and
     nothing else, 1,533 verses out of 23,204. Reporting "nothing" for a word
     that is sitting in Isaiah is worse than being slow, because the reader
     believes the answer.

     verse_search.js has carried preload() for exactly this since it was
     written, and no reader page ever called it: bom.html's own search page
     did, the shared drawer every volume actually uses did not. So the whole
     volume comes in on the first word search, and the query re-runs over it.
     Hits already on screen stay put while that happens. */
  function widenSearchToWholeVolume(q) {
    if (!window.SWSearch || typeof SWSearch.needsPreload !== 'function') return;
    if (!SWSearch.needsPreload()) return;
    var note = document.createElement('div');
    note.className = 'nav-search-section nav-search-widening';
    note.textContent = 'מחפש בשאר הספרים… · searching the rest of the volume…';
    note.style.cssText = 'padding:6px 14px;font-size:0.72em;letter-spacing:0.06em;opacity:0.6;' +
      'border-top:1px solid color-mix(in srgb, var(--here) 25%, transparent);margin-top:4px;';
    _searchResults.appendChild(note);
    _searchResults.classList.add('open');
    try {
      SWSearch.preload(function () {
        // Re-run against whatever is in the box now, not the query that
        // started the load — preload() drops the callback of any call made
        // while it was already running, so the first one has to be the one
        // that repaints, and by then the reader may have typed on.
        if (_searchInput && _searchInput.value.trim().length >= 2) onSearchInput();
      });
    } catch (e) {}
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function onSearchKeydown(e) {
    var items = _searchResults.querySelectorAll('.nav-search-result');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      _searchIdx = Math.min(_searchIdx + 1, items.length - 1);
      updateSearchHighlight(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      _searchIdx = Math.max(_searchIdx - 1, 0);
      updateSearchHighlight(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (_searchIdx >= 0 && items[_searchIdx]) {
        items[_searchIdx].click();
      } else if (items.length > 0) {
        items[0].click();
      }
    } else if (e.key === 'Escape') {
      closeSidebar();
    }
  }

  function updateSearchHighlight(items) {
    for (var i = 0; i < items.length; i++) {
      items[i].classList.toggle('active', i === _searchIdx);
    }
  }

  function executeSearchResult(r) {
    // If user typed a chapter number (or the hit is a section), jump there. Otherwise focus the book’s chapters.
    if (r.chId) {                                  // (the chapter's id is searchBooks' to give: THE CHAPTER A SEARCH HIT OPENS)
      navigateToChapter(r.entry.vol, r.chId, null, r.verseNum || 0);
      return;
    }
    // Focus the selected book so only its chapter grid shows.
    _searchInput.value = '';
    _searchResults.classList.remove('open');
    _searchResults.innerHTML = '';
    _searchIdx = -1;
    focusBook(r.entry.vol, r.entry.id);
  }

  function syncHeaderChromeLayout() {
    try {
      if (typeof window.swSyncChromeLayout === 'function') window.swSyncChromeLayout();
    } catch (e) {}
    setTimeout(syncReaderPageChromePadding, 0);
  }

  function isSameReadingPlace(last) {
    if (!last || !last.path) return true;
    try {
      var a = new URL(last.path, window.location.origin);
      var b = new URL(window.swPlace ? swPlace() : window.location.pathname + window.location.hash, window.location.origin);
      return a.pathname === b.pathname && a.hash === b.hash;
    } catch (e) {
      return String(last.path) === String(window.swPlace ? swPlace() : window.location.pathname + window.location.hash);
    }
  }

  function ensureContinueReadingChip() {
    /* Continue reading is on index.html only — not in the site header */
  }

  // ── Breadcrumb ──
  // The breadcrumb bar was DELETED (user ruling 2026-08-29): the footer
  // chapter control carries the location. This function now only keeps the
  // footer label in sync — every old call site still works.
  function updateBreadcrumb() {
    if (!_config.currentChapter || _config.currentChapter === 'landing') {
      syncChapterCenterBtn('');
      syncHeaderChromeLayout();
      return;
    }
    var bookInfo = findBook(_config.volume, _config.currentChapter);
    if (!bookInfo) {
      syncChapterCenterBtn('');
      syncHeaderChromeLayout();
      return;
    }
    syncChapterCenterBtn(dockChapterDisplayLabel(_config.currentChapter));
    syncHeaderChromeLayout();
  }

  function findBook(volKey, chapterId) {
    var vol = VOLUMES[volKey];
    if (!vol) return null;
    var best = null;
    var bestLen = -1;
    for (var d = 0; d < vol.divisions.length; d++) {
      var books = vol.divisions[d].books;
      for (var b = 0; b < books.length; b++) {
        var prefix = books[b].prefix;
        if (chapterId.indexOf(prefix) === 0 && prefix.length > bestLen) {
          best = books[b];
          bestLen = prefix.length;
        }
      }
    }
    return best;
  }


  // ── Site accent theme for the drawer and the right cross-reference panel ──
  // Injected as a late <style> (external-sheet overrides were not reliably
  // applied for these elements); navy var(--chrome) + gold var(--here-chrome) like .sw-top-bar.
  /* _injectAccentTheme() removed 2026-09-03 — its 72 rules moved to
   reader.css. It existed because "external-sheet overrides were not
   reliably applied for these elements", which stopped being true once
   reader.css loaded last with the tokens centralised. A sheet appended
   at runtime outranks every stylesheet, which is what turned each fix
   into a specificity fight. */


  // ── Reading Position Memory ──
  function saveReadingPosition(volKey, chapterId, book) {
    var vol = VOLUMES[volKey];
    if (!vol) return;
    var bookInfo = book || findBook(volKey, chapterId);
    var label = bookInfo ? bookInfo.en : '';
    var chNum = chapterId.replace(bookInfo ? bookInfo.prefix : '', '');
    if (bookInfo && bookInfo.ch > 1) label += ' ' + chNum;
    var hash = buildHash(volKey, chapterId);
    var url = vol.page + (hash ? '#' + hash : '');
    try {
      // Only reuse browser hash when it already matches this chapter (NavEngine.update
      // runs before bom.html updates history, so location.hash is often stale).
      if (_config && volKey === _config.volume && typeof window !== 'undefined' && window.location && (window.swHash ? swHash() : window.location.hash) && (window.swHash ? swHash() : window.location.hash).length > 1) {
        var cur = (window.swHash ? swHash() : window.location.hash).replace(/^#/, '');
        var verseMatch = cur.match(/^(.+):(\d+)$/);
        var curBase = verseMatch ? verseMatch[1] : cur;
        if (hash && curBase === hash) {
          url = vol.page + (window.swHash ? swHash() : window.location.hash);
        }
      }
    } catch (e) {}
    try {
      localStorage.setItem('sw-last-read', JSON.stringify({
        volume: volKey, chapter: chapterId, label: label,
        heb: bookInfo ? bookInfo.heb : '', path: url, timestamp: Date.now()
      }));
    } catch(e) {}
    // Per-volume bookmark (feeds the hub's six Continue-reading links).
    // Keep the finer verse position when re-saving the same chapter.
    // A landing / front-matter update carries no book — never let it
    // overwrite a real saved position with an empty record.
    if (!bookInfo) return;
    try {
      var pvKey = 'sw-last-read-' + volKey;
      var prev = null;
      try { prev = JSON.parse(localStorage.getItem(pvKey)); } catch(e2) { prev = null; }
      var rec = {
        volume: volKey, chapter: chapterId, label: label,
        heb: bookInfo ? bookInfo.heb : '', path: url, timestamp: Date.now()
      };
      if (prev && prev.chapter === chapterId && prev.verse) {
        rec.verse = prev.verse;
        rec.vlabel = prev.vlabel;
        if (prev.path) rec.path = prev.path;
      }
      localStorage.setItem(pvKey, JSON.stringify(rec));
    } catch(e) {}
  }

  // ── Verse-level position tracking (refines the per-volume bookmark) ──
  var _vtTimer = null;

  /* Which verse is the reader actually looking at right now?
     Probes the top of the viewport for a .verse[data-verse-key] and checks
     that it belongs to the chapter in hand. Returns 0 when there is no
     honest answer — hub, landing, nothing rendered, or a stale panel whose
     verse belongs to another chapter.

     ONE implementation on purpose. Two callers ask "where am I": the
     per-volume bookmark below, and the Back/Return history stamp in
     reader_ui.js / bom.html. If they ever probed differently, Back and the
     bookmark would disagree about where you were, which is worse than
     either being wrong on its own. */
  /* THE JST'S ID IS A FILE POSITION, NOT A CHAPTER. jstgen-ch2 IS JST Genesis
     9, and the page's own header says so — but a label built by stripping the
     prefix reads "Genesis 2", so the way back named a chapter that does not
     exist while the header above it said 9. jst_refmap.js already holds that
     mapping for references; read it backwards for the label. */
  var _jstLabelBy = null;
  function chapterLabel(volKey, book, chap) {
    if (volKey === 'jst') {
      if (!_jstLabelBy) {
        _jstLabelBy = {};
        var m = window._jstRefMap || {};
        for (var k in m) if (!_jstLabelBy[m[k]]) _jstLabelBy[m[k]] = k;
      }
      if (_jstLabelBy[chap]) return _jstLabelBy[chap];
    }
    var chNum = String(chap).replace(book.prefix, '');
    return book.en + (book.ch > 1 ? ' ' + chNum : '');
  }

  /* The number a verse is printed with. Everywhere but the JST that is its position,
     which is what the verse key and "&v=" hold. A JST panel holds scattered verses,
     so there the printed number has to be read from the verse: the fourth verse of
     jstmatt-ch1 is JST Matthew 3:24. For labels only; navigation stays on the position. */
  function printedVerse(volKey, chap, v) {
    if (volKey !== 'jst' || !v) return v;
    var host = document.getElementById(chap + '-verses');
    var row = host && host.querySelectorAll('.verse[data-verse-key]')[v - 1];
    var num = row && row.querySelector('.verse-num-arabic');
    return (num && parseInt(num.textContent, 10)) || v;
  }

  function currentVerseNum() {
    if (!_config || _config.hub || !_config.volume) return 0;
    var chap = _config.currentChapter;
    if (!chap || chap === 'landing') return 0;
    var book = findBook(_config.volume, chap);
    if (!book) return 0;
    var probe = null;
    var px = Math.max(20, Math.floor(window.innerWidth / 2));
    var pys = [130, Math.floor(window.innerHeight * 0.35)];
    for (var i = 0; i < pys.length && !probe; i++) {
      var el = document.elementFromPoint(px, pys[i]);
      probe = el && el.closest ? el.closest('.verse[data-verse-key]') : null;
    }
    /* GEOMETRY WHEN HIT-TESTING FAILS — and it fails in the two situations
       that matter most.

       At the top of a chapter both probe points land on the chapter heading
       (the title, the Hebrew name, the summary), not on a verse, so this
       returned 0 and the reader had NO verse recorded until they scrolled.
       Jump away before scrolling and the way back offered "Psalms 23" with no
       verse — the reader came back to the top of the chapter instead of where
       they were. And when the word card or the study panel is open it covers
       these points, which is the failure the comment in markReturnPoint
       already describes.

       Neither depends on hit-testing. The verse the reader is looking at is
       the first one whose bottom edge is still below the header line, and at
       the top of a chapter that is verse 1 — which is the true answer, not a
       missing one. */
    if (!probe) {
      var host = document.getElementById('panel-' + chap) || document;
      var rows = host.querySelectorAll('.verse[data-verse-key]');
      var line = pys[0];
      for (var g = 0; g < rows.length; g++) {
        if (rows[g].getBoundingClientRect().bottom > line) { probe = rows[g]; break; }
      }
    }
    if (!probe) return 0;
    var kp = (probe.getAttribute('data-verse-key') || '').split('|');
    var vNum = kp.length === 3 ? parseInt(kp[2], 10) : 0;
    if (!vNum) return 0;
    /* The guard rejects a probe that landed in some OTHER chapter's panel, by
       comparing the key's middle field against the chapter number. That field
       is not always the chapter: in the D&C a section IS the book, every id
       ends "-ch1", and the verse key reads "D&C|20|5" — so 20 was compared
       against 1 and every section lost its verse, which is why the way back
       offered "Section 20" and landed at the top of it. The book table already
       knows the section number; ask it rather than parsing the id. */
    var chNum = chap.replace(book.prefix, '');
    var want = book.secNum ? String(book.secNum) : String(chNum);
    if (kp[1] && String(kp[1]) !== want) return 0;
    return vNum;
  }

  function captureVersePosition() {
    if (!_config || _config.hub || !_config.volume) return;
    var chap = _config.currentChapter;
    if (!chap || chap === 'landing') return;
    var book = findBook(_config.volume, chap);
    if (!book) return;
    var vNum = currentVerseNum();
    if (!vNum) return;
    var chNum = chap.replace(book.prefix, '');
    var label = chapterLabel(_config.volume, book, chap);
    var vol = VOLUMES[_config.volume];
    var hash = buildHash(_config.volume, chap);
    var vSuffix = _config.volume === 'bom' ? ':' + vNum : '&v=' + vNum;
    try {
      localStorage.setItem('sw-last-read-' + _config.volume, JSON.stringify({
        volume: _config.volume, chapter: chap, label: label,
        heb: book.heb, verse: vNum,
        /* A BOOK WHOSE NAME ALREADY CARRIES ITS NUMBER TAKES NO CHAPTER. The D&C's
           sections are books of one chapter each, so this read "Section 6 1:16"
           on the landing card where the reference is Section 6:16; "OD 1" and the
           facsimiles had it too. Enos and Jarom still want their 1 — Enos 1:5 is
           the citation — so the test is a trailing digit, not a single chapter.
           chapterLabel() above drops the number from every one-chapter book, which
           is right for a heading and wrong for a verse reference; hence the two. */
        vlabel: _config.volume === 'jst' ? label + ':' + printedVerse('jst', chap, vNum)
                : book.en + (book.ch === 1 && /\d$/.test(book.en) ? ''
                          : ' ' + (book.ch > 1 ? chNum : '1')) + ':' + vNum,
        path: vol.page + (hash ? '#' + hash + vSuffix : ''),
        timestamp: Date.now()
      }));
    } catch(e) {}
    try { updateContinueButton(); } catch (e) {}
  }
  /* Leaving the page ENTIRELY — a cross-reference into another volume, the
     hub, a volume switch from the drawer — must not cost the reader their
     place either. The readers' navTo history stamp only covers movement
     within one page, so on the way out we write the same verse into the
     entry being left; Back then reopens this page at the verse instead of
     the top of the chapter. Same probe, same rule, one more exit.
     The existing hash grammar is preserved rather than rebuilt — BOM
     deep-links a verse as ":5", the siblings as "&v=5". */
  function stampVerseOnCurrentEntry() {
    try {
      var vNum = currentVerseNum();
      if (!vNum) return;
      if (window.SWRoute && SWRoute.mode === 'path') { SWRoute.stampVerse(vNum); return; }   // the website: the verse rides in the entry's state
      var hash = String(window.location.hash || '').replace(/^#/, '');
      if (!hash) return;
      hash = hash.replace(/(?:&v=|:)\d+$/, '');
      var suffix = (_config && _config.volume === 'bom') ? ':' + vNum : '&v=' + vNum;
      history.replaceState(null, '', '#' + hash + suffix);
    } catch (e) {}
  }

  /* CONTINUE READING — the landing's primary button, for every volume.

     It existed only in bom.html, on its own `bom-farthest-chapter` key, and it
     showed the FARTHEST chapter reached rather than where the reader actually
     was: "Continue Reading — Moroni 8" with no verse, after a session spent in
     Alma. The five sibling volumes had no continue button at all.

     captureVersePosition already writes everything needed, on scroll, for all
     six volumes: chapter, verse, a "Moroni 8:5" label and a path deep-linked
     to the verse. So this reads that one bookmark instead of a second store,
     and the button lands the reader on the verse they left. */
  function lastRead() {
    if (!_config || !_config.volume) return null;
    try {
      var d = JSON.parse(localStorage.getItem('sw-last-read-' + _config.volume) || 'null');
      return (d && d.chapter) ? d : null;
    } catch (e) { return null; }
  }

  function updateContinueButton() {
    var btn = document.getElementById('start-reading-btn');
    if (!btn || !_config || !_config.volume) return;
    var d = lastRead();
    if (!d) return;                       // no progress yet: leave "Start reading"
    var where = d.vlabel || d.label || '';
    if (!where) return;
    /* The button is the site's one primary button (reader.css): a verb and a
       place, the same two spans the home page's button has. */
    var verb = btn.querySelector('.ls-verb'), ref = btn.querySelector('.ls-ref');
    if (verb && ref) { verb.textContent = T('Continue reading'); ref.textContent = REF(where); }
    else btn.textContent = T('Continue reading') + ': ' + REF(where);
    /* the button is a link now (nav_engine.js landingGo): it points at the
       chapter, so Cmd-click opens it in a new tab, and a plain click goes to
       the verse without the browser following the href as well */
    if (btn.tagName === 'A') btn.setAttribute('href', '#' + buildHash(_config.volume, d.chapter));
    btn.onclick = function (e) {
      if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return true;
      if (e) { e.stopPropagation(); e.preventDefault(); }
      if (typeof window.navTo !== 'function') return false;
      goToVerse(d.chapter, d.verse);
      return false;
    };
  }
  window.NavEngineUpdateContinue = updateContinueButton;
  window.NavEngineMarkReturn = function (destHref) { markReturnPoint(destHref); };
  window.NavEngineShowReturn = function () { showReturnBanner(); };
  /* ONE book table, ONE href builder. crossrefs_engine kept a second copy of
     the book list whose hashes were '#genesis-3' and '#dc20' — ids nothing in
     any reader has ever recognised — so every cross-volume reference landed on
     the destination page's default view instead of the chapter, and never on
     the verse. Volume, chapter id, deep-link syntax and basePath are all
     decided here, where the book table actually lives.

     The five names crossrefs uses that this table spells differently, plus the
     D&C, whose "books" are its 138 sections rather than one book of 138
     chapters — so its chapter number selects the BOOK, and the chapter id is
     always that section's first (and only) chapter. */
  var REF_BOOK_ALIAS = {
    'Song of Solomon': 'Song of Songs',
    'JS-H': 'JS\u2014History', 'JS-M': 'JS\u2014Matthew',
    'A-of-F': 'Articles of Faith'
  };
  var _refBookIndex = null;
  function _refBookLookup(name) {
    if (!_refBookIndex) {
      _refBookIndex = {};
      for (var vk in VOLUMES) {
        if (vk === 'jst') continue;      // JST repeats the OT/NT names; a bare
                                         // "Genesis" is never the JST's Genesis
        var divs = VOLUMES[vk].divisions || [];
        for (var d = 0; d < divs.length; d++) {
          var bs = divs[d].books || [];
          for (var b = 0; b < bs.length; b++) {
            if (!_refBookIndex[bs[b].en]) _refBookIndex[bs[b].en] = { volume: vk, book: bs[b] };
          }
        }
      }
    }
    name = String(name || '').trim();
    return _refBookIndex[REF_BOOK_ALIAS[name] || name] || null;
  }
  /* The href a scripture reference should point at, verse included. Returns a
     bare '#hash' when the reference stays on this page, a full page path when
     it does not — the same two shapes root_scorecard's refHref emits. */
  window.NavEngineRefHref = function (bookEn, chapter, verse) {
    var chNum = parseInt(chapter, 10) || 1;
    var v = parseInt(verse, 10) || 0;
    /* THE JST IS A VOLUME, AND ITS REFERENCES WERE ALL DEAD. Its chapter ids
       are file positions rather than chapter numbers — jstgen-ch2 IS JST
       Genesis 9 — so it cannot go through the book table below like the rest.
       jst_refmap.js carries that mapping (generated from the verse files'
       own headers by tools/build_jst_refmap.js). A reference whose chapter is
       not in the JST resolves to nothing, which is correct: the JST revises
       selected chapters, not whole books. */
    var jstName = String(bookEn || '').match(/^JST\s+(.+)$/);
    if (jstName) {
      var jstId = (window._jstRefMap || {})[jstName[1].trim() + ' ' + chNum];
      if (!jstId) return null;
      /* NO VERSE ON A JST LINK. The JST keys its verses by file position —
         a panel holding JST Genesis 9 emits data-verse-key "Genesis|2|1",
         "Genesis|2|2" — so goToVerse, which matches the real verse number,
         can never find verse 15 there. Emitting "&v=15" would be a promise
         the link cannot keep; the reference lands on its chapter, which the
         JST prints as a short excerpt anyway. */
      var jstDeep = jstId;
      if (!VOLUMES.jst) return null;
      if ((_config && _config.volume) === 'jst' && !(_config && _config.hub)) return '#' + jstDeep;
      return ((_config && _config.basePath) || '') + VOLUMES.jst.page + '#' + jstDeep;
    }
    var hit = _refBookLookup(bookEn);
    if (!hit && /^D&C$|^Doctrine/.test(String(bookEn || '').trim())) {
      hit = _refBookLookup('Section ' + chNum);
      chNum = 1;                                   // dc<N>-ch1 — the section IS the book
    }
    if (!hit) return null;
    var chapId = hit.book.prefix + (hit.book.isFront ? '' : chNum);
    var deep = buildHash(hit.volume, chapId) + (v ? (hit.volume === 'bom' ? ':' + v : '&v=' + v) : '');
    if (hit.volume === (_config && _config.volume) && !(_config && _config.hub)) return '#' + deep;
    return ((_config && _config.basePath) || '') + VOLUMES[hit.volume].page + '#' + deep;
  };

  /* EVERYTHING THE READER HAS MARKED, in one list, for the Notes pages (the
     iPhone's, Android's and the phone web shell's). Two tools write marks,
     and each keeps its own stores:

       the verse-number menu       sw-highlights-v1 {verseKey: {on, ts}} and
                                   the NotesEngine notes in IndexedDB
       the word-selection popover  <vol>-annotations {wordId: {hl, ul}} and
                                   <vol>-notes {verseKey: text}, one pair per
                                   volume (reader_surface.js)

     The Notes pages used to read the first pair only, so every highlight and
     note made from the popover, the way almost everyone marks, never reached
     them: "Nothing marked yet" over a page full of marks (Deep Testing
     BUG-003, 2026-10-03). They read this now and never a store, so a store
     cannot be missed again. Each row carries its verse key, the label to
     show and the page path that opens it, built from the book table here.

     A word id is "Book|chapter|verse|n"; a heading word's third part is not
     a number ("1 Nephi 1|h|0", "Genesis|1|heading|0") and has no verse to
     list. The JST keys its verses by FILE position, not chapter (see
     NavEngineRefHref above), so a JST mark opens its chapter, labelled with
     the real chapter when jst_refmap.js is on the page. */
  var MARK_VOLS = VOL_KEYS;
  function _markStore(key, empty) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v || empty; } catch (e) { return empty; }
  }
  function _isMarked(rec) {                        // {hl, ul}, or the legacy per-tier record _annOf folds
    if (!rec || typeof rec !== 'object') return false;
    if (rec.hl || rec.ul) return true;
    for (var t in rec) if (rec[t] && typeof rec[t] === 'object' && (rec[t].hl || rec[t].ul)) return true;
    return false;
  }
  function _markBook(vol, name) {
    var divs = (VOLUMES[vol] && VOLUMES[vol].divisions) || [];
    for (var d = 0; d < divs.length; d++) {
      var bs = divs[d].books || [];
      for (var b = 0; b < bs.length; b++) if (bs[b].en === name) return bs[b];
    }
    return null;
  }
  /* vol is null for the verse-menu stores, which do not say which volume. */
  function _markRow(vol, verseKey) {
    var p = String(verseKey || '').split('|');
    var name = p[0], ch = parseInt(p[1], 10), v = parseInt(p[2], 10) || 0;
    if (!name || !ch) return null;
    if (vol === 'jst') {
      if (!VOLUMES.jst) return null;
      var jb = _markBook('jst', name);
      if (!jb) return null;
      var jid = jb.prefix + ch, real = '', map = window._jstRefMap || {};
      for (var k in map) if (map[k] === jid) { real = k; break; }
      return { vol: 'jst', key: verseKey, ref: 'JST ' + (real || name), path: VOLUMES.jst.page + '#' + jid };
    }
    var vb = vol ? _markBook(vol, name) : null;
    var hit = vol ? (vb ? { volume: vol, book: vb } : null) : _refBookLookup(name);
    if (!hit && /^D&C$/.test(name)) {              // the D&C's books are its sections
      var sb = _markBook('dc', 'Section ' + ch);
      if (sb) { hit = { volume: 'dc', book: sb }; ch = 1; }
    }
    if (!hit) return null;
    var chapId = hit.book.prefix + (hit.book.isFront ? '' : ch);
    var deep = buildHash(hit.volume, chapId) + (v ? (hit.volume === 'bom' ? ':' + v : '&v=' + v) : '');
    return { vol: hit.volume, key: verseKey, ref: p[0] + ' ' + p[1] + (v ? ':' + v : ''), path: VOLUMES[hit.volume].page + '#' + deep };
  }
  window.SWMarks = {
    /* → { notes: [{vol, key, ref, path, text, ts}], highlights: [{vol, key, ref, path, ts}],
           bookmarks: sw-bookmarks-v1 as stored }. Rows with a time come first,
       newest first; the popover's stores keep no time, so theirs follow,
       volume by volume, in the order each store holds them. */
    collect: async function () {
      var notes = [], highlights = [], seen = {};
      function add(list, kind, vol, verseKey, extra) {
        var row = _markRow(vol, verseKey);
        if (!row) row = { vol: vol, key: verseKey, ref: String(verseKey).split('|').join(' '), path: '' };
        var id = kind + '\u0001' + row.vol + '\u0001' + verseKey + (kind === 'n' ? '\u0001' + extra.text : '');
        if (seen[id]) return;
        seen[id] = true;
        row.ts = extra.ts || 0;
        if (kind === 'n') row.text = extra.text;
        row.order = list.length;
        list.push(row);
      }
      var vh = _markStore('sw-highlights-v1', {});
      Object.keys(vh).forEach(function (k) {
        var info = vh[k];
        if (info && info.on === false) return;
        add(highlights, 'h', null, k, { ts: (info && info.ts) || 0 });
      });
      try {
        if (window.NotesEngine && window.NotesEngine.exportAll) {
          var all = await window.NotesEngine.exportAll();
          ((all && all.notes) || []).forEach(function (n) {
            if (n && n.verseKey && String(n.text || '').trim()) add(notes, 'n', null, n.verseKey, { text: n.text, ts: n.updatedAt || 0 });
          });
        }
      } catch (e) {}
      MARK_VOLS.forEach(function (vol) {
        var ann = _markStore(vol + '-annotations', {});
        Object.keys(ann).forEach(function (wid) {
          var p = wid.split('|');
          if (p.length < 4 || !/^\d+$/.test(p[2]) || !_isMarked(ann[wid])) return;
          add(highlights, 'h', vol, p.slice(0, 3).join('|'), {});
        });
        var vn = _markStore(vol + '-notes', {});
        Object.keys(vn).forEach(function (k) {
          if (String(vn[k] || '').trim()) add(notes, 'n', vol, k, { text: vn[k] });
        });
      });
      function byTime(a, b) { return (b.ts - a.ts) || (a.order - b.order); }
      notes.sort(byTime); highlights.sort(byTime);
      return { notes: notes, highlights: highlights, bookmarks: _markStore('sw-bookmarks-v1', []) };
    }
  };

  window.NavEngineClearReturn = function () { clearReturnPoint(); };
  window.NavEngineGoToVerse = function (chapter, verse) { goToVerse(chapter, verse); };
  /* The chapter-id -> URL-hash mapping, asked rather than copied: root_scorecard
     builds its own reference hrefs and must spell the BOM the same way. */
  window.NavEngineHashFor = function (volKey, chapterId) { return buildHash(volKey, chapterId); };

  /* FOLLOWING A REFERENCE, END TO END, in the one place that holds the book
     table. The caller passes the reference; the way back is marked, and the
     landing goes through goToVerse — so a reference lands exactly where
     Continue Reading and the Return banner land, instead of wherever the raw
     hash happened to stop (a cross-volume '&v=20' stopped ~250px short,
     because the page scrolls before the lazy loader has finished growing the
     content above it). Cross-volume, the verse is handed over in the landing
     record rather than the URL, for that same reason. */
  window.NavEngineGoRef = function (bookEn, chapter, verse) {
    return window.NavEngineFollow(window.NavEngineRefHref(bookEn, chapter, verse));
  };
  /* The same trip for a deep href that is already built — the study card's
     reference list works that way. ONE implementation, so a reference from the
     scorecard and a reference from the cross-reference panel land identically. */
  window.NavEngineFollow = function (href) {
    if (!href) return false;
    markReturnPoint(href);
    var dest = _parseDest(href);
    var m = String(href).match(/(?:&v=|:)(\d+)$/);
    var v = m ? (parseInt(m[1], 10) || 0) : 0;
    if (dest && dest.volume === (_config && _config.volume) && !(_config && _config.hub)) {
      goToVerse(dest.chapter, v);
      return true;
    }
    if (dest) {
      _saveLanding(dest.volume, dest.chapter, v);
      href = href.replace(/(?:&v=|:)\d+$/, '');   // consumeLanding does the verse
    }
    window.location.href = href;
    return true;
  };

  /* Go to a chapter AND land on a verse. Putting the verse in the hash does
     not survive: the readers' navTo wrapper pushes its own clean
     '#<chapter>' immediately after, so ':4' is stripped and the reader lands
     at the top. The chapter may also still be rendering (lazy books), so this
     retries briefly rather than firing once.

     ONE implementation, two callers — Continue Reading and the Return banner.
     They must land identically or "where was I" means two different things. */
  function goToVerse(chapter, verse) {
    if (!chapter || typeof window.navTo !== 'function') return;
    _returnArmed = Date.now();         // ours, not the reader moving on
    window.navTo(chapter);
    var want = parseInt(verse, 10) || 0;
    if (!want) return;
    var tries = 0;
    (function seek() {
      var host = document.getElementById('panel-' + chapter) || document;
      var rows = host.querySelectorAll('.verse[data-verse-key]');
      for (var i = 0; i < rows.length; i++) {
        var k = rows[i].getAttribute('data-verse-key') || '';
        if (parseInt(k.split('|').pop(), 10) === want) { _holdVerse(rows[i]); return; }
      }
      if (++tries < 20) setTimeout(seek, 150);
    })();
  }
  /* Scrolling to the row ONCE is not enough on a cold page: the lazy loader is
     still growing the content ABOVE it, so the verse drifts down and away —
     it landed 1,131px off on a cross-volume Return. Hold the alignment for a
     couple of seconds, and let go the moment the reader touches the page. */
  function _holdVerse(row) {
    var give_up = false;
    var release = function () { give_up = true; };
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, release, { passive: true, once: true });
    });
    var n = 0;
    (function align() {
      if (give_up || n++ > 10) return;
      /* A band, not a point. scrollIntoView lands the row just under the sticky
         header, so its settled top is ~56 on some pages and 0 on others;
         measuring drift against 0 re-scrolled forever without improving. Only
         correct when the row has actually been pushed out of place. */
      var top = row.getBoundingClientRect().top;
      if (top < -8 || top > 140) {
        try { row.scrollIntoView({ block: 'start', behavior: 'auto' }); } catch (e) {}
      }
      setTimeout(align, 220);
    })();
  }

  /* RETURN. Following a reference out of the study panel used to be one-way:
     the reader landed in Alma 20 with no way back to the verse they had been
     reading, and inside the iOS app there is no browser Back to fall back on.
     markReturnPoint() is called before such a jump; the banner then offers the
     way home and clears itself once used. */
  var _returnTo = null, _returnEl = null, _returnArmed = 0;   // 0 = not ours; else the ms we armed at

  /* The study card's references are CROSS-VOLUME — a root in Alma lists its
     uses in the OT, NT, D&C, PGP and JST too — and refHref() sends those to a
     different PAGE. An in-memory return point dies with that page, so the way
     home only ever worked inside one volume. The record is persisted instead,
     under one global key, and every volume page claims it on load. */
  var RETURN_KEY = 'sw-return-v1';
  var RETURN_TTL = 10 * 60 * 1000;
  function _loadReturn() {
    try { return JSON.parse(localStorage.getItem(RETURN_KEY) || 'null'); } catch (e) { return null; }
  }
  function _saveReturn(rec) {
    try { localStorage.setItem(RETURN_KEY, JSON.stringify(rec)); } catch (e) {}
  }
  function _dropReturn() {
    try { localStorage.removeItem(RETURN_KEY); } catch (e) {}
  }
  /* Coming home ACROSS volumes is a page load, and the page's own hash handler
     scrolls before the lazy loader has finished growing the content above —
     which left the verse 169px down with its predecessor's tail on screen.
     goToVerse() already re-seeks until the row exists, so hand the landing to
     it instead of to the hash: the chapter goes in the URL, the verse comes
     through here and is consumed on the far side. */
  var LAND_KEY = 'sw-return-land';
  function _saveLanding(v, ch, verse) {
    try { localStorage.setItem(LAND_KEY, JSON.stringify({ volume: v, chapter: ch, verse: verse })); } catch (e) {}
  }
  function consumeLanding() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(LAND_KEY) || 'null'); localStorage.removeItem(LAND_KEY); } catch (e) {}
    if (!d || !d.chapter) return;
    if (!_config || d.volume !== _config.volume) return;
    goToVerse(d.chapter, d.verse);
  }
  /* Which volume and chapter a reference link is about to land on. Longest page
     path first: 'bom/bom.html' must win before a shorter sibling can match. */
  function _parseDest(href) {
    href = String(href || '');
    var i = href.indexOf('#');
    var page = i >= 0 ? href.slice(0, i) : href;
    var hash = i >= 0 ? href.slice(i + 1) : '';
    var vol = '';
    if (!page) vol = _config && _config.volume;              // '#al-ch32:4' — this page
    else {
      var keys = Object.keys(VOLUMES).sort(function (a, b) {
        return VOLUMES[b].page.length - VOLUMES[a].page.length;
      });
      for (var k = 0; k < keys.length; k++) {
        if (page.indexOf(VOLUMES[keys[k]].page) >= 0) { vol = keys[k]; break; }
      }
    }
    var chap = parseHash(vol, hash.split(/[:&]/)[0]);
    return (vol && chap) ? { volume: vol, chapter: chap } : null;
  }
  /* The deep-link syntax is per-volume, and matches what refHref() emits:
     the BOM takes chapter:verse, every other volume chapter&v=verse. */
  function _returnHref(from) {
    var v = from && VOLUMES[from.volume];
    if (!v) return null;
    var deep = buildHash(from.volume, from.chapter) + (from.verse
      ? (from.volume === 'bom' ? ':' + from.verse : '&v=' + from.verse) : '');
    return ((_config && _config.basePath) || '') + v.page + '#' + deep;
  }
  /* Claim the record on load. The page we LEFT never shows the banner; only the
     page the reference pointed at does, and only while the record is fresh. */
  function restoreReturnPoint() {
    var rec = _loadReturn();
    if (!rec || !rec.from) return;
    if (Date.now() - (rec.at || 0) > RETURN_TTL) { _dropReturn(); return; }
    var here = _config && _config.volume;
    if (!here) return;
    if (!rec.to || rec.to.volume !== here) {
      if (rec.from.volume === here) _dropReturn();          // back home some other way
      return;
    }
    _returnTo = rec.from;
    _returnArmed = Date.now();                               // survive the boot navTo
    var tries = 0;
    (function waitForChapter() {
      if (++tries > 40) return;                              // ~10s, then give up quietly
      var id = rec.to.chapter;
      if (id && !document.getElementById(id) && !document.getElementById('panel-' + id)) {
        setTimeout(waitForChapter, 250); return;
      }
      _returnArmed = Date.now();      // restart the grace window now the page has settled
      showReturnBanner();
    })();
  }

  /* The banner belongs to ONE journey: the jump you just took out of the study
     panel. Any other movement — next chapter, the drawer, a bookmark — means
     the reader has moved on under their own steam and the offer is stale, so
     it clears. Without this it would sit there on every screen, which is not
     what was asked for. */
  (function watchOtherNavigation() {
    var install = function () {
      if (typeof window.navTo !== 'function' || window.__swReturnHooked) return;
      window.__swReturnHooked = true;
      var _prev = window.navTo;
      window.navTo = function (id, slideDir) {
        /* IF YOU JUMP ANYWHERE, YOU GET A RETURN POINT.

           This used to CLEAR the return point on any unarmed navigation, so
           every way of moving that had not been taught to mark one destroyed
           the way home instead — the drawer, a search result, a bookmark, the
           dictionary, the Topical Guide. Each got fixed one at a time as it
           was noticed, which is the wrong shape: the default was wrong, not
           the call sites.

           The default is inverted here. A jump marks where you were; only
           READING ON clears it, and reading on is exactly the two paths that
           pass a direction — navTo(next, 'next') and navTo(prev, 'prev') from
           the chapter arrows. Everything else is a jump by definition, so no
           new way of moving has to remember to opt in.

           A GRACE WINDOW, not a one-shot flag: a lazy-loaded book re-enters
           navTo once its verse file arrives (VolumeLoader.ensure calls navTo
           again, forwarding the same slideDir), so a single-use flag was
           already spent and the re-entry undid the mark before the banner
           could show. */
        /* Highlights belong to the chapter they were made in. They survive the
           glossary closing — that is the whole point of "Highlight all in
           text" — so something has to end them, and leaving the chapter is it. */
        if (id !== (_config && _config.currentChapter) &&
            window.SWXref && window.SWXref.clearHighlightedWords) {
          try { window.SWXref.clearHighlightedWords(); } catch (eH) {}
        }
        if (!_returnArmed || Date.now() - _returnArmed > 2500) {
          if (slideDir === 'next' || slideDir === 'prev') {
            clearReturnPoint();                  // the reader is reading on
          } else {
            try {
              var here = _config && _config.currentChapter;
              if (here && here !== id) markReturnPoint('#' + buildHash(_config.volume, id));
            } catch (eJ) {}
          }
        }
        return _prev.apply(this, arguments);
      };
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
    else install();
    setTimeout(install, 1200);   // the readers wrap navTo late; catch it either way
  })();

  function markReturnPoint(destHref) {
    _returnArmed = Date.now();         // the jump about to happen is the study jump
    if (!_config || !_config.volume) return;
    var chap = _config.currentChapter;
    if (!chap || chap === 'landing') return;
    var book = findBook(_config.volume, chap);
    if (!book) return;
    /* Do NOT probe the viewport here. By the time a reference is clicked the
       study panel is covering the page, so currentVerseNum() finds no verse at
       the top and returns 0 — the banner then offered "Alma 32" with no verse
       and landed the reader at the top of the chapter. The bookmark already
       holds the last scrolled position for this volume, written on scroll
       before any overlay opened, which is exactly "where I was reading". */
    var v = 0;
    try {
      var d = JSON.parse(localStorage.getItem('sw-last-read-' + _config.volume) || 'null');
      if (d && d.chapter === chap && d.verse) v = parseInt(d.verse, 10) || 0;
    } catch (e) {}
    if (!v) v = currentVerseNum();     // no bookmark yet: the probe is still worth a try
    var chNum = chap.replace(book.prefix, '');
    /* "JST" on the way back from the JST: a Compare link lands on Matthew 2, where
       "Back to Matthew 3:4" would name the wrong book's verse. */
    var label = (_config.volume === 'jst' ? 'JST ' : '') + chapterLabel(_config.volume, book, chap) +
                (v ? ':' + printedVerse(_config.volume, chap, v) : '');
    _returnTo = { volume: _config.volume, chapter: chap, verse: v, label: label };
    /* Persist it. A cross-volume reference loads a different page, and the
       in-memory copy does not survive that; the destination page reads this. */
    var dest = _parseDest(destHref);
    _saveReturn({ from: _returnTo, to: dest, at: Date.now() });
    /* SHOW IT HERE FOR A SAME-PAGE JUMP. restoreReturnPoint() is the only thing
       that opens the banner and it runs on LOAD, so the offer appeared only
       when the jump crossed volumes. Jumping books in the drawer, or following
       a reference inside this volume, wrote the record and then showed nothing.
       The delay lets navTo settle first — its own wrapper would otherwise see
       the grace window and the re-entry of a lazy-loaded book at the same time. */
    if (!dest || dest.volume === _config.volume) {
      setTimeout(function () {
        if (!_returnTo) return;                 // cleared meanwhile: the reader moved on
        _returnArmed = Date.now();              // settling must not age out the window
        showReturnBanner();
      }, 500);
    }
  }

  function clearReturnPoint() {
    _returnTo = null;
    _returnArmed = 0;
    _dropReturn();
    if (_returnEl) _returnEl.classList.remove('open');
  }

  function showReturnBanner() {
    if (!_returnTo) return;
    if (!_returnEl) {
      _returnEl = document.createElement('button');
      _returnEl.id = 'sw-return';
      _returnEl.type = 'button';
      _returnEl.addEventListener('click', function (e) {
        e.stopPropagation();
        var t = _returnTo;
        clearReturnPoint();
        if (!t) return;
        if (!t.volume || t.volume === (_config && _config.volume)) { goToVerse(t.chapter, t.verse); return; }
        _saveLanding(t.volume, t.chapter, t.verse);   // goToVerse finishes it there
        var url = _returnHref({ volume: t.volume, chapter: t.chapter, verse: 0 });
        if (url) window.location.href = url;
      });
      document.body.appendChild(_returnEl);
    }
    _returnEl.innerHTML = '\u2190 Back to <b></b>';
    _returnEl.querySelector('b').textContent = _returnTo.label;
    _returnEl.classList.add('open');
  }

  function installVersePositionTracker() {
    if (!_config || _config.hub || !_config.volume) return;
    window.addEventListener('scroll', function() {
      if (_vtTimer) clearTimeout(_vtTimer);
      _vtTimer = setTimeout(captureVersePosition, 600);
    }, { passive: true, capture: true });
    window.addEventListener('pagehide', stampVerseOnCurrentEntry);
  }

  function resolveLastReadUrl(data) {
    if (!data) return null;
    var vol = data.volume && VOLUMES[data.volume];
    if (vol && data.chapter) {
      var hash = buildHash(data.volume, data.chapter);
      if (hash) {
        var page = (data.path && data.path.split('#')[0]) || vol.page;
        return page + '#' + hash;
      }
    }
    return data.path || null;
  }

  // ── Bookmarks ──
  var BOOKMARKS_KEY = 'sw-bookmarks-v1';
  function loadBookmarks() {
    try { return JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]') || []; } catch(e) { return []; }
  }
  function saveBookmarks(list) {
    try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list || [])); } catch(e) {}
  }
  function addBookmarkCurrent() {
    if (!_config || !_config.volume) return;
    var vol = VOLUMES[_config.volume];
    if (!vol) return;
    var chap = _config.currentChapter || 'landing';
    if (!chap || chap === 'landing') return;
    var bookInfo = findBook(_config.volume, chap);
    if (!bookInfo) return;
    var label = bookInfo.en;
    var chNum = chap.replace(bookInfo.prefix, '');
    if (bookInfo.ch > 1) label += ' ' + chNum;
    var hash = buildHash(_config.volume, chap);
    var path = vol.page + (hash ? '#' + hash : '');
    var item = { volume: _config.volume, chapter: chap, label: label, heb: bookInfo.heb, path: path, ts: Date.now() };
    var list = loadBookmarks().filter(function(b) { return !(b && b.volume === item.volume && b.chapter === item.chapter); });
    list.unshift(item);
    if (list.length > 50) list = list.slice(0, 50);
    saveBookmarks(list);
    renderBookmarks();
  }
  function clearBookmarks() {
    saveBookmarks([]);
    renderBookmarks();
  }
  function renderBookmarks() {
    var box = document.getElementById('xref-bookmarks-list');
    if (!box) return;
    var list = loadBookmarks();
    if (!list.length) {
      box.innerHTML = '<p class="study-pane-hint">' + T('No bookmarks yet. Use Add current while reading.') + '</p>';
      return;
    }
    var html = '';
    list.slice(0, 10).forEach(function(bm) {
      var label = (bm && bm.label) ? bm.label : 'Bookmark';
      var heb = (bm && bm.heb) ? bm.heb : '';
      var path = (bm && bm.path) ? bm.path : '';
      html += '<div class="xf-bookmark-item" tabindex="0" role="button" data-path="' + path.replace(/"/g,'&quot;') + '">' +
                '<div class="xf-bm-title">' + label + '</div>' +
                (heb ? '<div class="xf-bm-heb" dir="rtl">' + heb + '</div>' : '') +
              '</div>';
    });
    box.innerHTML = html;
    box.querySelectorAll('.xf-bookmark-item').forEach(function(row) {
      row.onclick = function() {
        var p = row.getAttribute('data-path');
        if (p) window.location.href = p;
      };
      row.onkeydown = function(e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); row.click(); }
      };
    });
  }

  // ── Backup (Notes + Highlights + Bookmarks) ──
  function exportBackup() {
    var payload = { version: 1, exportedAt: new Date().toISOString(), bookmarks: loadBookmarks(), highlights: null, notes: null };
    try { payload.highlights = JSON.parse(localStorage.getItem('sw-highlights-v1') || '{}') || {}; } catch(e) { payload.highlights = {}; }
    var pNotes = (window.NotesEngine && typeof window.NotesEngine.exportAll === 'function')
      ? window.NotesEngine.exportAll().then(function(n) { payload.notes = n || []; })
      : Promise.resolve();
    pNotes.then(function() {
      try {
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'standard-works-backup.json';
        document.body.appendChild(a);
        a.click();
        setTimeout(function() { URL.revokeObjectURL(url); a.remove(); }, 0);
      } catch(e) { alert('Export failed.'); }
    });
  }
  function importBackupPrompt() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = function(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function() {
        try {
          var payload = JSON.parse(reader.result || '{}');
          if (payload && Array.isArray(payload.bookmarks)) saveBookmarks(payload.bookmarks);
          if (payload && payload.highlights) localStorage.setItem('sw-highlights-v1', JSON.stringify(payload.highlights || {}));
          var p = Promise.resolve();
          if (payload && payload.notes && window.NotesEngine && typeof window.NotesEngine.importAll === 'function') {
            p = window.NotesEngine.importAll(payload.notes, { mode: 'merge' });
          }
          p.then(function() {
            renderBookmarks();
            alert('Import complete.');
            try { if (typeof applySavedHighlights === 'function') applySavedHighlights(); } catch(e) {}
            try { if (typeof addNoteMarkers === 'function') addNoteMarkers(); } catch(e) {}
          });
        } catch(err) { alert('Import failed (invalid JSON).'); }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  // ── Keyboard Shortcuts ──
  function onKeydown(e) {
    if (isTypingFocusTarget(e.target)) return;
    try {
      if (_config && _config.hub && window.location.pathname) {
        var pn = (window.swPagePath ? swPagePath() : window.location.pathname).replace(/\\/g, '/');
        var onHub = /(^|\/)index\.html$/i.test(pn) || pn === '/' || pn.endsWith('/');
        if (onHub) {
          var modHub = e.ctrlKey || e.metaKey;
          if (e.key === '/' || (modHub && (e.key === 'k' || e.key === 'K'))) return;
        }
      }
    } catch (err) {}
    var mod = e.ctrlKey || e.metaKey;
    /* the one search, where the website has it (swOpenSearch); else the drawer's */
    if ((mod && (e.key === 'k' || e.key === 'K')) || e.key === '/') {
      e.preventDefault();
      if (!(typeof window.swOpenSearch === 'function' && window.swOpenSearch())) openSidebarAndFocusSearch();
      return;
    }
    if (e.key === 'b' || e.key === 'B' || e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      toggleSidebar();
    } else if (e.key === 's' || e.key === 'S') {
      if (!_sidebarEl.classList.contains('open')) {
        e.preventDefault();
        openSidebar();
      }
    } else if (e.key === 'Escape') {
      closeSidebar();
    }
  }

  // ── Touch / Swipe ──
  var _touchStartX = 0;
  var _touchStartY = 0;
  var _screenW = window.innerWidth || 360;
  window.addEventListener('resize', function() { _screenW = window.innerWidth || 360; });

  function onTouchStart(e) {
    _touchStartX = e.touches[0].clientX;
    _touchStartY = e.touches[0].clientY;
  }
  function onTouchEnd(e) {
    var dx = e.changedTouches[0].clientX - _touchStartX;
    var dy = Math.abs(e.changedTouches[0].clientY - _touchStartY);
    var absDx = Math.abs(dx);

    // Ignore if mostly vertical scroll or too short
    if (dy > absDx || absDx < 60) return;

    // If sidebar is open, swipe left closes it (from anywhere)
    if (_sidebarEl.classList.contains('open')) {
      if (dx < -60) closeSidebar();
      return;
    }

    // Swipe right from left edge opens sidebar
    if (_touchStartX < 30 && dx > 60) {
      openSidebar();
      return;
    }

    // Chapter prev/next: footer bar only (no horizontal swipe — avoids fighting text selection / highlights)
  }

  // ── Torah quick dock (בית + חמש חומשים) below the mode bar ──
  var TORAH_DOCK_LAST_KEY = 'sw-torah-dock-last-v1';
  var _quickDockInstalled = false;
  var BOOK_ICON_SVG =
    '<svg class="nqd-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>' +
    '<path d="M16 3v6l-1.25-1L13 9V3"/></svg>';
  var HOME_ICON_SVG =
    '<svg class="nqd-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' +
    '<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>';

  function stripNikkudForDock(s) {
    return (s || '').replace(/[\u0591-\u05BD\u05BF-\u05C0\u05C3-\u05C7]/g, '');
  }

  /* The way home from any page: the site's landing, or an edition's home page
     (SW_EDITION.home). bom/bom.html sits one folder deeper than the rest. */
  function homeHref() {
    var home = (window.SW_EDITION && window.SW_EDITION.home) || 'index.html';
    var p = (window.location && window.location.pathname) ? (window.swPagePath ? swPagePath() : window.location.pathname) : '';
    return p.indexOf('/bom/') >= 0 || /\\bom\\/.test(p) ? '../' + home : home;
  }

  function getTorahDockTargetChapter(book) {
    try {
      var raw = localStorage.getItem(TORAH_DOCK_LAST_KEY);
      var map = raw ? JSON.parse(raw) : {};
      if (!map || typeof map !== 'object') map = {};
      var saved = map[book.id];
      if (saved && typeof saved === 'string' && saved.indexOf(book.prefix) === 0) {
        var tail = saved.substring(book.prefix.length);
        var num = parseInt(tail, 10);
        if (!isNaN(num) && num >= 1 && num <= book.ch) return saved;
      }
    } catch (e) {}
    return book.prefix + '1';
  }

  function rememberTorahDockChapter(chapterId) {
    if (!_config || _config.volume !== 'ot' || !chapterId) return;
    var torahDiv = VOLUMES.ot && VOLUMES.ot.divisions && VOLUMES.ot.divisions[0];
    var books = torahDiv && torahDiv.books;
    if (!books) return;
    for (var i = 0; i < 5; i++) {
      var bk = books[i];
      if (chapterId.indexOf(bk.prefix) === 0) {
        try {
          var raw = localStorage.getItem(TORAH_DOCK_LAST_KEY);
          var map = raw ? JSON.parse(raw) : {};
          if (!map || typeof map !== 'object') map = {};
          map[bk.id] = chapterId;
          localStorage.setItem(TORAH_DOCK_LAST_KEY, JSON.stringify(map));
        } catch (e2) {}
        return;
      }
    }
  }

  function getReaderFooter() {
    return document.getElementById('sw-reader-footer');
  }

  function createChapterNavButton(which, heb, enLabel) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nqd-nav-btn nqd-nav-' + which;
    btn.id = which === 'prev' ? 'nqd-nav-prev' : 'nqd-nav-next';
    btn.setAttribute('aria-label', which === 'prev' ? 'Previous chapter' : 'Next chapter');
    btn.innerHTML =
      '<span class="nqd-nav-he" dir="rtl" lang="he">' + heb + '</span>' +
      '<span class="nqd-nav-en" dir="ltr">' + enLabel + '</span>';
    btn.onclick = function() { triggerChapterNav(which); };
    return btn;
  }

  function syncQuickDockActive() {
    var dock = getReaderFooter();
    if (!dock || !_config) return;
    var cur = _config.currentChapter || '';
    dock.querySelectorAll('.nqd-item[data-dock-vol]').forEach(function(el) {
      var v = el.getAttribute('data-dock-vol');
      el.classList.toggle('active', !!v && _config.volume === v);
    });
  }

  function getCurrentChapterId() {
    var cur = _config && _config.currentChapter;
    if (cur && cur !== 'landing') return cur;
    try {
      if (typeof window.currentChapterId !== 'undefined' && window.currentChapterId) return window.currentChapterId;
    } catch (e) {}
    return null;
  }

  function getAdjacentChapterIds() {
    var cur = getCurrentChapterId();
    if (!cur) return { prev: null, next: null };

    if (typeof window.chapterOrder !== 'undefined' && Array.isArray(window.chapterOrder)) {
      var cidx = window.chapterOrder.indexOf(cur);
      if (cidx >= 0) {
        return {
          prev: cidx > 0 ? window.chapterOrder[cidx - 1] : null,
          next: cidx < window.chapterOrder.length - 1 ? window.chapterOrder[cidx + 1] : null
        };
      }
    }

    if (typeof window.fullPageOrder !== 'undefined' && Array.isArray(window.fullPageOrder)) {
      var pageId = cur;
      try {
        if (typeof window.currentPageId !== 'undefined' && window.currentPageId) pageId = window.currentPageId;
      } catch (e2) {}
      var pidx = window.fullPageOrder.indexOf(pageId);
      if (pidx < 0) pidx = window.fullPageOrder.indexOf(cur);
      if (pidx >= 0) {
        return {
          prev: pidx > 0 ? window.fullPageOrder[pidx - 1] : null,
          next: pidx < window.fullPageOrder.length - 1 ? window.fullPageOrder[pidx + 1] : null
        };
      }
    }
    return { prev: null, next: null };
  }

  function chapterShortLabel(chapterId) {
    if (!chapterId) return '';
    try {
      if (typeof window.getChapterLabel === 'function') {
        return String(window.getChapterLabel(chapterId)).replace(/\s*\u25BE\s*$/g, '').trim();
      }
    } catch (e) {}
    if (!_config || !_config.volume) return '';
    var bookInfo = findBook(_config.volume, chapterId);
    if (!bookInfo) return '';
    var chNum = chapterId.replace(bookInfo.prefix, '');
    var label = bookInfo.en;
    if (bookInfo.ch > 1) label += ' ' + chNum;
    return label;
  }

  function setDockNavButtonLabels(btn, hebDefault, enDefault, destLabel, hereLabel) {
    if (!btn) return;
    /* icon-only arrows: the destination chapter is the tooltip and the
       accessible name, so "Next chapter: 1 Nephi 2" is still announced */
    var base = T(enDefault === 'Next' ? 'Next chapter' : 'Previous chapter');
    btn.title = destLabel ? (base + ': ' + REF(destLabel)) : base;
    btn.setAttribute('aria-label', btn.title);
    /* the number on the arrow: "Alma 33" 33, "Section 76" 76, a JST group
       "Genesis 1-8" 1-8; front matter has none and shows the arrow alone */
    var n = btn.querySelector('.nqd-nav-n');
    if (n) {
      var m = /(\d+(?:[-\u2013]\d+)?)\s*$/.exec(destLabel || '');
      /* the Hebrew interface numbers it as the chapter heads do (פרק ג): 3 is ג */
      var txt = (m && !btn.disabled) ? (uiHe() && /^\d+$/.test(m[1]) ? window.SW_UI.num(m[1]) : m[1]) : '';
      /* INTO ANOTHER BOOK, THE ARROW SAYS WHICH (his word 2026-12-18, "fix it"): on Psalms 1 the back arrow
         read "3", which is Malachi 3, and looked like Psalms 3. Where the arrow leaves the book it carries
         the book's first letters, "Mal 3"; inside a book the number alone, as before. */
      if (txt && !uiHe()) {
        var book = String(destLabel || '').slice(0, m.index).trim();
        var here = String(hereLabel || '').replace(/\s*\d+(?:[-\u2013]\d+)?\s*$/, '').trim();
        if (book && here && book !== here) txt = (/^\d\s/.test(book) ? book.slice(0, 4) : book.slice(0, 3)).trim() + '\u00a0' + txt;
      }
      n.textContent = txt;
    }
  }

  function dockChapterDisplayLabel(chapterId) {
    if (!chapterId) return '';
    try {
      if (typeof window.getChapterLabel === 'function') {
        return String(window.getChapterLabel(chapterId)).replace(/\s*\u25BE\s*$/g, '').trim();
      }
    } catch (e) {}
    try {
      if (typeof window.getBookProgress === 'function') {
        var progress = window.getBookProgress(chapterId);
        if (progress) {
          var main = progress.bookName || '';
          if (progress.totalChapters > 1 && progress.chapterNum) main += ' ' + progress.chapterNum;
          return main.trim();
        }
      }
    } catch (e2) {}
    return chapterShortLabel(chapterId);
  }

  /* ONE HEADER PER BOOK (the redesign, 2026-10-28). The book's title and
     the three stars open its first chapter; every later chapter is headed by
     one line, so on a phone the first verse is no longer halfway down the
     screen. A D&C section counts as its own number (dc76-ch1 is 76), so the
     volume's title opens section 1 only. And the chapter summary folds
     under a "Chapter summary" toggle whose state is remembered: open it
     once and it stays open. At every width, the website as well as the
     apps (translator, 2026-10-29). A Book of Mormon book's colophon ("An
     account of Lehi and his wife Sariah…", eight books) moves in under the
     same toggle, ahead of chapter 1's summary: one dropdown, no second
     name ("just put the chapter summary on 1 nephi and others that have
     the colophon under the same drop down"). */
  var SUMMARY_KEY = 'sw-summary-open';
  function markChapterHead() {
    var id = getCurrentChapterId() || '';
    var m = id.match(/^dc(\d+)-ch\d+$/) || id.match(/(\d+)$/);
    var n = m ? parseInt(m[1], 10) : 0;
    document.body.classList.toggle('sw-later-chapter', n > 1);
    var open = false;
    try { open = localStorage.getItem(SUMMARY_KEY) === '1'; } catch (e) {}
    document.documentElement.classList.toggle('sw-summary-open', open);
    /* An edition without summaries (SW_EDITION.summaries === false, reader_core
       headingSrc; the Bible app until 2026-12-04) has nothing to fold, so no toggle.
       Nor has a volume without them: the JST (READER.summaries === false; his
       word 2026-11-04, "the JST doesnt need the chapter summary since it doesnt
       have it"). */
    var summaries = !(window.SW_EDITION && window.SW_EDITION.summaries === false) &&
                    !(window.READER && window.READER.summaries === false);
    var panel = id ? document.getElementById('panel-' + id) : null;
    var head = panel && panel.querySelector('.chapter-heading');
    if (!head || head.querySelector('.sw-head-tools')) return;
    var tools = document.createElement('div');
    tools.className = 'sw-head-tools';
    var label = head.querySelector('.chapter-label-en');
    if (label && label.nextSibling) head.insertBefore(tools, label.nextSibling);
    else if (label) head.appendChild(tools);
    else head.insertBefore(tools, head.firstChild);
    addPassageLine(head, tools, id);
    if (summaries) tools.appendChild(summaryToggle(open));
    var key = addMarksKey(head, tools);
    var colophon = summaries && panel.querySelector(':scope > .colophon');
    if (colophon) head.insertBefore(colophon, key.nextSibling);
  }

  /* THE LINE TO THE PASSAGE (2026-12-24). Whoever looks for the Lord's Prayer comes to Matthew 6, verse 1, and nothing
     said where in it the prayer is. One line under the chapter's plate names it and goes there. The chapters and their
     lines are in the route map (tools/named_chapters.js); on the website alone, where people come from a search. */
  function addPassageLine(head, before, id) {
    var R = window.SWRoute, at = R && R.at ? R.at(id) : null; if (!at) return;
    var p = document.createElement('p'), a = document.createElement('a');
    p.className = 'sw-at'; a.href = R.pathFor(R.vol, id, false); a.setAttribute('data-sw-v', at[1]); a.textContent = at[0];
    a.addEventListener('click', function (e) {          // the passage comes up under the bar, all of it, not its first verse to the middle of the screen
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var panel = document.getElementById('panel-' + id), bc = typeof getBookChapter === 'function' ? getBookChapter(id) : null;
      var v = panel && ((bc && panel.querySelector('[data-verse-key="' + bc.book + '|' + bc.chapter + '|' + at[1] + '"]')) || panel.querySelectorAll('.verse')[at[1] - 1]);
      if (!v) return;
      e.preventDefault();
      window.scrollTo({ top: v.getBoundingClientRect().top + window.pageYOffset - 66, behavior: window.swScrollBehavior || 'smooth' });
      if (R.stampVerse) R.stampVerse(at[1]);
    });
    p.appendChild(a); head.insertBefore(p, before);
  }

  function summaryToggle(open) {
    var t = document.createElement('button');
    t.type = 'button';
    t.className = 'sw-sum-toggle';
    t.textContent = T('Chapter summary');
    t.setAttribute('aria-expanded', open ? 'true' : 'false');
    t.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var nowOpen = !document.documentElement.classList.contains('sw-summary-open');
      document.documentElement.classList.toggle('sw-summary-open', nowOpen);
      try { localStorage.setItem(SUMMARY_KEY, nowOpen ? '1' : '0'); } catch (e) {}
      document.querySelectorAll('.sw-sum-toggle').forEach(function (b) { b.setAttribute('aria-expanded', nowOpen ? 'true' : 'false'); });
    });
    return t;
  }

  /* WHAT THE MARKS MEAN (his "1 3 5", 2026-12-11). A vowel in red, a word in
     gold and a dotted line under an English word stood in the first verse of
     1 Nephi with nothing on the page to say why. The key folds under its own
     toggle beside the chapter summary's, closed every time, because it is read
     once. Each line shows its mark in the text's own colour tokens (reader.css, .sw-key),
     but never in the text's classes: the footnote and search scripts take the
     first .word-unit or .xref-linked of a chapter, and that must be scripture.
     Gold is the Topical Guide's and only the Book of Mormon has one; a
     mark the mode in hand does not draw (no points, no glosses) drops its line
     in reader.css. */
  function addMarksKey(head, tools) {
    /* <bdi>, not <span>: the pages' dark rule repaints every span of a panel that is outside the text. */
    var rows = [['qq', '<bdi lang="he"><b>\u05DB\u05BC\u05C7</b>\u05DC</bdi>',
                 T('Red vowel: say \u201Co\u201D, not \u201Ca\u201D.')]];
    if (typeof window.addMajorThemeMarkers === 'function') {
      rows.push(['tg', '<bdi lang="he">\u05D7\u05B6\u05E1\u05B6\u05D3</bdi>',
                 T('Gold word: a main theme in the Topical Guide. Tap it for the link.')]);
    }
    rows.push(['xref', '<bdi lang="en">word</bdi>',
               T('Dotted line: the word has a cross-reference or a note. Tap it to see.')]);
    var key = document.createElement('div');
    key.className = 'sw-key';
    key.id = 'sw-key-' + (getCurrentChapterId() || '');
    key.dir = window.SW_UI && window.SW_UI.lang === 'he' ? 'rtl' : 'ltr';
    key.hidden = true;
    key.innerHTML = rows.map(function (r) {
      return '<p class="sw-key-row sw-key-' + r[0] + '"><span class="sw-key-mark" aria-hidden="true">' + r[1] + '</span><span>' + r[2] + '</span></p>';
    }).join('');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sw-sum-toggle sw-key-toggle';
    b.textContent = T('Marks');   /* one short word: both toggles stay on one row of a phone */
    b.setAttribute('aria-label', T('Marks: what they mean'));
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', key.id);
    b.addEventListener('click', function (ev) {
      ev.stopPropagation();
      key.hidden = !key.hidden;
      b.setAttribute('aria-expanded', key.hidden ? 'false' : 'true');
    });
    tools.appendChild(b);
    head.insertBefore(key, tools.nextSibling);
    return key;
  }

  function syncChapterCenterBtn(label) {
    try { markChapterHead(); } catch (eHead) {}
    /* the chapter control lives in the HEADER now (site_chrome.js); this
       keeps its text current from the same label the dock used to show */
    try { if (typeof window.swSyncChapterPill === 'function') window.swSyncChapterPill(label || dockChapterDisplayLabel(getCurrentChapterId())); } catch (ePill) {}
    var center = document.getElementById('nqd-chapter-now');
    if (!center) return;
    var text = label || dockChapterDisplayLabel(getCurrentChapterId());
    if (!text) {
      try {
        var navLabel = document.getElementById('nav-label');
        if (navLabel) {
          var clone = navLabel.cloneNode(true);
          var prog = clone.querySelector('#nav-progress-text');
          if (prog) prog.remove();
          text = (clone.textContent || '').replace(/\s*\u25BE\s*$/g, '').replace(/\s+/g, ' ').trim();
        }
      } catch (e) {}
    }
    var shown = text || '\u05E1\u05E4\u05E8\u05D9\u05DD';
    var slot = center.querySelector('.nqd-now-label');
    if (slot) slot.textContent = shown; else center.textContent = shown;
    center.title = '\u05E4\u05EA\u05D7 \u05E8\u05E9\u05D9\u05DE\u05EA \u05E1\u05E4\u05E8\u05D9\u05DD \u00B7 ' + shown;
    center.setAttribute('aria-label', shown + ', open book list');
  }

  /* The footer's chapter control opens the book list for the volume in hand —
     D&C from a section, the Book of Mormon from 1 Nephi, the NT from John —
     so navigation is reachable at the bottom of the screen instead of only
     from the hamburger in the top corner. */
  function openBooksForCurrentVolume() {
    var vol = (_config && _config.volume) || null;
    if (!vol) { openSidebar(); return; }
    openSidebar();
    try { setViewMode('books'); } catch (e) {}
    try { switchVolTab(vol); } catch (e2) {}
  }

  function openCurrentBookChapters() {
    if (!_config || !_config.volume) {
      openSidebar();
      return;
    }
    var cur = getCurrentChapterId();
    var bookInfo = cur ? findBook(_config.volume, cur) : null;
    if (bookInfo) {
      try {
        if (typeof focusBook === 'function') {
          focusBook(_config.volume, bookInfo.id);
          return;
        }
      } catch (e) {}
      if (window.NavEngine && typeof NavEngine.openToBook === 'function') NavEngine.openToBook(bookInfo.id);
      return;
    }
    openSidebar();
    try { setViewMode('books'); } catch (e2) {}
    switchVolTab(_config.volume);
  }

  function syncDockChapterNav() {
    var dockPrev = document.getElementById('nqd-nav-prev');
    var dockNext = document.getElementById('nqd-nav-next');
    if (!dockPrev || !dockNext) return;
    var prev = document.getElementById('nav-prev');
    var next = document.getElementById('nav-next');
    if (prev) dockPrev.disabled = !!prev.disabled;
    if (next) dockNext.disabled = !!next.disabled;

    var peers = getAdjacentChapterIds();
    /* A volume's first and last chapter have no neighbour on that side, and
       the page's own nav buttons do not always say so (Genesis 1's "Previous
       chapter" was enabled and did nothing, 2026-09-20). The order is the
       whole volume even under the lazy loader, so no neighbour means the end. */
    if (getCurrentChapterId()) {
      if (!peers.prev) dockPrev.disabled = true;
      if (!peers.next) dockNext.disabled = true;
    }
    var prevLabel = dockChapterDisplayLabel(peers.prev);
    var nextLabel = dockChapterDisplayLabel(peers.next);
    var hereLabel = dockChapterDisplayLabel(getCurrentChapterId());
    setDockNavButtonLabels(dockPrev, '\u05D4\u05E7\u05D5\u05D3\u05DD', 'Prev', prevLabel, hereLabel);
    setDockNavButtonLabels(dockNext, '\u05D4\u05D1\u05D0', 'Next', nextLabel, hereLabel);
    syncChapterCenterBtn(hereLabel);
    try { syncChapterEnd(prevLabel, nextLabel, dockPrev.disabled, dockNext.disabled); } catch (eEnd) {}
    try { syncAbout(); } catch (eAbout) {}
  }

  /* THE FOOT OF A CHAPTER (his word 2026-12-02, "lets do 1-5"). After the last
     verse the page offered only the rights line and "Top", and the arrows were
     up in the bar, out of a thumb's reach at the end of a chapter on a phone.
     Now the next and previous chapters, by name, close the chapter, in the
     bar's order: next on the LEFT, as the next page of a Hebrew book is. One
     element, moved to the end of whichever panel is showing; a press works
     the bar's own arrows (triggerChapterNav), so it turns the page exactly as
     they do. Every volume; the website and the apps alike. */
  var CE_LEFT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>';
  var CE_RIGHT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
  function syncChapterEnd(prevLabel, nextLabel, prevOff, nextOff) {
    var id = getCurrentChapterId();
    var panel = id ? document.getElementById('panel-' + id) : null;
    var end = document.getElementById('sw-chapter-end');
    if (!panel || (prevOff && nextOff) || (_config && _config.hub)) { if (end) end.hidden = true; return; }
    if (!end) {
      end = document.createElement('nav');
      end.id = 'sw-chapter-end';
      end.className = 'sw-chapter-end';
      end.setAttribute('aria-label', T('Next and previous chapter'));
      end.innerHTML =
        '<button type="button" class="sw-ce-btn sw-ce-next" data-dir="next">' + CE_LEFT +
          '<span class="sw-ce-text"><span class="sw-ce-cap">' + T('Next') + '</span><span class="sw-ce-name"></span></span></button>' +
        '<button type="button" class="sw-ce-btn sw-ce-prev" data-dir="prev">' +
          '<span class="sw-ce-text"><span class="sw-ce-cap">' + T('Previous') + '</span><span class="sw-ce-name"></span></span>' + CE_RIGHT + '</button>';
      end.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('.sw-ce-btn') : null;
        if (!b || b.hidden) return;
        e.stopPropagation();
        triggerChapterNav(b.getAttribute('data-dir'));
      });
    }
    var bn = end.querySelector('.sw-ce-next'), bp = end.querySelector('.sw-ce-prev');
    bn.hidden = !!nextOff; bp.hidden = !!prevOff;
    bn.querySelector('.sw-ce-name').textContent = REF(nextLabel) || '';
    bp.querySelector('.sw-ce-name').textContent = REF(prevLabel) || '';
    bn.setAttribute('aria-label', T('Next chapter') + (nextLabel ? ': ' + REF(nextLabel) : ''));
    bp.setAttribute('aria-label', T('Previous chapter') + (prevLabel ? ': ' + REF(prevLabel) : ''));
    end.hidden = false;
    if (end.parentNode !== panel || panel.lastElementChild !== end) panel.appendChild(end);
  }

  /* THE PASSAGE PEOPLE COME FOR (2026-12-24, tools/named_chapters.js): what they ask about it, under the last verse and
     over Next and Previous. The verses themselves stand in the chapter only, in the view that is open, and these words
     follow the view (reader.css). They are the plain page's own (sw_route.js aboutOf), so what a search engine reads
     and what a reader reads are the same. One element, moved to whichever
     chapter is showing, hidden where there is nothing to say. */
  function syncAbout() {
    var id = getCurrentChapterId(), panel = id ? document.getElementById('panel-' + id) : null;
    var box = document.getElementById('sw-about'), end = document.getElementById('sw-chapter-end');
    var html = panel && window.SWRoute && SWRoute.about && !(_config && _config.hub) ? SWRoute.about(id) : '';
    if (!html) { if (box) box.hidden = true; return; }
    if (!box) { box = document.createElement('section'); box.id = 'sw-about'; box.className = 'sw-about'; box.lang = 'en'; box.dir = 'ltr'; }
    if (box._html !== html) { box.innerHTML = box._html = html; box.setAttribute('aria-label', (box.querySelector('h2') || box).textContent); }
    box.hidden = false;
    if (end && end.parentNode !== panel) end = null;
    if (box.parentNode !== panel || box.nextElementSibling !== end) panel.insertBefore(box, end);
  }
  window.addEventListener('sw-about', function () { try { syncAbout(); } catch (e) {} });   // the plain page of a chapter just turned to has come

  function hookDockChapterNavSync() {
    if (window._swDockNavHooked) return;
    window._swDockNavHooked = true;
    var orig = window.updateNavButtons;
    if (typeof orig === 'function') {
      window.updateNavButtons = function() {
        orig.apply(this, arguments);
        syncDockChapterNav();
      };
    }
    syncDockChapterNav();
  }

  function triggerChapterNav(direction) {
    if (direction === 'prev') {
      if (typeof goPrev === 'function') { goPrev(); return; }
      var p = document.getElementById('nav-prev');
      if (p && !p.disabled) p.click();
      return;
    }
    if (typeof goNext === 'function') { goNext(); return; }
    var n = document.getElementById('nav-next');
    if (n && !n.disabled) n.click();
  }

  // Swipe left/right turns the chapter like a page: the sheet follows the
  // finger, springs back on a short drag, and on commit slides off while the
  // next chapter slides in from the opposite side (the Gospel-Library /
  // Kindle pattern). Guards keep it from ever fighting text selection (the
  // old reason swipe was removed) or the OS edge gestures: an active
  // selection wins, the 24px edge strips are left to the system, and the
  // gesture only locks once horizontal intent clearly beats vertical scroll.
  // Hebrew page order: dragging rightward reveals the next (left-hand)
  // chapter, leftward the previous.
  function installSwipeChapterNav() {
    if (window._swSwipeNavHooked) return;
    /* HONOUR skipSwipeNav, and nothing else. It once also returned on any
       page carrying .controls-bottom — but this function is called from the
       footer builder, which only runs when .controls-bottom exists, so that
       clause was an unconditional off switch and the page turn was dead on
       every reader. The flag is the single say: readers pass false, the hub
       passes true.

       What made the reader draggable sideways was never this gesture. It was
       the document overflowing its viewport (the skip link in 20afe77e, and
       an unsplittable .word-unit wider than its line); those fixes stand, as
       does touch-action: pan-y, which stops the BROWSER panning horizontally
       while still delivering these touch events to JavaScript. */
    if (_config && _config.skipSwipeNav) return;
    window._swSwipeNavHooked = true;
    var sx = 0, sy = 0, st = 0, live = false, locked = false, sheet = null, fromWord = false;
    /* The finger travel already spent proving horizontal intent. The sheet
       is offset by it so the drag starts from zero — see the touchmove. */
    var lockDx = 0;
    var reduceMotion = false;
    try { reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (eRM) {}

    function currentSheet() {
      // The whole sheet turns — .page carries the book header and the chapter
      // body together. Sliding only the chapter-panel left the title standing
      // while the text underneath moved.
      return document.querySelector('.page');
    }
    function clipX(on) {
      try { document.documentElement.style.overflowX = on ? 'hidden' : ''; } catch (e) {}
    }
    function navDisabled(dir) {
      var b = document.getElementById(dir === 'next' ? 'nqd-nav-next' : 'nqd-nav-prev');
      return !!(b && b.disabled);
    }
    function releaseSheet(el) {
      if (!el) return;
      el.style.transition = '';
      el.style.transform = '';
      el.style.willChange = '';
    }
    function springBack() {
      var el = sheet; sheet = null; locked = false;
      if (!el) { clipX(false); return; }
      if (reduceMotion) { releaseSheet(el); clipX(false); return; }
      el.style.transition = 'transform 0.18s ease-out';
      el.style.transform = 'translateX(0px)';
      setTimeout(function() { releaseSheet(el); clipX(false); }, 200);
    }
    /* THE COMMIT HANDS OVER TO THE PAGE TURN; IT NO LONGER ANIMATES ITSELF.
       This used to slide the whole sheet off with translateX and slide the
       next one in from the other side — and then call triggerChapterNav,
       which runs reader.css's 3-D turn. So every swipe played TWO animations
       back to back: a flat sideways slide, then the page flipping. That is
       what "I get the slide effect and then the page turn animation" was.

       The drag still follows the finger, because that is what makes a swipe
       feel like paper under your hand. Only the RELEASE changed: the sheet's
       transform is dropped at once so the turn starts from a clean slate,
       and the flip is the whole of the commit animation. One gesture, one
       animation. */
    function completeTurn(dir, dx) {
      var el = sheet; sheet = null; locked = false;
      releaseSheet(el);
      clipX(false);
      triggerChapterNav(dir);
    }

    document.addEventListener('touchstart', function(e) {
      live = false;
      if (locked || sheet) return;
      if (!e.touches || e.touches.length !== 1) return;
      var t = e.touches[0];
      if (t.clientX < 24 || t.clientX > window.innerWidth - 24) return;
      if (e.target.closest && e.target.closest(
        '#nav-sidebar, #sw-reader-footer, .controls-bottom, .controls-top, #glossary-panel, ' +
        '#xref-panel, #annotations-panel, #search-container, #search-results, #sel-toolbar, ' +
        '#hl-pop, #word-popup, #share-popup, #note-modal, input, textarea, select, button, a')) return;
      sx = t.clientX; sy = t.clientY; st = Date.now(); live = true; locked = false;
      fromWord = !!(e.target.closest && e.target.closest('.word-unit'));
    }, { passive: true });

    document.addEventListener('touchmove', function(e) {
      if (!live) return;
      if (!e.touches || e.touches.length !== 1 || window._swWordSelActive) {
        live = false;
        if (locked) springBack();
        return;
      }
      var t = e.touches[0];
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (!locked) {
        // A press that starts on a word may be a long-press-to-highlight in
        // progress: give it drift room (34px) before the page-drag may lock;
        // elsewhere 14px is enough. The selection timer itself survives 22px.
        var lockAt = fromWord ? 34 : 14;
        if (fromWord && window._swWselPending) return;
        /* ONE decision, taken once the gesture leaves the slop radius, with
           both axes judged on the same footing. The old pair of tests let
           horizontal win on its own 14px threshold while vertical had to
           clear 14px AND beat dx — so a thumb flick down, which arcs 15-25px
           sideways before it has travelled 14px down, satisfied the lock test
           on its first frame (dx 16, dy 8) and the sheet then slid left and
           right for the rest of the scroll. That was "swiping down moves it
           to the right or left". Now nothing moves until the gesture has left
           the slop, and at that moment a scroll wins unless the horizontal
           component clearly dominates. The verdict is final either way: a
           gesture ruled a scroll is dropped (live = false) and cannot come
           back as a page drag halfway down the screen. */
        if (Math.max(Math.abs(dx), Math.abs(dy)) < lockAt) return;
        if (Math.abs(dx) < 1.8 * Math.abs(dy)) { live = false; return; }
        try {
          var sel = window.getSelection();
          if (sel && !sel.isCollapsed && sel.toString().trim()) { live = false; return; }
        } catch (err) {}
        var pop = document.getElementById('hl-pop');
        if (pop && pop.classList.contains('visible')) { live = false; return; }
        sheet = currentSheet();
        if (!sheet) { live = false; return; }
        locked = true;
        lockDx = dx;
        sheet.style.willChange = 'transform';
        clipX(true);
      }
      e.preventDefault();
      if (sheet) {
        // The travel spent proving intent is subtracted, so the sheet is at 0
        // the instant it locks and moves with the finger from there. Applying
        // the raw dx snapped it sideways by the whole threshold in one frame.
        var mv = dx - lockDx;
        // a turn that cannot happen (first/last chapter) drags with resistance
        var blocked = navDisabled(mv > 0 ? 'next' : 'prev');
        sheet.style.transform = 'translateX(' + (blocked ? mv / 3 : mv) + 'px)';
      }
    }, { passive: false });

    document.addEventListener('touchend', function(e) {
      if (!live) return;
      live = false;
      if (!locked || !sheet) return;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) { springBack(); return; }
      // Measured from the lock, not the touch, so the distance tested is the
      // distance the sheet actually travelled under the finger.
      var dx = (t.clientX - sx) - lockDx, dt = Math.max(Date.now() - st, 1);
      var dir = dx > 0 ? 'next' : 'prev';
      var flick = Math.abs(dx) / dt > 0.5 && Math.abs(dx) > 40;
      if ((Math.abs(dx) > window.innerWidth * 0.28 || flick) && !navDisabled(dir)) {
        completeTurn(dir, dx);
      } else {
        springBack();
      }
    }, { passive: true });

    document.addEventListener('touchcancel', function() {
      live = false;
      if (locked) springBack();
    }, { passive: true });
  }

  // Touch word-range selection: iOS cannot drag a native selection across the
  // interlinear's per-word islands, so on touch the Hebrew line is selected
  // here instead — hold a word, sweep across its neighbours (each gets a
  // preview tint), release, and the highlight popover opens on the range.
  function installTouchWordSelection() {
    if (window._swWselHooked) return;
    window._swWselHooked = true;
    if (!document.getElementById('hl-pop')) return;
    var timer = null, active = false, anchorWu = null, panelWords = null, lastRange = [];
    var startX = 0, startY = 0;

    function clearTint() {
      for (var i = 0; i < lastRange.length; i++) lastRange[i].classList.remove('wsel');
      lastRange = [];
    }
    // Wrap the page's hide/show so the preview tint always clears with the
    // popover, and so the native-selection path can't tear down a custom
    // range (it sees a collapsed native selection and would dismiss).
    if (typeof window._hideSelToolbar === 'function' && !window._hideSelToolbar._wselWrapped) {
      var origHide = window._hideSelToolbar;
      var wrappedHide = function() { clearTint(); return origHide.apply(this, arguments); };
      wrappedHide._wselWrapped = true;
      window._hideSelToolbar = wrappedHide;
    }
    if (typeof window._showSelToolbar === 'function' && !window._showSelToolbar._wselWrapped) {
      var origShow = window._showSelToolbar;
      var wrappedShow = function() {
        if (lastRange.length) return;
        return origShow.apply(this, arguments);
      };
      wrappedShow._wselWrapped = true;
      window._showSelToolbar = wrappedShow;
    }
    function wordFromPoint(x, y) {
      var el = document.elementFromPoint(x, y);
      return el && el.closest ? el.closest('.word-unit[data-wid]') : null;
    }
    function rangeBetween(a, b) {
      if (!panelWords) return [a];
      var ia = panelWords.indexOf(a), ib = panelWords.indexOf(b);
      if (ia < 0 || ib < 0) return [a];
      var lo = Math.min(ia, ib), hi = Math.max(ia, ib);
      return panelWords.slice(lo, hi + 1);
    }
    function setRange(words) {
      clearTint();
      lastRange = words;
      for (var i = 0; i < words.length; i++) words[i].classList.add('wsel');
    }
    function cancel() {
      if (timer) { clearTimeout(timer); timer = null; window._swWselPending = false; }
      if (active) { clearTint(); active = false; window._swWordSelActive = false; }
      anchorWu = null;
    }
    document.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) { cancel(); return; }
      var t = e.touches[0];
      // A tap outside a stale popover dismisses it — the custom range has no
      // native selection whose collapse would do it.
      var pop = document.getElementById('hl-pop');
      if (pop && pop.classList.contains('visible') && !(e.target.closest && e.target.closest('#hl-pop'))) {
        try {
          var sel = window.getSelection();
          if (!sel || sel.isCollapsed) window._hideSelToolbar();
        } catch (eSel) {}
      }
      if (!e.target.closest) return;
      var wu = e.target.closest('.word-unit[data-wid]');
      if (!wu || !e.target.closest('.hw')) return;
      anchorWu = wu; startX = t.clientX; startY = t.clientY;
      window._swWselPending = true;
      timer = setTimeout(function() {
        timer = null;
        window._swWselPending = false;
        active = true;
        window._swWordSelActive = true;
        var panel = anchorWu.closest('.chapter-panel') || anchorWu.closest('.page') || document;
        panelWords = Array.prototype.slice.call(panel.querySelectorAll('.word-unit[data-wid]'));
        setRange([anchorWu]);
      }, 250);
    }, { passive: true });
    document.addEventListener('touchmove', function(e) {
      var t = e.touches && e.touches[0];
      if (!t) return;
      if (timer && (Math.abs(t.clientX - startX) > 28 || Math.abs(t.clientY - startY) > 28)) {
        clearTimeout(timer); timer = null; anchorWu = null;
        window._swWselPending = false;
        return;
      }
      if (!active) return;
      e.preventDefault();
      var wu = wordFromPoint(t.clientX, t.clientY);
      if (wu && anchorWu) setRange(rangeBetween(anchorWu, wu));
    }, { passive: false });
    document.addEventListener('touchend', function(e) {
      if (timer) { clearTimeout(timer); timer = null; anchorWu = null; window._swWselPending = false; }
      if (!active) return;
      e.preventDefault();
      active = false;
      window._swWordSelActive = false;
      anchorWu = null;
      if (!lastRange.length) return;
      window._selWordUnits = lastRange.slice();
      window._selMode = 'word';
      window._selTier = 'hw';
      var pop = document.getElementById('hl-pop');
      var rowHl = document.getElementById('hl-row-hl');
      var rowUl = document.getElementById('hl-row-ul');
      var noteRow = document.getElementById('hl-note-row');
      if (rowHl) rowHl.style.display = 'flex';
      if (rowUl) rowUl.style.display = 'flex';
      if (noteRow) noteRow.style.display = 'none';
      pop.classList.add('visible');
      if (typeof window._updateSelToolbarIndicators === 'function') window._updateSelToolbarIndicators();
    }, { passive: false });
    document.addEventListener('touchcancel', cancel, { passive: true });
    document.addEventListener('contextmenu', function(e) {
      if (active) e.preventDefault();
    });
  }

  function syncQuickDockLayout() {
    var footer = getReaderFooter();
    if (!footer || !_quickDockInstalled) return;
    try {
      footer.style.display = 'flex';
      var h = footer.offsetHeight + 'px';
      document.documentElement.style.setProperty('--sw-reader-footer-h', h);
      document.documentElement.style.setProperty('--sw-quick-dock-h', h);
    } catch (e) {}
    syncReaderPageChromePadding();
  }

  function firstChapterIdForVolume(volKey) {
    var vol = VOLUMES[volKey];
    if (!vol || !vol.divisions) return null;
    for (var d = 0; d < vol.divisions.length; d++) {
      var books = vol.divisions[d].books;
      if (!books) continue;
      for (var i = 0; i < books.length; i++) {
        var b = books[i];
        if (b.isFront) continue;
        return b.prefix + '1';
      }
    }
    var fb = vol.divisions[0].books[0];
    return fb ? (fb.isFront ? fb.prefix : fb.prefix + '1') : null;
  }

  /* ── The reader footer, 2026-09-04: the Spanish/Samoan shape ──────────
       [ next ]  Interlinear · Hebrew · Dual · Translit · Nikkud  [ prev ]
     One row. The five modes are the page's own .controls-bottom buttons,
     re-labelled short and moved in here; the two arrows flank them.

     The modes drawer, its grip, and the separate chapter-nav row are gone:
     three bands of chrome under the reading were the complaint, and the
     drawer's "collapsed by default on phones" put the modes out of reach
     on the device they matter most on.

     Arrow direction is HEBREW-NATIVE and matches the swipe: the next
     chapter is to the LEFT, as the next page of a Hebrew book is, so the
     left arrow is Next and the right arrow is Previous. The Samoan reader
     reads left-to-right and is mirrored; the shape is ported, not the
     direction. */
  var MODE_SHORT = {
    'btn-inter': ['Interlinear', 'Inter'],
    'btn-heb':   ['Hebrew', 'Heb'],
    'btn-dual':  ['Dual', 'Dual'],
    'btn-translit': ['Translit', 'Tr'],
    'btn-nikkud':   ['Nikkud', 'Nk']
  };

  function relabelModeButtons(modeBar) {
    modeBar.querySelectorAll('button').forEach(function(b) {
      var pair = MODE_SHORT[b.id];
      if (!pair) return;
      /* keep the full old text as the accessible name and the tooltip */
      var full = (b.textContent || '').replace(/\s+/g, ' ').trim();
      if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', full);
      if (!b.title) b.title = full;
      b.textContent = pair[0];
      b.setAttribute('data-short', pair[1]);
      b.classList.add('nqd-mode');
    });
  }

  function createArrowButton(which) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nqd-nav-btn nqd-nav-' + which;
    btn.id = which === 'prev' ? 'nqd-nav-prev' : 'nqd-nav-next';
    btn.setAttribute('aria-label', which === 'prev' ? 'Previous chapter' : 'Next chapter');
    /* the arrow and the number of the chapter it goes to (his word 2026-12-02,
       "lets do 1-5"): next is on the LEFT, as the next page of a Hebrew book is,
       and on the plain chapter pages "←" is the previous one, so the number says
       where each goes and the direction never has to be guessed. The app's
       chapter row has shown it since 2026-09-20 (shell_end.js). */
    var svgArrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (which === 'next' ? '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>'
                        : '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>') +
      '</svg>';
    var num = '<span class="nqd-nav-n" aria-hidden="true"></span>';
    btn.innerHTML = which === 'next' ? svgArrow + num : num + svgArrow;
    btn.onclick = function() { triggerChapterNav(which); };
    return btn;
  }

  function createQuickDock() {
    if (_quickDockInstalled) return;
    if (_config && _config.hub) return;
    var modeBar = document.querySelector('.controls-bottom');
    if (!modeBar) return;

    _quickDockInstalled = true;
    document.body.classList.add('sw-has-quick-dock');

    var footer = document.createElement('footer');
    footer.id = 'sw-reader-footer';
    footer.className = 'sw-reader-footer';
    footer.setAttribute('role', 'contentinfo');
    footer.setAttribute('aria-label', 'Reader footer');

    var row = document.createElement('div');
    row.className = 'nqd-row nqd-dock';
    row.setAttribute('role', 'toolbar');
    row.setAttribute('aria-label', 'Chapter navigation and reading modes');

    relabelModeButtons(modeBar);
    modeBar.classList.add('sw-footer-modes');
    modeBar.id = modeBar.id || 'sw-footer-modes';

    /* the arrows are in the HEADER, flanking the chapter pill (site_chrome.js);
       the footer is the five modes and nothing else */
    row.appendChild(modeBar);
    footer.appendChild(row);
    /* either script may finish first: leave the factory where the header
       can find it, and also try now in case the header is already built */
    window.swArrowFactory = createArrowButton;
    try { if (typeof window.swMountChapterNav === 'function') window.swMountChapterNav(createArrowButton); } catch (eArr) {}

    document.body.appendChild(footer);
    document.body.classList.add('sw-footer-ready');
    syncQuickDockActive();
    hookDockChapterNavSync();
    installSwipeChapterNav();
    installTouchWordSelection();

    window.addEventListener(
      'resize',
      function() {
        syncQuickDockLayout();
      },
      { passive: true }
    );

    setTimeout(syncQuickDockLayout, 0);
    setTimeout(syncQuickDockLayout, 300);
    setTimeout(function() {
      try {
        if (typeof window.swMarkShellReady === 'function') window.swMarkShellReady();
      } catch (eReady) {}
    }, 0);
  }

  /* ── The reader footer is PINNED (user ruling 2026-09-08) ────────────
     A double-tap anywhere in the reading area used to sweep the footer
     away, and the hidden state persisted in localStorage. That is gone.
     The five modes are the only chrome left under the text, they are what
     a reader reaches for constantly, and a gesture that fires by accident
     mid-sentence was a bad trade for one row of pixels.

     Everything that hid it is deleted with it — the touch and dblclick
     listeners, the two body classes, and the display:none rules that stood
     in nav_engine.css and bom/bom.html. What remains here is the cleanup:
     a reader who hid the bar before today has '1' sitting in localStorage
     and no gesture left to undo it, so the state is cleared on load rather
     than left to strand them with no way to bring the modes back. */
  var RETIRED_FOOTER_KEYS = ['sw-reader-footer-hidden',
                             'bom-reader-footer-hidden',
                             'bom-hide-bottom-bar'];

  function pinReaderFooter() {
    document.body.classList.remove('reader-footer-hidden', 'hide-bottom-bar');
    for (var i = 0; i < RETIRED_FOOTER_KEYS.length; i++) {
      try { localStorage.removeItem(RETIRED_FOOTER_KEYS[i]); } catch (e) {}
    }
  }

  /* ── FIRST RUN: ONE QUESTION (the redesign, 2026-10-28) ────────────────
     A first-time reader is asked once how they will read, and the six
     volumes start that way: learning, the interlinear with each word's
     sound and meaning; side by side, the Hebrew beside the English, for a
     Hebrew speaker learning English as much as the other way (his word,
     2026-12-04: "its to teach both ways... the side by side needs to always
     show in the options"); reading, the Hebrew alone, every word still a tap
     from its card. The Hebrew interface asks the same three, mirrored. Anyone who has read here before (a view, a last-read
     record) is never asked; the answer is kept in sw-first-run. It writes
     the same per-volume keys the reader's own buttons write, then presses
     this page's buttons so the page in front of them changes at once. */
  var FIRST_RUN_KEY = 'sw-first-run';
  var FIRST_RUN_VOLS = ['bom', 'ot', 'nt', 'dc', 'pgp', 'jst'];
  /* Asked while this file is first read, before the reader saves anything:
     the page writes its last-read record the moment a chapter opens, so a
     check made after that took every newcomer for a returning reader. The
     view keys are not consulted: the app shell seeds them on first launch. */
  var FIRST_VISIT = (function () {
    try {
      if (localStorage.getItem(FIRST_RUN_KEY) || localStorage.getItem('sw-last-read')) return false;
      for (var i = 0; i < FIRST_RUN_VOLS.length; i++) if (localStorage.getItem('sw-last-read-' + FIRST_RUN_VOLS[i])) return false;
      return true;
    } catch (e) { return false; }
  })();
  /* A FRONT PAGE HAS NOTHING TO READ YET (2026-12-22): the box covered a volume's title page a second after a newcomer
     came to it from a search. It waits there, and is asked in the first chapter (update, below). */
  var _askInChapter = false;
  function onFrontPage() { return !_config.currentChapter || _config.currentChapter === 'landing'; }
  function askFirstRun() {
    if (!_config || _config.hub || !document.getElementById('btn-inter')) return;
    if (onFrontPage()) { _askInChapter = true; return; }
    try {
      if (localStorage.getItem(FIRST_RUN_KEY)) return;
      if (!FIRST_VISIT) { localStorage.setItem(FIRST_RUN_KEY, 'returning'); return; }
    } catch (e) { return; }
    var sheet = document.createElement('div');
    sheet.id = 'sw-first-run';
    /* A STRIP UNDER THE TEXT (his ruling, 2026-12-24). It was a box in the middle of the screen over the chapter, a
       third to two thirds of a phone, and modal. It is a strip at the foot now: the same three choices, the chapter
       above it readable and tappable, so it is a region of the page and not a dialog, and takes no focus from the
       reader. Its close button, like Escape, keeps the view already on the page. Its look is nav_engine.css. */
    sheet.setAttribute('role', 'region');
    sheet.setAttribute('aria-labelledby', 'sw-fr-title');
    sheet.innerHTML =
      '<div class="sw-fr-card">' +
        '<button type="button" class="sw-fr-close" aria-label="' + T('Close') + '">\u00D7</button>' +
        '<h2 id="sw-fr-title">' + T('How will you read?') + '</h2>' +
        '<button type="button" class="sw-fr-opt" data-view="inter"><b>' + T('I\u2019m learning Hebrew') + '</b>' +
          '<span>' + T('Every word with its sound and its meaning under it') + '</span></button>' +
        '<button type="button" class="sw-fr-opt" data-view="dual"><b>' + T('Hebrew and English side by side') + '</b>' +
          '<span>' + T('Each verse in Hebrew beside its English, to learn either language') + '</span></button>' +
        '<button type="button" class="sw-fr-opt" data-view="heb"><b>' + T('I read Hebrew') + '</b>' +
          '<span>' + T('The Hebrew text; tap any word for its meaning') + '</span></button>' +
        '<p class="sw-fr-note">' + T(window.swInApp && window.swInApp() ? 'You can change this any time in Settings.' : 'You can change this any time under Aa.') + '</p>' +
      '</div>';
    sheet.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.sw-fr-close')) { putAway(); return; }
      var opt = e.target.closest && e.target.closest('.sw-fr-opt');
      if (!opt) return;
      var view = opt.getAttribute('data-view'), learn = view === 'inter';
      try {
        FIRST_RUN_VOLS.forEach(function (v) {
          localStorage.setItem(v + '-view-mode', view);
          localStorage.setItem(v + '-show-translit', learn ? '1' : '0');
          localStorage.setItem(v + '-no-nikkud', '0');
        });
        localStorage.setItem(FIRST_RUN_KEY, learn ? 'learning' : view === 'dual' ? 'both' : 'reading');
      } catch (e2) {}
      var press = function (id, want) {
        var b = document.getElementById(id);
        if (b && b.classList.contains('active') !== want) b.click();
      };
      press('btn-' + view, true);
      press('btn-translit', learn);
      press('btn-nikkud', false);
      sheet.remove();
    });
    /* Escape puts it away from anywhere on the page, with the view already on the page (the word-by-word one),
       remembered like any other choice so it is not asked again. It is not modal: Tab goes where Tab goes. */
    function putAway() {
      try { localStorage.setItem(FIRST_RUN_KEY, 'learning'); } catch (e4) {}
      sheet.remove(); document.removeEventListener('keydown', onKey, true);
    }
    function onKey(e) {
      if (!sheet.parentNode) { document.removeEventListener('keydown', onKey, true); return; }
      var k = e.key || '';
      if (k === 'Escape' || k === 'Esc') { e.preventDefault(); putAway(); }
    }
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(sheet);
  }

  /* ── A REFERENCE IS A PLACE (the redesign, 2026-10-28) ────────────────
     "Mosiah 5", "alma 32:21", "1 Ne 3", "D&C 76:22" -> { label, path } with
     path root-relative (bom/bom.html#alma-32:21), the reader's own deep link;
     anything else -> null. ONE HOME: the web shell's Search panel and both
     apps' native Search call NavEngine.parseRef. Book names match from their
     start in the drawer's order (Book of Mormon first); the JST is left out,
     its entries being numbered by file position. */
  function parseRef(q) {
    var m = /^\s*(.+?)\s*(\d+)(?:\s*[:.]\s*(\d+))?\s*$/.exec(String(q || ''));
    if (!m) return null;
    var name = m[1].toLowerCase().replace(/[.\s]/g, ''), ch = +m[2], v = m[3] ? +m[3] : 0;
    if (!name || /^\d+$/.test(name)) return null;
    var hit = null;
    VOL_KEYS.forEach(function (vk) {
      var vol = VOLUMES[vk];
      if (hit || !vol || vk === 'jst') return;
      (vol.divisions || []).forEach(function (d) { (d.books || []).forEach(function (b) {
        if (hit || b.isFront) return;
        if (vk === 'dc') {
          if (/^(d&c|dc|doctrineandcovenants|section|sec)$/.test(name) && b.en === 'Section ' + ch)
            hit = { vk: vk, id: b.prefix + '1', label: 'D&C ' + ch + (v ? ':' + v : '') };
          return;
        }
        var en = String(b.en || '').toLowerCase().replace(/[.\s]/g, '');
        if (en.indexOf(name) === 0 && ch >= 1 && ch <= (b.ch || 1))
          hit = { vk: vk, id: b.prefix + ch, label: b.en + ' ' + ch + (v ? ':' + v : '') };
      }); });
    });
    if (!hit) return null;
    return { label: hit.label,
             path: VOLUMES[hit.vk].page + '#' + buildHash(hit.vk, hit.id) + (v ? (hit.vk === 'bom' ? ':' + v : '&v=' + v) : '') };
  }

  /* A search hit shown to a reader. The index folds final letters (ם is
     stored as מ) so a word matches wherever it stands; the snippet gets
     them back at each word's end, and is cut at whole words. Returns
     [before, match, after], ellipses included, for the caller to escape. */
  var FINAL_OF = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'צ': 'ץ', 'פ': 'ף' };
  function hebFinals(s) {
    return String(s || '').replace(/[כמנצפ](?=$|[^א-ת])/g, function (c) { return FINAL_OF[c]; });
  }
  function snipParts(text, pos, len, before, after, isHeb) {
    text = String(text || '');
    var end = pos + len, lo = Math.max(0, pos - before), hi = Math.min(text.length, end + after), sp;
    if (lo > 0) { sp = text.indexOf(' ', lo); lo = (sp >= 0 && sp < pos) ? sp + 1 : text.lastIndexOf(' ', pos) + 1; }
    if (hi < text.length) { sp = text.lastIndexOf(' ', hi); if (sp > end) hi = sp; else { sp = text.indexOf(' ', end); hi = sp < 0 ? text.length : sp; } }
    var t = text.slice(lo, hi);
    if (isHeb) t = hebFinals(t);
    return [(lo > 0 ? '… ' : '') + t.slice(0, pos - lo), t.slice(pos - lo, end - lo), t.slice(end - lo) + (hi < text.length ? ' …' : '')];
  }

  // ── Public API ──
  window.NavEngine = {
    parseRef: parseRef,
    snipParts: snipParts,
    init: function(config) {
      _config = config || {};
      _config.hub = !!_config.hub;
      // A reader turns chapters two ways: the pinned footer arrows and the
      // horizontal page swipe. Each page declares which it wants through
      // skipSwipeNav; init no longer overrides that declaration.
      createSidebar();
      document.addEventListener('keydown', onKeydown);
      document.addEventListener('touchstart', onTouchStart, { passive: true });
      document.addEventListener('touchend', onTouchEnd, { passive: true });

      // Hook into existing nav-label click
      var navLabel = document.getElementById('nav-label');
      if (navLabel) {
        navLabel.onclick = function(e) {
          e.stopPropagation();
          // On reader pages, the expected behavior is: open directly to "Books" for this volume.
          // (On the hub, the hamburger opens the Library view.)
          try {
            if (isOpen()) closeSidebar();
            else window.NavEngine.openToVolume(_config && _config.volume ? _config.volume : (VOLUMES.bom ? 'bom' : VOL_KEYS[0]));
          } catch(err) {
            toggleSidebar();
          }
        };
      }
      pinReaderFooter();
      createQuickDock();
      installVersePositionTracker();
      updateContinueButton();   // the landing's primary button, every volume
      consumeLanding();         // finish a cross-volume Return on the verse, not the chapter
      restoreReturnPoint();     // a study reference may have sent us here from another volume
      setTimeout(askFirstRun, 900);   // once, for a first-time reader (the redesign)
    },
    open: openSidebar,
    openBooks: openBooksForCurrentVolume,
    chapterNav: triggerChapterNav,
    openJumpSearch: openSidebarAndFocusSearch,
    close: closeSidebar,
    toggle: toggleSidebar,
    update: function(chapterId) {
      _config.currentChapter = chapterId;
      if (_askInChapter && !onFrontPage()) { _askInChapter = false; setTimeout(askFirstRun, 900); }
      updateBreadcrumb();
      try { syncChapterCenterBtn(); } catch (ePill) {}
      saveReadingPosition(_config.volume, chapterId);
      rememberTorahDockChapter(chapterId);
      syncQuickDockActive();
      syncDockChapterNav();
      ensureContinueReadingChip();
    },
    openCurrentBookChapters: openCurrentBookChapters,
    openBooksForCurrentVolume: openBooksForCurrentVolume,
    /* "Where am I" — see currentVerseNum() above. The readers' history
       wrappers stamp this onto the entry being left so Back restores the
       verse rather than the top of the chapter. */
    currentVerseNum: currentVerseNum,
    openToVolume: function(volKey) {
      openSidebar();
      // Ensure we're in the "Books" view (not Library)
      try { setViewMode('books'); } catch(e) {}
      switchVolTab(volKey);
    },
    openToBook: function(bookId) {
      openSidebar();
      // Ensure we're in the "Books" view (not Library)
      try { setViewMode('books'); } catch(e) {}
      // Find which volume has this book
      var volKeys = VOL_KEYS;
      for (var v = 0; v < volKeys.length; v++) {
        var vol = VOLUMES[volKeys[v]];
        for (var d = 0; d < vol.divisions.length; d++) {
          for (var b = 0; b < vol.divisions[d].books.length; b++) {
            if (vol.divisions[d].books[b].id === bookId) {
              var volKey = volKeys[v];
              // For multi-chapter books, focus mode is the cleanest UX (chapters open immediately).
              try {
                if (typeof focusBook === 'function') {
                  focusBook(volKey, bookId);
                  return;
                }
              } catch(e) {}

              // Fallback: switch tab and open the chapter grid
              switchVolTab(volKey);
              setTimeout(function() {
                var grid = _sidebarEl.querySelector('.nav-ch-grid[data-book="' + bookId + '"]');
                var row = grid ? grid.previousElementSibling : null;
                if (grid && row) {
                  grid.classList.add('open');
                  row.classList.add('expanded');
                  grid.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }, 100);
              return;
            }
          }
        }
      }
    },
    getLastRead: function() {
      try {
        var data = localStorage.getItem('sw-last-read');
        return data ? JSON.parse(data) : null;
      } catch(e) { return null; }
    },
    resolveLastReadUrl: function(data) {
      return resolveLastReadUrl(data || this.getLastRead());
    },
    offline: {
      downloadThisVolume: offlineDownloadCurrentVolume,
      removeThisVolume: offlineRemoveCurrentVolume,
      status: function() {
        try {
          var meta = _loadOfflineMeta();
          return meta && _config && _config.volume ? (meta[_config.volume] || null) : null;
        } catch(e) { return null; }
      }
    },
    searchBooks: function(query) {
      return searchBooks(query);
    },
    buildHash: function(volKey, chapterId) {
      return buildHash(volKey, chapterId);
    },
    refreshBookmarksUI: renderBookmarks,
    renderOfflineStatusPublic: renderOfflineStatus,
    mountStudyToolsIntoXrefPanel: mountStudyToolsIntoXrefPanel,
    VOLUMES: VOLUMES
  };
})();


/* ═══════════════════════════════════════════════════════════════════════
   SWLayers — the one arbitrator for every overlay surface
   ═══════════════════════════════════════════════════════════════════════
   THE BUG THIS EXISTS TO KILL: the drawer, the Study panel and the word
   popup were three independent overlays that knew nothing about each
   other. All three could be open at once, each sized without reference to
   the others, so on an 820px viewport the drawer (360) plus Study (380)
   covered 740px and the reader survived as an 80px sliver with a centred
   popup on top of it. closeAllPanels() existed but omitted the Study panel
   and was bound to Escape only — nothing called it when a NEW layer opened.

   The rule is opening, not closing: a surface that opens must displace the
   surfaces it cannot share the screen with. Ranks come from the same names
   as the z-index scale in sw_theme.css, so layer order and layer behaviour
   can never drift apart.

     panel   drawer · Study · glossary · annotations
             -> closes every other panel and every popover.
                Side panels are mutually exclusive: one at a time, always.
     popover word popup · share · highlight pop · selection toolbar
             -> closes other popovers. Closes panels ONLY when the viewport
                is too narrow to hold a panel and a popover side by side.
     sheet   shortcuts · root scorecard panel
             -> closes everything. A sheet owns the screen.

   No call sites were edited to get this. A MutationObserver watches the
   class and style attributes of every registered surface, so a page that
   ships its own copy of the open/close functions (bom.html does) is
   arbitrated identically without knowing this file exists.
   ═══════════════════════════════════════════════════════════════════════ */
window.SWLayers = (function () {
  'use strict';

  /* Width below which a panel and a popover cannot coexist. A 380px panel
     plus a 460px popup needs 840 before they stop overlapping; 1000 leaves
     the reading column something to be. */
  var COEXIST_MIN = 1000;

  var SURFACES = [
    { id: 'nav-sidebar',       kind: 'panel',   side: 'left'  },
    { id: 'glossary-panel',    kind: 'panel',   side: 'left'  },
    { id: 'xref-panel',        kind: 'panel',   side: 'right' },
    { id: 'annotations-panel', kind: 'panel',   side: 'right' },
    { id: 'word-popup',        kind: 'popover' },
    { id: 'share-popup',       kind: 'popover' },
    { id: 'hl-pop',            kind: 'popover' },
    { id: 'sel-toolbar',       kind: 'popover' },
    { id: 'shortcuts-overlay', kind: 'sheet'   },
    { id: 'rsc-panel',         kind: 'sheet'   }
  ];

  /* Named close functions the pages already define. Preferred over blunt
     DOM edits so each surface still runs its own teardown (saved scroll
     position, aria state, focus return). Falls back when absent. */
  var CLOSERS = {
    'nav-sidebar':       ['closeSidebar'],
    'glossary-panel':    ['closeGlossary'],
    'xref-panel':        ['closeXrefPanel'],
    'annotations-panel': ['closeAnnotationsPanel'],
    'word-popup':        ['closePopup'],
    'share-popup':       ['closeSharePopup'],
    'shortcuts-overlay': ['closeShortcuts'],
    'rsc-panel':         ['closeRootScorecard', 'closeRscPanel']   /* plus RootScorecard.closePanel, below */
  };

  var _busy = false;          /* re-entry guard: closing fires the observer */
  var _obs  = null;

  function el(id) { return document.getElementById(id); }

  function isOpen(node) {
    if (!node) return false;
    if (node.classList.contains('open')) return true;
    var d = node.style.display;
    return d === 'block' || d === 'flex';
  }

  function close(surface) {
    var node = el(surface.id);
    if (!node || !isOpen(node)) return false;
    var fns = CLOSERS[surface.id] || [];
    for (var i = 0; i < fns.length; i++) {
      if (typeof window[fns[i]] === 'function') {
        try { window[fns[i]](); return true; } catch (e) {}
      }
    }
    if (surface.id === 'nav-sidebar' && window.NavEngine && NavEngine.close) {
      try { NavEngine.close(); return true; } catch (e) {}
    }
    if (surface.id === 'rsc-panel' && window.RootScorecard && RootScorecard.closePanel) {
      try { RootScorecard.closePanel(); return true; } catch (e) {}
    }
    node.classList.remove('open');
    if (node.style.display === 'block' || node.style.display === 'flex') {
      node.style.display = 'none';
    }
    return true;
  }

  /* TWO HALVES OF ONE GESTURE. The word card opens these panels from links on
     the card itself, so a panel is not a rival surface — it is the card's own
     deeper view. Arbitrating them apart meant the card was destroyed by the
     very tap that asked for more of the word it was showing, and there was
     nothing left to come back to. This holds at every width: on a narrow
     screen the panel covers the card completely, and closing the panel gives
     it back rather than leaving the reader to hunt for the word again.

     THE RULE IS "PANELS THE CARD LAUNCHES", and the list has to be complete or
     the bug simply moves. Only the cross-reference panel was listed, so the
     root headword and the Strong's number — which open the glossary at that
     lexeme — still destroyed the card, the same defect in a second doorway.
     Stacking needs no special case: #word-popup is already `--z-panel - 1`,
     one rank under ANY panel, so the card sits behind whichever it opened.

     #rsc-panel ("View all N references") is deliberately NOT here. It is a
     true modal — inset:0 at --z-sheet behind a 55% scrim — so a card left open
     underneath would be dimmed and unreachable; that path closes the card on
     purpose. Coexisting is for panels that sit BESIDE the reader, not over it. */
  /* Built from reader_surface.js's SW_CARD_PANELS so the arbiter and the
     outside-click closer cannot disagree about which panels the card owns —
     they did, and the glossary was in one list and not the other. */
  var COEXIST = ((window.SW_CARD_PANELS || ['xref-panel', 'glossary-panel'])
    .map(function (id) { return ['word-popup', id]; }));
  function coexists(a, b) {
    for (var i = 0; i < COEXIST.length; i++) {
      if ((COEXIST[i][0] === a && COEXIST[i][1] === b) ||
          (COEXIST[i][1] === a && COEXIST[i][0] === b)) return true;
    }
    return false;
  }

  /* Which open surfaces must yield to `opened`. */
  function displacedBy(opened) {
    var narrow = window.innerWidth < COEXIST_MIN;
    return SURFACES.filter(function (s) {
      if (s.id === opened.id) return false;
      if (!isOpen(el(s.id))) return false;
      if (coexists(opened.id, s.id)) return false;
      if (opened.kind === 'sheet')   return true;
      if (opened.kind === 'panel')   return s.kind === 'panel' || s.kind === 'popover';
      if (opened.kind === 'popover') return s.kind === 'popover' || (narrow && s.kind === 'panel');
      return false;
    });
  }

  /* Desktop: an open side panel INSETS the reader instead of covering it.
     Body classes drive it so the whole rule lives in reader.css. */
  function reflow() {
    var left = false, right = false;
    SURFACES.forEach(function (s) {
      if (s.kind !== 'panel' || !isOpen(el(s.id))) return;
      if (s.side === 'left') left = true; else right = true;
    });
    document.body.classList.toggle('sw-panel-left',  left);
    document.body.classList.toggle('sw-panel-right', right);
    document.body.classList.toggle('sw-panel-open',  left || right);
    /* A WORD CARD IS UP: the bottom row steps aside for it, so the card is in
       front of the bar (translator, 2026-10-29: "it should go in front of the
       bar"). The web shell's row reads this class (pwa_shell.css); the apps'
       rows hear it through shell_end.js. */
    document.body.classList.toggle('sw-card-open', isOpen(el('word-popup')));
  }

  function arbitrate(surface) {
    if (_busy) return;
    _busy = true;
    try {
      displacedBy(surface).forEach(close);
      reflow();
    } finally {
      _busy = false;
    }
  }

  function watch() {
    if (_obs) return;
    _obs = new MutationObserver(function (records) {
      if (_busy) return;
      for (var i = 0; i < records.length; i++) {
        var node = records[i].target;
        var surface = null;
        for (var j = 0; j < SURFACES.length; j++) {
          if (SURFACES[j].id === node.id) { surface = SURFACES[j]; break; }
        }
        if (surface && isOpen(node)) { arbitrate(surface); return; }
      }
      reflow();
    });
    SURFACES.forEach(function (s) {
      var node = el(s.id);
      if (node) _obs.observe(node, { attributes: true, attributeFilter: ['class', 'style'] });
    });
    reflow();
  }

  /* Surfaces are created lazily on some pages — re-scan for any we missed.

     A surface built and opened in the SAME tick (#rsc-panel is inserted
     with .open already set) produces no attribute mutation after we start
     observing it, so adoption must arbitrate on the spot. Without this the
     references sheet opened on top of the drawer instead of replacing it. */
  function rescan() {
    if (!_obs) { watch(); return; }
    var justOpened = null;
    SURFACES.forEach(function (s) {
      var node = el(s.id);
      if (node && !node.__swWatched) {
        node.__swWatched = true;
        _obs.observe(node, { attributes: true, attributeFilter: ['class', 'style'] });
        if (isOpen(node)) justOpened = s;
      }
    });
    if (justOpened) arbitrate(justOpened);
    else reflow();
  }

  function closeAll() {
    _busy = true;
    try { SURFACES.forEach(close); reflow(); } finally { _busy = false; }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', watch);
  } else {
    watch();
  }
  document.addEventListener('DOMContentLoaded', rescan);
  window.addEventListener('load', rescan);
  window.addEventListener('resize', reflow);

  /* Surfaces built on first use — #rsc-panel, the "View all references"
     sheet, is created the first time it opens, long after load. Watching
     only at startup left it unarbitrated: it appeared over the word popup
     and whatever panel was open. Watch <body> for new children and adopt
     any registered surface the moment it is inserted. */
  var _bodyObs = new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i++) {
      var added = records[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        var n = added[j];
        if (n.nodeType !== 1 || !n.id) continue;
        for (var k = 0; k < SURFACES.length; k++) {
          if (SURFACES[k].id === n.id) { rescan(); return; }
        }
      }
    }
  });
  function watchBody() {
    if (document.body) _bodyObs.observe(document.body, { childList: true });
  }
  if (document.body) watchBody();
  else document.addEventListener('DOMContentLoaded', watchBody);

  return {
    closeAll:  closeAll,
    rescan:    rescan,
    reflow:    reflow,
    isOpen:    function (id) { return isOpen(el(id)); },
    openCount: function () { return SURFACES.filter(function (s) { return isOpen(el(s.id)); }).length; },
    SURFACES:  SURFACES
  };
})();
