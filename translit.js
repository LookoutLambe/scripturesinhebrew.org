/**
 * translit.js — the Hebrew transliterator, for every volume.
 *
 * It existed twice: once in reader_ui.js for the five sibling volumes and once
 * inline in bom.html, ~200 lines each. The engine itself (_tlPointed) was
 * byte-identical, but the two wrappers were not, and the drift checker only
 * ever compared the engine — so the differences sat unnoticed:
 *
 *   · transliterate() in reader_ui stripped the ketiv/qere asterisk and
 *     guarded against null; bom.html's did neither.
 *   · _translitRaw built its unpointed dictionary key with different ranges:
 *     reader_ui stripped the shin/sin dots, bom.html preserved them. That is
 *     the difference that once made שׁוּב key as four characters and miss the
 *     three-character entry, hiding the meaning of 418 roots. It is unreachable
 *     on this corpus — no _tlKnown entry and no corpus form is unpointed AND
 *     dotted — but it was a live trap waiting for the first one.
 *
 * The stricter reading of each wins here. Sharing also means the file is
 * fetched and parsed ONCE for a reader moving between volumes, instead of
 * riding inline inside a 12,000-line document on one page and inside
 * reader_ui.js on the other five.
 *
 * NOT here: _stripNikkud. The two copies of THAT are deliberately different —
 * reader_ui strips everything including the maqqef and the shin/sin dots,
 * bom.html preserves them — because they answer different questions. Merging
 * them by name would reintroduce exactly the bug described above. They stay
 * where they are, under the names their own files give them.
 */
