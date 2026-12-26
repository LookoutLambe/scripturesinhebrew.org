/**
 * read_aloud.js — the chapter read aloud, a phrase at a time, with the word
 * being spoken highlighted in the interlinear.
 *
 * There is no audio here and nothing is hosted. The Hebrew voice (Carmit,
 * he-IL) ships with macOS and iOS and is reachable from the browser through
 * the Web Speech API, so the whole feature is text in and boundary events
 * out. What the corpus supplies is everything the engine cannot work out for
 * itself, which is most of what makes Hebrew readable aloud.
 *
 * THREE THINGS THE ENGINE GETS WRONG, AND WHAT THIS FILE DOES ABOUT THEM
 *
 * 1. THE NAME. `יְהוָה` is not vowelled with its own vowels; it carries
 *    אֲדֹנָי's, as a standing instruction to say Adonai. Read literally the
 *    engine produces "Yehova" — the medieval misreading that gave us
 *    "Jehovah". So the spoken form is substituted and the displayed form is
 *    untouched, which is precisely the qere the pointing was encoding.
 *    Where the Masoretes pointed it with Elohim's vowels (`יְהוִה`, six
 *    times in this volume) the substitution is אֱלֹהִים instead.
 *
 * 2. PHRASING. A pause after every word is staccato; a pause every N words
 *    cuts through clauses. Biblical Hebrew announces its clause boundaries
 *    and this corpus records the announcements twice over — the connective
 *    is named in the English gloss ("therefore", "and yet"), and the
 *    waw-consecutive is visible in the Hebrew itself. Break there.
 *
 * 3. THE CONSTRUCT CHAIN, which forbids a break. A gloss ending in "of" is
 *    a construct and binds absolutely to what follows: splitting
 *    `בְּכׇל־מוּסַר | אָבִי` ("in all the learning of | my father") is the
 *    single most audible way to get this wrong.
 *
 * Rate is a synthesiser setting, not a post-process. Slowing playback by
 * resampling also drops the pitch and turns Carmit into a man; the `rate`
 * property slows the synthesis itself and leaves the voice alone.
 */
