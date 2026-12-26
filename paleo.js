(function () {
  'use strict';
  var KEY = 'sw-paleo', CSS_V = '1';
  var SELF = document.currentScript && document.currentScript.src;
  var BASE = SELF ? SELF.replace(/[^\/]*$/, '') : '';

  var MODES = ['off', 'both', 'only'];
  var P = window.SWPaleo = { mode: 'off', on: false, set: set, toggle: function () { set(P.mode === 'off' ? 'both' : 'off'); } };

  function sync() {
    document.querySelectorAll('#sw-paleo-row [data-paleo]').forEach(function (b) {
      b.setAttribute('aria-checked', b.getAttribute('data-paleo') === P.mode ? 'true' : 'false');
    });
    var h = document.documentElement.classList;
    h.toggle('sw-paleo', P.mode === 'both');
    h.toggle('sw-paleo-only', P.mode === 'only');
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
    if (typeof _keepVersePosition === 'function') _keepVersePosition(sync); else sync();
  }

  try { localStorage.removeItem(KEY); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
})();
