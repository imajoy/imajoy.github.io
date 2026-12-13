/* Keeps link addresses out of the browser's hover bar. While a mouse rests on a link its address is parked in data-nlh;
   the moment the visitor presses (click, new tab, right-click, drag) it is put back, so every link keeps working normally.
   Without a mouse (touch, keyboard, search engines) nothing changes: the real addresses stay in the page. */
(function () {
  'use strict';
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var cur = null, tm = 0;
  var st = document.createElement('style'); st.textContent = 'a[data-nlh]{cursor:pointer}'; (document.head || document.documentElement).appendChild(st);
  function park(a) {
    if (cur === a || !a.hasAttribute('href')) return;
    unpark();
    cur = a; a.setAttribute('data-nlh', a.getAttribute('href')); a.removeAttribute('href');
  }
  function unpark() {
    if (!cur) return;
    var a = cur; cur = null;
    var h = a.getAttribute('data-nlh');
    if (h !== null && !a.hasAttribute('href')) a.setAttribute('href', h);
    a.removeAttribute('data-nlh');
  }
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) { clearTimeout(tm); if (cur && !(e.target.closest && e.target.closest('a[data-nlh]'))) unpark(); return; }
    clearTimeout(tm);
    // after the other handlers on this event have read the address
    tm = setTimeout(function () { if (a.isConnected && a.matches(':hover')) park(a); }, 0);
  }, true);
  document.addEventListener('pointerout', function (e) {
    var a = e.target.closest && e.target.closest('a[data-nlh]');
    if (a && !(e.relatedTarget && a.contains(e.relatedTarget))) unpark();
  }, true);
  ['pointerdown', 'mousedown', 'contextmenu', 'dragstart', 'auxclick', 'keydown', 'focusin'].forEach(function (t) {
    document.addEventListener(t, function () { clearTimeout(tm); unpark(); }, true);
  });
  // after a click that stays on the page, hide the address again while the mouse is still on the link
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a) setTimeout(function () { if (a.isConnected && a.matches(':hover')) park(a); }, 0);
  }, false);
  ['blur', 'pagehide'].forEach(function (t) { addEventListener(t, function () { clearTimeout(tm); unpark(); }, { passive: true, capture: true }); });
  document.addEventListener('visibilitychange', unpark);
})();
