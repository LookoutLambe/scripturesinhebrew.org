/* paleo.js — the Paleo-Hebrew layer.
   (User, 2026-11-09: "lets make it on the website as a toggle option under
   cantillations so it becomes a fourth layer sitting under the hebrew"; the
   order of the stack: "block characters first line, then paleo-hebrew, then
   transliteration, then english".)

   WHAT IT IS. A switch, off by default, that sets every Hebrew word a second
   time, under its block letters, in the letters Lehi's Jerusalem wrote: the
   consonants alone (the script had no points), the five final forms folded
   into their letters, each of the 22 letters in the Phoenician block, where
   Unicode keeps Paleo-Hebrew. The line is built with the word itself
   (makeWordUnit in reader_surface.js, the one home of the word stack: .hw,
   .pl, .tl, .gl) from data-h, which is never touched; this file only owns
   the switch. Nothing reads the line back: every lookup goes through data-h
   or _hwText as before.

   THE FACE. Noto Sans Phoenician (SIL Open Font License,
   fonts/NotoSansPhoenician-LICENSE.txt), the Phoenician block only; David
   Libre stays behind it for the space and the maqqef. paleo.css carries the
   face and loads only when the layer is first switched on; the line's size,
   ink and place in the stack are reader.css's, with the other tiers.

   THREE WAYS (user, 2026-11-09: "how can we make it an option that its by
   itself so if I wanted to take off the hebrew? or the block characters").
   A row under the cantillation switch, one of three: Block (the page as it
   was), Both (the Paleo line under the block letters), Paleo (the block
   letters themselves set in the Paleo face). "Paleo" does not hide the Hebrew
   line and show the other: highlights, the selection popover, the word card,
   read-aloud and the cantillation layer all live on that line and read its
   text, so the line stays and only its FACE changes, as the cantillation
   layer swaps David Libre for Taamey David. The face is Ktav Ivri
   (tools/build_paleo_font.py): Noto Sans Phoenician's letters at the Hebrew
   code points, every point drawn as nothing, the maqqef as a space. With it
   the cantillation layer goes off, through its own switch: the script had no
   accents, and its face would win the line otherwise.

   WHERE THE SWITCH IS. Under Aa in the reader's header (site_chrome.js),
   beneath the vowel switch (the cantillation switch above it was taken off
   the site on 2026-12-12). Vowel points and transliteration are
   independent of it.

   BLOCK IS ALWAYS THE DEFAULT (user, 2026-11-09: "block should always be the
   default though"). Unlike the other layers, the choice is NOT stored: every
   load of a volume opens in block letters, and Both or Paleo last as long as
   that page is open. (An older local build stored it under sw-paleo; that key
   is cleared on boot so nothing lingers.) */
(function () {
  'use strict';
  var KEY = 'sw-paleo', CSS_V = '1';   /* KEY is only cleared now: see "Block is always the default" above */
  var SELF = document.currentScript && document.currentScript.src;
  var BASE = SELF ? SELF.replace(/[^\/]*$/, '') : '';

  var MODES = ['off', 'both', 'only'];
  var P = window.SWPaleo = { mode: 'off', on: false, set: set, toggle: function () { set(P.mode === 'off' ? 'both' : 'off'); } };

  function sync() {
    document.querySelectorAll('#sw-paleo-row [data-paleo]').forEach(function (b) {
      b.setAttribute('aria-checked', b.getAttribute('data-paleo') === P.mode ? 'true' : 'false');
    });
    var h = document.documentElement.classList;
    h.toggle('sw-paleo', P.mode === 'both');        /* the line under the block letters */
    h.toggle('sw-paleo-only', P.mode === 'only');   /* the block letters' line in the Paleo face */
  }

  function css() {
    if (document.getElementById('sw-paleo-css')) return;
    var l = document.createElement('link');
    l.id = 'sw-paleo-css'; l.rel = 'stylesheet'; l.href = BASE + 'paleo.css?v=' + CSS_V;
    document.head.appendChild(l);
  }

  function set(v) {
    var mode = v === true ? 'both' : (MODES.indexOf(v) >= 0 ? v : 'off');
    P.mode = mode; P.on = mode !== 'off';
    if (P.on) css();
    /* a line under every word, or a wider face on every word, reflows the page: the verse being read stays where it is */
    if (typeof _keepVersePosition === 'function') _keepVersePosition(sync); else sync();
  }

  /* boot: block letters, always */
  try { localStorage.removeItem(KEY); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
})();