(function () {
  'use strict';
  /* The player's words in the interface's language (app-shell/ui_lang.js owns
     them); English where that is not loaded (the apps). */
  function T(x) {
    var u = window.SW_UI, a = arguments;
    if (u) return u.t.apply(u, a);
    return String(x).replace(/\{(\d)\}/g, function (m, k) { var v = a[+k + 1]; return v == null ? '' : v; });
  }

  /* SPEED IS A MULTIPLIER OF THE BROWSER'S DEFAULT, and the browser's default
     is faster than the command line's. Measured on 1 Nephi 1:1 — 36 words,
     six clauses, the same 420ms gaps throughout — the browser at 0.75 runs
     20.2s against 25.6s for the rendered file at the pace we settled on, so
     0.75 here is NOT the 75% we tuned by ear. The scale is also compressed at
     the low end, so the choice belongs to the reader rather than to a
     constant: the chip beside the button cycles it and the choice sticks. */
  /* Slowest first, so the default is the head of the cycle and tapping only
     ever speeds up. 0.3 is where this was tuned by ear against the rendered
     file, and the default is the setting almost every reader will keep. */
  var SPEEDS = [0.3, 0.4, 0.5, 0.6, 0.75, 1.0];   /* heard as 0.75×, 0.9×, 1×, 1.1×, 1.25×, 1.5× (speedText) */
  var RATE = 0.3;           // the default; overridden by the stored choice
  var PHRASE_GAP = 420;     // ms of silence at a full stop
  /* A COMMA IS NOT A FULL STOP. The Book of Mormon's breaks are carried
     across from the printed English, which marks both — "having been born of
     goodly parents, therefore I was taught ... my father;" — and reading the
     comma and the semicolon at the same length flattens the sentence into a
     list. The Old Testament's te'amim entries are all full stops and the
     rules produce nothing else, so only the weighted entries use this. */
  var COMMA_GAP = 240;

  /* SPEECH THAT DOES NOT MOVE IS NOT SPEECH. Every phrase was going out at the
     same pitch and the same rate, which is what "monotone" means literally —
     the reader was correct and it was not a matter of taste.
     Web Speech gives pitch and rate PER UTTERANCE and nothing finer, and this
     reader already speaks one phrase per utterance, so the contour can be
     drawn phrase by phrase, which is the level a sentence's intonation lives
     at anyway:
       DECLINATION  a sentence drifts downward as it goes — each phrase a
                    little lower than the one before, which is what makes a
                    long verse sound like one sentence and not a list
       CONTINUATION a phrase that ends on a comma stays UP, because the
                    sentence is not finished and the voice says so
       FINALITY     the last phrase of a sentence drops and slows, which is
                    the strongest cue in speech that a thought has landed */
  var PITCH_TOP  = 1.06;   /* where a sentence starts */
  var PITCH_STEP = 0.03;   /* how far it falls per phrase */
  var PITCH_MIN  = 0.94;   /* ... and no further, mid-sentence */
  var PITCH_END  = 0.88;   /* the drop on the phrase that ends it */
  var RATE_END   = 0.92;   /* final lengthening, as a factor of the rate */

  /* A QUESTION RISES. 1,937 verses across the six volumes end in a question
     mark and every one was being read as a statement — the contour fell, the
     rate slowed, and it landed like an assertion. That is the difference
     between reading aloud and reciting, and the printed English is the only
     thing that knows which verses they are, so the keys ship beside the
     breaks in the same file. The rise goes ABOVE where the sentence started
     and does not slow: a question that trails off is not a question. */
  /* AND THE QUESTION MARK IS NOT THE ONLY QUESTION. A verse may ask something
     in the MIDDLE of itself and go on afterwards, and the English question
     mark at the end — which is all SW_ASK records — says nothing about that.
     Hebrew marks it in the text: the INTERROGATIVE HE, הֲ, a he carrying a
     hataf patach at the head of a word. הֲלוֹא "is it not", הֲיֵשׁ "is there",
     הֲתוּכְלוּ "can you". 1,006 of them across the six volumes.

     THE PARTICLE ALONE IS NOT ENOUGH — 782 more words open with that same
     hataf patach and are not asking anything: הֲדַד is Ben-hadad, הֲדַדְעֶזֶר
     Hadadezer, הֲמוֹן "the multitude of", הֲוֵית "I was". The gloss decides, as
     it did for the ענו family: the English of a real interrogative OPENS with
     one — "is it not", "do you suppose", "can you" — and a name does not.
     A handful of particles are interrogative whatever the gloss says. */
  var ASK_HE    = /^\u05D4\u05B2/;
  var ASK_GLOSS = /^(is|are|was|were|am|do|does|did|can|could|shall|will|would|has|have|had|why|what|who|whom|whose|where|when|how|whether|should)\b/i;
  var ASK_ALWAYS = { '\u05D4\u05B2\u05DC\u05B9\u05D0': 1,              /* הֲלֹא  */
                     '\u05D4\u05B2\u05DC\u05D5\u05B9\u05D0': 1,        /* הֲלוֹא */
                     '\u05D4\u05B2\u05DB\u05B4\u05D9': 1 };             /* הֲכִי  */

  /* AND MOST QUESTIONS DO NOT USE THE PARTICLE AT ALL — they use a pronoun.
     "Why do ye smite your younger brother with a rod?" opens on לָמָּה, and
     the interrogative he never appears in it, so the rise landed on the NEXT
     question in the verse and that whole clause was read flat (translator).
     2,361 of these against 1,006 of the he: מִי who, לָמָּה and מַדּוּעַ why,
     מָה what, אֵיךְ how, אָנָה whither, מָתַי when, אַיֵּה where.

     The gloss decides again, because the letters are shared with words that
     ask nothing: מֵי is "the waters of", אֲנָה is "I", and מִי is "O that" or
     "would that" as often as it is "who". 397 dropped on that test. */
  var ASK_WORD = { '\u05DC\u05DE\u05D4':1, '\u05DE\u05D3\u05D5\u05E2':1, '\u05DE\u05D9':1,
                   '\u05DE\u05D4':1, '\u05D0\u05D9\u05DA':1, '\u05D0\u05D9\u05DB\u05D4':1,
                   '\u05D0\u05D9\u05D4':1, '\u05D0\u05E0\u05D4':1, '\u05DE\u05EA\u05D9':1,
                   '\u05DB\u05DE\u05D4':1, '\u05D0\u05D9':1, '\u05D1\u05DE\u05D4':1,
                   '\u05DC\u05DE\u05D9':1 };
  var ASK_WORD_GLOSS = /\b(why|who|whom|whose|what|how|where|when|whither|wherein|wherewith|wherefore)\b/i;
  var POINTS_ANY = /[\u0591-\u05BD\u05BF-\u05C7]/g;

  /** does this word open a question? */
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

  /* A COMMAND DOES NOT SIT ON THE DOWNSLOPE. "Slay him" is not another step
     in a declining sentence, and reading it as one is why the Spirit's command
     in 1 Nephi 4:12 landed like a remark (translator). An imperative breaks
     the declination: it lifts clear of wherever the sentence had got to, and
     slows, because a command is delivered deliberately.

     THIS IS THE ONE PLACE TODAY A TABLE BEATS THE GLOSS. Hebrew has no
     surface mark for an imperative — לְכוּ "go" and לָקְחוּ "they took" differ
     by pointing alone — so imperatives.js ships the 889 forms the Masoretic
     morphology PARSES as one (HV<stem>v, from OpenScriptures and TAHOT).
     5,387 tokens across the six volumes match. 18 KB, because the full
     attested_forms.js is 3.4 MB and no page loads it. */
  var PITCH_CMD  = 1.14;   /* clear of the declination, wherever it had got to */
  var RATE_CMD   = 0.94;   /* ... and deliberate */
  var PITCH_CMD_END = 0.84;  /* a command that ENDS the sentence lands harder */

  /* AND THE PARSE ALONE IS NOT ENOUGH EITHER — the same trap as every other
     sweep today. The table says which forms CAN be an imperative, not which
     ones are one here, and Hebrew is full of forms that are both:
     הִתְפַּלֵּל is "pray!" and "he prayed"; הָחֵל is "begin!" and "beginning";
     שְׁבִי is "dwell!" and "captive". The gloss decides, as always.

     A command has NO SUBJECT and NO TENSE. Rejecting on an -ed or -ing ENDING
     was wrong in both directions — it threw out "sing", "bring" and "take
     heed", which are commands, and let "beginning" through anyway. What marks
     a non-command is a subject ("they taught me") or an auxiliary ("hath
     saved"), and "have" only counts as one when a subject is in front of it,
     because "have mercy on me" is a command. 5,270 kept, 109 dropped. */
  var NOT_CMD = /^(he|she|they|i|we|it)\b|^and (he|she|they|i|we|it)\b|\b(hath|hast|has|had|was|were|shall|will|would|is|are|am|did|does)\b|\b(?:i|we|they|you|ye|he|she|it) have\b/i;
  /* a bare past tense with no subject — "prayed" — is still not a command, but
     the -ed ENDING alone cannot say so: "take heed" and "give heed" end in one
     and are commands, so the handful of English words that merely look past
     are listed rather than guessed at */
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
  var MAX_PHRASE = 9;       // words: the cap is a last resort, not routine
  /* A BREATH GROUP HAS A FLOOR. Biblical narrative is one long chain of
     wayyiqtols — "and he came, and he saw, and he heard" — so breaking at
     every link shreds a verse into one- and two-word fragments: 1 Nephi 1:6
     came out in seven pieces, two of them a single word. A clause opener only
     starts a new group once the current one is a phrase in its own right. */
  var MIN_PHRASE = 4;

  try {
    var stored = parseFloat(localStorage.getItem('sw-read-rate'));
    if (stored > 0) RATE = stored;
  } catch (e) {}

  /* WHERE A PHRASE ENDS, MEASURED RATHER THAN GUESSED.
   *
   * The te'amim are a punctuation system: every Masoretic accent is either
   * disjunctive (break after this word) or conjunctive (bind it forward).
   * The Tanakh is fully accented, so the question "where does a phrase end"
   * has 283,561 worked examples in it. tools/build_phrase_map.py counts them.
   *
   * Across those, 22.1% of non-verse-final words carry a rank<=2 disjunctive.
   * That is the baseline every rule below is measured against — the share of
   * cases that really are a break when the NEXT word is of this shape:
   *
   *     וְעַתָּה           97.3%   lift 4.41x
   *     לָכֵן             96.8%        4.39x
   *     וַיְהִי           93.4%        4.23x
   *     יַעַן             93.1%        4.22x
   *     וְאַף             85.0%        3.85x
   *     פֶּן              82.7%        3.75x
   *     כִּי              81.9%        3.71x
   *     הִנֵּה            79.3%        3.60x
   *     any wayyiqtol     79.0%        3.58x
   *
   * Everything below is left alone, because near chance is not a rule:
   * אֲשֶׁר 46%, עַתָּה 44%, אַף 40%.
   *
   * A PLAIN WAW IS NOT A BREAK, and this is where the first attempt went
   * wrong in both directions. Taken flat it looks like one — 57.8%, nearly
   * three times chance — so the rule was added, and it promptly split "a
   * goodly father AND a goodly mother". The WLC's morphology tags say why:
   *
   *     וְ + verb    70.2%      וְ + noun       48.2%
   *     וְ + pronoun 86.0%      וְ + adjective  36.5%
   *
   * A waw before a verb opens a clause; a waw before a noun coordinates
   * inside one. The reader has no morphology to tell them apart, so the
   * blanket rule is dropped and only the waw-consecutive — which IS
   * detectable, by its patach — is kept.
   *
   * These BIND. They follow a break LESS often than chance, which is the
   * construct chain showing up in the measurement:
   *
   *     אֵת / אֶת         17.9%   lift 0.81x
   *     כֹּל / כׇּל       15.8%        0.72x
   */
  var BREAK_BEFORE = [
    /^וְעַתָּה/, /^לָכֵן/, /^עַל־?כֵּן/, /^וַיְהִי/, /^יַעַן/,
    /^וְאַף/, /^פֶּן/, /^כִּי/, /^ו?ְ?הִנֵּה/,
    /^ו[ַָ][איתנ]/               /* the waw-consecutive */
  ];
  /* Below chance: these bind to what precedes them. */
  var BINDS_HEB = [/^אֵת/, /^אֶת/, /^כׇּל/, /^כָּל/];
  /* A gloss ending in "of" is the construct chain, which no accent may split
     — and the same is true of any preposition governing what follows. Gen 1:9
     was coming out "…the waters UNDER | THE HEAVENS…" because "under" was not
     on this list. */
  var BINDS = /\b(of|in|to|unto|with|from|upon|on|all|the|a|under|over|before|after|against|among|between|into|through|beneath|above|beside|toward|towards|about|and)$/i;

  /* THE SPOKEN FORM, WHICH IS NOT THE WRITTEN ONE. Every rule here is a case
     where reading the letters as they stand produces something no Hebrew
     speaker says, and in every one the DISPLAY IS LEFT EXACTLY AS IT IS. */
  var SUBST = [
    [/יְהוָה/g, 'אֲדֹנָי'],     /* the Name: pointed for Adonai, so say Adonai */
    [/יְהוִה/g, 'אֱלֹהִים']     /* ... and for Elohim where it is pointed so   */
  ];

  /* ־ָיו IS SAID "-av": elav, alav, lefanav, banav, kol-yamav. The yod is not
     sounded and the vav is a consonant, and Carmit gets both wrong from the
     pointed spelling — בָּנָיו came out "banaiyu", and dropping the yod alone
     only moved it to "banau", because קָו-shaped qamats+vav reads to her as a
     vowel.

     So the substitution is the one the Name already uses: give her a DIFFERENT
     WORD to say, not a patched spelling. These are ordinary modern Hebrew
     words — אליו, עליו, לפניו, אחריו, ימיו, בניו, דבריו — and unpointed is the
     form she has them in, so the points come off the whole word and she reads
     it as the word it is, and ONLY that half of a maqqef compound.

     Scoped to words that actually carry the suffix. Stripping the pointing off
     the corpus at large would be a different and much worse idea: the pointing
     is what tells הִנֵּה "behold" from הֵנָּה "hither". */
  var YAV = /\u05B8\u05D9\u05D5$/;
  /* BOTH OF THE /o/ SIGNS SHE DOES NOT KNOW. U+05C7 is the explicit qamats
     qatan and U+05B3 is the hataf qamats — חֳדָשִׁים, עֳנִי, מׇרְדֳּכַי — and
     both are an /o/ that she reads as an /a/. Transcribed: רַב־עֳנִי comes
     back "rav ani", and with a holam on it "rav oni". 14,118 words carry the
     first and 1,013 the second. A holam is the same sound and she reads it. */
  var QATAN = /[\u05C7\u05B3]/g;
  var HOLAM_VAV    = /\u05BA/g;            /* holam haser for vav — a holam */
  var SILENT_MARKS = /[\u05BF\u05C4\u05C5]/g;  /* rafe, and the puncta extraordinaria */
  var POINTS = /[\u0591-\u05BD\u05BF-\u05C7]/g;   /* NOT U+05BE, the maqqef */

  /* SAY IT LIKE THIS — and only where the pointing has been PROVED to fail.
     THE POINTING IS THE INFORMATION. It is what says the qamats on צִוִּיתִיךָ
     is an /a/, so the word ends "-kha" and not "-k". An override throws all of
     that away and has to rebuild the vowels out of letters, and every attempt
     to do that made things worse, not better: a plene ־כה came back as a chet,
     "ויטיחה"; writing the dagesh's doubling out turned צִוָּה into "tivisii".
     Both are reverted. The 44-form צוה table went with them — it was written
     to fix damage the doubling rule had done, and the revert had already
     fixed it.

     So this table is small on purpose, and everything in it earned its place
     by being heard: כׇּל read as "cli" pointed, and reads as "kol" spelled
     כול. That is the whole bar. */
  var ADONAI = '\u05D0\u05B2\u05D3\u05B9\u05E0\u05B8\u05D9';      /* אֲדֹנָי */
  var ELOHIM = '\u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD';  /* אֱלֹהִים */
  /* one inseparable prefix and its points, then exactly the Name's four
     letters and nothing after them. Group 2 holds the points on the vav,
     which is where the Masoretes put the qere's vowel. */
  var NAME_PREFIXED = /^([\u05D1\u05DB\u05DC\u05DE\u05D5\u05D4\u05E9][\u0591-\u05C7]*)\u05D9[\u0591-\u05C7]*\u05D4[\u0591-\u05C7]*\u05D5([\u0591-\u05C7]*)\u05D4[\u0591-\u05C7]*$/;
  var SAY_AS = {
    /* מְצַוֶּה IS "mitsveh" (translator's ruling, 2026-09-14). She was reading
       it "mitzawe" — the dagesh in the vav taken as a vowel, so the word came
       apart into three syllables and the /v/ turned into a /w/.

       It cannot be fixed by unpointing it. ktivMale() turns מְצַוֶּה into
       מצווה — and it turns מִצְוָה, the NOUN, into מצווה as well: stripped of
       their points the participle and the commandment are the same string,
       and nothing in modern spelling tells them apart. So the word is
       respelled for the voice instead, closing the tsade's syllable with a
       sheva and leaving the vav a plain consonant before the segol. Every
       point in the corpus stays where it is; only what Carmit hears changes.

       The prefixed form needs its own entry — SAY_AS matches a whole token. */
    '\u05DE\u05B0\u05E6\u05B7\u05D5\u05B6\u05BC\u05D4':
      '\u05DE\u05B4\u05E6\u05B0\u05D5\u05B6\u05D4',                 /* מְצַוֶּה -> מִצְוֶה */
    '\u05D5\u05BC\u05DE\u05B0\u05E6\u05B7\u05D5\u05B6\u05BC\u05D4':
      '\u05D5\u05BC\u05DE\u05B4\u05E6\u05B0\u05D5\u05B6\u05D4',   /* וּמְצַוֶּה -> וּמִצְוֶה */
    '\u05DB\u05C7\u05BC\u05DC': '\u05DB\u05D5\u05DC',   /* כׇּל -> כול */
    /* וַיְהִי IS "vay-hi" AND THE SHEVA IS NACH (translator, 2026-09-14: "the
       y is supposed to be silent... its pronouncing it as vay-yehi"). The
       wayyiqtol rule below writes that sheva as a segol, on a comment that
       calls it a sheva na. It is not: וַיְהִי is way-hî, the yod closing the
       syllable after the patah, and the same is true of the whole וַיְ class.
       That rule was written to stop her reading the word "vehi" with the yod
       lost altogether, which is a real failure — so it is not simply deleted,
       it is EXCEPTED here for the word that was heard.

       SAY_AS matches a whole token and short-circuits every rule after it,
       so mapping the word to ITSELF is the exception: it reaches Carmit with
       the corpus's own pointing and the segol rule never sees it. The
       translator picked that reading over the modern spelling and over the
       segol by ear, from four rendered candidates. 2,633 tokens; the maqqef
       forms come through here too, because spoken() splits on the maqqef
       first.

       An identity entry looks like a no-op and is not one — it is the only
       way to say "leave this word alone" to the rules below. */
    '\u05D5\u05B7\u05D9\u05B0\u05D4\u05B4\u05D9': '\u05D5\u05B7\u05D9\u05B0\u05D4\u05B4\u05D9',   /* וַיְהִי -> itself */

    '\u05DB\u05B8\u05BC\u05DC': '\u05DB\u05D5\u05DC',   /* כָּל -> כול */

    /* יֻלַּדְתִּי IS "yuladti", THREE SYLLABLES (translator, 2026-09-15: "its
       supposed to be stressed as a lamed but read as one lamed not two" /
       "its still saying as yulaladedti"). Two triggers: the dagesh in the
       lamed, which she sounds as a doubled lamed, and the sheva under the
       dalet, which is nach and which she voices. Five syllables out of three.

       WHY NOT THE RULE AT L.556. That one owns the forte + sheva case —
       הַדְּבָרִים, 18,456 tokens — and this is forte + a full vowel, which it
       does not reach. A rule for that class cannot be written blind: וַיֹּאמֶר
       is the same shape and is pinned at check_read_aloud.js:80 as heard
       CORRECT with its dagesh. So it is one word, by ear, like כׇּל.

       Respelled rather than unpointed: ktivMale gives יולדתי, which is also
       יוֹלֶדֶת's, and she would read the participle. */
    '\u05D9\u05BB\u05DC\u05B7\u05BC\u05D3\u05B0\u05EA\u05B4\u05BC\u05D9':
      '\u05D9\u05BB\u05DC\u05B7\u05D3\u0020\u05EA\u05B4\u05D9',   /* יֻלַּדְתִּי -> יֻלַד תִי — yu-lad-ti, chosen from a rendered set */

    /* SARIAH ENDS ON AN AYIN FOR THE VOICE (translator's suggestion). The
       final ־ָה of שְׂרָיָה is a mater — the he is not sounded and the word
       ends "-yah" — but she sounds it, and the name came out "sa-rai-ya-HA",
       a syllable too long. An ayin is silent in modern Hebrew and carries the
       same qamats, so the vowel survives and the consonant does not. Nothing
       else changes: the pointing stays exactly as the corpus writes it. */
    '\u05D5\u05BC\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05D4':
      '\u05D5\u05BC\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05E2',   /* וּשְׂרָיָה -> וּשְׂרָיָע */
    '\u05DC\u05B4\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05D4':
      '\u05DC\u05B4\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05E2',   /* לִשְׂרָיָה -> לִשְׂרָיָע */
    '\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05D4':
      '\u05E9\u05B0\u05C2\u05E8\u05B8\u05D9\u05B8\u05E2',   /* שְׂרָיָה -> שְׂרָיָע */

    /* ZARAHEMLA HAS NO ENTRY HERE, AND CANNOT HAVE ONE. The translator's stress
       ruling (2026-09-11: the third syllable, the chet) was once written into
       this table as three keys spelled זָרַחֶמְלָה. No verse ever carried that
       spelling, so they never fired; they are gone.

       Since 2026-11-14 the name is זֶרַע־חֶמְלָה, "the seed of compassion ...
       but its a name". spoken() looks a maqqef compound up word by word (see
       the split below), so this table would see זֶרַע and חֶמְלָה apart, and an
       entry for either would change the real word wherever it stands. The
       device voice therefore reads the name as the two words it is written
       with. The ruling lives where Michael reads it: the stress table
       (tools/build_stress_map.py, HAND), keyed to the whole name, ze-ra-CHEM-la. */
  };

  /* UNPOINTING IS NOT JUST DELETING THE POINTS. Modern Hebrew spells without
     them, and it pays for that by writing some vowels as letters — ktiv male.
     Take the points off אֱלֹהָיו and you get אלהיו, which is nobody's spelling
     of "his God": the word is אלוהיו, the vav carrying the holam that was on
     the ל. Carmit reads what is written, so the letter has to be put back.

     THE WHOLE DIFFICULTY IS THE VAV, because it is three things. It is the
     consonant /v/; it is the vowel /o/ (holam male, וֹ); and it is the vowel
     /u/ (shuruk, וּ). Unpointed, ktiv male tells them apart by DOUBLING the
     consonant — מצווה, not מצוה — and the pointing says which is which:

        the vav is a CONSONANT when the letter before it carries a vowel of
        its own, because that letter's syllable is already closed
            מִצְוֹתָיו   צ has a sheva   ->  מצוותיו   mitzvotav
        the vav is a VOWEL when the letter before it has none, because it is
        that letter's vowel
            בְנוֹתָיו    נ has nothing   ->  בנותיו    benotav
            צְבָאוֹתָיו  א has nothing   ->  צבאותיו   tsivotav

     Doubling every holam-vav gets the first right and the other two wrong —
     צבאוותיו, בנוותיו. A vav carrying any other vowel is always a consonant;
     one at the head of a word never doubles (וְאֶחָיו is ואחיו, not וואחיו).
     A holam or qibbuts on any other letter simply gains its vav. */
  var LETTER = /[\u05D0-\u05EA]/;
  var MARK   = /[\u0591-\u05C7]/;
  var VOWEL  = /[\u05B0-\u05BB\u05C7]/;      /* sheva through qibbuts, and qatan */
  var HOLAM  = /[\u05B9\u05BA]/;
  var DAGESH = '\u05BC';

  function units(w) {                      /* a letter and the marks upon it */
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

  /** strip the dagesh from a vav that is a doubled CONSONANT, not a shuruk.
      Same test as ktivMale's: the vav is a consonant when the letter before
      it carries a vowel of its own. Points elsewhere are untouched. */
  /* A SPACE INSIDE A WORD IS DELIBERATE AND MUST SURVIVE. voiceShevaNa ends a
     vocal-sheva syllable with one, because for a word Carmit has in her
     lexicon no pointing can deliver that vowel — only two words can. This
     function rebuilds its output from letters and marks alone, so it would
     silently eat the space and put the syllable back; running it per
     space-separated chunk keeps it. Cost an hour to find: the rule looked
     correct in the source and did nothing in the output. */
  function deGeminateVav(w) {
    if (w.indexOf(' ') >= 0) return w.split(' ').map(deGeminateVav).join(' ');
    var u = units(w), out = '';
    for (var i = 0; i < u.length; i++) {
      var ch = u[i][0], m = u[i][1];
      /* A SHURUK IS A BARE VAV AND A DAGESH AND NOTHING ELSE. Put a vowel
         under it — צֻוָּה, dagesh AND qamats — and it is not a vowel any more,
         it is a doubled consonant carrying a vowel of its own. That is the
         translator's test and it is the plainer one, so it is first here.
         The second half catches what it cannot: צִוּוּ, where the geminated
         vav has no vowel because the vav AFTER it is the shuruk, and the
         syllable in front is what gives it away (93 tokens, all of the
         double-vav forms — צִוּוּ, לְצַוּוֹת, תְּקַוּוּ).
         A real shuruk fails both: no vowel of its own, and none before it. */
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
      if (ch === '\u05D5') {                                   /* a vav */
        if (i === 0) out += ch;                               /* וְ, וּ: never doubles */
        else if (m.indexOf('\u05BA') >= 0) out += '\u05D5\u05D5';  /* always consonantal */
        else if (HOLAM.test(m) || m === DAGESH || m === '')
          out += prevVowel ? '\u05D5\u05D5' : '\u05D5';        /* vowel, or consonant + it */
        else out += '\u05D5\u05D5';                            /* any other vowel: /v/ */
      } else if (HOLAM.test(m) || m.indexOf('\u05BB') >= 0) {
        out += ch + '\u05D5';                                  /* holam or qibbuts gains a vav */
      } else {
        out += ch;
      }
    }
    return out;
  }

  /* WRITING THE DOUBLING OUT MADE IT WORSE, AND IT IS REVERTED (1adb35d9).
     The reasoning was sound and the result was not. וַיְצַוֵּהוּ is
     "vaytsavvehu" and the וֵּ really is a doubled consonantal /v/ — a shuruk
     carries no other vowel — so the vav became two and the dagesh went. But
     the words that rule touched came out GARBLED, not merely wrong:
     transcribed, צִוָּה is "צי ו" as written and "תי וב" with the doubling
     written out, and the translator heard the same thing — "garbled like
     tivisii". 1,861 words, made worse by a change I shipped on the strength
     of one rendered file sounding better to me.

     The lesson is the one this whole day keeps teaching: a transform that is
     phonetically correct on paper still has to be HEARD before it ships, and
     "the consonants came back right" is not hearing it, because Hebrew ASR
     writes unpointed and cannot show a vowel. */

  /* A WORD-FINAL BARE VAV IS THE CONSONANT /v/ and she reads it as a vowel:
     וַיְצַו came out "vayetsao". It closes the syllable — vay-TSAV — and the
     tell is the letter before it, which carries a vowel of its own. 807 words
     end this way and three forms are 59% of them: יַחְדָּו, וַיְצַו, עֵשָׂו. */
  var SAY_BARE = {
    '\u05D9\u05D7\u05D3\u05D5': '\u05D9\u05D7\u05D3\u05D9\u05D5',   /* יחדו -> יחדיו  yachdav */
    '\u05E2\u05E9\u05D5': '\u05E2\u05E9\u05D9\u05D5'                  /* עשו  -> עשיו   Esav    */
  };

  /** does this word end in a consonantal vav — one with no vowel of its own,
      after a letter that has one? */
  function endsInV(w) {
    var u = units(w);
    if (u.length < 2) return false;
    var last = u[u.length - 1];
    return last[0] === '\u05D5' && last[1] === '' && VOWEL.test(u[u.length - 2][1]);
  }

  /* Split a word into letter units, each with the marks that follow it. */
  function _units(w) {
    var out = [], i, j, m;
    for (i = 0; i < w.length; i++) {
      if (!/[\u05D0-\u05EA]/.test(w[i])) continue;
      for (j = i + 1, m = ''; j < w.length && /[\u0591-\u05C7]/.test(w[j]); j++) m += w[j];
      out.push({ c: w[i], marks: m, at: i, end: j });
    }
    return out;
  }
  /* A long vowel on the PREVIOUS letter makes the next sheva na. The qamats
     qatan is excluded because it is short — and this corpus always writes it
     as the explicit U+05C7, so a plain qamats here really is the long one. */
  /* QAMATS ONLY — the transliteration already decides this and it is on the
     page (translator, 2026-09-15, on כִּי־תֵלְכוּ: "tel-chu"). translit.js
     writes a sheva SILENT after patah, hiriq, tsere, segol, holam, qamats
     qatan and qubuts, and vocal after a plain qamats. This list had holam and
     tsere in it too, so תֵלְכוּ was voiced into "te-le-khu" where the line
     under it on the same screen reads telkhu.
     The two classifiers should not disagree: one of them is rendered and has
     been read. יָצְאוּ, יָלְדָה and הָרְבִיעִי are after a qamats and stay
     voiced, which is what translit.js says of them too. */
  var _LONG = /[\u05B8]/;
  function voiceShevaNa(w) {
    /* A TOKEN MAY ALREADY HOLD TWO WORDS. The corpus has "יָסֵךְ עָלֶיהָ" and
       "רֹךְ לְבָבָם" in one cell, and a double maqqef (הַנִּתְּנָה־־לִּי) leaves a
       space behind as well. Walking the letters straight through means the
       final kaf of the FIRST word is not last in the list and its sheva gets
       voiced — יָסֵךֶ, which is wrong: a word-final sheva is always nach.
       Found by tools/check_voice_corpus.js, never by reading a chapter. */
    if (w.indexOf(' ') >= 0)
      return w.split(' ').map(voiceShevaNa).join(' ');
    var u = _units(w), out = w, edits = [], n, cur, prev, next, na;
    for (n = 0; n < u.length; n++) {
      cur = u[n];
      if (cur.marks.indexOf('\u05B0') < 0) continue;
      prev = n > 0 ? u[n - 1] : null;
      next = n < u.length - 1 ? u[n + 1] : null;
      na = false;
      if (n === u.length - 1) na = false;                       /* final: always nach */
      /* INITIAL: she says it — UNLESS THE LETTER CARRIES A DAGESH (translator,
         2026-09-15: "דְּבָרִים now is not pronouncing the vocal shewa under the
         daleth"). A bare initial sheva she voices on her own — לְאָב is "le-av"
         and always was. But a dagesh renders the word byte-identical to the
         unpointed one, which is the same trap this rule already documents for
         the forte: דְּבָרִים and דברים are both "dvarim", and the sheva is only
         heard once the dagesh comes off. Word-initial the dagesh is LENE, so
         the forte test below never reached it. */
      else if (n === 0)
        /* ...AND ONLY WHERE THE LETTER CANNOT SPIRANTIZE. Rendered and heard
           2026-09-15: בֶ רֵאשִׁית, כֶ בָר and פֶ רִי all soften — "ve-reshit",
           "khe-var", "fe-ri" — so word-initially ב כ פ keep their dagesh and
           their sheva stays silent. That is the opposite of the forte case
           above, where taking the dagesh off ב does NOT soften it; the
           position matters and the 2026-09-14 result does not carry over.
           ג ד ת are always hard, so they take it: דְּבָרִים is "de-varim". */
        na = cur.marks.indexOf('\u05BC') >= 0 &&
             '\u05D1\u05DB\u05E4'.indexOf(cur.c) < 0;
      else if (cur.marks.indexOf('\u05BC') >= 0 &&
               prev && /[\u05B1-\u05BB\u05C7]/.test(prev.marks)) na = true;   /* forte */
      else if (prev && prev.marks.indexOf('\u05B0') >= 0) na = true;            /* 2nd of two */
      else if (next && next.c === cur.c) na = true;                             /* same letter */
      else if (prev && _LONG.test(prev.marks.replace(/\u05BC/g, ''))) na = true; /* long vowel */
      /* A DAGESH LENE IS NOT A DOUBLING AND MUST NOT COME OFF (translator,
         2026-09-15, on וַיַּחְפְּצוּ: she reads the token as written and the
         treatment broke it). Where the letter before carries a SILENT sheva the
         syllable is closed, so this letter's dagesh is lene — it is what keeps
         the pe a /p/, and taking it off gives "vayachfetsu".

         ONLY ב כ פ, because only they spirantize. On ג ד ת a lene dagesh is
         inaudible either way, so it comes off and the sheva sounds — which is
         what עַבְדְּךָ "av-de-kha" needs, heard and pinned on 2026-09-14. Same
         position, opposite treatment, decided by the letter. */
      if (na && cur.marks.indexOf('\u05BC') >= 0 &&
          '\u05D1\u05DB\u05E4'.indexOf(cur.c) >= 0 &&
          prev && prev.marks.indexOf('\u05B0') >= 0 &&
          !/[\u05B1-\u05BB\u05C7]/.test(prev.marks)) na = false;
      if (na) edits.push(cur);
    }
    /* THE DAGESH COMES OFF FOR THE VOICE — but only where the letter cannot
       spirantize. Writing the segol is not enough on its own: with a dagesh
       on the letter Carmit renders audio byte-identical to the unpointed
       word, so הַדֶּבָרִים and הַדְּבָרִים and הדברים are all "hadvarim".
       Take the dagesh off and she says it: הַדֶבָרִים is "ha-de-varim"
       (translator, 2026-09-14, choosing it by ear from a rendered pair).

       ONLY ב, כ and פ spirantize in modern Hebrew. On those the dagesh is
       what keeps the consonant hard, and dropping it would turn הַבְּרִית
       into "ha-ve-rit" — so they keep it, and their sheva stays unvoiced
       until there is a spelling that buys both. ג, ד and ת are always hard
       for an Israeli speaker, and on every other letter the forte is pure
       gemination, which modern Hebrew does not pronounce anyway.

       THE DISPLAY NEVER MOVES ("you cannot take out the dagesh from the
       rendering though that needs to be there"). This is spoken(): a string
       built for the synthesiser. The corpus and the page keep every point. */
    /* EVERY LETTER, ב כ פ INCLUDED (translator, 2026-09-14: "you should be
       doing that vocal shva rule everywhere"). These three were held back on
       my assumption that losing the dagesh would spirantize them — that
       הַבֶרִית would come out "ha-VE-rit". Rendered and heard, it does not:
       the bet stays hard and the sheva sounds. The assumption was never
       tested and was the only thing keeping 18,456 tokens silent.

       There is no third option. With a dagesh on the letter she renders
       audio byte-identical to the unpointed word — הַבְּרִית and הַבֶּרִית are
       the same bytes — so the vowel is only heard once the dagesh is gone. */
    /* AND THE SYLLABLE IS SPLIT OFF WITH A SPACE (translator, 2026-09-14:
       "its the vocal shva", on הַשְּׁבִיעִי in Moses 3:3). Writing the segol is
       not always enough: for a word Carmit has in her lexicon she reads the
       skeleton and ignores every vowel written on it — הַשְּׁבִיעִי, הַשֶׁבִיעִי,
       הַשֶּׁבִיעִי, הַשֵּׁבִיעִי and bare השביעי all render BYTE-IDENTICAL, so no
       pointing can deliver that sheva. Ending the syllable with a space does:
       הַשֶׁ בִיעִי is "ha-she-vi-'i".

       She is handed two words where the page shows one. That is the whole
       trick, and it is the same principle as the utterance split above —
       what she plans her prosody over is what she is given, not what is
       written. THE DISPLAY NEVER MOVES. */
    for (n = edits.length - 1; n >= 0; n--) {                   /* right to left: indices hold */
      cur = edits[n];
      out = out.slice(0, cur.at + 1) +
            cur.marks.replace('\u05B0', '\u05B6').replace('\u05BC', '') + ' ' +
            out.slice(cur.end);
    }
    return out;
  }

  /** the form to SPEAK for a word — never the form to show */
  function spoken(heb) {
    var s = heb;
    for (var i = 0; i < SUBST.length; i++) s = s.replace(SUBST[i][0], SUBST[i][1]);
    /* WORD BY WORD, NOT TOKEN BY TOKEN. כׇּל־יָמָיו is one token and two words
       needing different treatment: the first is looked up, the second goes to
       ktiv male. Unpointing the pair together took the qamats qatan off כׇּל
       and lost "kol" altogether.
       THE MAQQEF IS SPLIT FOR THE RULES AND PUT BACK FOR THE VOICE
       (translator, 2026-09-16). It used to become a space, on the reasoning
       that "a hyphen inside a word is one more thing for a synthesiser to
       get wrong". Rendering says the reverse. Carmit SWALLOWS the he of an
       article that follows a space and SOUNDS it after a maqqef: across ten
       article words after אֵת/אֶת the energy at the he went from 40-43% of
       peak (a vowel onset, no /h/ at all) to 12-13% (a breathy one), every
       time. The translator heard it first as אֵת־הַשָּׁמַיִם coming out
       "et-ashamayim", and chose the maqqef rendering over the spaced one.

       This is the ONLY text lever that reaches her here. Measured against
       byte-identical audio: the dagesh, patah-vs-qamats, meteg and all
       fourteen cantillation accents change NOTHING. Her vowel inventory is
       six sounds, not eleven — sheva/hataf-segol/tsere collapse together,
       and so do hataf-patah/hataf-qamats/patah/qamats. Only letters, spaces
       and the maqqef move her, which is why every fix that ever stuck on
       this voice changed LETTERS.

       A maqqef that follows an inseparable prefix is stripped by HER, not
       by us: וְ־הָאָרֶץ renders byte-identical to וְהָאָרֶץ, so the he
       inside a prefixed token is still elided and nothing here can reach
       it. That defect is open. */
    s = s.replace(/[\[\]()]/g, '');      /* a qere's brackets are not said */
    /* AND ON WHITESPACE, NOT THE MAQQEF ALONE (2026-09-15). spoken() is
       handed a PHRASE — the first utterance of 1 Nephi 1 is אֲנִי נֶפִי, two
       words — so splitting only on the maqqef leaves several words in one
       part, and SAY_AS, which matches a whole part, can never see them.
       כׇּל hid this: it is nearly always followed by a maqqef, so it lands in
       a part of its own and its entry fires. יֻלַּדְתִּי is not, and its entry
       never fired outside a unit test. Parts are rejoined below ON THE
       SEPARATOR THEY CAME APART AT, so a maqqef compound is still looked up
       word by word and still reaches her as one. */
    s = s.replace(/^[\u05BE\s]+|[\u05BE\s]+$/g, '');
    var seps = s.match(/[\u05BE\s]+/g) || [];
    var parts = s.split(/[\u05BE\s]+/);
    for (var k = 0; k < parts.length; k++) {
      if (SAY_AS[parts[k]]) { parts[k] = SAY_AS[parts[k]]; continue; }
      /* THE NAME UNDER AN INSEPARABLE PREFIX. SAY_AS carries the bare
         יְהוָה and reads it אֲדֹנָי, and a maqqef compound works by accident
         of the maqqef becoming a space — אֶת־יְהוָה splits and the second half
         is looked up. An inseparable prefix is neither: בַּיהוָה, לַיהוָה and
         וַיהוָה reached Carmit whole and she read the letters, which is how
         1 Nephi 8 came out "baiba".

         989 tokens across the six volumes: לַ 678, בַּ 127, וַ 125, מֵ 40,
         בַ 12, כַּ 4, and one each of הַ, שֶׁ and שֱׁ. A table of prefixes is
         the wrong shape for it; this is the one rule they all follow.

         The Masoretes already pointed the prefix FOR the qere — the patah in
         בַּיהוָה is the ba- of ba-Adonai, not a vowel the Name owns — so the
         prefix and its pointing are kept exactly as written and only the four
         letters of the Name are replaced. A hiriq under the vav means the
         Masoretes pointed it with Elohim's vowels instead, and it is read
         that way; there are none in this corpus, but the bare rule makes the
         same distinction and this one must not quietly lose it. */
      var pfx = NAME_PREFIXED.exec(parts[k]);
      if (pfx) { parts[k] = pfx[1] + (/\u05B4/.test(pfx[2]) ? ELOHIM : ADONAI); continue; }
      /* BEFORE THE QAMATS QATAN IS TURNED INTO A HOLAM, because that
         substitution destroys the evidence this rule needs: a qamats
         qatan is SHORT, so the sheva after it is nach, and once it has
         become a holam this classifier reads it as long and voices it.
         חׇכְמָה came out "cho-che-ma" and הׇרְגֵהוּ "ho-re-gehu" — both
         caught by tools/check_read_aloud.js, which is what that table
         is for. */
      /* ELOHIM IS SPELLED THE MODERN WAY FOR THE VOICE (translator,
         2026-09-14: "it needs to always say elohim never eloyam"). Pointed,
         she sometimes reads אֱלֹהִים as "elo-YAM" — the he lost and the yod
         turned into a glide — and sometimes not; it depends on what sits
         beside it, and no amount of repointing moved her off it.

         So this is the remedy the Name and כׇּל already use: give her a
         DIFFERENT SPELLING to read, one she has in her lexicon. אלוהים is
         how modern Hebrew writes the word, it is unambiguous — nothing else
         has that skeleton — and she says it. The prefix rides along:
         לֵאלֹהִים -> לאלוהים, מֵאֱלֹהִים -> מאלוהים, וּבֵאלֹהִים -> ובאלוהים.

         Unpointing is safe HERE and is not safe in general: it works because
         there is exactly one word with these consonants. 4,502 tokens in 32
         spellings across the six volumes. THE DISPLAY NEVER MOVES. */
      parts[k] = (function (w) {
        var b = w.replace(/[\u0591-\u05C7]/g, '');          /* points and the sof pasuq */
        /* Any prefix at all rides along — the corpus has ה the article, ש the
           relative, and stacks of them: וְהָאֱלֹהִים, וּמֵהָאֱלֹהִים,
           שֶׁלֵּאלֹהִים. Enumerating prefixes missed a third of the tokens. */
        return /\u05D0\u05DC\u05D4\u05D9\u05DD$/.test(b)
          ? b.replace(/\u05D0\u05DC\u05D4\u05D9\u05DD$/, '\u05D0\u05DC\u05D5\u05D4\u05D9\u05DD')
          : w;
      })(parts[k]);
      /* וַיֹּאמֶר IS "vay-o-mer" (translator, 2026-09-15, choosing וַי אֹמֶר from
         eleven rendered spellings: "none of them are good ... vay-o-mer").
         Neither the dagesh nor the doubled yod gets her there — with the
         dagesh she says "ya ya", without it the yod runs into the holam and
         the syllable is lost. Only closing וַי as a word of its own does it,
         and then the alef carries the holam.

         The prefix letter stays with the vav; everything from the alef on
         becomes a second word. וַתֹּאמֶר goes the same way — "vat-o-mer",
         heard — as do the אכל and אבד forms.

         36 spellings, 4,547 tokens, and וַיֹּאמֶר alone is 3,181 of them: the
         commonest verb in the corpus.

         IT RUNS BEFORE THE FORTE STRIP. That strip would take the dagesh off
         the yod and leave וַיֹאמֶר, which this pattern no longer matches, so
         the order is what makes the rule reachable at all. */
      parts[k] = parts[k].replace(
        /^(\u05D5\u05B7[\u05D9\u05EA])(?:\u05BC\u05B9|\u05B9\u05BC)\u05D0/,
        '$1 \u05D0\u05B9');
      /* פְּנֵי IS "p'nei" — A HARD P (translator, 2026-09-14: "the p is a bit
         soft... penei its pronounced as a vocal kinda feels off"). This one
         does NOT take the general remedy. Everywhere else the dagesh comes
         off and the sheva becomes a segol; here the dagesh STAYS, because it
         is what keeps the p hard, and the sheva becomes a TSERE. He picked
         פֵּנֵי by ear over both the corpus spelling and the segol.

         It runs BEFORE voiceShevaNa on purpose: once the sheva is a tsere
         there is nothing left for that rule to voice, so the two cannot
         disagree about the same letter. עַל־פְּנֵי reaches it because the
         maqqef is split first and the pe is then word-initial — which the
         general rule skips, so without this the commonest form of the word
         would never have been touched at all.

         20 spellings, 1,110 tokens: פְּנֵי, מִפְּנֵי, מִפְּנֵיהֶם, פְּנֵיכֶם. */
      /* A DAGESH FORTE IS PURE GEMINATION AND MODERN HEBREW DOES NOT SOUND IT
         (translator, 2026-09-15, choosing from rendered pairs on וַיִּקַּח, שַׁמָּה,
         הַנָּהָר, אֵלֶּה, מִשָּׁם, גִּבּוֹר and כִּתִּים). She sounds it, so every one of
         these grew a syllable: va-yik-KAK-kach, sham-MAH, hag-gib-BOR.
         158,087 tokens across the six volumes carried one into speech.

         FORTE ONLY, and that is decided by the letter BEFORE: a dagesh is
         forte when the previous letter carries a real vowel. Three things
         therefore keep theirs, and each was heard:

           word-initial   בְּרֵאשִׁית, כְּמוֹ, פְּרִי — lene, and on ב כ פ it is what
                          keeps the letter hard. Nothing before it, so no forte.
           after a silent sheva   וַיַּחְפְּצוּ — lene again, same reason (v=60).
           the shureq     וּ is a vowel, not a doubled vav.

         ב כ פ ARE excepted (translator, 2026-09-15, on מִפִּרְיוֹ in
         1 Nephi 8:13: "its being pronounced with an f its a pe with a
         dagesh"). On those three the dagesh is the whole difference between
         the hard consonant and the soft one, forte or lene, and stripping it
         spirantizes: מִפִּרְיוֹ came out "mifiryo", גִּבּוֹר "givor", הַכֹּהֵן
         "hakhohen". Rendered in pairs and chosen by ear, all three.

         This reverses the 2026-09-14 note that stood here, which generalised
         from one word — גִּבּוֹר — to the whole class. Heard again beside its
         alternative, that word wanted its dagesh too.

         The doubling comes back with it, and that is correct: gib-bor and
         hak-ko-hen are the Masoretic reading. ג ד ת and every other letter
         still lose theirs, so hag-gib-BOR stays fixed where it was the
         gemination alone that grew a syllable.

         A word boundary resets the test, so the second half of a split is
         word-initial in its own right. */
      parts[k] = (function (w) {
        var out = '', prevMarks = null, i = 0, c, j, marks;
        while (i < w.length) {
          c = w.charAt(i);
          if (c < '\u05D0' || c > '\u05EA') {            /* space, punctuation */
            if (c === ' ') prevMarks = null;               /* a new word begins */
            out += c; i++; continue;
          }
          for (j = i + 1, marks = ''; j < w.length &&
               w.charAt(j) >= '\u0591' && w.charAt(j) <= '\u05C7'; j++) marks += w.charAt(j);
          if (marks.indexOf('\u05BC') >= 0) {
            var bare = marks.replace('\u05BC', '');
            var shureq = c === '\u05D5' && !/[\u05B0-\u05BB\u05C7]/.test(bare);
            var forte = prevMarks !== null && /[\u05B1-\u05BB\u05C7]/.test(prevMarks);
            /* FORTE + A FULL VOWEL ONLY. Forte + a SHEVA is the other rule's
               business — voiceShevaNa above owns it, and it has its own
               rulings written into it: מִפְּנֵי keeps a HARD p and becomes
               מִפֵּנֵי, which this would undo. */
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
      /* ־ְתִּי IS SPLIT OFF (translator, 2026-09-15, choosing it by ear three
         times: יֻלַּדְתִּי, עָמַדְתִּי, יָדַעְתִּי). A closed syllable followed by the
         1cs perfect ending is one she cannot read: she doubles the consonant
         that closes it — "amad-de-ti" — whether or not there is a dagesh on
         it, and in עָמַדְתִּי there is none. Nothing done to the points moved
         her; the space does, the same way it does for זָרַחֶם לָה.

         The sheva goes with it and the tav keeps no dagesh: she gets the
         closed syllable, a space, then "ti". 3,452 tokens, 768 forms — and it
         covers יֻלַּדְתִּי, whose SAY_AS entry above is now redundant but
         harmless: SAY_AS runs first and produces the same string.

         בִּלְתִּי and לְבִלְתִּי are held back. They match by shape but they are
         "lest", not a verb, and they have not been heard yet. */
      parts[k] = (function (w) {
        if (/^(\u05DC\u05B0)?\u05D1\u05BC?\u05B4\u05DC\u05B0\u05EA/.test(w)) return w;
        return w.replace(/\u05B0\u05EA[\u05BC\u05B4]{0,2}\u05D9$/, ' \u05EA\u05B4\u05D9');
      })(parts[k]);
      /* A VAV WITH A HOLAM AFTER A SILENT SHEVA IS A CONSONANT, AND SHE NEEDS
         TO SEE TWO (translator, 2026-09-15, on אֶת־מִצְוֹת: "its mitsvot",
         choosing מִצְווֹת from a rendered set). A lone vav carrying a holam IS
         the /o/ to her, so the /v/ vanished and מִצְוֹת came out "mitsot".
         Nothing done to the points recovered it — the corpus's own U+05BA
         spelling did not either — because there is no consonant left to sound.

         Modern Hebrew writes the word מצוות, with the vav twice: one
         consonant, one vowel. So that is what she is handed.

         SAME CONDITION AS THE PAGE. translit.js was wrong here for the same
         reason and was fixed the same way: a silent sheva CLOSES the syllable,
         so the vav cannot be its mater. This runs after voiceShevaNa, so a
         sheva that survives to here is one that rule left silent. */
      parts[k] = parts[k].replace(
        /([\u05D0-\u05EA])\u05B0(\u05D5[\u05B9\u05BA])/g, '$1\u05B0\u05D5$2');
      /* THE QAMATS QATAN IS AN /o/ AND SHE READS IT AS AN /a/. This corpus
         marks it with the explicit U+05C7 rather than leaving it to be
         guessed from a plain qamats — which is the right call for a reader
         and the wrong one for a synthesiser, because U+05C7 is a rare
         codepoint she does not know and falls back on. חׇכְמָה came out
         "chachma", וַיָּמׇת "vayyamat", יָרׇבְעָם "Yarav'am". 14,118 words
         across the six volumes.
         A holam is the same sound and she reads it, so she gets a holam.
         The spelling that produces is the ordinary one — כׇּל becomes כֹּל,
         which is how the Tanakh writes that word anyway. */
      parts[k] = parts[k].replace(QATAN, '\u05B9');

      /* THE OTHER MARKS SHE DOES NOT KNOW. The qamats qatan above is one of a
         family: a codepoint rare enough that a modern synthesiser has no rule
         for it, sitting in a corpus that uses it correctly. A census of every
         combining mark in the six volumes finds the whole tail, and all of it
         survived into the voice string until now:

           U+05BA  HOLAM HASER FOR VAV   417  מִצְוֺת, מִצְוֺתֶיךָ, חַוֺּת
           U+05BF  RAFE                   63  בְּבֹאָהֿ, אׇכְלָהֿ
           U+05C4  UPPER DOT              17  the puncta extraordinaria
           U+05C5  LOWER DOT               1  Psalm 27:13's לׅׄוּׅׄלֵׅׄאׅׄ

         U+05BA IS A HOLAM and is treated as one, exactly as U+05C7 is: it
         marks a holam ON a consonantal vav, which is why מִצְוֺת is mitsvot
         and not mitsvoht. Losing it would cost the vowel.

         The other three carry no sound and are removed. The rafe marks the
         ABSENCE of a dagesh — on these 63 it is a final he that is silent,
         which is what she does with a bare final he anyway. The upper and
         lower dots are scribal marks on words the Masoretes doubted; they
         are not pronunciation and never were.

         All four are Old Testament only in this corpus. Nothing in the text
         changes — the Tanakh's pointing is untouchable and untouched; this is
         the string handed to the synthesiser. */
      parts[k] = parts[k].replace(HOLAM_VAV, '\u05B9').replace(SILENT_MARKS, '');
      /* THE SHEVA IN A WEAK WAYYIQTOL. וַיְהִי is "vay-HI" and she read it
         "vehi", losing the yod: transcribed as והיא every one of the five
         times it occurs in 1 Nephi 1. It is not the waw-consecutive itself —
         וַיֹּאמֶר, where the yod carries a dagesh, comes back right. It is the
         SHEVA under the yod, which the weak verbs take: וַיְהִי, וַיְדַבֵּר,
         וַיְצַו, 4,677 words. That sheva is a sheva NA, a real if very short
         vowel, and writing it as the segol it sounds like is enough — וַיֶּהִי
         transcribes correctly where וַיְהִי does not. */
      parts[k] = parts[k].replace(/^\u05D5\u05B7\u05D9\u05B0/, '\u05D5\u05B7\u05D9\u05B6');
      /* A SHEVA NA IS A VOWEL AND SHE SWALLOWS IT (translator, 2026-09-14:
         "voicing a vocal shewa when its needed"). בַּגְּבוּלוֹת is
         "ba-ge-vu-lot" and she read it "bagvulot"; הִנְנִי is "hi-ne-ni" and
         she closed the syllable. The remedy is the one already proved on the
         weak wayyiqtol above — write the sheva as the segol it sounds like,
         FOR THE VOICE ONLY — but which shevas get it has to be decided by
         the classical rules, not by a pattern, because the silent sheva
         outnumbers the vocal one and voicing it would wreck the reading:
         יִשְׂרָאֵל is "yis-ra-el", never "yi-se-ra-el".

         NA (voiced) — 23,400 words, on top of the 16,271 after a forte:
           after a dagesh forte    הַדְּבָרִים    ha-de-varim
           after a long vowel      הָיְתָה        ha-ye-ta
           second of two shevas    עַבְדְּךָ      av-de-kha
           before the same letter  הִנְנִי        hi-ne-ni
         NACH (left silent):
           word-final              מֶלֶךְ         melekh   — ALWAYS nach, and
             this is tested FIRST: ranking the long-vowel rule above it makes
             לָךְ and בְּתוֹךְ vocal and puts a vowel on the end of the word.
           everything else         יִשְׂרָאֵל, לִפְנֵי, יִהְיֶה

         The INITIAL sheva is deliberately left alone: it is na, but she
         already sounds it — בְּרֵאשִׁית and כְּמוֹ read correctly — and the
         bar here is that a rule earns its place by fixing something heard.

         The dagesh always stays. On a בג"ד כפ"ת letter it is what keeps the
         consonant hard (הַבְּרִית is "ha-be-rit"), and the PRECEDING letter's
         own dagesh is preserved too — dropping it turned בַּגְּבוּלוֹת into
         "va-ge-vu-lot" on the first attempt. THE DISPLAY NEVER MOVES. */
      /* A DOUBLED VAV IS NOT A SHURUK, AND SHE READS IT AS ONE. וּ is two
         things wearing the same two codepoints: the vowel /u/, and a vav
         carrying a dagesh forte — a doubled consonant /vv/. Carmit takes it
         for the vowel every time, so צִוָּה "he commanded" came out with a
         /u/ in it instead of tsivah, and the whole family with it.

         The two are told apart by the letter BEFORE, and this file already
         trusts that test for ktiv male: a shuruk follows a letter with no
         vowel of its own, because the shuruk IS that letter's vowel; a
         geminated vav follows a letter whose syllable is already closed by a
         vowel. So where the previous letter is vowelled, the dagesh comes off
         FOR THE VOICE and the vav is left a plain consonant, which she reads
         /v/ without hesitating. Word-initial וּ is untouched — there is no
         previous letter — and so is every real shuruk.

         1,954 tokens, 630 forms, all six volumes: צִוָּה 224, צִוִּיתִי 71,
         מְצַוֶּה 54, עִוֵּר, יִוָּדַע, אִוֶּלֶת, וַיִּוָּעַץ. A table of
         them would have been 630 entries and still short; this is the rule
         they all follow. SAY_AS is consulted first, so a word the translator
         has ruled on individually keeps that ruling. */
      parts[k] = deGeminateVav(parts[k]);
      /* ־ָיו IS ALWAYS "-av" — THE QAMATS CARRIES IT AND THE YOD IS SILENT
         (translator, 2026-09-15: "any ־ָיו is going to be pronouncing the
         vowel not the yod"). This used to unpoint the word and hand it to the
         modern reader, which is right for a word Carmit HAS — אליו, עליו,
         בניו all came back correct — and wrong for one she does not: וְסָבִיבָיו
         came back "sabibiv", spelled out letter by letter. Nothing in the
         string says which words those are, so the lexicon cannot be relied on.

         So the suffix is written as qamats + bet instead, which is the device
         the ־ָו rule immediately below already uses: a word-final bet with no
         dagesh is /v/, the same sound, and she reads it without hesitating.
         It does not matter whether she knows the word. 6,179 tokens, 812
         forms; rendered against אליו, עליו, בניו, תלמידיו and וסביביו and
         chosen by ear. */
      if (YAV.test(parts[k])) { parts[k] = parts[k].replace(YAV, '\u05B8\u05D1'); continue; }
      if (endsInV(parts[k])) {
        /* A FINAL VAV IS A CONSONANT AND UNPOINTING IS NOT ENOUGH TO SAY SO.
           Stripping the points handed the word to the modern reader, and the
           modern reader takes a bare final vav for a MATER — an /o/ or an
           /u/ — which is the one thing it is not here. Heard: דְּרָכָו "his
           ways" came back "darko", his way, singular; עָלָו "upon him" came
           back "lula"; וַיְקַו "and he waited" came back "vekhulam"; and
           וַיְצַו "and he commanded" lost its verb altogether and ran into
           the next word. 155 forms, 807 occurrences.

           A word-final bet with no dagesh is /v/, the same sound, and she
           reads it without hesitating — so the vav becomes a bet FOR THE
           VOICE ONLY and every point stays where the corpus put it, which
           is what tells her the vowels. The two names keep their own
           spellings: יַחְדָּו and עֵשָׂו were proved on the plene yod-vav
           before this rule existed, and both still read correctly. */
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
    /* A maqqef at the edge of a token (אִם־) or doubled (־־) leaves an empty
       part behind, and a digits-only part is dropped entirely; collapse what
       that leaves rather than handing her a ragged string. Each gap is
       rejoined with the separator it was split on — a maqqef where the text
       had one, a space otherwise — so no compound is fused and none is
       silently respaced. */
    var out = parts[0] || '';
    for (var j = 1; j < parts.length; j++) {
      if (!parts[j]) continue;
      var sep = (seps[j - 1] || ' ').indexOf('\u05BE') >= 0 ? '\u05BE' : ' ';
      out += (out ? sep : '') + parts[j];
    }
    return out.replace(/\s+/g, ' ').replace(/\u05BE+/g, '\u05BE').trim();
  }

  /** does this word open a clause? (measured — see the table above) */
  function opensClause(heb) {
    if (bindsBack(heb)) return false;
    for (var i = 0; i < BREAK_BEFORE.length; i++) {
      if (BREAK_BEFORE[i].test(heb)) return true;
    }
    return false;
  }
  /** the object marker and כל bind to what precedes; never break before them */
  function bindsBack(heb) {
    for (var i = 0; i < BINDS_HEB.length; i++) if (BINDS_HEB[i].test(heb)) return true;
    return false;
  }
  /* NO PAUSE BEFORE אֲשֶׁר (the user, 2026-12-18, of 1 Nephi 1: "it pauses at asher when it should read
     straight to the end of the sentence"). The English sets a comma before its "which" and "whom", and the
     break tables built from the English carried that comma over as a pause, so the voice stopped after
     בִּלְשׁוֹן אָבִי and began again at אֲשֶׁר הִיא. In Hebrew the clause hangs on the word before it and
     is said in the same breath. So: a break that comes from the English (a weighted table entry, or the
     comma on a gloss) is not taken when the next word is the bare אֲשֶׁר, and the engine's own cut of a
     long phrase never falls there. The Old Testament's entries are the Masoretes' accents and are left as
     they are. A phrase joined this way is not cut again elsewhere (`whole`): it is the joining of two
     phrases a recording already holds, and a new cut inside one would send the chapter back to the live
     voice (recCovers). וַאֲשֶׁר and כַּאֲשֶׁר open clauses of their own and are not touched. */
  function relative(el) {
    var h = String((el && el.getAttribute && el.getAttribute('data-h')) || '').split('\u05BE')[0];
    return h.replace(/[\u0591-\u05C7]/g, '') === '\u05D0\u05E9\u05E8' && h.indexOf('\u05D0\u05B2') === 0;
  }

  /* THE KETIV IS NOT READ. WHERE THE MASORETES FOUND THE WRITTEN TEXT AND THE
     READ TEXT DIVERGING they preserved both: the ketiv, what the consonants
     say, and the qere, what the reader says instead. This corpus keeps the
     pair, and marks them the way a printed Tanakh does — the ketiv in
     parentheses and UNPOINTED, because there is no way to say it; the qere in
     brackets, with the vowels on it. 713 and 850 of them.

     So a voice must skip every parenthesised ketiv, or it says each of those
     verses twice over. Both conditions are needed: the parentheses AND the
     absence of pointing. A parenthetical that IS pointed is ordinary text —
     the Book of Mormon has asides like "(לְמַעַן ... בָּם)" — and is read.

     THE SAME TEST IS IN tools/build_phrase_breaks.py, because the break
     positions count speakable words: if one side skips a word and the other
     does not, every break after it in that verse lands one word out.

     A KETIV OF TWO WORDS is "(לם" and "רבה)", each with one of its two
     parentheses (Isaiah 9:6, 44:24, Judges 16:25 ... a dozen): neither half
     is read (2026-12-17; until then both were, "lam rabah lemarbeh"). One
     INSIDE a maqqef chain, עַד־(יעבור)־[יַעֲבׇר־]זָעַם, goes out of the chain
     (readForm), and the words it stood between are read. */
  var KETIV = /^\([^()]*\)?$|^[^()]*\)$/;
  function ketiv(heb) {
    return KETIV.test(heb || '') && !/[\u05B0-\u05BB\u05BD\u05BF\u05C1\u05C2\u05C7]/.test(heb);
  }

  /** the word as it is read: an unpointed ketiv goes out of its chain */
  function readForm(heb) {
    return String(heb || '').replace(/\(([^()]*)\)\u05BE?/g, function (all, inside) {
      return /[\u05B0-\u05BB\u05BD\u05BF\u05C1\u05C2\u05C7]/.test(inside) ? all : '';
    }).replace(/\u05BE$/, '');
  }

  /** true for anything with nothing to say: punctuation, and the ketiv */
  function silent(heb) { return !/[א-ת]/.test(heb || '') || ketiv(heb); }

  /**
   * Group a verse's word-units into clauses.
   * Returns an array of arrays of elements.
   */
  function phrases(units, verseKey) {
    /* THE MASORETES ANSWER FIRST. For the Old Testament this text IS the
       Masoretic Text, and where it breathes was marked a thousand years ago.
       tools/build_phrase_breaks.py aligns the corpus against the accented
       WLC and ships the break positions for 21,838 of the Tanakh's 23,204
       verses — 94.1%. Where an entry exists the rules do not run at all;
       where it does not (a versification or spelling divergence, and no
       other volume has any entry at all) they do. */
    var exact = verseKey && window.SW_BREAKS && window.SW_BREAKS[verseKey];
    var out = [], cur = [], k;
    if (exact && exact.length) {
      /* AN ENTRY IS EITHER A BARE INDEX OR AN [index, weight] PAIR. The
         Tanakh's are bare — every disjunctive accent that ships is a
         division of the verse or of its half, so every one is a full stop.
         The Book of Mormon's carry the weight of the English mark they came
         from, 1 for a comma and 2 for a stop. */
      var speakable = [];
      for (k = 0; k < units.length; k++) {
        if (!silent(units[k].getAttribute('data-h') || '')) speakable.push(units[k]);
      }
      var from = 0, joined = false, held = -1;
      for (k = 0; k < exact.length; k++) {
        var at = exact[k], w = 2, english = false;
        if (at && at.length) { w = at[1]; at = at[0]; english = true; }
        if (at >= from && at < speakable.length - 1) {
          if (english && relative(speakable[at + 1])) { joined = true; if (held < 0) held = at + 1; continue; }   /* no pause before אֲשֶׁר */
          /* AND NONE TWO WORDS AFTER IT. "אֲשֶׁר בּוֹ," (D&C 137:2: "through which,") was never a phrase by itself:
             too short to be said alone, it was said with the words after it (joinShort). Joined to the words
             before it instead, its comma would become a pause it never was, and a cut inside a phrase the
             recordings hold whole. So a break is passed over too while the words from that אֲשֶׁר to it are
             still too short to stand alone. */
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
      /* `run`: the words since the last break, taken or passed over. A phrase must be MIN_PHRASE words
         before it may end, and that count starts again at a break passed over before אֲשֶׁר: counted
         from the joined phrase's first word, a comma two words after אֲשֶׁר ("אֲשֶׁר בּוֹ,") became a
         break it had never been, a cut inside a phrase the recordings hold whole (D&C 137:2, Alma 11:22). */
      var run = 0;
      units.forEach(function (el, i) {
        var heb = el.getAttribute('data-h') || '';
        var gloss = (el.querySelector('.gl') || {}).textContent || '';
        if (i > 0 && run >= MIN_PHRASE && opensClause(heb)) {
          out.push(cur); cur = []; run = 0;
        }
        if (silent(heb)) return;
        cur.push(el); run++;
        /* the gloss carries the English punctuation; a comma there is a real
           boundary the connectives would otherwise miss */
        if (/[,;:—]\s*$/.test(gloss) && run >= MIN_PHRASE) {
          var nx = i + 1;
          while (nx < units.length && silent(units[nx].getAttribute('data-h') || '')) nx++;
          if (nx < units.length && relative(units[nx])) { cur.whole = true; run = 0; return; }   /* no pause before אֲשֶׁר */
          cur.stop = /[;:.]\s*$/.test(gloss); out.push(cur); cur = []; run = 0;
        }
      });
      if (cur.length) out.push(cur);
    }

    /* A fronted object opens a clause with nothing to announce it — the
       te'amim would mark it, and this corpus has no accents. Cap the length
       and split at a word that neither continues a phrase nor breaks a
       construct. */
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
      if (best < 0 || relative(p[best])) { split.push(p); return; }   /* the cap never cuts before אֲשֶׁר */
      var head = p.slice(0, best), tail = p.slice(best);
      head.gap = COMMA_GAP;              /* a cap is a breath, not a stop */
      head.stop = false;
      tail.gap = p.gap;
      tail.stop = p.stop;
      split.push(head, tail);
    });

    /* SOME WORDS SHE ONLY SAYS RIGHT WHEN NOTHING FOLLOWS THEM. וְהָאַחֲרִית
       is "acharit" at the end of an utterance and "achari-YAT" with anything
       after it — the translator heard it in Moses 2:1, where the phrase runs
       אֲנִי הָרֵאשִׁית וְהָאַחֲרִית אֵל שַׁדַּי. It reads correctly in D&C 19:1,
       where the same words end the phrase.

       A STOP INSIDE THE PHRASE DOES NOT CURE IT — "...וְהָאַחֲרִית. אֵל שַׁדַּי"
       is still wrong, proved by rendering. Carmit plans her prosody across
       the whole string she is given, so the words have to go to her in
       SEPARATE utterances, and one phrase is one utterance (speakPhrase).
       That is why this sits here and not in SAY_STOP, which only inserts a
       period into a phrase already being spoken as one breath.

       The split is a breath, not a full stop: the sense runs on. */
    var ENDS_UTTERANCE = ['\u05D5\u05B0\u05D4\u05B8\u05D0\u05B7\u05D7\u05B2\u05E8\u05B4\u05D9\u05EA'];

    /* THE DEFINITE ARTICLE IS THE SAME DEFECT, AND IT IS A CLASS (translator,
       2026-09-16: "its a class of words... הַיַּבָּשָׁה , הַמַּיִם , הָאָרֶץ
       and others", and then "it needs the h sound").

       Carmit DROPS /h/ BEFORE /a/ AND ONLY BEFORE /a/. Rendered with the
       vowel as the only variable, הִ, הֹ and הֻ all keep the he and הַ/הָ lose
       it — so הַמַּיִם comes out "amayim" and הָאָרֶץ "aarets". The article is
       always /a/, which is why no respelling reaches it: the dagesh,
       patah-vs-qamats, meteg and all fourteen cantillation accents each
       render BYTE-IDENTICAL audio, and only letters, spaces and the maqqef
       move her at all.

       What DOES restore it is the same cure וְהָאַחֲרִית needed above: the
       word has to END ITS UTTERANCE. She plans prosody across the whole
       string, and the he survives only when nothing follows it inside that
       string. The translator chose the split rendering over the joined one
       for the prefixed form and for two bare ones (וְהַמַּיִם, הָאָרֶץ,
       הַמַּיִם), so it is the article as such, not the prefix.

       WHICH he IS THE ARTICLE IS DECIDED BY HEBREW, NOT BY A PATTERN ON THE
       LETTERS. A blind prefix+ה rule would fire on וְהָיָה — the commonest
       narrative word in the book — and on every hiphil. So:
         - only the conjunction may precede it (ל ב כ מ swallow the article),
         - before א ע ר, which cannot double, the vowel MUST be qamats,
         - before ה ח it may stand bare,
         - anywhere else the next letter must carry the dagesh forte,
         - a next letter pointed with sheva is AMBIGUOUS (the Masorah omits
           the dagesh there) and is left alone — under-applying costs only
           the reading it already has, while over-applying breaks a verb,
         - הֶ followed by a hataf is the hiphil of a guttural root
           (הֶחֱזִיק, הֶחֱלִיק), never the article.
       That leaves thirteen forms Hebrew cannot separate — hiphil imperatives
       mostly, הַגֵּד "declare" beside הַגָּדוֹל "the great" — and they are
       listed. A miss here costs a stray breath after the word, never a
       mispronunciation, because this rule moves a boundary and never a
       letter. */
    var ART_HEAD  = /^(?:[\u05D5\u05E9][\u05B0-\u05BC]*)?\u05D4([\u05B7\u05B8\u05B6])([\u05D0-\u05EA])([\u05B0-\u05BC]*)/;
    var ART_PLAIN = /[\u05D0\u05E2\u05E8]/;      /* alef ayin resh: never double */
    var ART_GUTT  = /[\u05D4\u05D7]/;             /* he het: never double either */
    var ART_HATAF = /[\u05B1\u05B2\u05B3]/;
    var NOT_ARTICLE = [
    '\u05D4\u05B7\u05DB\u05BC\u05D5\u05B9\u05EA',  /* הַכּוֹת  to smite */
    '\u05D4\u05B7\u05D2\u05B4\u05BC\u05D9\u05D3\u05D5\u05BC',  /* הַגִּידוּ  declare you */
    '\u05D4\u05B8\u05E8\u05B8\u05D4',  /* הָרָה  shall conceive */
    '\u05D5\u05B0\u05D4\u05B7\u05D2\u05B4\u05BC\u05D9\u05D3\u05D5\u05BC',  /* וְהַגִּידוּ  and declare */
    '\u05D4\u05B7\u05D8\u05B5\u05BC\u05D4\u05BE\u05DC\u05D5\u05B9',  /* הַטֵּה־לוֹ  turn to him */
    '\u05D4\u05B7\u05E6\u05B4\u05BC\u05D9\u05DC\u05B5\u05E0\u05D5\u05BC',  /* הַצִּילֵנוּ  deliver us */
    '\u05D5\u05B0\u05D4\u05B7\u05D7\u05B2\u05E8\u05B7\u05DE\u05B0\u05EA\u05B4\u05BC\u05D9',  /* וְהַחֲרַמְתִּי  and I will consecrate */
    '\u05D5\u05B0\u05D4\u05B8\u05E8\u05B7\u05E1\u05B0\u05EA\u05B4\u05BC\u05D9',  /* וְהָרַסְתִּי  and I will throw down */
    '\u05D4\u05B7\u05D2\u05B6\u05BC\u05D3\u05BE\u05DC\u05B4\u05D9',  /* הַגֶּד־לִי  tell me */
    '\u05D4\u05B7\u05EA\u05B9\u05BC\u05D0\u05DE\u05B7\u05E8',  /* הַתֹּאמַר  will you say */
    '\u05D5\u05B0\u05D4\u05B7\u05D2\u05B5\u05BC\u05D3',  /* וְהַגֵּד  and declare */
    '\u05D4\u05B7\u05D2\u05B5\u05BC\u05D3',  /* הַגֵּד  declare */
    '\u05D5\u05B0\u05D4\u05B7\u05DC\u05B9\u05BC\u05D0',  /* וְהַלֹּא  and he that not */
    ];
    function isArticle(h) {
      var m = ART_HEAD.exec(h);
      if (!m) return false;
      var vowel = m[1], next = m[2], marks = m[3];
      if (marks.indexOf('\u05B0') >= 0) return false;                  /* sheva: ambiguous */
      if (vowel === '\u05B6' && ART_HATAF.test(marks)) return false;   /* הֶחֱזִיק: hiphil */
      if (ART_PLAIN.test(next)) { if (vowel !== '\u05B8') return false; }
      else if (!ART_GUTT.test(next) && marks.indexOf('\u05BC') < 0) return false;
      for (var i = 0; i < NOT_ARTICLE.length; i++) if (h === NOT_ARTICLE[i]) return false;
      return true;
    }
    /* THE ARTICLE NO LONGER ENDS AN UTTERANCE (translator, 2026-09-18: "it
       should be natural breaks, not breaks because there's three definite
       articles together... it kills the flow"). Each forced seam was a
       separate utterance, and a separate utterance is a hitch whatever gap
       it is given — the engine restarts its prosody there. Measured again
       on 2026-09-19 with `say -v Carmit` before giving the flow up: a maqqef
       joining the article word to the word before it (the cure that works
       after אֵת) restores nothing here — וּבְעֶצֶם־הַשָּׁנָה renders
       byte-identical with the he and with an alef — and no vowel or dagesh
       moves her either. So the /h/ of a mid-phrase article is Carmit's
       defect and stays hers; where an article word already ends a phrase it
       is still heard. isArticle is kept for that day the engine learns. */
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
        /* NO SILENCE AT THIS SEAM. The split exists only so the article's
           /h/ survives (a separate utterance is the cure); it is not a
           breath. With COMMA_GAP here every הַ-word ended in a pause —
           "הַשָּׁנָה, הַהִיא", "הָעִיר, הַגְּדוֹלָה" — and the flow died on
           three articles in a row (translator, 2026-09-18: "it should be
           natural breaks, not breaks because there's three definite
           articles together"). Breaths come from the phrasing alone. */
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

  /* ---- the voice ------------------------------------------------------ */

  var _voice = null;
  function hebrewVoice() {
    if (_voice) return _voice;
    var vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    for (var i = 0; i < vs.length; i++) {
      if (/^he\b|^he-/i.test(vs[i].lang)) { _voice = vs[i]; return _voice; }
    }
    return null;
  }

  /* ---- styles, injected: this component owns its own look, the way the
          root scorecard does, so reader.css stays out of it ------------- */

  function ensureStyle() {
    if (document.getElementById('ra-style')) return;
    var s = document.createElement('style');
    s.id = 'ra-style';
    /* --highlight is the theme's own wash, built to read the same in Light,
       Sepia and Dark; --here is its accent. A bright accent is a MARK, never
       a fill, so the word gets the wash plus a rule under it rather than a
       block of colour. (--sw-gold is NOT gold here: it resolves to #F3EDE2,
       a near-white, and a fill from it is invisible.) */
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
      /* THE STOP HAS TO COME WITH YOU. The reading scrolls the page to keep
         the spoken word in view, so the button that started it is a chapter
         away within a verse or two — and scrolling back up to reach it means
         fighting the very scroll you are trying to stop. This rides the
         viewport instead, clear of the mode bar and its safe area. */
      /* THE SAME BROWN PILL AS "Continue Reading" — --accent-fill with
         --on-fill on it, which is the volume's one filled-button pair and
         is already resolved for Light, Sepia and Dark. The navy chrome
         this first used belongs to the bars at the edges of the screen;
         floating in the middle of the reading it read as a different app. */
      '#ra-float{position:fixed;left:50%;transform:translateX(-50%);' +
      'bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:var(--z-chrome,60);' +
      'display:none;align-items:stretch;direction:ltr;border-radius:999px;overflow:hidden;' +
      'background:var(--accent-fill,#7A5412);color:var(--on-fill,#FFF);' +
      'box-shadow:0 6px 20px rgba(0,0,0,.28)}' +
      '#ra-float.on{display:flex}' +
      /* 44px is the floor for a control you tap without looking, and these
         are tapped mid-sentence with the page moving under them. */
      '#ra-float button{font-family:inherit;font-size:.95em;font-weight:600;' +
      'cursor:pointer;display:flex;align-items:center;gap:7px;min-height:44px;' +
      'padding:0 18px;background:transparent;color:inherit;border:0}' +
      '#ra-float button:active{background:rgba(0,0,0,.16)}' +
      '#ra-stop,#ra-pause,#ra-back,#ra-rate{border-left:1px solid rgba(255,255,255,.34)}' +
      '#ra-rate{padding:0 14px;font-variant-numeric:tabular-nums;letter-spacing:.02em}' +
      /* five controls on a phone: tighten the pads, never the 44px height */
      '@media (max-width:420px){#ra-float button{padding:0 12px}' +
      '#ra-back,#ra-fwd,#ra-rate{padding:0 10px}}' +
      '#ra-back span:last-child,#ra-fwd span:last-child{font-size:.82em;opacity:.9}' +
      '#ra-back,#ra-fwd{padding:0 14px;gap:4px}';
    document.head.appendChild(s);
  }

  /* ---- playback ------------------------------------------------------- */

  var state = { on: false, paused: false, token: 0, btn: null, mark: null, touched: 0,
                list: [], at: 0, seek: null, inSentence: 0, panel: null, rec: null, live: false,
                advancing: false };
  /* state.live: a chapter of a recorded volume is being read in a live voice (no recording of it, or no
     connection). Where that voice is the device's own (Android), the page plays no sound of its own, and the
     app is told at once (shell_end.js 15) so its player takes the audio focus back for the device's speech. */
  function setLive(on) {
    if (state.live === on) return;
    state.live = on;
    try { document.dispatchEvent(new Event('sw-read-own')); } catch (e) {}
  }
  function handTaken() { state.touched = Date.now(); }
  window.addEventListener('wheel', handTaken, { passive: true });
  window.addEventListener('touchmove', handTaken, { passive: true });

  /* Track the marked element rather than searching for it. Scoping the
     search to the current verse left the previous verse's last word lit
     when playback crossed the boundary — two words marked at once — and
     searching the whole document on every boundary event means walking
     7,000 word-units several times a second. One reference does both jobs. */
  function mark(el) {
    if (state.mark && state.mark !== el) state.mark.classList.remove('ra-speaking');
    state.mark = el || null;
    if (el) { el.classList.add('ra-speaking'); keepInView(el); }
  }

  /* FOLLOW THE WORD, NOT THE VERSE. This scrolled once per verse, to the
     verse's first word, which is fine for a two-line verse and useless for
     Alma: the reading walks down off the bottom of the screen and the page
     sits still until the next verse begins, then jumps. What the reader sees
     is a page that waits and then catches up, rather than one that follows.

     So the marked word is kept inside a band in the middle of the viewport,
     and the page moves only when it leaves — scrolling on every word would
     be a page that never stops moving, and the band is what makes it stop.
     The band is high of centre because the reading always travels downward:
     landing a word at the middle buys twice as much room ahead as behind.

     Two things hold it back. The reader's own gesture wins for four seconds,
     as before. And one scroll is allowed every 600ms, because a smooth scroll
     that is interrupted and restarted several times a second never arrives. */
  var lastScrolled = 0;
  function keepInView(el) {
    if (Date.now() - state.touched < 4000) return;     /* their hands, not ours */
    if (Date.now() - lastScrolled < 600) return;
    var h = window.innerHeight || document.documentElement.clientHeight;
    var r = el.getBoundingClientRect();
    if (r.top >= h * 0.22 && r.bottom <= h * 0.62) return;      /* still in the band */
    lastScrolled = Date.now();
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function clearMarks() {
    mark(null);
    var m = document.querySelectorAll('.ra-speaking');   /* belt and braces */
    for (var i = 0; i < m.length; i++) m[i].classList.remove('ra-speaking');
  }

  /* THE CONTROLS THAT RIDE THE VIEWPORT. The reading scrolls the page to keep
     the spoken word in view, so the button that started it is a chapter away
     within a verse or two. Pause is the one a reader reaches for most — to
     look at a word, or to be interrupted — and having to stop and start over
     is not the same thing, because starting over begins the chapter again. */
  function ensureFloat() {
    var f = document.getElementById('ra-float');
    if (f) return f;
    f = document.createElement('div');
    f.id = 'ra-float';

    /* THE READING RUNS RIGHT TO LEFT, so back is on the RIGHT and forward on
       the LEFT — the buttons point the way the text moves, not the way an
       English media player does. */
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

    /* THE SPEED RIDES WITH THE TRANSPORT (user, 2026-10-23: "i need that
       speed though in the bottom part"): the chip above the chapter has
       scrolled away by the time the pace is heard to be wrong. */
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
    /* the web shell's player draws its icon from this button: tell it now, not at its next tick */
    try { document.dispatchEvent(new Event('sw-read-paused')); } catch (e) {}
  }

  /** hold the reading where it is, or let it go on */
  function pause(on) {
    if (!state.on || state.paused === on) return;
    state.paused = on;
    /* Two things have to hold: the utterance being spoken, and the silence
       between clauses. Pausing only the engine would let the gap timer run
       on and fire the next clause the instant the reader resumed — or worse,
       while they were still paused. */
    try { on ? speechSynthesis.pause() : speechSynthesis.resume(); } catch (e) {}
    if (N.el && N.cut) {
      try { if (on) N.el.pause(); else { var p = N.el.play(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
    }
    setPauseLabel();
  }

  /* THE SPACE BAR HOLDS AND RELEASES THE READING (user, 2026-11-05: "press the
     spacebar on the website and stop and play the listen once i start
     listening"). Only once the reading has started; before that, and after Stop,
     it scrolls the page as it always has. The Read aloud or Pause button just
     clicked still has the focus, and a browser presses a focused button when the
     space comes back up, so the key is taken whole, down and up, before anything
     else sees it. Typing is left alone, and so is a control reached with Tab,
     which is how someone without a mouse presses it. */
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
    if (!e.repeat) pause(!state.paused);      /* held down, it toggles once */
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.key !== ' ' || !spaceTaken) return;
    spaceTaken = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  document.addEventListener('pointerdown', function () { tabbed = false; }, true);

  /** a gap that does not run down while the reading is held */
  function gap(ms, token) {
    return new Promise(function (resolve) {
      var left = ms, last = Date.now();
      (function tick() {
        if (token !== state.token) return;          /* stopped: never resolve */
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
    /* the web shell's player shows and hides with the reading: tell it now, not at its next tick */
    if (was !== on) { try { document.dispatchEvent(new Event('sw-read-paused')); } catch (e) {} }
    if (!state.btn) return;
    state.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    state.btn.querySelector('.ra-label').textContent = on ? T('Stop') : T('Read aloud');
    state.btn.querySelector('.ra-icon').textContent = on ? '■' : '▶';
  }

  /* SOMETIMES SHE SAYS NOTHING AT ALL, AND THE READING WALKS ON PAST IT.
     Carmit's analyser fails on a PAIR of words and takes the whole utterance
     down with it, silently: onend fires, no error, no audio. The translator
     heard 1 Nephi 8:2 begin at "and he said unto us" — its first four words,
     וַיְהִי בְּשֶׁבֶת אָבִי בַּמִּדְבָּר, were never spoken.

     The trigger is a bigram, not a word. Each of those four says itself
     perfectly alone; בְּשֶׁבֶת אָבִי together is silence, and so is
     בְּשֶׁבֶת אָדָם, while בְּשֶׁבֶת דָּוִד and לְשֶׁבֶת אָבִי are fine.
     The failure is scoped to the SENTENCE, and a FULL STOP between the two
     words brings the whole utterance back — 4 KB of header becomes 98 KB of
     audio. Nothing else does: not a comma, not a newline, not two spaces.

     So the period is the whole fix, and it is a change to the TEXT — the
     reading still speaks one phrase per utterance and the control flow is
     untouched. THAT MATTERS. Two attempts to detect the silence at runtime
     and re-speak the phrase both stopped the reader dead: the retry cannot
     be issued from inside onend (WebKit will not start an utterance there),
     and a watchdog cannot tell a wedged engine from a busy one. Neither
     failure was reachable in a harness, because this browser has no voice to
     test against. A table cannot stall anything: its worst case is a needless
     pause, where a mis-detection's worst case is silence.

     Every entry is a pair proved with `say -v Carmit -o f.aiff`, which is the
     same synthesiser — a swallowed phrase writes a header-only 4096-byte
     AIFF, so it needs no ear and no transcription to find. */
  /* EVERY ENTRY IS THE PAIR AS spoken() ACTUALLY EMITS IT, HARVESTED FROM THE
     CORPUS — never hand-typed. Five of the six entries here were silently DEAD
     when this was checked (2026-09-16), and the verses they name had gone back
     to silence without anyone noticing:

       - בְּשֶׁבֶת אָבִי was written with the dagesh BEFORE the sheva, and the
         corpus writes it after. Same letters, same look, different code point
         order, so === never matched. NFC fixes that class for good: canonical
         ordering sorts combining marks by class, so the two spellings compare
         equal now however they were typed.
       - בֹא לְהִלָּחֵם and גִד הָאֵלֶּה were written before the dagesh-forte
         strip existed. spoken() now emits לְהִלָחֵם and הָאֵלֶה, so the entries
         aimed at words the reader no longer produces.

     A dead entry is invisible — the reading simply goes quiet again — which is
     why check_read_aloud.js now asserts that every entry here matches a real
     adjacent pair somewhere in the corpus. */
  /* EVERY ENTRY IS THE PAIR AS spoken() ACTUALLY EMITS IT, DERIVED BY RENDERING
     THE WHOLE CORPUS — never hand-typed and never guessed.

     How these were found (2026-09-16): all 23,411 distinct utterances the
     reader speaks were rendered with `say -v Carmit` and checked for the
     header-only 4096-byte AIFF that means she swallowed one. 28 came back
     silent; each was then bisected to the adjacent pair that kills it.

     THE TRIGGER IS THE VOCAL-SHEVA SPLIT MEETING CERTAIN FOLLOWERS. דְּבַר
     reaches her as דֶ בַר, and דֶ בַר + אֲדֹנָי, אָבִינוּ or הָאֱמֶת is
     silence while דֶ בַר + אלוהים, הַמֶלֶךְ, טוֹב or שָׁלוֹם is fine. The
     split itself is NOT the fault — דֶ מוּת, הַדֶ בָרִים and הַגֶ דוֹלָה all
     speak normally with a follower — so the split stays as the translator
     chose it and the pair gets a stop.

     A DEAD ENTRY IS INVISIBLE: the verse simply goes quiet, onend fires, no
     error. Five of the six entries here were dead when this was rebuilt —
     three written with the dagesh before the sheva where the corpus writes it
     after, two aimed at spellings the dagesh-forte strip had since changed.
     So sayJoin now compares under NFC, and check_read_aloud.js requires every
     entry to match a pair the reader really produces. */
  var SAY_STOP = [
    '\u05D0\u05B6\u05EA\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05B2\u05D3\u05B9\u05E0\u05B8\u05D9',
      /* 1nephi 10:13 — אֶת־דֶ בַר אֲדֹנָי */
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05B8\u05D1\u05B4\u05D9\u05E0\u05D5\u05BC',
      /* 1nephi 15:13 — דֶ בַר אָבִינוּ */
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D5\u05B0\u05DB\u05B9\u05D7\u05B7',
      /* alma 17:17 — דֶ בַר וְכֹחַ */
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05E0\u05B0\u05E4\u05B4\u05D9\u05DC\u05B7\u05EA',
      /* alma 18:36 — עַל־דֶ בַר נְפִילַת */
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05DE\u05B0\u05E8\u05B4\u05D9',
      /* alma 18:38 — עַל־דֶ בַר מְרִי */
    '\u05DC\u05B7\u05DE\u05B6\u0020\u05D3\u05B5\u05DD\u0020\u05DC\u05B0\u05D4\u05B4\u05DB\u05B8\u05BC\u05E0\u05B7\u05E2',
      /* alma 37:33 — לַמֶ דֵם לְהִכָּנַע */
    '\u05DC\u05B7\u05DE\u05B6\u0020\u05D3\u05B5\u05DD\u0020\u05DC\u05B0\u05D1\u05B4\u05DC\u05B0\u05EA\u05B4\u05BC\u05D9',
      /* alma 37:34 — לַמֶ דֵם לְבִלְתִּי */
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05D0\u05B1\u05DE\u05B6\u05EA',
      /* alma 38:9 — דֶ בַר הָאֱמֶת */
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05E2\u05B5\u05EA',
      /* alma 40:9 — עַל־דֶ בַר הָעֵת */
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05DE\u05B0\u05D6\u05B4\u05DE\u05B8\u05EA\u05B8\u05DD',
      /* alma 50:31 — עַל־דֶ בַר מְזִמָתָם */
    '\u05D1\u05B9\u05D0\u0020\u05DC\u05B0\u05D4\u05B4\u05DC\u05B8\u05D7\u05B5\u05DD',
      /* alma 56:18 — בֹא לְהִלָחֵם */
    '\u05D2\u05B4\u05D3\u0020\u05D4\u05B8\u05D0\u05B5\u05DC\u05B6\u05D4',
      /* alma 57:36 — גִד הָאֵלֶה */
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05B2\u05D7\u05B4\u05D9',
      /* ether 7:5 — דֶ בַר אֲחִי */
    '\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05D0\u05B5\u05D1\u05B6\u05DC',
      /* helaman 7:11 — דֶ בַר הָאֵבֶל */
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05E2\u05B8\u05DD',
      /* mormon 1:3 — עַל־דֶ בַר הָעָם (written הָעָם־הַזֶה until 2026-12-18, when הָעָם הַזֶה became two words in the whole book) */
    '\u05D5\u05B7\u05D9\u05B4\u05E4\u05B0\u05E7\u05B6\u0020\u05D3\u05B5\u05DD\u0020\u05D0\u05B2\u05D3\u05B9\u05E0\u05B8\u05D9',
      /* mosiah 27:7 — וַיִפְקֶ דֵם אֲדֹנָי */
    '\u05E2\u05B7\u05DC\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05B2\u05D1\u05D5\u05B9\u05EA\u05B8\u05D1',
      /* omni 1:22 — עַל־דֶ בַר אֲבוֹתָב */
    '\u05D1\u05B0\u05BC\u05E9\u05B6\u05C1\u05D1\u05B6\u05EA\u0020\u05D0\u05B8\u05D1\u05B4\u05D9',
      /* 1 Nephi 8:2, 10:16, 16:6 — the pair the translator first heard go missing */
    '\u05D1\u05B7\u05E8\u0020\u05D4\u05B8\u05D0\u05B7\u05D7\u05B2\u05E8\u05D5\u05B9\u05DF',
      /* Jacob 5:40 */
    '\u05D2\u05B4\u05D3\u0020\u05D5\u05B0\u05D8\u05B5\u05D0\u05D5\u05B9\u05DE\u05B0\u05E0\u05B6\u05E8',
      /* Alma 58:20 and 58:23 */
    '\u05D3\u05B7\u05DD\u0020\u05D0\u05B8\u05D7\u05B4\u05D9\u05DA\u05B8'
      /* Helaman 9:32 — Cain’s line */,
    /* THREE VERSES FAIL ON A TRIPLE, NOT A PAIR. אֶת־דֶ בַר אלוהים כול־יְמֵי
       (Helaman 5:4) is silence, while אֶת־דֶ בַר אלוהים and אלוהים כול־יְמֵי
       each speak perfectly. sayJoin only ever sees two adjacent words, so a
       triple cannot be named directly; the stop goes after the דֶ בַר fragment
       instead, exactly as every entry above does, and that cures all three. */
    '\u05D0\u05B6\u05EA\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05DC\u05D5\u05D4\u05D9\u05DD',
      /* helaman 6:2 — אֶת־דֶ בַר אלוהים : a TRIPLE, not a pair — both halves speak alone */
    '\u05D5\u05B0\u05D2\u05B7\u05DD\u05BE\u05D3\u05B6\u0020\u05D1\u05B7\u05E8\u0020\u05D0\u05DC\u05D5\u05D4\u05D9\u05DD',
      /* alma 42:5 — וְגַם־דֶ בַר אלוהים : a TRIPLE, not a pair — both halves speak alone */
  ];

  /** what joins two words of one phrase: a space, or a stop she needs */
  var _stopSet = null;
  function sayJoin(prev, next) {
    if (!_stopSet) {
      _stopSet = {};
      for (var j = 0; j < SAY_STOP.length; j++) _stopSet[nfc(SAY_STOP[j])] = 1;
    }
    return _stopSet[nfc(prev + ' ' + next)] ? '. ' : ' ';
  }
  /* Points are compared CANONICALLY, never by code point order: a dagesh
     written before its sheva and one written after are the same word and must
     match. See the note on SAY_STOP above. */
  function nfc(s) { return s.normalize ? s.normalize('NFC') : s; }

  /* SOME ENGINES NEVER SAY WHERE THEY ARE.
     The highlight rides on onboundary, which Safari fires and Chrome on
     Android does not — not for Google's speech service, which is what the
     Android app runs on. The word was spoken and nothing lit up, so the
     reading followed on the website and stood still in the app.

     When no boundary event arrives, the position is estimated from the clock
     instead: how many characters the engine should have reached by now, at a
     measured speaking speed. Two things keep the estimate honest. The speed
     is not guessed once but re-measured on every utterance that finishes, so
     it converges on the device's real voice within a phrase or two. And a
     phrase is short — the reading is already cut into clauses — so the
     estimate restarts constantly and drift has nowhere to accumulate.

     The clock is only consulted while the engine is silent about itself: the
     first boundary event ever seen turns this off for the session, because a
     real position always beats an estimated one.

     SPEED IS MEASURED PER RATE, AND NEVER GUESSED.
     Two things were wrong in the first attempt and both made the highlight
     skip. It carried ONE speed and divided it by the rate, which assumes a
     voice at 0.3 takes three-and-a-bit times as long as at 1.0 — true of
     Apple's, not of Google's, which is disproportionately slow at the low
     end. And it started from a guessed speed, so the first phrases of every
     session ran ahead of the voice and jumped whole words.

     So the speed is stored against the rate it was measured at, and until a
     rate has been measured the clock does not run at all: the first word of
     the phrase is lit and left there. One phrase of a still highlight buys a
     measurement, and everything after it follows properly. */
  /* THE ENGINE'S SILENCE IS NOT SPEECH. measureSpeed timed from onstart to
     onend and divided by the character count, but onend arrives after a
     trailing pause the engine adds, so every measurement came back SLOWER than
     the voice really speaks. The clock then ran slow and the highlight fell
     further behind the further into a phrase it got — the lag the translator
     kept hearing on Android (2026-09-15).

     So the two are separated. Each utterance gives a point (chars, ms), and
     ms = lead + chars/cps is fitted across them by least squares: `lead` is
     the fixed overhead at either end, `cps` the rate she actually reads at.
     The follower then waits out the lead and counts characters at the true
     rate. Two points are enough to fit; below that the old single-ratio
     estimate is used, which is better than nothing and self-corrects. */
  var CLOCK = { boundaries: false, at: {} };

  function fit(rate) {
    var a = CLOCK.at[rate.toFixed(2)];
    if (!a) return null;
    if (a.n < 2) return { cps: a.sy ? a.sx / (a.sy / 1000) : 0, lead: 0 };
    var d = a.n * a.sxx - a.sx * a.sx;
    if (!d) return { cps: a.sx / (a.sy / 1000), lead: 0 };
    var b = (a.n * a.sxy - a.sx * a.sy) / d;          /* ms per character */
    var c = (a.sy - b * a.sx) / a.n;                  /* fixed overhead, ms */
    if (!(b > 0)) return { cps: a.sx / (a.sy / 1000), lead: 0 };
    return { cps: 1000 / b, lead: c > 0 ? Math.min(c, 1200) : 0 };
  }

  function speedFor(rate) { var f = fit(rate); return f ? f.cps : 0; }

  /* ONE WORD AT A TIME, ALWAYS, SO A SKIP CANNOT HAPPEN.
     The estimate is never exact, and the first version let it jump: when it
     lagged, the closing words of a phrase were never lit and the highlight
     leapt into the next phrase. Tuning the speed does not fix that — no
     estimate is exact — so the STEP is what changes. The mark advances by a
     single word per tick however far the clock thinks the voice has gone.
     Running ahead now costs a small lag that closes itself; it can no longer
     cost a skipped word.

     And when the utterance ends the phrase is walked to its end rather than
     abandoned, so the last words are read too. That walk is capped: if more
     than a few words remain the estimate was badly wrong, and racing through
     them would look worse than stopping. */
  var following = null;                  /* the phrase currently being walked */

  function followByClock(spans, rate, token) {
    /* An unmeasured rate used to freeze on the phrase's first word, which
       reads as a SKIPPED WORD: the rest of that phrase never lit and the next
       phrase began. A provisional speed is better than none, because the
       one-word step and the walk at the end mean a wrong guess can only make
       the mark early or late — never make it miss a word. The guess is scaled
       by the rate only because it has nothing better to go on; the first
       measurement replaces it. */
    var f = fit(rate);
    var cps = (f && f.cps) || 12 * rate;
    var lead = f ? f.lead : 0;           /* silence before the first word */
    mark(spans[0].el);                   /* the phrase has started, regardless */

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
        if (i >= spans.length - 1 || ++spent > 20) return;  /* done, or too far */
        step();
      } else if (cps && chars >= spans[i + 1 < spans.length ? i + 1 : i].start) {
        step();                          /* ONE word, never two */
      }
      setTimeout(tick, 25);
    })();

    return {
      stop: function () { stopped = true; },
      /* let the walk finish the phrase during the silence after it */
      finish: function () { ending = true; }
    };
  }

  /* What the voice actually did, blended into what we thought it would do.
     The first measurement at a rate is taken whole, because there is nothing
     to blend it with. */
  function measureSpeed(chars, ms, rate) {
    if (!ms || ms < 400 || !chars) return;             /* too short to trust */
    var cps = chars / (ms / 1000);
    if (!(cps > 0.5 && cps < 80)) return;              /* nonsense: ignore */
    var k = rate.toFixed(2), a = CLOCK.at[k];
    if (!a) a = CLOCK.at[k] = { n: 0, sx: 0, sy: 0, sxx: 0, sxy: 0 };
    a.n++; a.sx += chars; a.sy += ms; a.sxx += chars * chars; a.sxy += chars * ms;
  }

  /** speak one clause, highlighting each word as the engine reaches it */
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

      /* A QUESTION NEEDS THE MARK, NOT JUST A HIGHER PITCH. u.pitch is a flat
         multiplier over the whole utterance — it lifts the register and makes
         no contour, so Carmit still read הֲיָדַעְתָּ פִּתְרוֹן הָעֵץ אֲשֶׁר רָאָה
         אָבִיךָ as a statement: level, then falling, with a lift only at the
         very end (translator). The text she is handed is bare words joined by
         sayJoin, with no punctuation in it at all, and a declarative is what
         she was asked for. The question mark is what builds the contour, and
         she builds it across the whole clause.

         Appended AFTER the spans are measured, so the character offsets that
         onboundary uses to highlight each word are untouched. */
      if (ask) text += '?';

      var u = new SpeechSynthesisUtterance(text);
      var v = hebrewVoice();
      if (v) u.voice = v;
      u.lang = 'he-IL';
      u.rate = RATE * (rate || 1);
      u.pitch = pitch || 1;

      /* TIME THE VOICE, NOT THE QUEUE.
         This measured from the speak() call, which on Android includes the
         engine's startup latency before any sound — hundreds of milliseconds
         on a short phrase. That silence was being counted as speaking, so
         every phrase measured slower than the voice really is, the estimate
         trailed, and the highlight sat one word behind. onstart is when the
         sound begins, and it is both when the clock should start and what the
         measurement should run from. */
      var began = 0, held = false, unclock = null, walking = false;
      var wasPaused = function () { if (state.paused) held = true; };
      var holdWatch = setInterval(wasPaused, 100);

      function walk() {
        if (walking || CLOCK.boundaries || token !== state.token) return;
        walking = true;
        if (following) following.stop();      /* the last phrase lets go */
        unclock = following = followByClock(spans, u.rate, token);
      }

      function done() {
        clearInterval(holdWatch);
        if (unclock) unclock.finish();   /* read the phrase to its end */
        /* Only a clean, unpaused run that we timed from the sound itself says
           anything about the voice's speed. */
        if (!CLOCK.boundaries && !held && began)
          measureSpeed(text.length, Date.now() - began, u.rate);
        resolve();
      }

      u.onboundary = function (e) {
        CLOCK.boundaries = true;               /* it talks: never guess again */
        if (unclock) { unclock.stop(); unclock = null; }
        if (token !== state.token) return;
        for (var i = 0; i < spans.length; i++) {
          if (e.charIndex >= spans[i].start && e.charIndex < spans[i].end) {
            mark(spans[i].el);
            return;
          }
        }
      };
      /* The sound has begun: start the clock here, not when we asked. */
      u.onstart = function () { began = Date.now(); walk(); };
      u.onend = done;
      u.onerror = done;
      speechSynthesis.speak(u);

      /* If the engine never says it started either, fall back to the queue —
         late by whatever its latency is, but following rather than frozen. */
      if (!CLOCK.boundaries) setTimeout(function () {
        if (!began) began = Date.now();
        walk();
      }, 300);
    });
  }

  /* ---- the reading voice: Michael ------------------------------------
     THE VOICE IS OUR OWN, NOT THE DEVICE'S, where the browser can run it.
     Carmit and the phones' Hebrew voices ignore the pointing: every rule
     above exists to drag a modern Israeli reader into saying what the
     Masoretes wrote, and some words she simply will not say. "Michael" is a
     Piper VITS voice trained for Phonikud (Kolani et al., Interspeech 2026;
     NON-COMMERCIAL licence) that reads PHONEMES, the IPA. IT IS GIVEN THE
     TRANSLITERATION LINE UNDER THE WORD, sound for sound (ipaOf below): the
     syllables translit.js prints, the stressed one, the doubled consonant of
     a dagesh, the sheva the line sounds. Until 2026-11-02 it read a table
     built by Phonikud's own phonemiser (tools/build_phonemes.py, gone), which
     was handed the stress and the shevas but kept its modern reading of the
     rest, so the voice and the line under the word disagreed on 14,000 of
     the Book of Mormon's 25,700 forms (no gemination, tsere-yod as "ey",
     -ayv as -av); the user, 2026-11-02: "it MUST go off of the
     transliteration lines because its off and doesnt sound right".
     voice_worker.js runs the model in WebAssembly off the page's thread.

     THE PHRASING IS UNCHANGED: the same phrases, gaps, questions and
     final lengthening drive it; only the sound of each phrase comes from
     here. Pitch is the one thing it cannot be told (a VITS model has no
     pitch control), so the step-down across a sentence is the device
     voice's alone.

     THE WEBSITE AND THE APPLE APP (user, 2026-10-23: "just use it for the
     website then", and the same day "im going to need to get this also on
     the apple app"). The Android app keeps the device voice (window.
     AndroidShell; SMTTS was its 2026-09 build). The iPhone app's pages are
     file: URLs, where WebKit refuses a worker from a file ("The operation is
     insecure"), so there the worker is started from memory (makeWorker). */
  var VOICE_KEY = 'sw-read-voice';
  var VOICE = 'michael';
  try {
    var sv = localStorage.getItem(VOICE_KEY);
    if (sv === 'device' || sv === 'michael') VOICE = sv;
  } catch (e) {}
  /* the directory this file was loaded from: the site root, from bom/ too */
  var RA_BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[^\/]*$/, '');
  /* model.config.json's phoneme_id_map (one id per symbol) */
  var PHON_IDS = {" ":3,"!":4,"\"":150,"#":149,"$":2,"'":5,"(":6,")":7,",":8,"-":9,".":10,"0":130,"1":131,"2":132,"3":133,"4":134,"5":135,"6":136,"7":137,"8":138,"9":139,":":11,";":12,"?":13,"X":156,"^":1,"_":0,"a":14,"b":15,"c":16,"d":17,"e":18,"f":19,"g":154,"h":20,"i":21,"j":22,"k":23,"l":24,"m":25,"n":26,"o":27,"p":28,"q":29,"r":30,"s":31,"t":32,"u":33,"v":34,"w":35,"x":36,"y":37,"z":38,"æ":39,"ç":40,"ð":41,"ø":42,"ħ":43,"ŋ":44,"œ":45,"ǀ":46,"ǁ":47,"ǂ":48,"ǃ":49,"ɐ":50,"ɑ":51,"ɒ":52,"ɓ":53,"ɔ":54,"ɕ":55,"ɖ":56,"ɗ":57,"ɘ":58,"ə":59,"ɚ":60,"ɛ":61,"ɜ":62,"ɞ":63,"ɟ":64,"ɠ":65,"ɡ":66,"ɢ":67,"ɣ":68,"ɤ":69,"ɥ":70,"ɦ":71,"ɧ":72,"ɨ":73,"ɪ":74,"ɫ":75,"ɬ":76,"ɭ":77,"ɮ":78,"ɯ":79,"ɰ":80,"ɱ":81,"ɲ":82,"ɳ":83,"ɴ":84,"ɵ":85,"ɶ":86,"ɸ":87,"ɹ":88,"ɺ":89,"ɻ":90,"ɽ":91,"ɾ":92,"ʀ":93,"ʁ":94,"ʂ":95,"ʃ":96,"ʄ":97,"ʈ":98,"ʉ":99,"ʊ":100,"ʋ":101,"ʌ":102,"ʍ":103,"ʎ":104,"ʏ":105,"ʐ":106,"ʑ":107,"ʒ":108,"ʔ":109,"ʕ":110,"ʘ":111,"ʙ":112,"ʛ":113,"ʜ":114,"ʝ":115,"ʟ":116,"ʡ":117,"ʢ":118,"ʦ":155,"ʰ":145,"ʲ":119,"ˈ":120,"ˌ":121,"ː":122,"ˑ":123,"˞":124,"ˤ":146,"̃":141,"̧":140,"̩":144,"̪":142,"̯":143,"̺":152,"̻":153,"β":125,"ε":147,"θ":126,"χ":127,"ᵻ":128,"↑":151,"↓":148,"ⱱ":129};
  var N = { worker: null, loading: null, failed: false, seq: 0, wait: {},
            el: null, cut: null };

  /* WHERE A RECORDING CAN PLAY: an <audio> element, a Blob and its URL, and
     fetch to bring the file. NOT IN A SOLD APP: Michael's licence is
     non-commercial and so is the narrator's (it binds what it read), and the
     Holy Bible app has a price (SW_EDITION.sold, AppShell.Edition), so it
     reads with the device's voice and shows no voice switch.
     THE ANDROID APP PLAYS THE RECORDINGS TOO (the user, 2026-12-03: "this
     needs to have my bom voice recording too no?"). It fetches them from the
     same host as the website and the iPhone app (its INTERNET permission,
     AndroidManifest.xml). Michael stays off there (neuralCapable), so where a
     chapter has no recording, or the connection fails, Android reads on in
     the device's voice: liveVoice() finds no Michael and step() speaks. */
  function recordCapable() {
    return !!(window.Blob && window.URL && window.HTMLAudioElement && window.fetch && window.Uint8Array) &&
           !(window.SW_EDITION && window.SW_EDITION.sold);
  }
  function neuralCapable() {
    return recordCapable() && !!(window.Worker && window.WebAssembly) &&
           !window.AndroidShell && !window.SMTTS;
  }

  /* The worker: from its file on the web; from memory where the page is a
     file itself (the iPhone app), the source handed over by loading the same
     file as a plain script (voice_worker.js says how). */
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

  /* ONE <audio> ELEMENT SPEAKS EVERY PHRASE — NOT WEB AUDIO. Michael first
     played through an AudioContext, and Safari treats that as "ambient"
     sound: the ring/silent switch muted it (user, 2026-10-23: "my iphone has
     no sound when it plays the web", "when its on silent it wont play it"),
     and the moment the app or the tab went to the background it stopped,
     though the page's code ran on — measured in the iPhone app: no word in
     25 s behind Safari while the page's timer ticked and a looping <audio>
     played on beside it. A media element is what a podcast player uses: it
     sounds through the switch and plays on with the screen locked. So each
     phrase becomes a WAV clip with the silence after it included — a hidden
     page's timers are slowed to a second or more, and the pause between
     phrases must keep time there too — played on this one element. */
  var SILENT_WAV = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';   /* 0.1 s of silence, 8 kHz 8-bit */
  function speaker() {
    if (!N.el) {
      N.el = document.createElement('audio');
      N.el.setAttribute('playsinline', '');
      N.el.preload = 'auto';
    }
    return N.el;
  }
  /* INSIDE THE TAP: a media element a person started may be started again by
     the page later, with no tap (Safari's rule), so it is started here, on
     silence. The page's audio is also declared PLAYBACK where Safari lets it
     say so (navigator.audioSession, 16.4+). */
  function unlockSpeaker() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    var a = speaker();
    if (N.cut) return;                 /* a phrase is playing: it is unlocked */
    try {
      a.src = SILENT_WAV;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  /* 16-bit mono WAV of pcm[from, to) at `gain`, then `tailMs` of silence */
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

  /* ---- what Michael is given: the line under the word, as sounds ----------
     translit.js reads a word into syllables and says which carries the
     stress (SWTranslit.syllables); the page prints them, and this reads the
     same syllables letter by letter into the IPA the model was trained on:
     sh ʃ, ts, ch and kh χ, y j, r ʁ, g ɡ, the alef and ayin the engine marks
     (ʾ ʿ, which the page drops) ʔ, every vowel its plain IPA vowel (the model
     knows no length), and ˈ before the stressed syllable's vowel; a one-
     syllable word, which the line does not mark, is stressed on its vowel. A
     word opening on alef or ayin carries the engine's mark, so it opens on
     the glottal catch the model was trained on (ʔelohim), while a shureq
     conjunction (וּ) opens on its bare u, as Phonikud wrote it; a word ending
     on an alef or ayin loses the catch, as Phonikud did (ʃamˈa).
     So a doubled consonant on the line (hash/sha/MA/yim) is doubled in the
     sound, the tsere-yod of div/REI is ej, ya/MAYV ends -ayv: the line decides,
     and a word the voice says wrong is a word the line prints wrong, to be
     fixed in translit.js, where both are made.

     THE NAME is said Adonai, or Elohim where it is pointed with hiriq, with
     any prefix and its pointing kept (בַּיהוָה ba-Adonai): the reading's own
     rule, older than this voice. A maqqef chain is one word to the engine and
     one breath here: a part of one vowel runs straight on from the part
     before it (joinShort below). Then said(): the renderings the user chose
     by ear for this model, which the IPA letters alone did not give. The he
     itself the model cannot say (it sings through it, see voice_worker.js
     breathe): the worker dips the voice and lays a breath over every h the
     line hands it, by the model's own timing. */
  var IPA_VOWEL = { 'a':'a', 'ā':'a', 'ă':'a', 'â':'a', 'e':'e', 'ē':'e', 'ĕ':'e', 'ê':'e',
                    'i':'i', 'ī':'i', 'î':'i', 'o':'o', 'ō':'o', 'ŏ':'o', 'ô':'o', 'u':'u', 'ū':'u', 'û':'u' };
  var IPA_PAIR = { sh:'ʃ', ts:'ts', ch:'χ', kh:'χ' };
  var IPA_CONS = { b:'b', d:'d', f:'f', g:'ɡ', h:'h', k:'k', l:'l', m:'m', n:'n', p:'p', s:'s', t:'t', v:'v', z:'z',
                   y:'j', r:'ʁ', q:'k', 'ʾ':'ʔ', 'ʿ':'ʔ',
                   '\u01F0':'dʒ', '\u017E':'ʒ', '\u010D':'tʃ',   /* ג׳ ז׳ צ׳ of a modern name: John, Jaques, Charles (translit.js _tlGeresh) */
                   'ĭ':'j' };   /* the yod of a tsere-yod: e/lo/HEI is ʔelohhˈej (translit.js says whose word) */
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
  /* the Name: the prefix as the engine reads it (unstressed), then Adonai or Elohim */
  var NAME = /^([בכלמוהש][֑-ׇ]*)?י[֑-ׇ]*ה[֑-ׇ]*ו([֑-ׇ]*)ה[֑-ׇ]*$/;
  function nameIPA(part) {
    var m = NAME.exec(part);
    if (!m) return null;
    var pre = m[1] ? window.SWTranslit.syllables(m[1]).map(function (p) { return partIPA(p, true); }).join('') : '';
    return pre + (/ִ/.test(m[2] || '') ? 'ʔelohhˈim' : 'ʔadonˈaj');
  }
  /* A HE THAT DOES NOT STAND BETWEEN TWO VOWELS IS ASPIRATED, hʰ. Michael's
     /h/ is a breath of ~40 ms that the ear loses unless a vowel carries it on
     each side: הוֹרוּנִי was "oruni", יִהְיוּ "yiyu", וַיְהִי "vayi" (the user,
     2026-10-25). Five renderings of the same phrases went to his ear each
     time; for the word-initial he he took "h with aspiration hʰ", and for the
     he against a consonant "yihyu 2 aspirated hʰ". A final he with mappiq
     (אֱלוֹהַּ e/LO/ah), which the old table dropped, is the same case.
     A HE BETWEEN TWO VOWELS IS WRITTEN TWICE, hh. After the stressed vowel the
     model dropped it as Israeli speech does — תֹהוּ was "tow" while תְהוֹם,
     whose he opens the stressed syllable, was right. The user chose "tohu 3
     between vowels doubled hh" (with אֱלֹהִים and יְהוּדָה in the samples).
     A YOD THAT CLOSES ITS SYLLABLE AFTER a IS THE DIPHTHONG aɪ: לַיְלָה played
     "lala", the glide lost before the next consonant; of five renderings the
     user chose "layla 5 diphthong aɪ". A yod that opens the next syllable
     (בַּיִת bˈajit) is untouched, as is a word-final one (שַׁדַּי). */
  function said(p) {
    p = p.replace(/(^|[^aeiouˈ])h(?!ʰ)/g, '$1hʰ').replace(/h(?=$|[^aeiouˈʰ ])/g, 'hʰ');
    p = p.replace(/([aeiou])h(?=ˈ?[aeiou])/g, '$1hh');
    return p.replace(/aj(?=[^aeiouˈʰ ])/g, 'aɪ');
  }
  var IPA_MEMO = {};
  /* the IPA of one token of the page (its data-h): '' for anything unsaid.
     `at` is the token's data-wid: a word is stressed where its own accent
     falls in THAT verse where the Masoretes say so (translit.js occurrence():
     קָרָא is ka-RA, and KA-ra before לָיְלָה), so such a word is remembered by
     where it stands and every other by its form, as before. A number written in
     bare letters (כב) is a number only as a word of the text, so it is
     remembered apart from the same letters without a place. `old`: as the line
     read it before 2026-12-25 (saidThen, below). */
  function ipaOf(h, at, old) {
    var memo = h, occ = at && window.SWTranslit && SWTranslit.occurrence && SWTranslit.occurrence(at);
    if (occ) memo = h + '\n' + at;
    else if (at && !old && window.SWTranslit && SWTranslit.isNumber && SWTranslit.isNumber(h)) memo = h + '\n#';
    else at = null;
    h = old ? memo + '\n~' : memo;
    if (IPA_MEMO[h] !== undefined) return IPA_MEMO[h];
    var w = h.split('\n')[0] || '';
    /* read_aloud's own treatment: an unpointed (ketiv) is silent, a qere's
       brackets are not said, accents and sof pasuq are not letters */
    if (ketiv(w)) return (IPA_MEMO[h] = '');
    if (w.indexOf('(') >= 0) w = readForm(w);
    w = w.replace(/[\[\]()]/g, '').normalize('NFC').replace(/[֑-ֽ֯׀׃]/g, '').replace(/\s+/g, ' ').trim();
    if (!/[א-ת]/.test(w) || !window.SWTranslit) return (IPA_MEMO[h] = '');
    var out = '';
    w.split(' ').forEach(function (word, wi) {
      var pieces = word.split('־'), parts = window.SWTranslit.syllables(word, at, old), s = '', k, pk = 0;
      for (k = 0; k < parts.length; k++) {
        var p = nameIPA(pieces[pk] || '') || partIPA(parts[k]);
        /* A ONE-SYLLABLE WORD BOUND BY A MAQQEF RUNS ON FROM THE WORD BEFORE
           IT. וַיִּתֶּן־לִי as two words: the לִי made a syllable of its own in
           one run out of six ("can barely hear the li", 2026-10-25); of six
           renderings the user chose the chain as one word, both stresses
           kept, "vajitˈenlˈi". Longer words keep the space: RU-ach ha-KO-desh. */
        if (k > 0) s += (parts[k - 1].after === '־' && p.replace(/[^aeiou]/g, '').length === 1) ? '' : ' ';
        s += p;
        if (parts[k].after === '־' || parts[k].after === ' ') pk++;
      }
      out += (wi ? ' ' : '') + s;
    });
    return (IPA_MEMO[h] = said(out.replace(/\s+/g, ' ').trim()));
  }

  /* A RECORDING MADE BEFORE A MODERN NAME WAS READ AS PEOPLE SAY IT (2026-12-25) IS STILL THE WORD ON THE PAGE. Beside
     each word it keeps the sound the line had that day ("gon" for ג׳וֹן, "semit" for סְמִית), and the letters have not
     changed since: it was the letters that were read aloud. So a word answers to its sound now or to its sound then. */
  function saidThen(h, at, p) { return p === ipaOf(h, at) || p === ipaOf(h, at, true); }

  /* the model, once;  while it downloads */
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

  /* SPEED. The chip's steps are the device voice's (0.3 tuned by ear as the
     reading pace); Michael's own pace at length 1.0 is ordinary speech, so
     the default reads well slower than that and each step quickens it, more
     gently than the device's scale does. The pace the user approved
     (2026-10-23, "perfect") was 1.4 with the model's random timing on;
     without it (voice_worker.js NOISE_W) the same chapter runs 15% shorter,
     so 1.65 is that same pace. */
  function neuralLength(rate) { return 1.65 * Math.sqrt(0.3 / RATE) / (rate || 1); }

  /* BUT THE MODEL IS NEVER ASKED TO SPEAK THAT SLOWLY. Told to stretch its
     own sounds past about 1.1 it smears them — the ה went wrong (user,
     2026-10-23: "it still has issues with the h sound", "ה"). So it speaks
     at 1.1 at most, where every sound is its own, and voice_worker.js slows
     the audio afterwards without changing its pitch (heard and chosen: "3
     is good too"). The pace is the same; only who does the slowing moved. */
  var MODEL_LENGTH = 1.1;

  /* the rate factor a phrase is spoken at — step()'s own rule, for asking ahead */
  function phraseRate(g, i) {
    var last = (i === state.list.length - 1) || g.stop;
    return g.ask ? RATE_ASK : g.cmd ? RATE_CMD : last ? RATE_END : 1;
  }

  /* A PHRASE'S SOUND IS ASKED FOR ONCE and kept on the phrase, so the next
     one can be made while this one is heard. Its own punctuation shapes its
     cadence: a full stop falls, a comma holds, a question rises. */
  /* A WORD OPENING ON א OR ע KEEPS ITS FIRST VOWEL. Inside a phrase the
     voice runs the word before into it and swallows an unstressed vowel
     there: אָכֵן עָשִׂיתִי came out "akhen siti" (user, 2026-10-23: "its
     asiti not siti"). Written long, it is said; heard and chosen over a
     doubled catch in the throat ("3 and 4 are best", 4 being a breath after
     אָכֵן, which would change the phrasing). Only a FULL vowel: a hataf
     (אֲשֶׁר, אֱלֹהִים) is short by its nature and stays short. A stressed
     first vowel (ʔˈal) is never swallowed and is left alone, and so is the
     phrase's first word, which nothing runs into. */
  var OPENS_FULL = /^[אע][֑-ֽ֯]*[ִ-ׇֻ]/;
  function openVowel(w) {
    if (!OPENS_FULL.test(w.el.getAttribute('data-h') || '')) return w.p;
    return w.p.replace(/^ʔ([aeiou])/, 'ʔ$1$1');
  }

  /* the words of a phrase that have a sound, and the IPA Michael is given */
  function voiceText(g, ask) {
    var words = [];
    for (var i = 0; i < g.length; i++) {
      var p = ipaOf(g[i].getAttribute('data-h') || '', g[i].getAttribute('data-wid'));
      if (p) words.push({ el: g[i], p: p, mark: (g.marks && g.marks[i]) || '' });
    }
    /* a joined phrase keeps its seam as punctuation: the voice breathes there */
    /* a verse ENDS: its last phrase falls, whatever weight its break had */
    var text = words.map(function (w, k) { return (k ? openVowel(w) : w.p) + w.mark; }).join(' ') +
               (ask ? '?' : (g.stop || g.verseEnd) ? '.' : ',');
    return { words: words, text: text };
  }

  function neuralAudio(g, rate, ask) {
    var vt = voiceText(g, ask), words = vt.words, text = vt.text;
    var pace = neuralLength(rate), length = Math.min(pace, MODEL_LENGTH), stretch = pace / length;
    var key = text + '|' + pace.toFixed(3);
    if (g._voice && g._voice.key === key) return g._voice;
    /* as the voice was trained (piper_onnx): ^ _ then each sound and a _, then $;
       the symbols go beside the ids so the worker can find each he (breathe) */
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

  /* speakPhrase's twin: resolves when the phrase has been heard */
  function speakPhraseNeural(g, token, rate, ask, tailMs) {
    var v = neuralAudio(g, rate, ask);
    return v.promise.then(function (m) {
      if (!m || token !== state.token) return;
      return playPhrase(m.pcm, m.rate, v.words, token, tailMs);
    }, function () { /* a phrase that will not synthesise is skipped, not fatal */ });
  }

  function stopNeural() {
    if (N.el) { try { N.el.pause(); } catch (e) {} }
    if (N.cut) N.cut();
  }

  /* PLAY IT, AND MARK EACH WORD AS IT IS SAID. The model gives no word
     timings, so they are its phonemes': a word's share of the phrase is its
     share of the sounds, laid over the voiced part once the silence the
     model leaves at either end is trimmed. */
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
      /* a seam inside a joined phrase is a breath: about four sounds long */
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

  /* ONE CLIP ON THE ONE ELEMENT, its words marked as their moments pass:
     `els` the word units, `at` the second each begins in the clip. Michael's
     phrases and the recorded ones both come through here, so holding,
     skipping and stopping are the same act for both. `speed` is the element's
     own (1 for Michael, whose pace is made in the model). */
  function playClip(url, els, at, token, speed) {
    return new Promise(function (resolve) {
      var el = speaker();
      var next = 0, done = false;
      function follow() {
        var t = el.currentTime;
        while (next < els.length && t >= at[next]) { mark(els[next]); next++; }
      }
      /* the one way out, whether it ended, was stopped or skipped (stopNeural
         calls it), or would not play: the reading must never hang on it */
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
      el.ontimeupdate = follow;          /* fires with the page hidden, where frames do not */
      el.src = url;
      /* a new source puts the element back to its default rate: say both */
      try { el.defaultPlaybackRate = speed; el.playbackRate = speed; } catch (e) {}
      /* slowed or hurried, the voice keeps its own pitch (the default, said, for the engines that ask) */
      try { el.preservesPitch = true; el.webkitPreservesPitch = true; } catch (e) {}
      if (!state.paused) start();
      function start() {
        var p = el.play();
        if (p && p.catch) p.catch(function () {
          /* refused (no tap ever reached it): the device voice reads on */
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

  /* ---- THE RECORDED VOICE -----------------------------------------------
     (User, 2026-11-14, of the samples: "i like it lets do it"; "lets make
     this site wide".) A larger Hebrew voice than Michael reads the same line
     (tools/voice/kokoro_he.py says which and under what licence), but it is
     seven times heavier and no phone could run it, so its reading is made
     ahead of time, a chapter to a file, by tools/voice/render.py from this
     page's own plan (voicePlan below). What plays here is that file.

     NOT A SECOND PLAYER. The reading is still step(): a phrase, its words
     marked, a pause, the next; it can be held, skipped, started at a verse
     and it turns the page. A recorded phrase is only another source for the
     clip: the chapter's MP3 is fetched once, whole (a megabyte or three), and
     a phrase is a run of its frames handed to the same element. The file is
     written to be cut that way: constant bit rate, no bit reservoir, nothing
     in it but frames, so frames f0..f1 are a playable clip by themselves.
     The pause after the phrase is in the clip, as Michael's is (a hidden
     page's timers cannot keep it): so many copies of a silent frame, taken
     from the silence the file ends on.

     A RECORDING THAT IS NO LONGER WHAT THE PAGE WOULD SAY IS NOT PLAYED. The
     manifest keeps, for every word, the IPA it was recorded from. If the
     Hebrew, a gloss, the stress or a rule here has changed since, some
     phrase's words will not match, and the chapter is read by the live voice
     until it is recorded again: one voice to a chapter, never a patchwork.

     WHERE THE FILES ARE. Not in the site's repository (118 hours of them).
     REC_HOME names a base URL per volume, each a repository of its own that
     GitHub Pages serves (LookoutLambe/sw-audio-<vol>, pushed from the folder
     tools/voice/render.py wrote; the Old Testament is two of them, recHome
     below); a volume with none has no recordings and
     reads as before, which is also what happens to a chapter whose files are
     missing or do not answer within six seconds.
     NOT IN A SOLD APP, and not yet inside the two apps' shells: the same
     gate as Michael (neuralCapable), for the same licence.

     THE READING STARTS WHEN ITS FIRST SECONDS ARE IN, NOT THE FILE. A long
     chapter is six megabytes, and to wait for all of it would be to wait on a
     slow line for something a phrase needs twenty kilobytes of. So the file
     is read as it arrives (recLoad) and a phrase is played as soon as its own
     frames are there (speakPhraseRecorded waits for them). If the line drops
     with the chapter half heard, the live voice takes the reading up at that
     phrase (step). */
  var REC_HOME = { bom: 'https://lookoutlambe.github.io/sw-audio-bom/',
                   pgp: 'https://lookoutlambe.github.io/sw-audio-pgp/',
                   dc: 'https://lookoutlambe.github.io/sw-audio-dc/',
                   nt: 'https://lookoutlambe.github.io/sw-audio-nt/',
                   ot: 'https://lookoutlambe.github.io/sw-audio-ot/',      /* Genesis to 2 Kings */
                   ot2: 'https://lookoutlambe.github.io/sw-audio-ot2/' };  /* Isaiah to 2 Chronicles (recHome) */
  /* WHICH VOLUMES PLAY THEIR RECORDING. The Book of Mormon, since 2026-12-17: the whole book read again, with the
     finished text, in a new voice (the user: "lets get the full BOM in this"); the same day the Pearl of Great Price
     and the Doctrine and Covenants ("sounds amazing. go"), the New Testament ("NT now") and, of the Old Testament,
     Genesis, Isaiah and Psalms ("psalms", then "sure"). A volume recorded in part names its chapters by their ids (a pattern); Michael reads the rest
     of it (the user, 2026-12-16: "use michaels on all of it"). The whole of it recorded: ot: true, ot2: true. */
  var REC_ON = { bom: true, pgp: true, dc: true, nt: true, ot: /^gen-/, ot2: /^(isa|psa)-/ };
  function recOn(home, id) { var on = REC_ON[home]; return on === true || !!(on && id && on.test(id)); }
  try {                            /* a developer's own copy: localStorage['sw-voice-audio'] = 'http://localhost:8765/' */
    var recDev = localStorage.getItem('sw-voice-audio');
  } catch (e) {}
  var REC = { by: {}, keys: [] };
  /* THE OLD TESTAMENT IS IN TWO. One of those sites holds a gigabyte and the
     Old Testament is a little over it, so its recording is two repositories,
     cut where the page's own order turns from the Former Prophets to the
     Latter: Genesis to 2 Kings are in `ot`, Isaiah to 2 Chronicles in `ot2`.
     Every other volume is one. This is the ONE place that says which chapter
     is where: tools/voice/plan.js asks it (SWReadAloud.audioHome) and files
     each chapter's plan under that name, and the recorder and publish.sh
     take the name from the folder they are given. */
  function recHome(id) {
    var vol = (window.READER && window.READER.vol) || '';
    return vol === 'ot' && id && !/^(gen|exo|lev|num|deu|jos|jdg|1sa|2sa|1ki|2ki)-/.test(id) ? 'ot2' : vol;
  }
  /* where a chapter's files are ('' = it has no recording, and recLoad gives
     the live voice the chapter); with no chapter named, the volume's (is
     there a recording of any of this volume: useRecorded) */
  function recBase(id) {
    var home = recHome(id);
    if (recDev) return recDev + home + '/';
    if (!id && home === 'ot' && !REC_ON.ot && REC_ON.ot2) home = 'ot2';
    return (id ? recOn(home, id) : REC_ON[home]) ? REC_HOME[home] || '' : '';
  }
  function useRecorded() {
    /* THE IPHONE APP PLAYS THEM TOO (the user, 2026-11-27, of Eilai's Book of Mormon: "will go into the apple
       app right?" ... "its not a copy to the site its an app by itself so it needs to take these"). Its pages
       are files, and the recordings come from the same host as the website's (its answers carry
       Access-Control-Allow-Origin: *), so a file page may fetch them; without a connection the reading falls
       to Michael phrase by phrase, as on the site. Not in a sold app: recordCapable() says so. The Android
       app plays them too, and falls to the device's voice instead of Michael (recordCapable). */
    return VOICE === 'michael' && !!recBase() && recordCapable();
  }
  function recForget(key) {
    var e = REC.by[key];
    if (!e) return;
    delete REC.by[key];
    REC.keys = REC.keys.filter(function (k) { return k !== key; });
    if (e.stop) { try { e.stop.abort(); } catch (x) {} }
  }
  /* A FRAME OF SILENCE, for the pause after a phrase: one from the third of a
     second laid after the chapter's first sentence (render.py BETWEEN), which
     is in hand almost as soon as the first phrase is. -> its frame number.
     The file also ends on that silence, for a chapter that is one sentence. */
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
  /* where everything is in a chapter's recording (render.py says what is in
     it), or null if it is not one this player knows how to read */
  function recManifest(base, id, opt) {
    return fetch(base + id + '.json', opt || {}).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (man) {
      return man && man.v === 1 && man.fb && man.frames >= 8 && man.verses ? man : null;
    });
  }
  /* the chapter's recording, or null:
     { man, bytes, got, lost, silentAt, waiting }, where `got` is how many of
     its bytes have arrived so far and `lost` that the rest never will */
  function recLoad(panel) {
    var id = String((panel && panel.id) || '').replace(/^panel-/, ''), base = recBase(id);
    if (!id || !base) return Promise.resolve(null);
    var key = base + id, e = REC.by[key];
    if (!e) {
      /* two chapters are kept, the one being read and the one before it:
         a book read through in a sitting would otherwise hold all of itself */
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
        if (REC.by[key] === e) recForget(key);      /* asked for again at the next Listen */
        return null;
      });
      e.stop = stop;
      REC.keys.push(key);
    }
    /* the reading is never held up for it */
    return Promise.race([e, new Promise(function (res) { setTimeout(function () { res(null); }, 6000); })]);
  }
  /* THE RECORDING'S CUTS STAND. A phrase too long for one breath is cut where the English under the words allows
     it (phrases, BINDS), so a better English word can move a cut. The words and their sounds are the same, and the
     recording, cut as the page stood that day, is still right (2026-12-25: eight chapters of the New Testament had
     fallen to the live voice so). Where the page ends a phrase and the recording does not, the phrase stays with
     the one after it: the recording holds the two as one. Whether the words are the same, recCovers asks. */
  function asRecorded(rec, list) {
    var out = [];
    list.forEach(function (g) {
      var prev = out[out.length - 1];
      if (prev && verseOf(prev) === verseOf(g) && !endsInRecording(rec.man.verses, prev)) out[out.length - 1] = joined(prev, g);
      else out.push(g);
    });
    return out;
  }
  /* does one of the recording's phrases end on this phrase's last recorded word? (true where the verse is not in it) */
  function endsInRecording(verses, g) {
    for (var i = g.length - 1; i >= 0; i--) {
      var wid = g[i].getAttribute('data-wid') || '', cut = wid.lastIndexOf('|'), rows = verses[wid.slice(0, cut)] || [], n = +wid.slice(cut + 1);
      for (var r = 0; r < rows.length; r++) {
        for (var k = 0; k < rows[r].w.length; k++) if (rows[r].w[k][0] === n) return k === rows[r].w.length - 1;
      }
    }
    return true;
  }
  /* Is every phrase of the chapter in the recording, word for word as the
     page would say it now? Sets each phrase's frames and its words' moments
     (g._rec); false if any phrase is not there. */
  function recCovers(rec, list) {
    var m = rec.man, perFrame = m.spf / m.sr, push = m.delay / m.sr;
    for (var i = 0; i < list.length; i++) {
      /* a number written in one bare letter (א, "1st") had no sound until 2026-12-25, so a recording made before has no
         place for it: it is passed over here, and heard, for it was read aloud with the rest */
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
      /* a frame of run-in before it and one of run-out after: a frame decodes
         leaning on its neighbour, and the cuts fall in silence */
      var f0 = Math.max(0, Math.floor((a + push) / perFrame) - 1), f1 = Math.min(m.frames, Math.ceil((b + push) / perFrame) + 1);
      g._rec = { f0: f0, f1: f1, els: words.map(function (x) { return x.el; }),
                 at: at.map(function (t) { return Math.max(0, t + push - f0 * perFrame); }) };
    }
    return true;
  }
  /* speakPhraseNeural's twin for a recorded phrase. Resolves 'lost' if the
     file stopped arriving before this phrase did: step() then gives the
     reading to the live voice from here. */
  function speakPhraseRecorded(rec, g, token, tailMs) {
    var r = g._rec, m = rec.man;
    if (!r) return Promise.resolve();
    /* the phrase's own frames, and the frame of silence its pause is made of */
    var need = Math.max(r.f1, rec.silentAt + 2) * m.fb;
    return new Promise(function (resolve) {
      var queued = false, timer = 0;
      /* waits on the file, and looks up four times a second besides: a skip
         or a stop that lands while the line is stalled is not left waiting */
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
      /* EVERY RECORDING: 75% AT 0.3, ITS OWN NORMAL PACE AT 0.5. The user, 2026-11-27, of Eilai: "this 0.3 speed
         sounds normal not slower", then "0.3 should be at 75%"; 2026-11-28, when the chapters converted to her
         voice played at full pace at 0.3: "0.3 is supposed to be 75% remember?", and ".5 should be normal voice".
         One power law through both points, (RATE / 0.5) ^ (ln 0.75 / ln 0.6): 0.75, 0.88, 1.00, 1.11, 1.26 across
         the five settings. The browser keeps the pitch when it slows a clip. */
      var speed = Math.pow(RATE / 0.5, Math.log(0.75) / Math.log(0.6));
      var parts = [rec.bytes.subarray(r.f0 * m.fb, r.f1 * m.fb)];
      var k = rec.silentAt, quiet = rec.bytes.subarray(k * m.fb, (k + 1) * m.fb), after = rec.bytes.subarray((k + 1) * m.fb, (k + 2) * m.fb);
      /* silence is the same frame over and over: two alike are it. If these
         are not, the phrase is played without its pause sooner than with a
         frame of sound repeated through it */
      var same = true;
      for (var j = 4; j < m.fb; j++) if (quiet[j] !== after[j]) { same = false; break; }
      if (same) for (var q = Math.round((tailMs || 0) / 1000 * speed * m.sr / m.spf); q > 0; q--) parts.push(quiet);
      return playClip(URL.createObjectURL(new Blob(parts, { type: 'audio/mpeg' })), r.els, r.at, token, speed);
    }
  }

  function wordsOf(verse) {
    return Array.prototype.slice.call(verse.querySelectorAll('.word-unit'));
  }

  /* THE CHAPTER ON SCREEN. All 250 panels are in the document at once and the
     reader shows one; .active is set on some pages and not on others, so the
     test that holds everywhere is which one is actually RENDERED. offsetParent
     is null for anything inside a display:none subtree, which is exactly the
     249 that are put away. */
  function activePanel() {
    var a = document.querySelector('.chapter-panel.active');
    if (a) return a;
    var ps = document.querySelectorAll('.chapter-panel');
    for (var i = 0; i < ps.length; i++) if (ps[i].offsetParent !== null) return ps[i];
    return null;
  }

  /** repaint a chapter's own button without touching playback state */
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
      /* the chapter's recording is asked for in readPanel; Michael is only
         sent for if it has none, so a recorded chapter starts at once and
         never downloads him */
      unlockSpeaker();                 /* inside the tap, every time */
      readPanel(panel, token);
      return;
    }
    if (useNeural()) {
      /* INSIDE THE TAP: a browser only lets audio start from a gesture, and
         the voice may take a while to arrive the first time (63.5 MB, once). */
      unlockSpeaker();                 /* inside the tap, every time */
      var label = state.btn && state.btn.querySelector('.ra-label');
      neuralReady(function (f) {
        if (label && token === state.token) label.textContent = T('Loading voice {0}%', Math.round(f * 100));
      }).then(function () {
        if (token !== state.token) return;
        setButton(true);
        readPanel(panel, token);
      }, function () {
        /* no voice: say so once in the console and read with the device's */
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

  /* READING DOES NOT STOP AT THE CHAPTER LINE. A reader who starts 1 Nephi 1
     wants 1 Nephi, not one chapter of it — the book runs on, and so should the
     voice. At the last verse the reader turns the page itself, by the same
     goNext() the arrow uses, and picks up at verse one of the next chapter.
     The chapter has to be WAITED FOR: verses arrive lazily, a book at a time,
     so the panel can be on screen and empty for a second. And goNext() does
     nothing at all at the end of the volume, which is how the reading knows
     to stop — the chapter never changes, and the wait gives up. */
  /* THE CHAPTER IS ONE LIST OF PHRASES, NOT A LIST PER VERSE.
     Skipping ten seconds means moving some number of phrases, and a phrase
     index that resets at every verse cannot be moved backwards across a verse
     boundary without unwinding the recursion that built it. Flattening the
     chapter once, up front, makes a seek a single assignment. A chapter is a
     few hundred phrases — Alma 32 is 258 — so this costs nothing. */
  /* MICHAEL IS NEVER GIVEN ONE WORD ALONE. Said by itself, a one-word
     phrase comes out wrong: 1 Nephi 1:4 breaks לֵאמֹר | שׁוּבוּ | פֶּן־תֶּחֱרַב,
     and the lone שׁוּבוּ stuttered ("shuvuvuvuvu", then at the "sh") at every
     pace and with or without its stress mark — measured, and heard by the
     user. Joined to the phrase after it, said in one breath with the comma
     kept as the voice's own pause, it is clean (user, 2026-10-23: "b").

     So for this voice a phrase of one word, or of fewer than eight sounds,
     is said with the next phrase of the same verse — or, if it ends the
     verse, with the one before it. `marks` keeps the seam (word index ->
     ',' '.' '?') so neuralAudio can write it into the text. The device
     voice reads the phrases as they are. */
  function tooShort(g) {      /* counted in the sounds of the recordings, so that the phrases stay theirs (saidThen) */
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
    var end = a.length - 1;   /* the seam goes on a SPOKEN word */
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

  /* ONE VERSE'S PHRASES as the reading speaks them: the break table's
     phrases, a question split off and made to rise, the commands marked, the
     verse's end marked. readPanel builds the chapter from these, and
     SWReadAloud.voicePlan hands them to tools (the reel maker), so nothing
     outside this file ever re-derives the rules. */
  function planVerse(verse) {
    var key = verse.getAttribute('data-verse-key');
    var gs = phrases(wordsOf(verse), key);
    /* A QUESTION ASKED INSIDE A PHRASE. "And he said unto me: What
       desirest thou?" is ONE phrase — 1 Nephi 11:10 is the whole verse,
       וַיֹּאמֶר אֵלַי מַה־תַּחְפֹּץ, with no break in it at all — so the rise
       landed on the lot and "and he said unto me" was asked as a question
       too (translator). The interrogative was always found; what was wrong
       is that the rise is applied per PHRASE and the phrase was the verse.

       There is no seam there to have carried: measured on the Tanakh, the
       Masoretes break after "said unto X", in front of the speech, 41.9%
       of the time against a 26.2% baseline everywhere. Real, and a long
       way from a rule — which is why the break table is right not to force
       one, and why this splits for the VOICE only.

       So split the phrase at the interrogative. Only what follows rises,
       and the head takes a comma-length gap rather than a stop, because a
       seam the accents mark two times in five is light, not final. */
    for (var q = 0; q < gs.length; q++) {
      for (var w = 1; w < gs[q].length; w++) {
        if (!opensQuestion(gs[q][w])) continue;
        var tail = gs[q].slice(w);
        tail.gap = gs[q].gap; tail.stop = gs[q].stop;
        var head = gs[q].slice(0, w);
        head.gap = COMMA_GAP; head.stop = false;
        gs.splice(q, 1, head, tail);
        q++;                       /* the tail is already the question */
        break;
      }
    }
    /* A question RISES WHERE IT ENDS, not where it starts — so from the
       phrase holding the interrogative he, walk on to the end of that
       clause and put the rise there. */
    for (var q = 0; q < gs.length; q++) {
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

  /* every phrase of the chapter, in order; null for a panel with no verses */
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
  /* IS THIS CHAPTER'S RECORDING STILL WHAT THE PAGE WOULD SAY? For
     tools/voice/check.js, which asks it of every chapter after the text or a
     rule here has changed and so knows which to record again. The same two
     calls readPanel makes. -> 'ok', 'stale' (recorded, but not these words
     any more) or 'none' (no recording there). */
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
  /* No recording of this chapter (or it stopped arriving): Michael reads on
     from state.at, and may have to arrive first. */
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

  /* HOW LONG A PHRASE TAKES IS MEASURED, NOT ASSUMED. The rate is a
     multiplier of the browser's own default, which differs by browser and by
     voice, so a table of seconds-per-word would be wrong everywhere but here.
     Each phrase times itself and feeds a running average, and ten seconds is
     however many phrases that average says it is. */
  var wps = 2.2;                       /* words per second, until measured */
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
    /* a gap of 0 is a real value (the article seam), not an unset one */
    var pauseAfter = typeof g.gap === 'number' ? g.gap : PHRASE_GAP;
    var rec = state.rec, neural = rec || useNeural();
    /* EVERY RECORDING is played from here to the end of the verse as ONE clip, its words lit as they come, and
       the pause is laid after the verse only; inside the verse the pauses are the ones in the file. Played a
       phrase at a time it stuttered at every seam and stopped where the speaker had not (the user, 2026-11-27:
       "youre doing snaps and its stopping it needs to be smoother"; "it has some type of stutter it isnt
       good"). It had been done for flowing recordings only (manifest `flow`, render_eleven.py), and the
       chapters converted to Eilai's voice still stuttered (2026-11-28: "its still studdering after you did the
       clone"): one rule for all. */
    var run = rec ? flowRun(state.at) : null;
    if (run) pauseAfter = run.gap;
    var said = rec ? speakPhraseRecorded(rec, run ? run.g : g, token, pauseAfter)
             : neural ? speakPhraseNeural(g, token, rate, g.ask, pauseAfter)   /* the pause is in the clip */
                      : speakPhrase(g, token, pitch, rate, g.ask);
    if (neural && !rec) prefetchNeural(state.at + 1);   /* made while this one is heard */
    said.then(function (how) {
      if (token !== state.token) return;
      /* the recording stopped arriving: the same phrase again, in the live voice */
      if (how === 'lost' && state.seek === null) { liveVoice(token); return; }
      var secs = (Date.now() - t0) / 1000;
      if (secs > 0.25 && g.length) {     /* a cancelled phrase teaches nothing */
        wps = wps * 0.8 + (g.length / secs) * 0.2;
      }
      if (state.seek !== null) {         /* a skip landed while this was speaking */
        state.at = state.seek; state.seek = null; state.inSentence = 0;
        step(token); return;
      }
      state.at = run ? run.last + 1 : state.at + 1;
      gap(neural ? 0 : pauseAfter, token).then(function () { step(token); });
    });
  }

  /* the phrases from `at` to the end of their verse, as one: { g: a phrase whose _rec is all of them, last: the
     index of the last, gap: its pause }. A phrase not in the recording ends the run (it is not played). */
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

  /** move roughly `secs` seconds through the reading, in whole phrases */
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
    /* cancel resolves the phrase in flight, and its handler takes the seek */
    try { speechSynthesis.resume(); speechSynthesis.cancel(); } catch (e) {}
    stopNeural();                      /* it resolves the phrase, which takes the seek */
  }

  /* THREE SECONDS AT A BOOK BOUNDARY (translator's ruling 2026-09-10).
     Inside a book a chapter runs into the next one on the ordinary phrase
     gap, which is right — the narrative carries straight on. The end of a
     BOOK is a different kind of stop and the reading should say so, or
     Moroni's last verse runs into the title page of the next thing with no
     more pause than a comma.

     The book is the chapter id with its chapter number taken off, which is
     how nav_engine names them: 1ne-ch22 -> 1ne, gen-ch50 -> gen. In the
     Doctrine and Covenants every SECTION is its own book in that model, all
     138 of them, so the pause falls between sections there — which is what
     they are, separate revelations rather than chapters of one narrative. */
  var BOOK_GAP = 3000;
  function bookOf(id) { return String(id || '').replace(/-ch\d+$/, ''); }

  function advance(from, token) {
    if (token !== state.token) return;
    if (typeof window.goNext !== 'function') { stop(); return; }
    var wasId = window.currentChapterId, wasBook = bookOf(wasId);
    paintBtn(from.querySelector('.ra-btn'), false);
    /* THE NEXT CHAPTER IS THE ONE AFTER THE CHAPTER BEING READ, not after the one on screen.
       followChapter() moves the reading to whatever the reader turns to, so by the time a chapter
       ends here the two are the same; if they are not (a turn this very moment), read the one on
       screen rather than step past it (2026-12-18: Psalms 2 was read on after a jump to Psalms 3,
       then the reading went to Psalms 4 and Psalms 3 was never heard). */
    if (from && from.id && wasId && from.id !== 'panel-' + wasId) { followChapter(true); return; }
    state.advancing = true;
    window.goNext();
    var t0 = Date.now();
    (function wait() {
      if (token !== state.token) return;
      var moved = window.currentChapterId !== wasId;
      if (!moved && Date.now() - t0 > 1500) { stop(); return; }   /* end of the volume */
      var p = activePanel();
      if (moved && p && p !== from && p.querySelector('.verse[data-verse-key]')) {
        state.btn = p.querySelector('.ra-btn') || state.btn;
        paintBtn(state.btn, true);
        if (bookOf(window.currentChapterId) !== wasBook) {
          /* gap() honours Pause and the stop token, so the three seconds can
             be interrupted like any other silence in the reading. */
          gap(BOOK_GAP, token).then(function () { readPanel(p, token); });
        } else {
          readPanel(p, token);
        }
        return;
      }
      if (Date.now() - t0 > 20000) { stop(); return; }            /* it never came */
      setTimeout(wait, 180);
    })();
  }

  function stop() {
    state.token++;
    state.advancing = false;
    clearTimeout(chapterTimer);
    /* A PAUSED SYNTHESISER CAN IGNORE cancel() — the queue is suspended, so
       the utterance sits there and starts speaking again the next time
       anything resumes it. Let it go first, then cancel. */
    try { speechSynthesis.resume(); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {}
    stopNeural();
    state.paused = false;
    setPauseLabel();
    clearMarks();
    setButton(false);
  }

  /* THE READING FOLLOWS THE PAGE (his word 2026-12-18, "fix it", on the review's first finding).
     Turning to another chapter while the voice reads, by the arrows, the picker, a search or a link,
     used to leave the voice reading the old chapter off screen; at its end the reading stepped on
     from the chapter on screen, so the one turned to was skipped. Now a turn moves the reading:
     the voice stops where it is and starts the chapter on screen at its first verse, as a music
     player starts the track picked. Paused, the reading is let go instead (a reader who paused and
     then turned the page is reading, not listening). The page's own turn at a chapter's end
     (advance) is not a reader's turn, and is left to finish its own way.
     Watched rather than hooked: there are two navTo()s (reader_core.js and bom.html's own), and
     currentChapterId, which both set, is the one thing every way of turning shares. */
  var chapterTimer = 0;
  function watchChapter() {
    clearTimeout(chapterTimer);
    if (!state.on) return;
    chapterTimer = setTimeout(function () {
      if (!state.on) return;
      var id = window.currentChapterId;
      if (id === undefined) return;      /* a page that does not say which chapter it shows: nothing to follow */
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
    state.advancing = true;            /* the watcher leaves the wait below alone */
    if (state.panel) paintBtn(state.panel.querySelector('.ra-btn'), false);
    var t0 = Date.now();
    (function wait() {
      if (token !== state.token) return;
      if (window.currentChapterId !== id) { followChapter(fromEnd); return; }   /* turned again */
      var p = document.getElementById('panel-' + id);
      if (p && p.querySelector('.verse[data-verse-key]')) {
        state.btn = p.querySelector('.ra-btn') || state.btn;
        paintBtn(state.btn, true);
        readPanel(p, token);
        return;
      }
      if (Date.now() - t0 > 20000) { stop(); return; }   /* the chapter never came */
      setTimeout(wait, 180);
    })();
  }
  /* the chapter before or after the one being read, from the player (and the lock screen) */
  function turn(dir) {
    if (dir < 0 ? typeof window.goPrev !== 'function' : typeof window.goNext !== 'function') return;
    if (state.paused) pause(false);
    if (dir < 0) window.goPrev(); else window.goNext();
    if (state.on) followChapter(false);
  }
  /* jump to a share of the chapter, 0..1, in whole phrases (the player's progress line) */
  function seekTo(f) {
    if (!state.on || !state.list.length) return;
    var i = Math.max(0, Math.min(state.list.length - 1, Math.floor(f * state.list.length)));
    state.seek = i;
    state.paused = false; setPauseLabel();
    try { speechSynthesis.resume(); speechSynthesis.cancel(); } catch (e) {}
    stopNeural();
  }

  /* ---- the control ---------------------------------------------------- */

  /** the control bar for one chapter — play button plus the speed chip */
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

    /* cycles, persists, and takes effect on the next clause without
       interrupting the one being spoken */
    var sp = document.createElement('button');
    sp.type = 'button';
    sp.className = 'ra-speed';
    sp.title = T('Reading speed');
    sp.textContent = speedText();
    sp.addEventListener('click', cycleSpeed);
    bar.appendChild(sp);

    /* WHICH VOICE: Michael or the recording, or the device's own. Only where
       one of them can run (the Android app: the recording, where the volume
       has one, whichever voice is chosen now). */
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

  /* THE SPEED AS IT IS HEARD (his word 2026-12-18, "fix it": the button read 0.3× while the voice
     played at three quarters of its own pace). RATE keeps its old values, so a stored choice and every
     rule tuned against it stand; only the label changes, through the same power law the recording
     plays by: 0.3 is 0.75×, 0.5 the voice's normal pace, 1.0 one and a half. */
  function speedOf(r) { return Math.pow(r / 0.5, Math.log(0.75) / Math.log(0.6)); }
  function speedText(r) {
    var x = speedOf(r === undefined ? RATE : r);
    x = Math.round(x * 20) / 20;                       /* to the nearest 0.05 */
    return String(+x.toFixed(2)) + '\u00d7';
  }

  /* The next speed, kept, and shown on every speed control there is: the
     chip above each chapter and the one in the floating bar. */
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
    /* WHOSE VOICE IT IS (2026-12-17). Every recorded volume (REC_ON) is read in one ElevenLabs voice the user chose
       (tools/voice/render_eleven.py). It is not called the translator's own voice: the reading of 2026-12-02 was. */
    el.title = rec ? 'Voice: a recorded reading in an ElevenLabs voice. ' +
                     (neuralCapable() ? 'Michael (Phonikud TTS) reads a chapter that has no recording yet. '
                                      : 'This device’s voice reads a chapter that has no recording yet. ') +
                     'Tap for this device’s voice.'
             : m ? 'Voice: Michael, an open Hebrew voice (Phonikud TTS, non-commercial licence). ' +
                   'Tap for this device’s voice.'
                 : 'Voice: this device’s Hebrew voice. Tap for ' + name + '.';
  }

  function mount() {
    if (!window.speechSynthesis) return;          // no engine: no control
    ensureStyle();
    var heads = document.querySelectorAll('.chapter-heading');
    for (var i = 0; i < heads.length; i++) {
      var head = heads[i];
      var panel = head.closest('.chapter-panel') || head.parentNode;
      var bar = panel.querySelector('.ra-bar') || buildBar(panel);

      /* IT BELONGS AFTER THE CHAPTER SUMMARY AND ABOVE VERSE ONE, and it has
         to be PLACED rather than appended once. A chapter heading is empty
         when this first runs — the summary, its Hebrew and that summary's own
         interlinear flow are all rendered afterwards — so a bar appended to
         the heading ends up ABOVE everything the renderer adds next. Anchor
         it to the first verse instead, and re-anchor whenever the observer
         sees the chapter fill in. The keyed verse is the anchor, so on the
         Book of Mormon it lands below the colophon rather than above it,
         which is also where the reading starts. */
      var first = panel.querySelector('.verse[data-verse-key]') ||
                  panel.querySelector('.verse');
      if (first && first.parentNode) {
        /* A JST excerpt's Compare heading belongs to its first verse: the bar goes above both. */
        var above = first.previousElementSibling;
        var at = (above && above.classList.contains('jst-compare')) ? above : first;
        if (bar.nextElementSibling !== at) at.parentNode.insertBefore(bar, at);
      } else if (!bar.parentNode) {
        head.appendChild(bar);                    // nothing rendered yet
      }
    }
    armFromHash();
  }

  /* A LINK THAT CAME FOR THE VOICE. The crawlable chapter pages (tools/
     build_static_pages.js) are where Google sends people, and they have no
     voice of their own; their "listen" link opens the reader as
     #psa-ch23&listen=1. A browser lets no sound start without a tap, so the
     page cannot play; what it can do is bring the reader to the button and
     make it unmistakable: scrolled into view, with a pulse the first time it
     mounts for this chapter. Once per page load; nothing else of the hash
     changes (reader_surface.js handleHash reads only the chapter and v). */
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

  /* Voices arrive asynchronously on first load; the control is useless
     until they do, so mount and then let the list settle. */
  if (window.speechSynthesis) {
    speechSynthesis.addEventListener('voiceschanged', function () { _voice = null; });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
  /* Chapters render lazily, so re-mount whenever new headings appear. */
  var mo = new MutationObserver(function () { mount(); });
  if (document.body) mo.observe(document.body, { childList: true, subtree: true });

  window.SWReadAloud = { play: play, stop: stop, phrases: phrases,
                         skip: skip, turn: turn, seekTo: seekTo,
                         pause: function (on) { pause(on === undefined ? !state.paused : !!on); },
                         get paused() { return state.paused; },
                         /* where the reading is in its chapter: { at, of } in phrases, and the chapter's id */
                         get progress() { return state.on && state.list.length ? { at: state.at, of: state.list.length } : null; },
                         get chapter() { return state.panel ? String(state.panel.id).replace(/^panel-/, '') : null; }, spoken: spoken, recorded: recorded, audioHome: recHome, ipaOf: ipaOf, saidThen: saidThen,
                         sayJoin: sayJoin, ktivMale: ktivMale,
                         mount: mount, speeds: SPEEDS,
                         setRate: function (r) {
                           RATE = r;
                           try { localStorage.setItem('sw-read-rate', String(r)); } catch (e) {}
                           showSpeed();     /* the phone player's button sets it from outside */
                         },
                         get rate() { return RATE; },
                         speedText: speedText,
                         get voice() { return (useNeural() || useRecorded()) ? 'michael' : 'device'; },
                         /* THE PAGE'S OWN SOUND: the reading plays through the page's <audio> (a recording, or
                            Michael), not the device's speech engine. The Android app asks (WebShell.refreshListen):
                            its web view then holds the audio focus itself and pauses for a call by itself, so the
                            player service must not take the focus back or pause on losing it (ListenService).
                            Not while the device's voice fills in for a chapter with no recording (state.live). */
                         get ownAudio() { return useNeural() || (useRecorded() && !state.live); },
                         /* WHO is reading, by name, for the iPhone app's player bar (it said "Michael" over Eilai's
                            recording, 2026-11-27): the recording's own voice where one is playing or would play,
                            Michael where none covers the chapter, null for the device's voice (the app names that). */
                         get voiceName() {
                           if (!useNeural() && !useRecorded()) return null;
                           var v = state.rec && state.rec.man ? String(state.rec.man.voice || '') : '';
                           if (/5ZuCTWWvxNUUVgzchR0n|^knnvc-v:eilai</.test(v)) return 'Eilai';
                           if (v) return 'Narrator';
                           /* reading with no recording under it: Michael, or on Android the device's voice */
                           if (state.on) return useNeural() ? 'Michael' : null;
                           return useRecorded() ? 'Narrator' : 'Michael';
                         },
                         /* a verse as Michael says it, phrase by phrase: the words (as the
                            page shows them), the text he is given, the pace and the model
                            length, and the pause after. Needs translit.js and the volume's
                            stress table (ipaOf). For tools: the reel maker renders from this. */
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
                         /* 0..1 while the voice downloads the first time, else null —
                            for a player that is not the page's own (the iPhone app's) */
                         get loading() { return typeof N.fraction === 'number' ? N.fraction : null; },
                         get playing() { return state.on; } };
})();
