(function () {
  'use strict';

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

  var _tlModern = {}, _asRecorded = false, _inText = false;
  function nameKey(w) {
    if (w.normalize) w = w.normalize('NFC');
    return w.replace(/^([\u05D0-\u05D4\u05D6-\u05EA][\u05B0-\u05BB\u05C7]?)\u05BC/, '$1');
  }
  (function () {
    var by = {
      1: 'ג׳וֹן ג׳וֹרְג׳ ג׳ֵיימְס ג׳וֹנְסוֹן גָ׳קְסוֹן פַּרְטְרִיג׳ מֵיג׳וֹר מֶסֶנְגֶ׳ר בֵּיינְבְּרִידְג׳ רִיצָ׳רְדְּס רִיץ׳ צָ׳רְלְס צַ׳רְלְס מַנְצֶ׳סְטֶר ז׳ָאקֶס ' +
         'סְמִית סִידְנִי רִיגְדּוֹן פְרֶדֶרִיק אוֹלִיבֶר קַאוּדְרִי וִיטְמֵר וִיטְנִי וִילְיָם וִילְיַם וִילְיָמְס וִילְפוֹרְד וִילָרְד וִילְסוֹן מַרְטִין הֶרִיס הָרִיסוֹן ' +
         'אוֹרְסוֹן פַּרְלִי פְּרֶט אֶדְוָרְד אֶדְסוֹן אֶלְדוֹן אֶמָּה נְיוּאֶל נַיְט נַייְט פֶלְפְּס לִימָן לֵימַן שֶׁרְמַן תּוֹמָס תּוֹמַס לוּק פִילִיפ סְטִיבֶן אַלְמוֹן ' +
         'אַלְפְּיוּס אַלְפוּס אַלְוִין אַנְתּוֹן אֶשְׁלִי בַּבִּיט בַּלְדְּוִין בֶּנְסוֹן בֶּנְט בֶּנֶט בִּילִינְגְס בֵּיקֶר בָּאסֶט בּוּת בֶּר בּוּרוֹז בְּרוּם בְּרַנְסוֹן בְּרִיגָּם ' +
         'בָּטֶרְפִילְד קַרְלוֹס קַרְטֶר קָתְרִין קוֹ קוֹרִיל קוֹוֶל קוֹלְטְרִין קַטְלֶר כְּרִיס דּוֹדְס דּוֹרְט דּוּנְבָּר דּוֹן אִימְס פוֹסְטֶר פוּלֶר פוּלְמֶר פְרַנְקְלִין ' +
         'פְרִידוֹם גַּלַּנְד גִּילְבֶּרְט גּוּלְד גְּרֵינְגֶר גְּרִיפִין גְּרוֹבֶר הָנֵר הֵייל הוֹז הֶרִימַן הִיל הַנְקוֹק הֶנְקוֹק הַרְוִי הֶנְרִי הִיקְס הִיגְבִּי הַמְפְּרִי ' +
         'הַנְטִינְגְּטוֹן הַיְד קִימְבָּל לַאמְבּ לוּאִיס לוּסִי מֶרְיוֹן מַרְקְס מַרְשׁ מַיְלְס מִילֶר מִיטְשֶׁל מוֹרְלִי מֶרְדּוֹק נוֹרְתְרוֹפּ פֵּיג פָּטֵן פַּקַרְד ' +
         'פֶּטֶרְסוֹן פּוּלְסִיפֶּר רֵינוֹלְדְּס רֵינוֹלְדְס רִיגְס רוֹבֶּרְט רוֹלְף רוֹמְנִי רַאוּנְדִי רַגְלְס רַיְדֶר סְקוֹט סֵימוּר סֵימוֹר שֵׁרְווּד סַיְמוֹנְדְס ' +
         'סְנַיְדֶר סְנוֹ סְפֶּנְסֶר סְטֶנְטוֹן סְטוֹאָל סְוִיט טַרְבִּיל טֶנֶר טֵילוֹר תֵיֶיר תוֹמְפְּסוֹן וִינְסוֹן וֵיקְפִילְד וָרֶן וֵיין וִילֶר וֶלְטוֹן ' +
         'וֶנְטְוֶרְת וִיטְלוֹק וַייְט ווּדְרָף יַנְג זֵרָה ' +
         'אָלְבֶּנִי בּוֹסְטוֹן בֶּרְלִינְגְטוֹן קוֹלֶסְוִיל קַאשׁ דֵּיוִיס הַרְמוֹנִי אַיּוֹוָה קִרְטְלַנְד קִירְטְלַנְד לֵייק לִיבֶּרְטִי לוֹגַן מַדִּיסוֹן נַשְׁוִיל ' +
         'נְיוּ נְיוֹ יוֹרְק סֵיילֶם סוֹלְט סֵיְנְט סֶנֶקָה סָאוּת סְפְּרִינְג יוּטָא וַרְשָׁה וֶסְט וִינְדְזוֹר וִינְדְּסוֹר אַנְגְּלִיָּה ' +
         'יָנוּאָר פֶבְּרוּאָר מֶרְץ מַאי יוּנִי יוּלִי אוֹגוּסְט מִסְטֶר דּוֹקְטוֹר קוֹנְגְּרֶס שֵׁיקֶרִים אַדְווֹקֵיט אִיוְנִינְג נְיוּז סִיזֶנְס טַיְמְס וִיקְלִי ' +
         'פְּלוֹ קְלִי פְלוֹס',
      2: 'לוֹרֶנְזוֹ מַקְלֵלִין קָהוּן בַּרְנֶט בֶּרְנֶט סִילְבֶסְטֶר סוֹפְרוֹנְיָה וִיאֶנָה צֶ׳נָנְגוֹ אַמֶרִיקָה בְּרִיטַנְיָה קַרְתָּגוֹ שִׁיקָגוֹ דֶּטְרוֹיְט פַיֶיט ' +
         'מִיזוּרִי נָאווּ אוֹהָיוֹ אוֹנְטָרְיוֹ אוֹנְטָרִיוֹ פַּלְמִירָה וֶרְמוֹנְט אַפְּרִיל סֶפְּטֶמְבֶּר אוֹקְטוֹבֶּר נוֹבֶמְבֶּר דֵּצֶמְבֶּר פְּרוֹפֶסוֹר הִיסְטוֹרְיָה ' +
         'בַּפְּטִיסְטִים מִילֶנְיוּם אַנְגְּלִי אַנְגְּלִית עַנְטְרַשׁ',
      3: 'אִינְדִּיפֶּנְדֶּנְס קֶרוֹלַיְנָה סִינְסִינֶּאטִי אִילִינוֹי פֶּנְסִילְבֶנְיָה סָסְקְוֶהָנָּה סָסְקְוֶהָנָה טֶרִיטוֹרְיָה מֶתוֹדִיסְטִים אַפְרִיקָנִי',
      4: 'פְּרֶסְבִּיטֶרְיָנִים'
    }, k, w, i;
    for (k in by) for (w = by[k].split(' '), i = 0; i < w.length; i++) if (w[i]) _tlModern[nameKey(w[i])] = +k;
  })();
  var _tlFinalOf = { '\u05DA': '\u05DB', '\u05DD': '\u05DE', '\u05DF': '\u05E0', '\u05E3': '\u05E4', '\u05E5': '\u05E6' };
  var _tlBefore = /^(?:\u05D5[\u05B0\u05B7\u05B8\u05BC]|\u05D4[\u05B6-\u05B8]|[\u05D1\u05DB\u05DC][\u05B0\u05B4\u05B6-\u05B8]\u05BC?|\u05DE[\u05B4\u05B5])/;
  function modernName(w) {
    if (_asRecorded) return null;
    if (w.charAt(w.length - 1) === '\u05C3') w = w.slice(0, -1);
    for (var i = 0, cut = 0; i < 4; i++) {
      var n = _tlModern[nameKey(w.slice(cut))], m;
      if (n) return { cut: cut, stress: n };
      m = _tlBefore.exec(w.slice(cut));
      if (!m) return null;
      cut += m[0].length;
    }
    return null;
  }
  function modernSlot(w, name) {
    for (var sl = vowelSlots(w), k = 0, n = 0; k < sl.length; k++) {
      if (sl[k] < name.cut || w[sl[k]] === '\u05B0') continue;
      if (++n === name.stress) return k;
    }
    return -1;
  }

  var _tlLetter = { '\u05D0':'\u02BEA/lef', '\u05D1':'bet', '\u05D2':'GI/mel', '\u05D3':'DA/let', '\u05D4':'he', '\u05D5':'vav', '\u05D6':'ZA/yin', '\u05D7':'chet', '\u05D8':'tet',
    '\u05D9':'yod', '\u05DB':'kaf', '\u05DC':'LA/med', '\u05DE':'mem', '\u05E0':'nun', '\u05E1':'SA/mekh', '\u05E2':'\u02BFA/yin', '\u05E4':'pe', '\u05E6':'TSA/di', '\u05E7':'qof', '\u05E8':'resh', '\u05E9':'shin', '\u05EA':'tav' };
  function _tlNumber(w, inText) {
    if (_asRecorded) return null;
    var m = /^([\u05D5\u05D1\u05DC\u05DB\u05DE\u05D4][\u05B0-\u05BC]+)?(?:([\u05D0-\u05EA])\u05F3|([\u05D0-\u05EA]{1,3})\u05F4([\u05D0-\u05EA])|([\u05D0-\u05EA]{1,3}))\u05C3?$/.exec(w);
    if (!m || (m[5] && (!inText || m[1]))) return null;
    var ls = m[2] || (m[3] ? m[3] + m[4] : m[5]), pre = m[1] || '', order = '\u05D0\u05D1\u05D2\u05D3\u05D4\u05D5\u05D6\u05D7\u05D8\u05D9\u05DB\u05DC\u05DE\u05E0\u05E1\u05E2\u05E4\u05E6\u05E7\u05E8\u05E9\u05EA';
    var goesDown = function (x) { for (var i = 0; i < x.length; i++) if (order.indexOf(x[i]) < 0 || (i && order.indexOf(x[i]) >= order.indexOf(x[i - 1]))) return false; return true; };
    if (!goesDown(ls)) { if (m[5] && !pre && ls.length > 1 && ls[0] === '\u05D5' && goesDown(ls.slice(1))) { pre = '\u05D5\u05B0'; ls = ls.slice(1); } else return null; }
    var out = [], i, r;
    for (i = 0; i < ls.length; i++) {
      r = _tlReceivedSyllables(_tlLetter[ls[i]]);
      if (!i && pre) {
        r = { syls: [pre === '\u05D5\u05BC' ? 'u' : { '\u05D5':'v', '\u05D1':'b', '\u05DC':'l', '\u05DB':'k', '\u05DE':'m', '\u05D4':'h' }[pre[0]] + (/[\u05B7\u05B8]/.test(pre) ? 'a' : /\u05B4/.test(pre) ? 'i' : 'e')].concat(r.syls), stressed: Math.max(0, r.stressed) + 1 };
      }
      out.push({ syls: r.syls, stressed: r.stressed, after: i < ls.length - 1 ? '-' : '' });
    }
    return out;
  }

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
    var m = w.match(/[\u05B7\u05B8]\u05BC?\u05D9\u05B4\u05BC?[\u05DD\u05DF]$/) || w.match(/[\u05B7\u05B8]\u034F?\u05B4\u05D9?[\u05DD\u05DF]$/);
    if (m && sl.indexOf(m.index) >= 0) return sl.indexOf(m.index);
    m = w.match(/\u05B4[\u05B7\u05B8]\u05D9?[\u05DD\u05DF]$/);
    if (m && sl.indexOf(m.index + 1) >= 0) return sl.indexOf(m.index + 1);
    for (k = sl.length - 1; k >= 0; k--) {
      i = sl[k];
      if (w[i] >= 'ְ' && w[i] <= 'ֳ') continue;
      if (w[i] === 'ַ') {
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
    var end = w.lastIndexOf('\u05BE') + 1, last = end ? w.slice(end) : w, name = modernName(last);
    if (name) return (end ? vowelSlots(w.slice(0, end)).length : 0) + modernSlot(last, name);
    if (T && T[w] !== undefined) return T[w];
    if (T && w.charAt(w.length - 1) === '\u05C3') {
      var bare = w.slice(0, -1);
      if (T[bare] !== undefined) return T[bare];
    }
    return defaultStressSlot(w);
  }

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

  function _tlSyllables(text, slot, name) {
    var stripped = text.replace(/[\u0591-\u05BD\u05BF-\u05C0\u05C3-\u05C7]/g, '');
    var one = function (x) { return { syls: [x], stressed: -1 }; };
    if (stripped === '\u05D5\u05DC\u05D9\u05D4\u05D5\u05D4') return one('ve-la-Adonai');
    if (stripped === '\u05D4\u05D9\u05D4\u05D5\u05D4') return one('ha-Adonai');
    if (stripped === '\u05DC\u05D9\u05D4\u05D5\u05D4') return one('la-Adonai');
    if (stripped === '\u05D1\u05D9\u05D4\u05D5\u05D4') return one('ba-Adonai');
    if (stripped === '\u05DE\u05D9\u05D4\u05D5\u05D4') return one('me-Adonai');
    if (stripped === '\u05DB\u05D9\u05D4\u05D5\u05D4') return one('ke-Adonai');
    if (stripped === '\u05E9\u05C1\u05D9\u05D4\u05D5\u05D4') return one('she-Adonai');
    if (stripped === '\u05D5\u05D9\u05D4\u05D5\u05D4') return one('ve-Adonai');
    if (stripped === '\u05D9\u05D4\u05D5\u05D4') return one('Adonai');
    var vmap = {};
    vmap['\u05B0']='\u0115'; vmap['\u05B1']='\u0115'; vmap['\u05B2']='\u0103'; vmap['\u05B3']='\u014F';
    vmap['\u05B4']='i'; vmap['\u05B5']='\u0113'; vmap['\u05B6']='e'; vmap['\u05B7']='a';
    vmap['\u05B8']='\u0101'; vmap['\u05B9']='\u014D'; vmap['\u05BA']='\u014D'; vmap['\u05BB']='u'; vmap['\u05C7']='o';
    var cmap = {'א':'','ב':'v','ג':'g','ד':'d','ה':'h','ו':'v','ז':'z','ח':'ch','ט':'t',
      'י':'y','כ':'kh','ך':'kh','ל':'l','מ':'m','ם':'m','נ':'n','ן':'n','ס':'s',
      'ע':'','פ':'f','ף':'f','צ':'ts','ץ':'ts','ק':'q','ר':'r','ש':'sh','ת':'t'};
    var dmap = {'ב':'b','כ':'k','ך':'k','פ':'p','ף':'p'};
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
          else if ((mc >= 0x0591 && mc <= 0x05AF) || mc === 0x05BD || mc === 0x034F) { i++; }
          else if (mc === 0x05F3 && !_asRecorded && !tok.ger && _tlGeresh[ch]) { tok.ger = true; i++; }
          else break;
        }
        if (sawA && sawI) { tok.vowel = sawA; tok.qereYod = true; }
        if (tok.c === '\u05D5' && tok.dag && !tok.vowel) tok.slots = 1;
        tokens.push(tok);
        var pq = tokens.length - 2;
        if (pq >= 0 && tokens[pq].qereYod && tok.c === '\u05D9' && !tok.vowel && !tok.dag) { tokens[pq].qereYod = false; tok.vowel = '\u05B4'; }
      } else { i++; }
    }
    var segments = [], len = tokens.length, segStart = [];
    var nameFrom = name ? (text.slice(0, name.cut).match(/[\u05D0-\u05EA]/g) || []).length : len;
    var slotTok = [], s;
    for (s = 0; s < len; s++) for (var sk = 0; sk < tokens[s].slots; sk++) slotTok.push(s);
    var stressTok = (slot != null && slot >= 0 && slot < slotTok.length) ? slotTok[slot] : -1;
    for (var t = 0; t < len; t++) {
      var tk = tokens[t], isLast = (t === len - 1);
      segStart[t] = segments.length;
      var c;
      if (tk.ger) c = _tlGeresh[tk.c];
      else if (tk.c === '\u05E9') c = tk.shin ? 'sh' : 's';
      else if (tk.dag && dmap[tk.c]) c = dmap[tk.c];
      else c = cmap[tk.c] || '';
      if (t >= nameFrom) {
        var after = tokens[t + 1], quiet = !tk.vowel || tk.vowel === '\u05B0';
        if (tk.c === '\u05D9' && quiet && !tk.dag && t > nameFrom && tokens[t-1].c === '\u05D9' && !tokens[t-1].vowel) continue;
        if (tk.c === '\u05D3' && quiet && after && after.ger && after.c === '\u05D2') continue;
        if (tk.c === '\u05D9' && tk.vowel === '\u05B0' && t > nameFrom && tokens[t-1].vowel === '\u05B5') tk.vowel = '';
      }
      var vavAfterVowel = t > 0 && tokens[t-1].vowel && tokens[t-1].vowel !== '\u05B0';
      if (tk.c === '\u05D5' && tk.dag && !tk.vowel && !vavAfterVowel) {
        tk.mater = true;
        if (t > 0 && (tokens[t-1].c === '\u05D0' || tokens[t-1].c === '\u05E2') && !tokens[t-1].vowel) { segments.push({c: tokens[t-1].c === '\u05D0' ? '\u02BE' : '\u02BF', v:'\u00FB'}); continue; }
        if (segments.length > 0) segments[segments.length-1].v = '\u00FB';
        else segments.push({c:'', v:'\u00FB'});
        continue;
      }
      if (tk.c === '\u05D5' && tk.vowel === '\u05B9' && !tk.dag) {
        if (t > 0 && (tokens[t-1].c === '\u05D0' || tokens[t-1].c === '\u05E2') && !tokens[t-1].vowel) { tk.mater = true; segments.push({c: tokens[t-1].c === '\u05D0' ? '\u02BE' : '\u02BF', v:'\u00F4'}); continue; }
        var prevSeg = segments.length > 0 ? segments[segments.length-1] : null;
        if (!prevSeg) { tk.mater = true; segments.push({c:'', v:'\u00F4'}); continue; }
        if (!prevSeg.v && !(t > 0 && tokens[t-1].vowel === '\u05B0')) { tk.mater = true; prevSeg.v = '\u00F4'; continue; }
      }
      if (tk.c === '\u05D5' && !tk.vowel && !tk.dag && t > 0 && (tokens[t-1].vowel === '\u05B9' || (tokens[t-1].c === '\u05D0' && !tokens[t-1].vowel && !tokens[t-1].dag && t > 1 && tokens[t-2].vowel === '\u05B9'))) { tk.mater = true; continue; }
      if ((tk.c === '\u05D0' || tk.c === '\u05E2') && !tk.vowel && !tk.dag && t < len - 1) {
        var nxtAv = tokens[t + 1];
        if (nxtAv.c === '\u05D5' && (nxtAv.vowel === '\u05B9' || (nxtAv.dag && !nxtAv.vowel))) continue;
      }
      if (tk.c === '\u05D4' && isLast && !tk.vowel) continue;
      if (tk.c === '\u05D9' && !tk.vowel && !tk.dag && t > 0 && tokens[t-1].vowel === '\u05B4' &&
          !(t >= nameFrom && t < len - 1 && tokens[t+1].c === '\u05D5' && tokens[t+1].vowel === '\u05B9')) {
        tk.mater = true;
        if (segments.length > 0) segments[segments.length-1].v = '\u00EE';
        continue;
      }
      if (tk.c === '\u05D9' && !tk.vowel && !tk.dag && t > 0 && tokens[t-1].vowel === '\u05B5') {
        tk.mater = true;
        if (segments.length > 0) segments[segments.length-1].v = '\u00EA\u012D';
        continue;
      }
      if (tk.c === '\u05D9' && !tk.vowel && !tk.dag && t > 0 && tokens[t-1].vowel === '\u05B6') {
        tk.mater = true;
        if (segments.length > 0) segments[segments.length-1].v = '\u00EA';
        continue;
      }
      var v = tk.vowel ? (vmap[tk.vowel] || '') : '';
      var bgdkpt = '\u05D1\u05D2\u05D3\u05DB\u05DA\u05E4\u05EA';
      var prevVowel = t > 0 ? tokens[t-1].vowel : '';
      var prevForForte = prevVowel || (t > 1 && tokens[t-1].mater ? 'mater' : '');
      var nextTok = t < len-1 ? tokens[t+1] : null;
      if (tk.vowel === '\u05B0') {
        if (name) v = t >= nameFrom ? '' : '\u0115';
        else if (isLast) v = '';
        else if (tk.dag) v = '\u0115';
        else if (nextTok && !nextTok.dag && (_tlFinalOf[nextTok.c] || nextTok.c) === tk.c) v = '\u0115';
        else if (t - 1 === stressTok) v = '';
        else if (t > 0 && !tk.dag && prevVowel === '\u05B7') v = '';
        else if (t > 0 && (prevVowel === '\u05B4' || prevVowel === '\u05B5' || prevVowel === '\u05B6' || prevVowel === '\u05B9' || prevVowel === '\u05C7')) v = '';
        else if (prevVowel === '\u05B7') v = '';
        else if (prevVowel === '\u05BB') v = '';
        else if (t > 1 && tokens[t-1].c === '\u05D5' && tokens[t-1].dag && !tokens[t-1].vowel) v = '';
        else if (nextTok && bgdkpt.indexOf(nextTok.c) >= 0 && nextTok.dag) v = '';
        else if (nextTok && (t + 1 === len - 1) && !nextTok.vowel) v = '';
        else if (prevVowel === '\u05B0') v = '\u0115';
        else v = '\u0115';
      }
      var isDagForte = tk.dag && bgdkpt.indexOf(tk.c) < 0 && tk.c !== '\u05D4' && tk.c !== '\u05D0' && t > 0 && prevForForte;
      var isBgdkptForte = tk.dag && bgdkpt.indexOf(tk.c) >= 0 && t > 0 && prevForForte && prevForForte !== '\u05B0';
      if ((isDagForte || isBgdkptForte) && !name) {
        segments.push({c: c, v: '', ov: '', hc: tk.c, dag: false, doubled: true});
      }
      if (tk.c === '\u05D4' && isLast && tk.dag && !tk.vowel) {
        segments.push({c: 'h', v: '', ov: '', hc: tk.c, dag: true});
        continue;
      }
      if (tk.c === '\u05D0' && tk.vowel) { segments.push({c: '\u02BE', v: v, ov: tk.vowel || '', hc: tk.c, dag: !!tk.dag}); continue; }
      if (tk.c === '\u05E2' && tk.vowel) { segments.push({c: '\u02BF', v: v, ov: tk.vowel || '', hc: tk.c, dag: !!tk.dag}); continue; }
      segments.push({c: c, v: v, ov: tk.vowel || '', hc: tk.c, dag: !!tk.dag});
      if (tk.qereYod) segments.push({c: 'y', v: 'i', ov: '\u05B4', hc: '\u05D9', dag: false});
    }
  
    var gutturals = '\u05D7\u05E2\u05D4';
    var hasFurtive = false;
    if (segments.length >= 2) {
      var last = segments[segments.length - 1];
      if (gutturals.indexOf(last.hc) >= 0 && last.ov === '\u05B7') {
        last.furtive = true;
        last.v = 'a';
        hasFurtive = true;
      }
    }
  
    segStart[len] = segments.length;
    var stressSeg = -1;
    if (stressTok >= 0) {
      var st = stressTok;
      stressSeg = segStart[st + 1] > segStart[st] ? segStart[st + 1] - 1 : segStart[st] - 1;
      if (tokens[st].qereYod) stressSeg = segStart[st];
    }
    var syls = [], pending = '', stressed = -1, nameSeg = name ? segStart[nameFrom] : 0, begun = !name;
    for (s = 0; s < segments.length; s++) {
      var seg = segments[s], txt = seg.furtive ? seg.v + seg.c : seg.c + seg.v;
      if (!txt) continue;
      if (name && begun && seg.v && /^[rl]$/.test(seg.c) && syls.length && s > 1 && !segments[s-1].v && !segments[s-2].v &&
          (seg.c === 'r' ? /^[bpfvgkqdt]$/ : /^[bpfgkq]$/).test(segments[s-1].c)) {
        pending = segments[s-1].c; syls[syls.length - 1] = syls[syls.length - 1].slice(0, -pending.length);
      }
      if (seg.v) { syls.push(pending + txt); pending = ''; if (s >= nameSeg) begun = true; }
      else if (syls.length && (begun || s < nameSeg)) syls[syls.length - 1] += txt;
      else pending += txt;
      if (s === stressSeg) stressed = syls.length - 1;
    }
    if (pending) { if (syls.length) syls[syls.length - 1] += pending; else syls.push(pending); }
    return { syls: syls, stressed: stressed };
  }

  function _tlLine(r) {
    var syls = r.syls.slice(), s;
    for (s = 0; s < syls.length; s++) syls[s] = _tlPopular(syls[s]);
    if (syls.length > 1 && r.stressed >= 0) syls[r.stressed] = syls[r.stressed].toUpperCase();
    return syls.join('/');
  }
  function _tlPointed(text, slot) { return _tlLine(_tlSyllables(text, slot)); }

  function _tlReceivedSyllables(s) {
    var syls = s.split('/'), stressed = -1, k;
    for (k = 0; k < syls.length; k++) if (syls[k] !== syls[k].toLowerCase()) { stressed = k; break; }
    return { syls: syls.map(function (x) { return x.toLowerCase(); }), stressed: stressed };
  }

  var _tlGeresh = { '\u05D2':'\u01F0', '\u05D6':'\u017E', '\u05E6':'\u010D', '\u05E5':'\u010D' };
  function _tlPopular(s) {
    if (!s) return s;
    return s
      .replace(/[\u0101\u0103\u00E2]/g,'a')
      .replace(/[\u0113\u0115\u00EA]/g,'e')
      .replace(/[\u012B\u00EE\u012D]/g,'i')
      .replace(/[\u014D\u014F\u00F4]/g,'o')
      .replace(/[\u016B\u00FB]/g,'u')
      .replace(/[\u02BE\u02BF]/g,'')
      .replace(/\u01F0/g,'j').replace(/\u017E/g,'zh').replace(/\u010D/g,'tch')
      .replace(/q/g,'k');
  }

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
    if (occ) { var mine = occ.map[occ.i++]; if (mine !== undefined) slot = mine; }
    var name = modernName(heb), number = _tlNumber(heb, _inText);
    if (number) return number;
    if (name) r = _tlSyllables(heb, modernSlot(heb, name), name);
    else if (!_asRecorded && heb === '\u05D2\u05F3.') r = { syls: ['\u01F0'], stressed: -1 };
    else if (_tlReceived[heb]) r = _tlReceivedSyllables(_tlReceived[heb]);
    else if (/[\u05B0-\u05BC\u05C7]/.test(heb)) r = _tlSyllables(heb, slot);
    else r = { syls: [_tlUnpointed(heb)], stressed: -1 };
    return [{ syls: r.syls, stressed: r.stressed, after: '' }];
  }
  function _translitRaw(heb, slot, occ) {
    var ps = _tlParts(heb, slot, occ), s = '', i;
    for (i = 0; i < ps.length; i++) s += _tlLine(ps[i]) + (ps[i].after === '\u05BE' ? '-' : ps[i].after);
    return s;
  }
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

  var _tlUnread = /^\([^()]*\)?\u05BE?$|^[^()]*\)\u05BE?$/, _tlPoints = /[\u05B0-\u05BB\u05BD\u05BF\u05C1\u05C2\u05C7]/;
  function _tlRead(heb) {
    if (heb.indexOf('(') < 0 && heb.indexOf(')') < 0) return heb;
    if (_tlUnread.test(heb) && !_tlPoints.test(heb)) return '';
    return heb.replace(/\(([^()]*)\)\u05BE?/g, function (all, inside) { return _tlPoints.test(inside) ? all : ''; });
  }
  function _tlClean(heb) {
    var w = _tlRead(String(heb == null ? '' : heb).replace(/\*/g, ''));
    if (w.normalize) w = w.normalize('NFC');
    return w.replace(/\u05D4\u05B4\u05D5\u05D0(?![\u05B0-\u05BC\u05C7\u05D0-\u05EA])/g, '\u05D4\u05B4\u05D9\u05D0')
            .replace(/(\u05E9[\u05B8\u05BC\u05C2]{3})\u05E9(?=\u05DB)/g, '$1');
  }
  function _occ(at) { var m = occurrence(at); return m ? { map: m, i: 0 } : null; }
  function _bare(w, at) { return !!at && !/[\u05B0-\u05BC\u05C7]/.test(w); }
  function transliterate(heb, at) {
    var w = _tlClean(heb);
    _inText = _bare(w, at);
    try { return _tlPopular(_translitRaw(w, stressSlot(w), _occ(at))); } finally { _inText = false; }
  }
  function syllables(heb, at, old) {
    var w = _tlClean(heb);
    _inText = _bare(w, at); _asRecorded = !!old;
    try { return _tlParts(w, stressSlot(w), _occ(at)); } finally { _inText = _asRecorded = false; }
  }
  function isNumber(heb) { return !!_tlNumber(_tlClean(heb), true); }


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
      out += stressed ? '<b class="st">' + text + '</b>' : text;
      i = j;
    }
    return out;
  }
  function transliterateHtml(heb, at) { return lineHtml(transliterate(heb, at), -1); }
  function setLine(el, marked, capAt) {
    if (!el) return;
    el.setAttribute('data-line', marked || '');
    el.innerHTML = lineHtml(marked, capAt);
  }
  function lineOf(el) { return el ? (el.getAttribute('data-line') || el.textContent || '') : ''; }

  var NOT_A_NAME = ('I He His Him Himself God LORD Lord Thou Thee Thy Ye You My O And The A An ' +
    'Yourself Yourselves Yours Thine Thyself Mine Myself Hers Herself Ours Ourselves Theirs Themselves ' +
    'In Of It They We Behold Yea Now Then But For That This Who Not All So When If As There ' +
    'Their Her She Me Us Our Your Its Is Was Be Have Do Did Shall Will Unto Upon With From By ' +
    'On At To No Nor Or Yet After Before Because Amen Selah ' +
    'Coming Second Atonement Resurrection Creation Fall Restoration Gathering Millennium Judgment').split(' ');

  var BOUND_PARTICLES = ['\u05D0\u05EA', '\u05D0\u05DC', '\u05E2\u05DC', '\u05DB\u05DC', '\u05DE\u05DF',
                             '\u05E2\u05D3', '\u05D1\u05DF', '\u05D1\u05EA'];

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

  function nameCapAt(heb, tl, gloss) {
    if (!tl) return -1;
    var h = heb.normalize ? heb.normalize('NFC') : heb;
    var lastPart = h.slice(h.lastIndexOf('\u05BE') + 1), modern = modernName(lastPart);
    if (modern) return Math.max(0, tl.length - transliterate(lastPart.slice(modern.cut)).length);
    var first = (gloss || '').trim().split(/\s+/)[0] || '';
    var glossStartsWithName = /^[A-Z][a-z]/.test(first) && NOT_A_NAME.indexOf(first) < 0;
    var head = h.split('\u05BE')[0].replace(/[\u0591-\u05C7]/g, '');
    var kin = /\b(?:sons?|daughters?|children)\b/.test(gloss || '');
    var isKin = function (w) { return w === '\u05D1\u05DF' || w === '\u05D1\u05EA' || w === '\u05D1\u05E0\u05D9' || w === '\u05D1\u05E0\u05D5\u05EA'; };
    var nameOwnsKin = (head === '\u05D1\u05DF' || head === '\u05D1\u05EA') && /^(?:Ben|Bath?)[ -]/.test((gloss || '').trim());
    if (h.indexOf('\u05BE') > 0 && (BOUND_PARTICLES.indexOf(head) >= 0 || PREFIXED_PARTICLE.test(head)) && !nameOwnsKin) {
      var hparts = h.split('\u05BE'), tparts = tl.split('-'), skip = 1, all = /\b(?:all|every|whole|any)\b/.test(gloss || '');
      while (skip < hparts.length - 1 && skip < tparts.length - 1) {
        var mid = hparts[skip].replace(/[\u0591-\u05C7]/g, '');
        if (mid === '\u05D0\u05EA' || (all && mid === '\u05DB\u05DC') || (kin && isKin(mid))) skip++;
        else break;
      }
      if (tparts.length > skip) { var at0 = 0; for (var q = 0; q < skip; q++) at0 += tparts[q].length + 1; return at0; }
    }
    if (glossStartsWithName) return 0;
    var dash = tl.lastIndexOf('-');
    for (var p = 0; p < HEB_PREFIX.length; p++) {
      var pre = HEB_PREFIX[p].normalize ? HEB_PREFIX[p].normalize('NFC') : HEB_PREFIX[p];
      if (h.indexOf(pre) !== 0) continue;
      if (/^\u05E9[\u0591-\u05C7]*\u05B6/.test(pre) && !/\b(?:that|which|who|whom|whose|when|where)\b/i.test(gloss || '')) continue;
      var base = h.slice(pre.length);
      if (!base || base.charAt(0) === '־') continue;
      var plain = function (s) { return s.replace(/\//g, '').toLowerCase(); };
      var capPlain = function (s, i) {
        for (var k = 0, n = -1; k < s.length; k++) { if (s.charAt(k) !== '/') n++; if (n === i) return k; }
        return -1;
      };
      var tb = plain(transliterate(base));
      if (!tb || tb.length < 2) continue;
      var at = plain(tl).indexOf(tb.slice(1), 1);
      if (at > 0) return capPlain(tl, at - 1);
      break;
    }
    return dash >= 0 ? dash + 1 : 0;
  }

  function nameSkeleton(s) {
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
  window._tlPointed = _tlPointed;
  window.SWTranslit = { transliterate: transliterate, syllables: syllables, _tlPointed: _tlPointed,
                        html: transliterateHtml, lineHtml: lineHtml, setLine: setLine, lineOf: lineOf,
                        paleo: paleo,
                        nameCapAt: nameCapAt, glossHasName: glossHasName, phraseNameCaps: phraseNameCaps,
                        vowelSlots: vowelSlots, defaultStressSlot: defaultStressSlot, stressSlot: stressSlot,
                        occurrence: occurrence, isNumber: isNumber };
})();
