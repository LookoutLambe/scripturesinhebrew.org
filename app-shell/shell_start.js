(function () {
  try {
    var home = (window.SW_EDITION && window.SW_EDITION.home) || 'index.html';
    if (/(^|[?&])boot=1(&|$)/.test(location.search) && location.pathname.split('/').pop() === home) {
      var g = JSON.parse(localStorage.getItem('sw-last-read') || 'null');
      if (g && typeof g.path === 'string' && /^[A-Za-z0-9_\/.-]+\.html(#[^\s]*)?$/.test(g.path)) {
        location.replace(g.path);
        return;
      }
    }
  } catch (e) {}

  try {
    var caps = window.__swShellCaps || {};
    if (caps.readingDefaults) {
      ['bom', 'ot', 'nt', 'dc', 'pgp', 'jst'].forEach(function (vol) {
        if (localStorage.getItem(vol + '-show-translit') === null) localStorage.setItem(vol + '-show-translit', '1');
        if (localStorage.getItem(vol + '-no-nikkud') === null) localStorage.setItem(vol + '-no-nikkud', '0');
        if (localStorage.getItem(vol + '-view-mode') === null) localStorage.setItem(vol + '-view-mode', 'inter');
      });
    }
  } catch (e) {}

  var GLASS = 'color-mix(in srgb, var(--chrome, #1B2A41) 85%, transparent)', GLASS_BLUR = 'blur(22px) saturate(160%) brightness(.45)', GLASS_RIM = 'inset 0 0 0 1px color-mix(in srgb, var(--on-chrome, #F3EDE2) 9%, transparent)';
  var CSS = [
    'html:not(.sw-web-shell) .landing-app-store, html:not(.sw-web-shell) .landing-after,',
    'html:not(.sw-web-shell) .hub-front, html:not(.sw-web-shell) .hub-faq, html:not(.sw-web-shell) .hub-sources, html:not(.sw-web-shell) .shelf-foot,',
    'html:not(.sw-web-shell) .sw-chrome-print, html:not(.sw-web-shell) #safari-browser-tip { display: none !important; }',
    'html #ra-float, html .ra-bar { display: none !important; }',
    'html #sw-reader-footer { transition: transform .22s ease !important; will-change: transform; }',
    'html.sw-app-reading #sw-reader-footer, html.sw-app-finding #sw-reader-footer { transform: translateY(calc(100% + var(--sw-app-row-h, 0px) + 24px)) !important; pointer-events: none !important; }',
    '@media (prefers-reduced-motion: reduce) { html #sw-reader-footer { transition: none !important; } }',
    'html:not(.sw-web-shell) .hub-footer-contact a[href^="mailto:"] { display: none !important; }',
    'html:not(.sw-web-shell) .sw-contact { display: none !important; }',
    'html:not(.sw-web-shell) .sw-web-only { display: none !important; }',
    'html body.has-sw-chrome .page, html:has(link[href*="site_chrome.css"]) .page, html:has(link[href*="site_chrome.css"]) #main-content { padding-top: calc(var(--sw-app-bar-h, calc(var(--sw-chrome-h, 58px) + env(safe-area-inset-top, 0px))) + 8px) !important; }',
    'html body.has-sw-chrome.sw-chrome-reader .page, html body.has-sw-chrome.sw-chrome-reader #main-content { padding-top: calc(var(--sw-app-bar-h, calc(var(--sw-chrome-h, 58px) + env(safe-area-inset-top, 0px))) + 12px) !important; }',
    'html body.has-sw-chrome .page #main-content, html .page #main-content { padding-top: 0 !important; }',
    'html body.has-sw-chrome #reading-progress { top: var(--sw-app-bar-h, calc(var(--sw-chrome-h, 58px) + env(safe-area-inset-top, 0px))) !important; }',
    'html .sw-size-pop { top: calc(var(--sw-app-bar-h, calc(var(--sw-chrome-h, 58px) + env(safe-area-inset-top, 0px))) + 4px) !important; }',
    'html body.has-sw-chrome .dict-wrap { padding-top: calc(var(--sw-app-bar-h, calc(var(--sw-chrome-h, 58px) + env(safe-area-inset-top, 0px))) + 12px) !important; }',
    'html #glossary-panel, html #annotations-panel, html #rsc-panel, html #xref-panel { padding-top: calc(env(safe-area-inset-top, 0px) + 16px) !important; box-sizing: border-box !important; }',
    'html #nav-sidebar { padding-top: env(safe-area-inset-top, 0px) !important; box-sizing: border-box !important; }',
    'html.sw-app-chapter-row #sw-chrome-nav .nqd-nav-btn { display: none !important; }',
    'html.sw-app-chapter-row #sw-chrome-chapter { pointer-events: none !important; border-color: transparent !important; background: transparent !important; }',
    'html.sw-app-chapter-row #sw-chrome-chapter .sw-chrome-pill-caret { display: none !important; }',
    'html.sw-app-modes-in-settings #sw-reader-footer .nqd-dock { display: none !important; }',
    'html.sw-app-modes-in-settings #sw-app-chapter-row { padding-bottom: max(6px, env(safe-area-inset-bottom, 0px)); }',
    'html #sw-reader-footer:has(#sw-app-chapter-row) { flex-direction: column !important; }',
    'html #sw-app-chapter-row { display: flex; align-items: stretch; gap: 8px; width: 100%; max-width: 960px; margin: 0 auto; box-sizing: border-box; direction: ltr;',
    '  padding: 6px max(8px, env(safe-area-inset-right, 0px)) 0 max(8px, env(safe-area-inset-left, 0px)); }',
    'html #sw-app-chapter-row .sw-app-arrow { flex: 0 0 auto !important; min-width: 64px !important; padding: 0 10px !important; gap: 5px; font: 500 15px/1 -apple-system, "SF Pro Text", system-ui, sans-serif; }',
    'html #sw-app-chapter-row .sw-app-arrow-n:empty { display: none; }',
    'html #sw-app-chapter-pill { flex: 1 1 auto; min-width: 0; min-height: 44px; margin: 0; padding: 0 12px; display: inline-flex; align-items: center; justify-content: center; gap: 7px;',
    '  border: 1px solid color-mix(in srgb, var(--here-chrome) 50%, transparent); border-radius: 6px; background: transparent; color: var(--on-chrome, #F3EDE2);',
    '  font: 600 16px/1.2 "David Libre", serif; cursor: pointer; -webkit-tap-highlight-color: transparent; }',
    'html #sw-app-chapter-pill .sw-app-pill-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    'html #sw-app-chapter-pill .sw-app-pill-caret { color: var(--sw-gold, var(--here-chrome)); font-size: 12px; }',
    '@media (pointer: coarse) { html #sw-app-chapter-pill { min-height: 48px; } }',
    'html #sw-return { bottom: calc(var(--sw-reader-footer-h, 112px) + 10px) !important; transition: bottom .22s ease; }',
    'html.sw-app-reading #sw-return { bottom: max(10px, env(safe-area-inset-bottom, 0px)) !important; }',
    'html.sw-app-row-overlay #sw-reader-footer { bottom: var(--sw-app-row-h, 0px) !important; }',
    'html.sw-app-row-overlay #sw-app-chapter-row { padding-bottom: 6px !important; }',
    'html.sw-app-row-overlay .page, html.sw-app-row-overlay #main-content.page { padding-bottom: calc(var(--sw-reader-footer-h, 62px) + var(--sw-app-row-h, 0px) + 20px) !important; }',
    'html.sw-app-row-overlay #sw-return { bottom: calc(var(--sw-reader-footer-h, 62px) + var(--sw-app-row-h, 0px) + 10px) !important; }',
    'html.sw-app-row-overlay.sw-app-reading #sw-return { bottom: calc(var(--sw-app-row-h, 0px) + 10px) !important; }',
    'html.sw-app-row-overlay #nav-sidebar { padding-bottom: var(--sw-app-row-h, 0px) !important; }',
    'html.sw-app-row-overlay.sw-app-listening #sw-reader-footer { transform: translateY(calc(100% + var(--sw-app-row-h, 0px) + 24px)) !important; pointer-events: none !important; }',
    'html.sw-app-clear .sw-top-bar { background: transparent !important; border: 0 !important; box-shadow: none !important; }',
    'html.sw-app-clear .sw-top-bar-inner { display: flex !important; align-items: center; gap: 6px; margin: max(4px, calc(14px - env(safe-area-inset-top, 0px))) 12px 0; padding: 4px 6px; min-height: 52px; border-radius: 30px;',
    '  background: ' + GLASS + ' !important; -webkit-backdrop-filter: ' + GLASS_BLUR + '; backdrop-filter: ' + GLASS_BLUR + '; box-shadow: 0 6px 22px rgba(0,0,0,.18), ' + GLASS_RIM + '; }',
    'html.sw-app-clear .sw-study { margin: 6px 12px 0 !important; border-top: 0 !important; border-radius: 22px; -webkit-mask-image: none !important; mask-image: none !important;',
    '  background: ' + GLASS + '; -webkit-backdrop-filter: ' + GLASS_BLUR + '; backdrop-filter: ' + GLASS_BLUR + '; box-shadow: 0 6px 22px rgba(0,0,0,.18), ' + GLASS_RIM + '; }',
    'html.sw-app-clear .sw-study-list { padding: 0 8px !important; }',
    'html.sw-app-clear .sw-study-menu { margin-top: 6px !important; border: 0 !important; border-radius: 18px !important;',
    '  background: ' + GLASS + ' !important; -webkit-backdrop-filter: ' + GLASS_BLUR + '; backdrop-filter: ' + GLASS_BLUR + '; box-shadow: 0 12px 26px rgba(0,0,0,.3), ' + GLASS_RIM + ' !important; }',
    'html.sw-app-clear #sw-chrome-nav { flex: 1 1 auto; display: flex; justify-content: center; min-width: 0; }',
    'html.sw-app-clear .sw-chrome-home img { width: 58px !important; height: 38px !important; }',
    'html.sw-app-clear #sw-app-more { width: 44px !important; height: 44px !important; min-width: 44px !important; min-height: 44px !important; padding: 0 !important; border: 0 !important; border-radius: 50% !important; background: color-mix(in srgb, var(--on-chrome, #F3EDE2) 14%, transparent) !important; }',
    'html.sw-app-clear #sw-reader-footer { background: transparent !important; border-top: 0 !important; box-shadow: none !important; }',
    'html.sw-app-clear #sw-app-chapter-row { margin: 0 12px 8px !important; padding: 4px 6px !important; width: auto !important; max-width: none !important; border-radius: 30px; gap: 6px;',
    '  background: ' + GLASS + '; -webkit-backdrop-filter: ' + GLASS_BLUR + '; backdrop-filter: ' + GLASS_BLUR + '; box-shadow: 0 -6px 22px rgba(0,0,0,.14), ' + GLASS_RIM + '; }',
    'html.sw-app-clear #sw-app-chapter-row .sw-app-arrow { border: 0 !important; border-radius: 22px !important; min-height: 44px !important; background: color-mix(in srgb, var(--on-chrome, #F3EDE2) 12%, transparent) !important; }',
    'html.sw-app-clear #sw-app-chapter-row .sw-app-arrow:disabled { background: transparent !important; }',
    'html.sw-app-clear #sw-app-chapter-pill { border: 0 !important; min-height: 44px !important; }',
    'html.sw-app-clear #sw-totop { display: none !important; }',
    'html.sw-app-clear #sw-return { display: none !important; }',
    'html.sw-app-clear #reading-progress { display: none !important; }',
    'html.sw-app-clear #sw-app-statusbar { background: linear-gradient(to bottom, var(--paper, #FCFAF7) 55%, color-mix(in srgb, var(--paper, #FCFAF7) 0%, transparent)) !important; height: calc(env(safe-area-inset-top, 0px) + 14px); }',
    'html.sw-app-theme-black body.dark-mode { --paper: #000000; --paper-2: #0A0A0A; --panel: #0A0A0A; --card: #141414; --chrome: #050810; --chrome-2: #000000; --chrome-line: #1C2230; --surface-1: #0F141C; }',
    'html.sw-app-theme-gray body.dark-mode { --paper: #2B2B2E; --paper-2: #343437; --panel: #343437; --card: #3C3C40; --ink: #F1ECE3; --ink-2: #C4BBAD; --ink-3: #A79E91; --chrome: #1C1D21; --chrome-2: #141518; --chrome-line: #33353B; --surface-1: #2F3036; }',
    'html.sw-app-more #sw-chrome-size, html.sw-app-more #sw-chrome-dark, html.sw-app-more .sw-chrome-print { display: none !important; }',
    'html.sw-app-more #sw-app-more { min-width: 44px; min-height: 44px; margin: 0 0 0 auto; padding: 0 6px; border: 1px solid color-mix(in srgb, var(--here-chrome, #DDB768) 50%, transparent); border-radius: 6px; background: transparent; color: var(--on-chrome, #F3EDE2); font: 700 22px/1 -apple-system, system-ui, sans-serif; letter-spacing: 1px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; -webkit-tap-highlight-color: transparent; }',
    'html mark.sw-find-hit, html .hw.sw-find-word { background: color-mix(in srgb, var(--here, #8E6215) 26%, transparent); color: inherit; border-radius: 4px; box-shadow: 0 0 0 2px color-mix(in srgb, var(--here, #8E6215) 26%, transparent); }',
    'html #sw-app-statusbar { position: fixed; top: 0; left: 0; right: 0; height: env(safe-area-inset-top, 0px); background: var(--chrome, #1B2A41); z-index: 2147483646; pointer-events: none; }'
  ].join('\n');
  function node() {
    var s = document.getElementById('sw-app-shell');
    if (s) return s;
    s = document.createElement('style');
    s.id = 'sw-app-shell';
    s.textContent = CSS;
    return s;
  }
  function attach() {
    var head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return false;
    if (!document.getElementById('sw-app-shell')) head.appendChild(node());
    return true;
  }
  if (!attach()) {
    var obs = new MutationObserver(function () { if (attach()) obs.disconnect(); });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.body) return;
    document.body.appendChild(node());
    if (!document.getElementById('sw-app-statusbar')) {
      var bar = document.createElement('div');
      bar.id = 'sw-app-statusbar';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
    }
  });
})();
