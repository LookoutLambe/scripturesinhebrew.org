/* THE LANDING'S WAY IN: the page's one large Start/Continue reading button
   (#landing-start; it stood in the title plate until 2026-12-12 and is lower on
   the page now, wherever the page puts it) and
   the one Start/Continue reading link under each book cover. ONE owner for
   both landings (index.html in English, he.html in Hebrew; his word
   2026-12-07: "the same logo the same book decks but in hebrew"). Moved here
   from index.html's own script, word for word, and given the page's language:
   a page whose <html lang> is "he" says it in Hebrew and names the place the
   Hebrew way (SW_UI.ref, app-shell/ui_lang.js: "Alma 32" -> "אלמא ל״ב").
   The English label stays the key that is stored; only what is shown changes.
   Load it after nav_engine.js (NavEngine.resolveLastReadUrl, and the book
   names SW_UI.ref reads). */
(function showVolumeBookmarks() {
  var HE = (document.documentElement.getAttribute('lang') || '').slice(0, 2) === 'he';
  var WORDS = HE
    ? { start: 'התחלת קריאה', cont: 'המשך קריאה', arrow: ' ← ', chapters: 'כל הפרקים' }
    : { start: 'Start reading', cont: 'Continue reading', arrow: ' → ', chapters: 'All chapters' };
  function place(label) {
    if (!HE) return label;
    try { if (window.SW_UI && SW_UI.ref) return SW_UI.ref(label); } catch (e) {}
    return label;
  }
  // Seed from the old single last-read key so pre-feature readers keep their spot
  try {
    var g = JSON.parse(localStorage.getItem('sw-last-read'));
    if (g && g.volume && !localStorage.getItem('sw-last-read-' + g.volume)) {
      localStorage.setItem('sw-last-read-' + g.volume, JSON.stringify(g));
    }
  } catch(e) {}
  // Every card always carries the button; a volume with no saved position
  // yet starts at its opening chapter.
  var GS_START = {
    ot:  { label: 'Genesis 1',   path: 'ot.html#gen-ch1' },
    nt:  { label: 'Matthew 1',   path: 'nt.html#matt-ch1' },
    bom: { label: '1 Nephi 1',   path: 'bom/bom.html#1-nephi-1' },
    dc:  { label: 'D&C 1',       path: 'dc.html#dc1-ch1' },
    pgp: { label: 'Moses 1',     path: 'pgp.html#ms-ch1' },
    jst: { label: 'Genesis 1',   path: 'jst.html#jstgen-ch1' }
  };
  /* The hero's button (design audit, 2026-10-27): where this reader left
     off in any volume, from the one record every reader writes; a first
     visit opens the Book of Mormon at its first chapter. */
  (function heroStart() {
    var a = document.getElementById('landing-start');
    if (!a) return;
    var g = null;
    try { g = JSON.parse(localStorage.getItem('sw-last-read')); } catch(e) {}
    if (!g || !g.path || !g.label) return;
    var url = g.path;
    try { if (window.NavEngine && NavEngine.resolveLastReadUrl) url = NavEngine.resolveLastReadUrl(g) || g.path; } catch(e) {}
    a.href = url;
    a.querySelector('.ls-verb').textContent = WORDS.cont;
    a.querySelector('.ls-ref').textContent = place(g.vlabel || g.label);
  })();
  ['ot','nt','bom','dc','pgp','jst'].forEach(function(k) {
    var data = null;
    try { data = JSON.parse(localStorage.getItem('sw-last-read-' + k)); } catch(e) {}
    var fresh = false;
    if (!data || !data.path || !data.label) { data = GS_START[k]; fresh = true; }
    if (!data) return;
    var card = document.querySelector('.scripture-card[data-vol="' + k + '"]');
    if (!card) return;
    var lab = card.querySelector('.card-label');
    if (!lab) return;
    var a = document.createElement('a');
    a.className = 'card-continue';
    a.href = data.path;
    // A first visit has nothing to continue: the label says what will happen
    // (perception audit, 2026-09-26). It reads "Continue" once there is a
    // remembered place to continue from.
    a.innerHTML = (fresh ? WORDS.start : WORDS.cont) + WORDS.arrow + '<span class="cc-ref"></span>';
    a.querySelector('.cc-ref').textContent = place(data.vlabel || data.label);
    a.addEventListener('click', function(e) { e.stopPropagation(); });
    lab.appendChild(a);
    /* THE COVER OPENS THE BOOK (his ask 2026-12-17: "clicking on the books themselves shouldnt they go directly to
       reading", then "yes somehow we need to keep everything"). The cover goes where its link goes, the place this
       reader left off or the book's first chapter, like a book on a shelf; the volume's title page and chapter list,
       where the cover used to go, keeps a link of its own under it. Without this script the cover still opens that
       page, as the markup says. */
    var cover = card.querySelector('a.card-cover');
    if (cover) {
      var home = cover.getAttribute('href');
      var name = cover.getAttribute('aria-label') || '';
      cover.href = a.href;
      cover.setAttribute('aria-label', name + ': ' + (fresh ? WORDS.start : WORDS.cont) + ' ' + place(data.vlabel || data.label));
      var ch = document.createElement('a');
      ch.className = 'card-continue card-chapters';
      ch.href = home;
      ch.textContent = WORDS.chapters;
      lab.appendChild(ch);
    }
  });
})();
