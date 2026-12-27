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
  try {
    var g = JSON.parse(localStorage.getItem('sw-last-read'));
    if (g && g.volume && !localStorage.getItem('sw-last-read-' + g.volume)) {
      localStorage.setItem('sw-last-read-' + g.volume, JSON.stringify(g));
    }
  } catch(e) {}
  var GS_START = {
    ot:  { label: 'Genesis 1',   path: 'ot.html#gen-ch1' },
    nt:  { label: 'Matthew 1',   path: 'nt.html#matt-ch1' },
    bom: { label: '1 Nephi 1',   path: 'bom/bom.html#1-nephi-1' },
    dc:  { label: 'D&C 1',       path: 'dc.html#dc1-ch1' },
    pgp: { label: 'Moses 1',     path: 'pgp.html#ms-ch1' },
    jst: { label: 'Genesis 1',   path: 'jst.html#jstgen-ch1' }
  };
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
    a.innerHTML = (fresh ? WORDS.start : WORDS.cont) + WORDS.arrow + '<span class="cc-ref"></span>';
    a.querySelector('.cc-ref').textContent = place(data.vlabel || data.label);
    a.addEventListener('click', function(e) { e.stopPropagation(); });
    lab.appendChild(a);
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
      if (name) ch.setAttribute('aria-label', WORDS.chapters + ': ' + name);
      lab.appendChild(ch);
    }
  });
})();