(function () {
  'use strict';

  /* Received spellings that beat the mechanical rules. TWO KINDS live here:
     the Book of Abraham astronomy names, which are spelled the way that book
     spells them, and words the corpus writes with a plain qamats where a
     qamats QATAN is meant (or without the dagesh that makes a bet a 'b') —
     "its korban", not karban.

     KEYED ON THE POINTED FORM, NOT THE CONSONANTS. It used to strip all the
     pointing before looking the word up, so one entry spoke for every word
     sharing its letters: 'חרבה' -> "chorba" was being applied to six different
     words, among them חֲרֵבָה "dry"; 'וארד' -> "vaord" was overriding וָאֵרֵד,
     "and I went down", five times. Sixteen of the forty-five keys covered more
     than one word. A patch for one word must not speak for another.

     WRITTEN AS SYLLABLES, THE STRESSED ONE IN CAPITALS, like every other word
     on the page (2026-11-02). They used to be flat strings ("kolob",
     "antipus"), the only words on the page without a syllable break or a
     stress, and the reading voice, which now says the line under the word
     (read_aloud.js ipaOf), had nothing to go by. The stress is the engine's
     own for the word (the table's where it has one: AN/ti/pus, RI/pe/la; the
     last vowel else). An ʾ or ʿ marks a syllable that opens on an alef or an
     ayin, for the voice's glottal stop (a shureq conjunction opens on its bare
     u); the page drops them (_tlPopular). */
  var _tlReceived = {
                      'אֳלִיבְלִישׁ':'ʾo/lib/LISH', 'בְּבָשְׁתָּם':'be/vosh/TAM', 'בְּקָרְבָּן':'ve/kor/BAN',
                      'בְּקוֹלֹב':'be/ko/LOB', 'בְקָרְבָּן':'ve/kor/BAN', 'בָשְׁתָּם':'bosh/TAM',
                      'הַקָּרְבָּן':'hak/kor/BAN', 'הַקׇּרְבָן':'hak/kor/BAN', 'וְאָרְכָּהּ':'ve/ʾor/KA',
                      'וְהַקָּרְבָּן':'ve/hak/kor/BAN', 'וְחָרְבָּנָם':'ve/chor/ba/NAM', 'וְלִשְׁלָשְׁתְּכֶם':'ve/lish/losh/te/KHEM',
                      'וָאָרְדְּ':'va/ʾORD', 'וּנְבָזְבְּיָתָךְ':'un/voz/be/ya/TAKH', 'וּשְׁלָשְׁתָּם':'ush/losh/TAM',
                      'וּשְׂמֹאול':'us/MOL', 'חָרְבָּנָהּ':'chor/ba/NA', 'כְּקָרְבַּן':'ke/kor/BAN',
                      'כְּרָחְבָּהּ':'ke/roch/BA', 'לְבָשְׁתְּכֶם':'le/vosh/te/KHEM', 'לְבָשְׁתֵּנוּ':'le/vosh/te/NU',
                      'לְקוֹלֹב':'le/ko/LOB', 'לְרָחְבָּהּ':'le/roch/BA', 'מִקּוֹלֹב':'mik/ko/LOB',
                      'מִשְּׂמֹאול':'mis/se/MOL', 'מֵהַשְּׂמֹאול':'me/has/se/MOL', 'מָרָדְתָּא':'ma/rod/TA',
                      'עָצְבְּכֶם':'ʿots/be/KHEM', 'קָרְבָּנְךָ':'kor/ba/ne/KHA', 'קָרְבָּנָהּ':'kor/ba/NA',
                      'קוֹלֹב':'ko/LOB', 'קוֹקַאוּבְּאֵם':'ko/ka/ʾu/be/ʾAM', 'קוֹקֹב':'ko/KOB',
                      'הַשְּׂמֹאול':'has/se/MOL', 'שְׂמֹאולֵךְ':'se/mo/LEKH', 'שְׂמֹאולֶךָ':'se/mo/LEKH', 'שְׂמֹאולָם':'se/mo/LAM', 'בִּשְׂמֹאולָהּ':'bis/mo/LA', 'שְׂמֹאולָהּ':'se/mo/LA',
                      'שְׂמֹאול':'se/MOL', 'שְׂמֹאולֶךָ':'se/mo/LEKH', 'שִׁינֵהָה':'shi/ne/HAH',
                      /* Restoration names (Book of Mormon, D&C): the dagesh after a vowel
                         letter only hardens the consonant, as the English spells it
                         (Antipus, Riplakish, Brigham, Independence, Pulsipher). Without
                         these the forte rule would double it: antippus, beriggam. */
                      'אַנְטִיפּוּס':'ʾAN/ti/pus', 'לְאַנְטִיפּוּס':'le/ʾAN/ti/pus', 'אַנְטִיפָּרָה':'ʾan/ti/PA/ra', 'אַנְטִיפַּס':'ʾAN/ti/pas', 'רִיפְּלָקִישׁ':'ri/pe/LA/kish', 'וְרִיפְּלָקִישׁ':'ve/ri/pe/LA/kish', 'רִיפְּלָה':'RI/pe/la', 'רִיפְּלִיאַנְקוּם':'ri/pe/li/ʾan/KUM', 'בְּרִיגָּם':'be/ri/GAM', 'אִינְדִּיפֶּנְדֶּנְס':'ʾin/di/pen/DENS', 'בְּאִינְדִּיפֶּנְדֶּנְס':'be/ʾin/di/pen/DENS', 'פּוּלְסִיפֶּר':'pul/si/PER'
  };

  var _tlKnown = {
    '\u05D0\u05D1':'av','\u05D0\u05D7':'ach','\u05D0\u05DC':'el','\u05D0\u05DD':'em','\u05D0\u05E9':'esh','\u05D0\u05EA':'et',
    '\u05D1\u05DF':'ben','\u05D2\u05D3':'gad','\u05D3\u05DD':'dam','\u05D7\u05D9':'chai','\u05D7\u05DF':'chen','\u05D9\u05D3':'yad',
    '\u05D9\u05DD':'yam','\u05DB\u05DC':'kol','\u05DB\u05DF':'ken','\u05DC\u05D1':'lev','\u05E2\u05D3':'ad','\u05E2\u05DC':'al',
    '\u05E2\u05DD':'am','\u05E8\u05D1':'rav','\u05E9\u05DD':'shem','\u05E9\u05E8':'sar',
    '\u05DB\u05D9':'ki','\u05DC\u05D0':'lo','\u05D2\u05DD':'gam','\u05DE\u05DF':'min','\u05D0\u05E9\u05E8':'asher',
    '\u05D0\u05D1\u05D3':'avad','\u05D0\u05D3\u05DD':'adam','\u05D0\u05D4\u05D1':'ahav','\u05D0\u05D5\u05E8':'or','\u05D0\u05DE\u05E8':'amar',
    '\u05D0\u05E0\u05E9':'enosh','\u05D0\u05E8\u05E5':'erets','\u05D1\u05D5\u05D0':'bo','\u05D1\u05D9\u05EA':'bayit','\u05D1\u05E0\u05D4':'banah',
    '\u05D1\u05E8\u05D0':'bara','\u05D1\u05E8\u05DA':'barakh','\u05D2\u05D3\u05DC':'gadal','\u05D2\u05DC\u05D4':'galah','\u05D3\u05D1\u05E8':'davar',
    '\u05D3\u05E8\u05DA':'derekh','\u05D4\u05DC\u05DA':'halakh','\u05D4\u05D9\u05D4':'hayah','\u05D4\u05DC\u05DC':'halal','\u05D4\u05E0\u05D4':'hinneh',
    '\u05D6\u05DB\u05E8':'zakhar','\u05D6\u05E8\u05E2':'zera','\u05D7\u05D3\u05E9':'chadash','\u05D7\u05D6\u05E7':'chazaq','\u05D7\u05D8\u05D0':'chata',
    '\u05D7\u05D9\u05D4':'chayah','\u05D7\u05DB\u05DD':'chakham','\u05D7\u05E0\u05DF':'chanan','\u05D7\u05E1\u05D3':'chesed','\u05D7\u05E8\u05D1':'cherev',
    '\u05D8\u05D5\u05D1':'tov','\u05D9\u05D3\u05E2':'yada','\u05D9\u05D3\u05D4':'yadah','\u05D9\u05D5\u05DD':'yom','\u05D9\u05DC\u05D3':'yalad',
    '\u05D9\u05E8\u05D0':'yare','\u05D9\u05E8\u05D3':'yarad','\u05D9\u05E8\u05E9':'yarash','\u05D9\u05E9\u05D1':'yashav','\u05D9\u05E9\u05E2':'yasha',
    '\u05D9\u05E9\u05E8':'yashar','\u05DB\u05D4\u05DF':'kohen','\u05DB\u05D5\u05DF':'kun','\u05DB\u05E4\u05E8':'kafar','\u05DB\u05E8\u05EA':'karat',
    '\u05DB\u05EA\u05D1':'katav','\u05DC\u05D7\u05DD':'lacham','\u05DC\u05DE\u05D3':'lamad','\u05DC\u05E7\u05D7':'laqach','\u05DE\u05DC\u05D0':'male',
    '\u05DE\u05DC\u05DA':'melekh','\u05DE\u05DC\u05DB\u05D5\u05EA':'malkhut','\u05DE\u05DC\u05DB\u05D5':'malkhu','\u05DE\u05E9\u05D7':'mashach','\u05DE\u05E9\u05DC':'mashal','\u05DE\u05E9\u05E4\u05D8':'mishpat','\u05DE\u05D5\u05EA':'mut',
    '\u05E0\u05D1\u05D0':'nava','\u05E0\u05D2\u05D3':'nagad','\u05E0\u05E4\u05DC':'nafal','\u05E0\u05E4\u05E9':'nefesh','\u05E0\u05E9\u05D0':'nasa',
    '\u05E0\u05EA\u05DF':'natan','\u05E1\u05E4\u05E8':'sefer','\u05E2\u05D1\u05D3':'avad','\u05E2\u05D1\u05E8':'avar','\u05E2\u05DC\u05D4':'alah',
    '\u05E2\u05DC\u05DD':'olam','\u05E2\u05DE\u05D3':'amad','\u05E2\u05E0\u05D4':'anah','\u05E2\u05E9\u05D4':'asah','\u05E4\u05E7\u05D3':'paqad',
    '\u05E6\u05D1\u05D0':'tsava','\u05E6\u05D3\u05E7':'tsedek','\u05E6\u05D5\u05D4':'tsavah','\u05E7\u05D3\u05E9':'qadash','\u05E7\u05D5\u05DD':'qum',
    '\u05E7\u05D5\u05DC':'qol','\u05E7\u05E8\u05D0':'qara','\u05E7\u05E8\u05D1':'qarav','\u05E8\u05D0\u05D4':'raah','\u05E8\u05D0\u05E9':'rosh',
    '\u05E8\u05D5\u05D7':'ruach','\u05E8\u05D7\u05DD':'racham','\u05E9\u05D5\u05D1':'shuv','\u05E9\u05DC\u05D7':'shalach','\u05E9\u05DC\u05DD':'shalam',
    '\u05E9\u05DE\u05E2':'shama','\u05E9\u05DE\u05E8':'shamar','\u05E9\u05E4\u05D8':'shafat','\u05EA\u05D5\u05E8':'torah',
    '\u05D0\u05DC\u05D4\u05D9\u05DD':'elohim','\u05D9\u05D4\u05D5\u05D4':'Adonai','\u05DC\u05D9\u05D4\u05D5\u05D4':'la-Adonai','\u05D1\u05D9\u05D4\u05D5\u05D4':'ba-Adonai','\u05DE\u05D9\u05D4\u05D5\u05D4':'me-Adonai','\u05DB\u05D9\u05D4\u05D5\u05D4':'ke-Adonai','\u05E9\u05D9\u05D4\u05D5\u05D4':'she-Adonai','\u05D5\u05D9\u05D4\u05D5\u05D4':'ve-Adonai','\u05D5\u05DC\u05D9\u05D4\u05D5\u05D4':'ve-la-Adonai','\u05D4\u05D9\u05D4\u05D5\u05D4':'ha-Adonai','\u05E0\u05D1\u05D9\u05D0':'navi','\u05EA\u05D5\u05E8\u05D4':'torah',
    '\u05E9\u05DC\u05D5\u05DD':'shalom','\u05D1\u05E8\u05D9\u05EA':'berit','\u05E0\u05E4\u05E9':'nefesh','\u05E8\u05D5\u05D7':'ruach',
    '\u05DE\u05E9\u05D9\u05D7':'mashiach','\u05EA\u05E4\u05DC\u05D4':'tefilah','\u05D0\u05DE\u05D5\u05E0\u05D4':'emunah','\u05EA\u05E9\u05D5\u05D1\u05D4':'teshuvah','\u05D2\u05D0\u05D5\u05DC\u05D4':'geulah'
  ,
    'חכמה':'chokhmah', 'חכמת':'chokhmat', 'חפץ':'chofets', 'עז':'oz', 'חק':'choq', 'אזן':'ozen', 'חפן':'chofen', 'קרבן':'qorban', 'שרש':'shoresh', 'מוסר':'musar', 'שופט':'shofet', 'נחלה':'nachalah'
  
  };

  /* ── Where the accent falls ──────────────────────────────────────────────
     ONE definition for the page: the chevron over the Hebrew
     (reader_surface.js applyStressMarks), the capitals in the transliteration
     below, and — the same rule written in Python — the voice
     (tools/build_phonemes.py default_stress). The volume's SW_STRESS table
     holds the Masoretic exceptions, read out of the Leningrad accents by
     tools/build_stress_map.py; a word absent from it takes the LAST VOWEL THAT
     CAN CARRY STRESS: not a sheva or a hataf, not the furtive patach under a
     final guttural, and the ־ַיִם ending takes it on the patach (שָׁמַיִם is
     sha-MA-yim). The chevron used to fall back to the last vowel point of any
     kind, which could set it under a silent sheva; now all three agree.

     A slot is counted as the table counts it: every vowel point, and the
     shureq — a dagesh inside a vav with no vowel after it. */
  function vowelSlots(w) {
    var out = [], i, c, nx;
    for (i = 0; i < w.length; i++) {
      c = w[i];
      if ((c >= 'ְ' && c <= 'ֻ') || c === 'ׇ') out.push(i);
      else if (c === 'ּ' && i > 0 && w[i - 1] === 'ו') {
        nx = w[i + 1] || ' ';
        if (!((nx >= 'ְ' && nx <= 'ֻ') || nx === 'ׇ')) out.push(i);
      }
    }
    return out;
  }
  function defaultStressSlot(w) {
    var sl = vowelSlots(w), k, i, j;
    if (!sl.length) return -1;
    /* the dual ending -ayim (patach, or qamats in pause) is stressed on its
       a-vowel: שָׁמַיִם, מִצְרָיִם — written plene, or as the qere with both
       vowels under the lamed, in either order, joiner or no joiner */
    var m = w.match(/[\u05B7\u05B8]\u05BC?\u05D9\u05B4\u05BC?[\u05DD\u05DF]$/) || w.match(/[\u05B7\u05B8]\u034F?\u05B4\u05D9?[\u05DD\u05DF]$/);
    if (m && sl.indexOf(m.index) >= 0) return sl.indexOf(m.index);
    m = w.match(/\u05B4[\u05B7\u05B8]\u05D9?[\u05DD\u05DF]$/);
    if (m && sl.indexOf(m.index + 1) >= 0) return sl.indexOf(m.index + 1);
    for (k = sl.length - 1; k >= 0; k--) {
      i = sl[k];
      if (w[i] >= 'ְ' && w[i] <= 'ֳ') continue;            /* a sheva or a hataf */
      if (w[i] === 'ַ') {                                      /* a furtive patach under a final het, ayin or he */
        j = i - 1;
        while (j >= 0 && w[j] >= '֑' && w[j] <= 'ׇ') j--;
        if (j >= 0 && 'חעה'.indexOf(w[j]) >= 0 && !/[א-ת]/.test(w.slice(i + 1)) && k > 0) continue;
      }
      return k;
    }
    return sl.length - 1;
  }
  function stressSlot(w) {
    var T = (typeof window !== 'undefined' && window.SW_STRESS) || null;
    if (T && T[w] !== undefined) return T[w];
    /* THE D&C ATTACHES THE SOF PASUQ TO A VERSE'S LAST WORD, and the table is
       keyed without it (build_stress_map.py resolve() strips it; it is not a
       vowel and it comes last, so the slot is the same). Looked up whole, every
       such word missed the table and took the default: Zarahemla, the last word
       of D&C 125:3, read za-ra-hem-LA there while the Book of Mormon read
       za-ra-HEM-la (found 2026-11-14). */
    if (T && w.charAt(w.length - 1) === '\u05C3') {
      var bare = w.slice(0, -1);
      if (T[bare] !== undefined) return T[bare];
    }
    return defaultStressSlot(w);
  }

  /* AND THE WORD WHERE IT STANDS. The table above is keyed on the form and
     holds the reading most of its occurrences have; the Masoretes accent the
     occurrence. קָרָא is ka-RA, and KA-ra before לָיְלָה in Genesis 1:5; אָנֹכִי
     is a-no-KHI, and a-NO-khi in pause. So the Old Testament's table carries a
     second one, SW_STRESS_AT (tools/build_stress_map.py occurrences(), read
     off the cantillation layer): by verse and word, the vowel that word's own
     accent marks wherever it is not the form's. `at` is the word's data-wid,
     "Genesis|1|5|5"; the answer is { part: slot } for the token's parts in
     order, or null. Asked with no `at` (a word card, a root, a heading) a
     word is its form, as before. */
  var _atRows = {};
  function occurrence(at) {
    var A = (typeof window !== 'undefined' && window.SW_STRESS_AT) || null, cut, key, row, m, i, e, d;
    if (!A || !at) return null;
    cut = at.lastIndexOf('|');
    if (cut < 0) return null;
    key = at.slice(0, cut);
    if (A[key] === undefined) return null;
    m = _atRows[key];
    if (!m) {
      m = _atRows[key] = {};
      row = A[key].split(' ');
      for (i = 0; i < row.length; i++) {
        e = row[i].split(':'); d = e[0].split('.');
        (m[d[0]] = m[d[0]] || {})[d[1] || 0] = +e[1];
      }
    }
    return m[at.slice(cut + 1)] || null;
  }

  /* `slot`: which vowel of this word carries the stress (stressSlot above, or
     the part's share of a maqqef chain's slot); -1 or null marks nothing. */
  /* THE SYLLABLES, THEN THE LINE. _tlSyllables reads one pointed word into its
     syllables as the engine spells them (ʾ and ʿ for alef and ayin, the long
     vowels marked) and says which syllable carries the stress; _tlPointed
     makes the page's line of that (the popular letters, the stressed syllable
     in capitals, slashes between). The reading voice reads the SAME syllables
     (read_aloud.js ipaOf), so what it says and what the page shows cannot
     part: the user, 2026-11-02, "it MUST go off of the transliteration lines". */
  function _tlSyllables(text, slot) {
    // Tetragrammaton: always read as Adonai (one piece, no stress mark: the voice has its own rule for the Name)
    var stripped = text.replace(/[\u0591-\u05BD\u05BF-\u05C0\u05C3-\u05C7]/g, '');
    var one = function (x) { return { syls: [x], stressed: -1 }; };
    if (stripped === '\u05D5\u05DC\u05D9\u05D4\u05D5\u05D4') return one('ve-la-Adonai');
    if (stripped === '\u05D4\u05D9\u05D4\u05D5\u05D4') return one('ha-Adonai');
    if (stripped === '\u05DC\u05D9\u05D4\u05D5\u05D4') return one('la-Adonai'); // לַיהוָה (qere)
    if (stripped === '\u05D1\u05D9\u05D4\u05D5\u05D4') return one('ba-Adonai');
    if (stripped === '\u05DE\u05D9\u05D4\u05D5\u05D4') return one('me-Adonai');
    if (stripped === '\u05DB\u05D9\u05D4\u05D5\u05D4') return one('ke-Adonai');
    if (stripped === '\u05E9\u05C1\u05D9\u05D4\u05D5\u05D4') return one('she-Adonai'); // שֶׁיֲהוָה, Psalm 144:15 (the strip keeps the shin's dot)
    if (stripped === '\u05D5\u05D9\u05D4\u05D5\u05D4') return one('ve-Adonai');
    if (stripped === '\u05D9\u05D4\u05D5\u05D4') return one('Adonai'); // יהוה
    // Pratico & Van Pelt transliteration scheme (3rd Ed.)
    // Short vowels: plain. Changeable long: macron. Hatef: breve.
    var vmap = {};
    vmap['\u05B0']='\u0115'; vmap['\u05B1']='\u0115'; vmap['\u05B2']='\u0103'; vmap['\u05B3']='\u014F';
    vmap['\u05B4']='i'; vmap['\u05B5']='\u0113'; vmap['\u05B6']='e'; vmap['\u05B7']='a';
    vmap['\u05B8']='\u0101'; vmap['\u05B9']='\u014D'; vmap['\u05BA']='\u014D'; vmap['\u05BB']='u'; vmap['\u05C7']='o';
    // Consonants: P&VP — א/ע silent, ח=ch, ק=q
    var cmap = {'א':'','ב':'v','ג':'g','ד':'d','ה':'h','ו':'v','ז':'z','ח':'ch','ט':'t',
      'י':'y','כ':'kh','ך':'kh','ל':'l','מ':'m','ם':'m','נ':'n','ן':'n','ס':'s',
      'ע':'','פ':'f','ף':'f','צ':'ts','ץ':'ts','ק':'q','ר':'r','ש':'sh','ת':'t'};
    var dmap = {'ב':'b','כ':'k','ך':'k','פ':'p','ף':'p'};
    // Parse into tokens: {cons, dagesh, sinDot, vowelChar}
    var tokens = [], i = 0;
    while (i < text.length) {
      var ch = text[i], code = ch.charCodeAt(0);
      if (code >= 0x05D0 && code <= 0x05EA) {
        var tok = {c:ch, dag:false, shin:true, vowel:'', slots:0}, sawA = '', sawI = false;
        i++;
        while (i < text.length) {
          var mc = text[i].charCodeAt(0);
          if (mc === 0x05BC) { tok.dag = true; i++; }
          else if (mc === 0x05C1) { tok.shin = true; i++; }
          else if (mc === 0x05C2) { tok.shin = false; i++; }
          else if ((mc >= 0x05B0 && mc <= 0x05BB) || mc === 0x05C7) {
            if (mc === 0x05B7 || mc === 0x05B8) sawA = text[i]; else if (mc === 0x05B4) sawI = true;
            tok.vowel = text[i]; tok.slots++; i++;
          }
          /* the combining grapheme joiner (U+034F) holds two vowels apart under
             one letter; it is not a mark of its own and must not end the letter */
          else if ((mc >= 0x0591 && mc <= 0x05AF) || mc === 0x05BD || mc === 0x034F) { i++; }
          else break;
        }
        /* THE QERE OF JERUSALEM: יְרוּשָׁלִַם writes the lamed with a hiriq AND a
           patach (or qamats), the hiriq belonging to a yod the ketiv never
           wrote. Read as written it is -layim: the a-vowel on the lamed, then
           the yod with its hiriq (ye/ru/sha/LA/yim). With the joiner the
           hiriq used to fall off the letter altogether (yerushalam). */
        if (sawA && sawI) { tok.vowel = sawA; tok.qereYod = true; }
        if (tok.c === '\u05D5' && tok.dag && !tok.vowel) tok.slots = 1;     /* the shureq counts as the vowel it is */
        tokens.push(tok);
        /* ...and where the yod IS written after the stacked letter (the Book of
           Mormon's יְרוּשָׁלִַים), the hiriq is that yod's: no second yod */
        var pq = tokens.length - 2;
        if (pq >= 0 && tokens[pq].qereYod && tok.c === '\u05D9' && !tok.vowel && !tok.dag) { tokens[pq].qereYod = false; tok.vowel = '\u05B4'; }
      } else { i++; }
    }
    var segments = [], len = tokens.length, segStart = [];
    /* THE STRESSED LETTER, before the letters are read: slot numbers are
       vowelSlots' (one per vowel point, so a letter written with two holds
       two, and the written yod it lends its hiriq to holds none). A sheva
       right after that letter is silent — see the sheva rules below. */
    var slotTok = [], s;
    for (s = 0; s < len; s++) for (var sk = 0; sk < tokens[s].slots; sk++) slotTok.push(s);
    var stressTok = (slot != null && slot >= 0 && slot < slotTok.length) ? slotTok[slot] : -1;
    for (var t = 0; t < len; t++) {
      var tk = tokens[t], isLast = (t === len - 1);
      segStart[t] = segments.length;    /* which segments this letter produced (the syllable step reads it) */
      // Consonant transliteration
      var c;
      if (tk.c === '\u05E9') c = tk.shin ? 'sh' : 's'; // shin vs sin
      else if (tk.dag && dmap[tk.c]) c = dmap[tk.c]; // dagesh in bgdkpt
      else c = cmap[tk.c] || '';
      // Shuruk: vav + dagesh + no vowel = û (unchangeable long, circumflex)
      /* ...BUT ONLY WHERE NO VOWEL STANDS BEFORE IT. After a consonant that has
         its own vowel, וּ cannot be a second vowel: it is the consonant vav
         doubled by a dagesh forte, and the shureq that follows it is its
         vowel. יְקַוּוּ is ye-qa-vvu (translator, 2026-10-07: "transliteration
         is off"; it printed "yeku"). It falls through to the consonant path,
         where the dagesh doubles it, and the next וּ lends it the û. */
      var vavAfterVowel = t > 0 && tokens[t-1].vowel && tokens[t-1].vowel !== '\u05B0';
      if (tk.c === '\u05D5' && tk.dag && !tk.vowel && !vavAfterVowel) {
        tk.mater = true;
        if (t > 0 && (tokens[t-1].c === '\u05D0' || tokens[t-1].c === '\u05E2') && !tokens[t-1].vowel) { segments.push({c: tokens[t-1].c === '\u05D0' ? '\u02BE' : '\u02BF', v:'\u00FB'}); continue; }
        if (segments.length > 0) segments[segments.length-1].v = '\u00FB';
        else segments.push({c:'', v:'\u00FB'});
        continue;
      }
      // Cholam male: vav with cholam = ô (unchangeable long, circumflex)
      // Only treat as mater lectionis if previous consonant has no vowel yet;
      // otherwise the vav is a root consonant bearing cholam (e.g. עֲוֹנוֹת)
      if (tk.c === '\u05D5' && tk.vowel === '\u05B9' && !tk.dag) {
        if (t > 0 && (tokens[t-1].c === '\u05D0' || tokens[t-1].c === '\u05E2') && !tokens[t-1].vowel) { tk.mater = true; segments.push({c: tokens[t-1].c === '\u05D0' ? '\u02BE' : '\u02BF', v:'\u00F4'}); continue; }
        var prevSeg = segments.length > 0 ? segments[segments.length-1] : null;
        if (!prevSeg) { tk.mater = true; segments.push({c:'', v:'\u00F4'}); continue; }
        /* A SILENT SHEVA IS NOT "no vowel yet" — it CLOSES the syllable, so the
           vav cannot be its mater and has to be a consonant carrying the holam
           (translator, 2026-09-15, on אֶת־מִצְוֹת: "its mitsvot").
           It renders as an empty v, which this test read as vowel-less, and
           מִצְוֹת came out "mitsot" with the /v/ gone. The corpus proves the
           point itself: where it writes the same word with U+05BA, the holam
           haser FOR VAV, this engine already prints mitsvot. */
        if (!prevSeg.v && !(t > 0 && tokens[t-1].vowel === '\u05B0')) { tk.mater = true; prevSeg.v = '\u00F4'; continue; }
        // Consonantal vav with cholam: fall through to produce 'v' + 'ô'
      }
      // Cholam male variant: vav after cholam on prev consonant = silent
      /* ...and after a silent alef that follows the holam (חַטֹּאות chat/TOT,
         מַלֹּאות, פֹּרֹאות): the alef is quiescent and the vav is the holam's
         mater, not a v. It had read chat/TOVT (35 forms, 2026-11-02). */
      if (tk.c === '\u05D5' && !tk.vowel && !tk.dag && t > 0 && (tokens[t-1].vowel === '\u05B9' || (tokens[t-1].c === '\u05D0' && !tokens[t-1].vowel && !tokens[t-1].dag && t > 1 && tokens[t-2].vowel === '\u05B9'))) { tk.mater = true; continue; }
      /* AN ALEF OR AN AYIN WITH NO VOWEL BEFORE A SHUREQ OR A HOLAM VAV lends its
         mark to that vowel (ʾû, ʿô: the two lines above) instead of standing
         empty. The page shows neither mark; the voice reads both as its glottal
         catch, and the ayin had been losing it (עוֹלָם olam, שָׁמְעוּ shameu; 2026-11-02). */
      if ((tk.c === '\u05D0' || tk.c === '\u05E2') && !tk.vowel && !tk.dag && t < len - 1) {
        var nxtAv = tokens[t + 1];
        if (nxtAv.c === '\u05D5' && (nxtAv.vowel === '\u05B9' || (nxtAv.dag && !nxtAv.vowel))) continue;
      }
      // Final he without vowel = silent
      if (tk.c === '\u05D4' && isLast && !tk.vowel) continue;
      // Chiriq male: yod after chiriq = î (unchangeable long, circumflex)
      if (tk.c === '\u05D9' && !tk.vowel && !tk.dag && t > 0 && tokens[t-1].vowel === '\u05B4') {
        tk.mater = true;
        if (segments.length > 0) segments[segments.length-1].v = '\u00EE';
        continue;
      }
      /* TSERE-YOD IS "ei": e/lo/HEI, be/NEI, div/REI, BEIT, EIN, a/lei/HEM, e/lo/HEI/nu
         (the user, 2026-11-27, hearing the voice say "elo" for it: "elo for elohei
         its weird"; asked whether tsere-yod should be read "ei, the modern way",
         in the line and the voice together and in every volume: "yes"). It was ê,
         printed e (div/RE), and the voice, which reads this line, said a bare e.
         The yod is written as a glide of its own, ĭ, so the page prints an i for it
         and the voice says the diphthong (read_aloud.js IPA_CONS), still one
         syllable with one vowel. A SEGOL-yod stays e (e/LE/kha), below. */
      if (tk.c === '\u05D9' && !tk.vowel && !tk.dag && t > 0 && tokens[t-1].vowel === '\u05B5') {
        tk.mater = true;
        if (segments.length > 0) segments[segments.length-1].v = '\u00EA\u012D';
        continue;
      }
      // Seghol-yod: yod after seghol = ê (unchangeable long, circumflex)
      if (tk.c === '\u05D9' && !tk.vowel && !tk.dag && t > 0 && tokens[t-1].vowel === '\u05B6') {
        tk.mater = true;
        if (segments.length > 0) segments[segments.length-1].v = '\u00EA';
        continue;
      }
      // Vowel
      var v = tk.vowel ? (vmap[tk.vowel] || '') : '';
      /* Final kaf is a begadkefat letter too. Left out of this list, its
         dagesh fell to the non-bgdkpt forte rule, which doubles after a sheva:
         וַיֵּבְךְּ came out "vayyevkk". After a silent sheva it is the hard k. */
      var bgdkpt = '\u05D1\u05D2\u05D3\u05DB\u05DA\u05E4\u05EA'; // בגדכפת
      var prevVowel = t > 0 ? tokens[t-1].vowel : '';
      /* A VOWEL WRITTEN WITH A LETTER IS STILL A VOWEL. The shureq וּ, the
         holam vav and the mater yod carry no vowel point of their own, so a
         dagesh after one was never read as forte: וּלְאוּמִּי came out
         "uleumi" (translator, 2026-10-07). Only the dagesh tests read this;
         the sheva rules keep reading the point itself. */
      var prevForForte = prevVowel || (t > 1 && tokens[t-1].mater ? 'mater' : '');
      var nextTok = t < len-1 ? tokens[t+1] : null;
      // Shva rules: nach (silent) vs na (voiced as 'e')
      if (tk.vowel === '\u05B0') {
        // Sheva na (vocal ĕ): under dagesh, or opens a syllable. Sheva nach (silent): closes prior syllable when no dagesh.
        if (isLast) v = '';
        else if (tk.dag) v = '\u0115';
        /* A SHEVA RIGHT AFTER THE TONE SYLLABLE IS SILENT, whatever the vowel
           before it: לָ֫יְלָה is LAY-la, not la-ye-la (the user, 2026-10-25: "its
           pronounced lay-la"). The qamats rule below would have voiced it, as
           it rightly does in שָׁמְרוּ, where the tone is on the last syllable. */
        else if (t - 1 === stressTok) v = '';
        else if (t > 0 && !tk.dag && prevVowel === '\u05B7') v = '';  // sheva after short patach = silent
        else if (t > 0 && (prevVowel === '\u05B4' || prevVowel === '\u05B5' || prevVowel === '\u05B6' || prevVowel === '\u05B9' || prevVowel === '\u05C7')) v = '';
        else if (prevVowel === '\u05B7') v = '';
        else if (prevVowel === '\u05BB') v = '';
        /* A vav with a dagesh and no vowel IS the shureq. Word-internally the
           sheva after it stays silent — that is what this rule was for. But at
           the START of a word the shureq is the CONJUNCTION, and there the
           sheva is vocal: וּ is the form ו takes precisely BECAUSE the next
           letter has a sheva, and the two are read u-CE-. Treating it as silent
           gave "ulmuel" for וּלְמוּאֵל where לְמוּאֵל alone gave "lemuel", and
           "ushmuel" for Samuel. 9,034 tokens across the six volumes match
           וּ + consonant + sheva. Word-internal is left alone: whether מוּסְרֵי
           is muserei or musrei is a separate question and this is not the
           change that should answer it. */
        else if (t > 1 && tokens[t-1].c === '\u05D5' && tokens[t-1].dag && !tokens[t-1].vowel) v = '';
        else if (nextTok && bgdkpt.indexOf(nextTok.c) >= 0 && nextTok.dag) v = '';
        else if (nextTok && (t + 1 === len - 1) && !nextTok.vowel) v = '';
        else if (prevVowel === '\u05B0') v = '\u0115';
        else v = '\u0115';
      }
      // Qamets qatan is written explicitly in this corpus (U+05C7, the
      // red-rendered sign), so the vowel itself decides /o/ vs /a/. A closed
      // FINAL syllable carries the stress and keeps qamets gadol — \u05D0\u05B8\u05D6 is
      // "az", \u05E8\u05B8\u05DD is "ram"; only a written \u05C7 (\u05DB\u05C7\u05DC\u05BE, \u05E7\u05C7\u05E8\u05B0\u05D1\u05B8\u05BC\u05DF) reads "o".
      // Dagesh forte: double the consonant (non-bgdkpt with dagesh after a vowel)
      /* A dagesh in he (or alef) is MAPPIQ, never gemination: the letter is
         sounded, not doubled. Read as forte it gave gavohah for גָּבֹהַּ
         and elohah for אֱלוֹהַּ; they are gavoah and eloah. */
      var isDagForte = tk.dag && bgdkpt.indexOf(tk.c) < 0 && tk.c !== '\u05D4' && tk.c !== '\u05D0' && t > 0 && prevForForte;
      // bgdkpt with dagesh after a vowel = also forte (doubled + hard)
      var isBgdkptForte = tk.dag && bgdkpt.indexOf(tk.c) >= 0 && t > 0 && prevForForte && prevForForte !== '\u05B0';
      /* GEMINATION REPEATS THE WHOLE DIGRAPH (translator's ruling 2026-09-10,
         on קַצְּרִי: "this is katstseri"). A dagesh forte doubles the
         consonant, and where that consonant is spelled as a digraph — sh, ts,
         ch, kh — the doubling is of the CONSONANT, so both letters come with
         it: katstseri, hashshamayim, ishsha, mishsham, hatstsaddik.

         This reverses what I did on 2026-09-06, which laid down only the
         digraph's first letter (kattseri, hasshamayim, issha). That was my
         call, not the translator's, and it was argued from אַשּׁוּר — whose
         received English really is Asshur. But a received NAME is a spelling
         question and belongs in the received table, not in a rule that
         silently reshapes 20,335 tokens of ordinary vocabulary to protect it.
         Single-letter consonants never moved either way: hakkohen, atta,
         hammishpat, vayyomer. */
      if (isDagForte || isBgdkptForte) {
        segments.push({c: c, v: '', ov: '', hc: tk.c, dag: false, doubled: true});
      }
      // Mappiq he: final הּ with dagesh = pronounced "h"
      if (tk.c === '\u05D4' && isLast && tk.dag && !tk.vowel) {
        segments.push({c: 'h', v: '', ov: '', hc: tk.c, dag: true});
        continue;
      }
      if (tk.c === '\u05D0' && tk.vowel) { segments.push({c: '\u02BE', v: v, ov: tk.vowel || '', hc: tk.c, dag: !!tk.dag}); continue; }
      if (tk.c === '\u05E2' && tk.vowel) { segments.push({c: '\u02BF', v: v, ov: tk.vowel || '', hc: tk.c, dag: !!tk.dag}); continue; }
      segments.push({c: c, v: v, ov: tk.vowel || '', hc: tk.c, dag: !!tk.dag});
      if (tk.qereYod) segments.push({c: 'y', v: 'i', ov: '\u05B4', hc: '\u05D9', dag: false});
    }
  
    // --- Patach furtivum: final guttural (ח,ע,ה) with patach → vowel BEFORE consonant ---
    var gutturals = '\u05D7\u05E2\u05D4'; // חעה
    var hasFurtive = false;
    if (segments.length >= 2) {
      var last = segments[segments.length - 1];
      if (gutturals.indexOf(last.hc) >= 0 && last.ov === '\u05B7') {
        last.furtive = true;
        last.v = 'a';
        hasFurtive = true;
      }
    }
  
    /* ── Syllables, and the one that carries the stress ───────────────────
       Syllable by syllable, the stressed one in capitals (the user, 2026-10-25,
       after thewordinhebrew.com: "ye/va/rekh/KHA"), in THESE letters — the
       syllable shape is theirs, the letters stay ours. A nucleus (a consonant
       and its vowel, a hataf, the opening shureq) opens a syllable; a
       consonant with no vowel — a silent sheva, a final letter, the first
       copy of a doubled consonant — closes the one before it (yis/SA,
       hash/sha/MA/yim, ve/yish/me/RE/kha), or, with nothing before it, opens
       the next (SHTA/yim); a furtive patach stands as its own last piece
       (RU/ach: not Hebrew's syllable count, but how the word is said). The
       stressed syllable is the one holding the vowel at `slot`; a one-syllable
       word marks nothing. */
    segStart[len] = segments.length;
    var stressSeg = -1;
    if (stressTok >= 0) {
      var st = stressTok;
      /* the letter's own last segment, or — a mater, which only lent its vowel
         to the letter before — that letter's */
      stressSeg = segStart[st + 1] > segStart[st] ? segStart[st + 1] - 1 : segStart[st] - 1;
      if (tokens[st].qereYod) stressSeg = segStart[st];
    }
    var syls = [], pending = '', stressed = -1;
    for (s = 0; s < segments.length; s++) {
      var seg = segments[s], txt = seg.furtive ? seg.v + seg.c : seg.c + seg.v;
      if (!txt) continue;
      if (seg.v) { syls.push(pending + txt); pending = ''; }
      else if (syls.length) syls[syls.length - 1] += txt;
      else pending += txt;
      if (s === stressSeg) stressed = syls.length - 1;
    }
    if (pending) { if (syls.length) syls[syls.length - 1] += pending; else syls.push(pending); }
    return { syls: syls, stressed: stressed };
  }

  /* the page's line for one word's syllables: popular letters, the stressed
     syllable in capitals (a one-syllable word marks nothing), slashes between */
  function _tlLine(r) {
    var syls = r.syls.slice(), s;
    for (s = 0; s < syls.length; s++) syls[s] = _tlPopular(syls[s]);
    if (syls.length > 1 && r.stressed >= 0) syls[r.stressed] = syls[r.stressed].toUpperCase();
    return syls.join('/');
  }
  function _tlPointed(text, slot) { return _tlLine(_tlSyllables(text, slot)); }

  /* a received spelling, as syllables: the capitals say which is stressed */
  function _tlReceivedSyllables(s) {
    var syls = s.split('/'), stressed = -1, k;
    for (k = 0; k < syls.length; k++) if (syls[k] !== syls[k].toLowerCase()) { stressed = k; break; }
    return { syls: syls.map(function (x) { return x.toLowerCase(); }), stressed: stressed };
  }

  function _tlPopular(s) {
    if (!s) return s;
    return s
      .replace(/[\u0101\u0103\u00E2]/g,'a')
      .replace(/[\u0113\u0115\u00EA]/g,'e')
      .replace(/[\u012B\u00EE\u012D]/g,'i')      /* \u012D: the yod of a tsere-yod (e/lo/HEI) */
      .replace(/[\u014D\u014F\u00F4]/g,'o')
      .replace(/[\u016B\u00FB]/g,'u')
      .replace(/[\u02BE\u02BF]/g,'')
      .replace(/q/g,'k');
  }

  /* A TOKEN AS ITS PARTS: one entry per word (a space) and per maqqef part,
     each { syls, stressed, after }, `after` being what follows it: ' ', the
     maqqef, or '' at the end. _translitRaw writes the page's line from these;
     the voice reads them as they are. */
  function _tlParts(heb, slot, occ) {
    var out = [], i, j, ps, r;
    if (heb.indexOf(' ') >= 0) {
      ps = heb.split(' ');
      for (i = 0; i < ps.length; i++) {
        r = _tlParts(ps[i], stressSlot(ps[i]), occ);
        for (j = 0; j < r.length; j++) out.push(r[j]);
        if (i < ps.length - 1) out[out.length - 1].after = ' ';
      }
      return out;
    }
    if (heb.indexOf('\u05BE') >= 0) {
      /* ONE ACCENT PER MAQQEF CHAIN in the table, counted across the parts; a
         part the chain's accent does not fall in keeps its own \u2014 the voice's
         rule too (RU-ach ha-KO-desh). Its own is the table's word for it, which
         build_stress_map.py ships for every word inside a chain: by the default
         alone the king of Assyria read me-LEKH (2026-10-30). */
      var parts = heb.split('\u05BE'), off = 0;
      for (i = 0; i < parts.length; i++) {
        var n = vowelSlots(parts[i]).length, here;
        if (slot != null && slot >= off && slot < off + n) here = slot - off;
        else here = stressSlot(parts[i]);
        r = _tlParts(parts[i], here, occ);
        for (j = 0; j < r.length; j++) out.push(r[j]);
        if (i < parts.length - 1) out[out.length - 1].after = '\u05BE';
        off += n;
      }
      return out;
    }
    /* one word: where its own accent speaks (occurrence above), that vowel.
       `occ` counts the token's parts as they are reached, in order. */
    if (occ) { var mine = occ.map[occ.i++]; if (mine !== undefined) slot = mine; }
    if (_tlReceived[heb]) r = _tlReceivedSyllables(_tlReceived[heb]);
    else if (/[\u05B0-\u05BC\u05C7]/.test(heb)) r = _tlSyllables(heb, slot);
    else r = { syls: [_tlUnpointed(heb)], stressed: -1 };
    return [{ syls: r.syls, stressed: r.stressed, after: '' }];
  }
  function _translitRaw(heb, slot, occ) {
    var ps = _tlParts(heb, slot, occ), s = '', i;
    for (i = 0; i < ps.length; i++) s += _tlLine(ps[i]) + (ps[i].after === '\u05BE' ? '-' : ps[i].after);
    return s;
  }
  /* an unpointed word: the known lexicon, else its consonants with an a between */
  function _tlUnpointed(heb) {
    var clean = heb.replace(/[\u0591-\u05C7]/g, '');
    if (_tlKnown[clean]) return _tlKnown[clean];
    var cmap = {'\u05D0':'','\u05D1':'v','\u05D2':'g','\u05D3':'d','\u05D4':'h','\u05D5':'v','\u05D6':'z','\u05D7':'ch','\u05D8':'t',
      '\u05D9':'y','\u05DB':'kh','\u05DA':'kh','\u05DC':'l','\u05DE':'m','\u05DD':'m','\u05E0':'n','\u05DF':'n',
      '\u05E1':'s','\u05E2':'','\u05E4':'f','\u05E3':'f','\u05E6':'ts','\u05E5':'ts','\u05E7':'q','\u05E8':'r','\u05E9':'sh','\u05EA':'t'};
    var cc = [];
    for (var i = 0; i < clean.length; i++) { var x = cmap[clean[i]]; if (x !== undefined) cc.push(x); }
    if (cc.length === 0) return '';
    var r = '';
    for (var j = 0; j < cc.length; j++) { r += cc[j]; if (j < cc.length-1 && cc[j] && cc[j+1]) r += 'a'; }
    return r;
  }

  /* THE WRITTEN FORM THAT IS NOT READ HAS NO SOUND (2026-12-24). Where the Masoretes read another word than the one
     written, this text keeps both, "(בעבר) [מֵעֵבֶר]" (Joshua 24:15): the written one in round brackets and without points,
     for there is no way to say it. The page said "vvar" under it, 728 times. The voice has always passed over it
     (read_aloud.js, THE KETIV IS NOT READ: the same test, two halves of a two-word form included), and in a joined word
     it goes out and the words around it are said. Words in brackets that have their points are read. */
  var _tlUnread = /^\([^()]*\)?\u05BE?$|^[^()]*\)\u05BE?$/, _tlPoints = /[\u05B0-\u05BB\u05BD\u05BF\u05C1\u05C2\u05C7]/;
  function _tlRead(heb) {
    if (heb.indexOf('(') < 0 && heb.indexOf(')') < 0) return heb;
    if (_tlUnread.test(heb) && !_tlPoints.test(heb)) return '';
    return heb.replace(/\(([^()]*)\)\u05BE?/g, function (all, inside) { return _tlPoints.test(inside) ? all : ''; });
  }
  function _tlClean(heb) {
    var w = _tlRead(String(heb == null ? '' : heb).replace(/\*/g, ''));
    if (w.normalize) w = w.normalize('NFC');       /* the stress table's keys are NFC, as the chevron already looks them up */
    /* THE PERPETUAL QERE (2026-12-17): two words the Torah writes one way and everyone reads another, with no note.
       הִוא, "she", is read hi, not hiv (190 times, with its prefixes); יִשָּׂשכָר is yissakhar, its second shin silent. */
    return w.replace(/\u05D4\u05B4\u05D5\u05D0(?![\u05B0-\u05BC\u05C7\u05D0-\u05EA])/g, '\u05D4\u05B4\u05D9\u05D0')
            .replace(/(\u05E9[\u05B8\u05BC\u05C2]{3})\u05E9(?=\u05DB)/g, '$1');
  }
  /* `at`: the word's data-wid where it is a word of a verse (occurrence above) */
  function _occ(at) { var m = occurrence(at); return m ? { map: m, i: 0 } : null; }
  function transliterate(heb, at) {
    var w = _tlClean(heb);
    return _tlPopular(_translitRaw(w, stressSlot(w), _occ(at)));
  }
  /* the same token as the voice reads it: its parts, each the syllables the
     page's line is made of and which one is stressed (see _tlParts) */
  function syllables(heb, at) {
    var w = _tlClean(heb);
    return _tlParts(w, stressSlot(w), _occ(at));
  }


  /* THE LINE AS THE PAGE SHOWS IT (his ruling, 2026-11-28: "where you have
     capitalization youer going to need to uncapitalize it and made it bold
     instead", and the slashes go, as on bomtranslator.com: vayyit<b>ten</b>-li).
     transliterate() still writes the MARKED line, the stressed syllable in
     capitals and slashes between, because the print books, the tools and the
     name rule below read those marks; every page shows this instead. A
     syllable is stressed where it is all capitals in a word of more than one
     (a one-syllable word marks nothing, and a received spelling such as
     "Adonai" is mixed case). `capAt`: where a name's first letter stands in the
     marked line (nameCapAt), or -1. */
  function lineHtml(marked, capAt) {
    var s = String(marked == null ? '' : marked), out = '', i = 0, j, k, syl, word, multi, text;
    if (capAt == null) capAt = -1;
    while (i < s.length) {
      var c = s.charAt(i);
      if (c === '/') { i++; continue; }
      if (c === '-' || c === ' ') { out += c; i++; continue; }
      for (j = i; j < s.length && '/- '.indexOf(s.charAt(j)) < 0; j++) {}
      for (k = i; k > 0 && '- '.indexOf(s.charAt(k - 1)) < 0; k--) {}
      word = s.slice(k).split(/[- ]/)[0];
      multi = word.indexOf('/') >= 0;
      syl = s.slice(i, j);
      var stressed = multi && /[A-Z]/.test(syl) && syl === syl.toUpperCase();
      text = stressed ? syl.toLowerCase() : syl;
      if (capAt >= i && capAt < j) text = text.slice(0, capAt - i) + text.charAt(capAt - i).toUpperCase() + text.slice(capAt - i + 1);
      text = text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      out += stressed ? '<b class="st">' + text + '</b>' : text;   /* .st: the stress, never a label (reader.css) */
      i = j;
    }
    return out;
  }
  function transliterateHtml(heb, at) { return lineHtml(transliterate(heb, at), -1); }
  /* write a word's line into its .tl: the marked line kept on data-line (the
     name rule and the tools read it), the shown one as HTML */
  function setLine(el, marked, capAt) {
    if (!el) return;
    el.setAttribute('data-line', marked || '');
    el.innerHTML = lineHtml(marked, capAt);
  }
  function lineOf(el) { return el ? (el.getAttribute('data-line') || el.textContent || '') : ''; }

  /* ── A name looks like a name (moved here from reader_surface.js 2026-11-28, so the
     home page's Read a verse panel capitalises names as the reader does) ──────────────────────────────────────────────
     The transliteration line ran everything lowercase, so "lemuel" and "laman"
     read like common nouns and "ulemuel" hid the Lemuel inside it. A capital
     tells the reader, at a glance, that this word is somebody's name.

     THE CORPUS ALREADY KNOWS WHICH WORDS ARE NAMES — the gloss says so. 10,393
     forms across the six volumes are glossed with a proper name, 47,993
     occurrences. Nothing has to be listed here and no table has to be shipped:
     the gloss is already in the DOM beside the word.

     WHERE the capital goes is the harder half. וּלְמוּאֵל is "and Lemuel", so the
     name begins after the conjunction and the word should read uLemuel, not
     Ulemuel — capitalising the "and" would be worse than leaving it alone.
     The prefix is stripped off the Hebrew, the remainder transliterated, and
     that string found inside the whole: whatever it starts at is the name.

     Reverence capitals are not names. "God", "the LORD", "He", "His" are
     capitalised for other reasons and must not turn יְהוָה into a surname.
     Nor are their reflexive and possessive forms (2026-10-30): "covering
     Yourself with light" made the light a name, o/TE-Or, and לְךָ "Yours"
     read Le/KHA, 66 words in all. */
  var NOT_A_NAME = ('I He His Him Himself God LORD Lord Thou Thee Thy Ye You My O And The A An ' +
    'Yourself Yourselves Yours Thine Thyself Mine Myself Hers Herself Ours Ourselves Theirs Themselves ' +
    'In Of It They We Behold Yea Now Then But For That This Who Not All So When If As There ' +
    'Their Her She Me Us Our Your Its Is Was Be Have Do Did Shall Will Unto Upon With From By ' +
    'On At To No Nor Or Yet After Before Because Amen Selah ' +
    /* title capitals in the chapter headings: "the Second Coming", "the Atonement" */
    'Coming Second Atonement Resurrection Creation Fall Restoration Gathering Millennium Judgment').split(' ');

  /* Particles that attach with a maqqef and carry no English of their own. */
  var BOUND_PARTICLES = ['\u05D0\u05EA', '\u05D0\u05DC', '\u05E2\u05DC', '\u05DB\u05DC', '\u05DE\u05DF',
                             '\u05E2\u05D3', '\u05D1\u05DF', '\u05D1\u05EA'];

  /* the same particles behind a prefix: וְאֶת וְאֶל וְעַל וְכָל וּמִן וְעַד וּבֶן וּבַת, כָּל behind any of ב ל כ מ ש,
     מֵאֵת, מֵעַל, לְבֶן מִבֶּן לְבַת, לְמִן, each with or without a vav before it */
  var PREFIXED_PARTICLE = /^(?:\u05D5(?:\u05D0\u05EA|\u05D0\u05DC|\u05E2\u05DC|\u05DB\u05DC|\u05DE\u05DF|\u05E2\u05D3|\u05D1\u05DF|\u05D1\u05EA)|\u05D5?[\u05D1\u05DC\u05DB\u05DE\u05E9]\u05DB\u05DC|\u05D5?\u05DE\u05D0\u05EA|\u05D5?\u05DE\u05E2\u05DC|\u05D5?[\u05DC\u05DE]\u05D1\u05DF|\u05D5?\u05DC\u05D1\u05EA|\u05D5?\u05DC\u05DE\u05DF)$/;

  var HEB_PREFIX = ['וְהַ', 'וּבְ', 'וְ', 'וּ', 'וַ', 'וָ', 'הַ', 'הָ', 'הֶ', 'בְּ', 'בַּ', 'בִּ', 'בָּ', 'בְ',
                        'לְ', 'לַ', 'לִ', 'לָ', 'מִ', 'מֵ', 'כְּ', 'כַּ', 'כְ', 'שֶׁ'];

  function glossHasName(gloss) {
    if (!gloss) return false;
    var m = gloss.match(/\b[A-Z][a-z]+\b/g);
    if (!m) return false;
    for (var i = 0; i < m.length; i++) {
      if (NOT_A_NAME.indexOf(m[i]) < 0) return true;
    }
    return false;
  }

  /* WHERE the name's first letter stands in the marked line (transliterate()'s, slashes
     and stress capitals and all), or -1: lineHtml capitalises it there.
     THE GLOSS SAYS WHETHER THERE IS A PREFIX TO SKIP AT ALL. "Lemuel" is the
     whole word; "and Lemuel" is a conjunction and then the word. Without that
     test the lamed of לְמוּאֵל and the qamats of לָמָן were being read as the
     prepositions they look like, giving leMuel and laMan for words that are
     simply Lemuel and Laman. */
  function nameCapAt(heb, tl, gloss) {
    if (!tl) return -1;
    var h = heb.normalize ? heb.normalize('NFC') : heb;
    /* the name is the first thing the gloss says — nothing precedes it */
    var first = (gloss || '').trim().split(/\s+/)[0] || '';
    var glossStartsWithName = /^[A-Z][a-z]/.test(first) && NOT_A_NAME.indexOf(first) < 0;
    /* A maqqef binds a particle to the word: אֶת־לָבָן glosses simply "Laban",
       because the object marker has no English of its own — so the gloss looks
       name-initial while the name is on the far side of the hyphen. These
       particles are never names. */
    var head = h.split('\u05BE')[0].replace(/[\u0591-\u05C7]/g, '');
    /* ... AND THE PARTICLE WITH ITS OWN PREFIX IS STILL THE PARTICLE (2026-12-05). וְאֶת־זְכַרְיָהוּ "and
       Zechariah", וּבֶן־רְמַלְיָהוּ "and the son of Remaliah", לְכָל־יִשְׂרָאֵל "to all Israel": the head was
       tested bare, so "ואת" was no particle, the prefix rule below took the vav for the name's prefix and
       the capital landed on the particle (veEt-zekharyahu, uVen-remalyahu). Named one by one, because a
       letter stripped blindly makes a particle of בַּעַל־ (Baal-zephon is a name from its first letter). */
    /* בֶּן and בַּת are particles, unless the gloss itself spells them into the name (בֶּן־הֲדַד "Ben hadad",
       בַּת־שֶׁבַע "Bath sheba", בֶּן־עַמִּי "Ben ammi"): then the name begins with them and the capital is theirs. */
    var kin = /\b(?:sons?|daughters?|children)\b/.test(gloss || '');   /* lowercase only: "the Son of man" keeps its capital on Ben */
    var isKin = function (w) { return w === '\u05D1\u05DF' || w === '\u05D1\u05EA' || w === '\u05D1\u05E0\u05D9' || w === '\u05D1\u05E0\u05D5\u05EA'; };
    var nameOwnsKin = (head === '\u05D1\u05DF' || head === '\u05D1\u05EA') && /^(?:Ben|Bath?)[ -]/.test((gloss || '').trim());
    if (h.indexOf('\u05BE') > 0 && (BOUND_PARTICLES.indexOf(head) >= 0 || PREFIXED_PARTICLE.test(head)) && !nameOwnsKin) {
      /* AND A SECOND PARTICLE BEHIND THE FIRST IS STEPPED OVER TOO: אֶת־כָּל־יִשְׂרָאֵל "all Israel" is
         et-kol-Yisrael, וְאֶת־בַּת־פַּרְעֹה "and the daughter of Pharaoh" is veet-bat-Paro. אֵת always; כָּל
         where the gloss says "all" (בֶּן־כָּל־חֹזֶה is the son of Col-hozeh); בֶּן, בַּת, בְּנֵי, בְּנוֹת where it
         says "son of" / "daughter of" (אֶת־בֶּן־הֲדַד is Ben-hadad). */
      var hparts = h.split('\u05BE'), tparts = tl.split('-'), skip = 1, all = /\b(?:all|every|whole|any)\b/.test(gloss || '');
      while (skip < hparts.length - 1 && skip < tparts.length - 1) {
        var mid = hparts[skip].replace(/[\u0591-\u05C7]/g, '');
        if (mid === '\u05D0\u05EA' || (all && mid === '\u05DB\u05DC') || (kin && isKin(mid))) skip++;
        else break;
      }
      if (tparts.length > skip) { var at0 = 0; for (var q = 0; q < skip; q++) at0 += tparts[q].length + 1; return at0; }
    }
    if (glossStartsWithName) return 0;
    /* A maqqef joins two words and the transliterator joins them with a hyphen;
       the name is whichever side the gloss's capital belongs to, and the last
       part is right far more often than not (אֶת־לָבָן — Laban). */
    var dash = tl.lastIndexOf('-');
    for (var p = 0; p < HEB_PREFIX.length; p++) {
      var pre = HEB_PREFIX[p].normalize ? HEB_PREFIX[p].normalize('NFC') : HEB_PREFIX[p];
      if (h.indexOf(pre) !== 0) continue;
      var base = h.slice(pre.length);
      if (!base || base.charAt(0) === '־') continue;
      /* MATCHED ON THE BARE LETTERS. The line carries syllable slashes and a
         stressed syllable in capitals, and the bare word, transliterated on
         its own, may split or stress differently from its place in the
         prefixed one; the letters are the same either way. The index found in
         the bare string is walked back onto the marked one, slashes skipped. */
      var plain = function (s) { return s.replace(/\//g, '').toLowerCase(); };
      var capPlain = function (s, i) {
        for (var k = 0, n = -1; k < s.length; k++) { if (s.charAt(k) !== '/') n++; if (n === i) return k; }
        return -1;
      };
      var tb = plain(transliterate(base));
      if (!tb || tb.length < 2) continue;
      /* the first consonant can spirantise under a prefix (בְּ -> ve/be), so
         match on the tail and step back one */
      var at = plain(tl).indexOf(tb.slice(1), 1);
      if (at > 0) return capPlain(tl, at - 1);
      break;
    }
    return dash >= 0 ? dash + 1 : 0;
  }

  /* IN A PHRASE (several words over one English: interlinear_gloss.js phraseTail) the English may name somebody, and
     only one of the words is that name: לִשְׁאֹל לְפֶסְטוֹס לְשָׁלוֹם "to greet Festus", אֶת־יַד הַלֵּוִי "the Levite".
     Read word by word, the rule above gave the capital to the phrase's FIRST word, because that is where the English
     stands: "Lishol", "et-Yad" (2026-12-23). The capital belongs to the word whose own sound begins as the name does,
     after a prefix or not; where no word does, none takes it, since a capital on the wrong word says that word is the
     name. Returns each word's capAt for lineHtml. `lines`: each word's marked line (transliterate()). */
  function nameSkeleton(s) {   /* the consonants a name and its Hebrew sound share: Festus / festos or pestos (one letter, פ), Levite / levi */
    return String(s || '').toLowerCase().replace(/ph/g, 'f').replace(/sh|ts|tz|z/g, 's').replace(/ch|kh|ck|q|c/g, 'k')
      .replace(/th/g, 't').replace(/[wb]/g, 'v').replace(/p/g, 'f').replace(/[^a-z]/g, '').replace(/[aeiouhjy]/g, '').replace(/(.)\1+/g, '$1');
  }
  function phraseNameCaps(hebs, lines, gloss) {
    var caps = [], k, p, i;
    for (k = 0; k < hebs.length; k++) caps.push(-1);
    var names = ((gloss || '').match(/\b[A-Z][a-z]+\b/g) || []).filter(function (n) { return NOT_A_NAME.indexOf(n) < 0; });
    for (i = 0; i < names.length; i++) {
      var sk = nameSkeleton(names[i]); if (sk.length < 2) continue;
      var need = sk.slice(0, 2);
      for (k = 0; k < hebs.length; k++) {
        if (caps[k] >= 0 || !lines[k]) continue;
        var h = hebs[k].normalize ? hebs[k].normalize('NFC') : hebs[k], at = -1;
        /* behind a prefix first: הַלֵּוִי is ha + Levi (the article has no consonant an English name keeps) */
        for (p = 0; p < HEB_PREFIX.length && at < 0; p++) {
          var pre = HEB_PREFIX[p].normalize ? HEB_PREFIX[p].normalize('NFC') : HEB_PREFIX[p];
          if (h.indexOf(pre) !== 0 || !h.slice(pre.length) || h.charAt(pre.length) === '\u05BE') continue;
          if (nameSkeleton(transliterate(h.slice(pre.length))).indexOf(need) === 0) at = nameCapAt(h, lines[k], 'of ' + names[i]);
        }
        if (at < 0 && nameSkeleton(lines[k]).indexOf(need) === 0) at = nameCapAt(h, lines[k], names[i]);
        if (at >= 0) { caps[k] = at; break; }
      }
    }
    return caps;
  }


  /* THE PALEO-HEBREW LETTERS (moved here from reader_surface.js 2026-11-28, so
     the reader's Paleo line and the home page's "Letter by letter" share one
     transform): the word in the letters Lehi's Jerusalem wrote. The points,
     dagesh, shin and sin dots, meteg, rafe and the joiner go (the script had
     none); the five finals fold into their letters; each of the 22 letters goes
     to the Phoenician block, where Unicode keeps Paleo-Hebrew; a maqqef becomes
     a space, since the words it joins stood apart on a stone. The same string
     in the Ktav Sinai face is the Proto-Sinaitic. Nothing reads it back. */
  var PALEO = { 'א':'\u{10900}','ב':'\u{10901}','ג':'\u{10902}','ד':'\u{10903}','ה':'\u{10904}','ו':'\u{10905}','ז':'\u{10906}','ח':'\u{10907}','ט':'\u{10908}','י':'\u{10909}',
    'כ':'\u{1090A}','ך':'\u{1090A}','ל':'\u{1090B}','מ':'\u{1090C}','ם':'\u{1090C}','נ':'\u{1090D}','ן':'\u{1090D}','ס':'\u{1090E}','ע':'\u{1090F}','פ':'\u{10910}','ף':'\u{10910}',
    'צ':'\u{10911}','ץ':'\u{10911}','ק':'\u{10912}','ר':'\u{10913}','ש':'\u{10914}','ת':'\u{10915}' };
  function paleo(h) {
    return String(h || '').replace(/[\u0591-\u05BD\u05BF-\u05C2\u05C4\u05C5\u05C7\u034F\u05C3\u05F3\u05F4]/g, '')
      .replace(/\u05BE/g, ' ')
      .replace(/[\u05D0-\u05EA]/g, function (c) { return PALEO[c]; });
  }

  window.transliterate = transliterate;
  window.transliterateHtml = transliterateHtml;
  window._tlPointed = _tlPointed;          /* the drift checker reads this */
  window.SWTranslit = { transliterate: transliterate, syllables: syllables, _tlPointed: _tlPointed,
                        html: transliterateHtml, lineHtml: lineHtml, setLine: setLine, lineOf: lineOf,
                        paleo: paleo,
                        nameCapAt: nameCapAt, glossHasName: glossHasName, phraseNameCaps: phraseNameCaps,
                        vowelSlots: vowelSlots, defaultStressSlot: defaultStressSlot, stressSlot: stressSlot,
                        occurrence: occurrence };
})();
