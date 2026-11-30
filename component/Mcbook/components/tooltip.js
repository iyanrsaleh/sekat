/*
 * Tooltip — v4 — clean rewrite
 * No .closest(), no polyfill, pure DOM walk.
 */
(function () {
  var tip, arrow, active;

  function init() {
    if (tip) return;
    tip = document.createElement('div');
    tip.className = 'nx-tooltip';
    arrow = document.createElement('div');
    arrow.className = 'nx-tooltip-arrow';
    document.body.appendChild(tip);
    document.body.appendChild(arrow);
  }

  // Walk up parentNode chain to find [data-tooltip]
  function getTrigger(node) {
    var el = node;
    while (el && el !== document.documentElement) {
      if (el.nodeType === 1 && el.getAttribute && el.getAttribute('data-tooltip')) {
        return el;
      }
      el = el.parentNode;
    }
    return null;
  }

  function show(trig) {
    if (active === trig) return;
    hide();
    init();

    var text = trig.getAttribute('data-tooltip');
    var pos  = trig.getAttribute('data-tooltip-position') || 'top';
    if (!text) return;

    active = trig;
    tip.textContent = text;

    // measure
    tip.style.cssText = 'visibility:hidden;opacity:0';
    tip.classList.add('nx-tooltip-visible');
    var r  = trig.getBoundingClientRect();
    var tw = tip.offsetWidth;
    var th = tip.offsetHeight;
    var gap = 8, as = 5;
    var tTop, tLeft, aTop, aLeft;

    if (pos === 'top') {
      tTop  = r.top - th - gap;
      tLeft = r.left + (r.width - tw) / 2;
      aTop  = tTop + th;          // arrow at bottom of box
      aLeft = r.left + r.width / 2 - as;
    } else if (pos === 'bottom') {
      tTop  = r.bottom + gap;
      tLeft = r.left + (r.width - tw) / 2;
      aTop  = tTop - as * 2;      // arrow at top of box
      aLeft = r.left + r.width / 2 - as;
    } else if (pos === 'left') {
      tTop  = r.top + (r.height - th) / 2;
      tLeft = r.left - tw - gap;
      aTop  = r.top + r.height / 2 - as;
      aLeft = tLeft + tw;         // arrow at right of box
    } else { // right
      tTop  = r.top + (r.height - th) / 2;
      tLeft = r.right + gap;
      aTop  = r.top + r.height / 2 - as;
      aLeft = tLeft - as * 2;     // arrow at left of box
    }

    // clamp
    if (tTop < 4) tTop = 4;
    if (tLeft < 4) tLeft = 4;
    if (tTop + th > window.innerHeight - 4) tTop = window.innerHeight - th - 4;
    if (tLeft + tw > window.innerWidth - 4) tLeft = window.innerWidth - tw - 4;

    tip.style.cssText = 'visibility:visible;opacity:1;top:' + tTop + 'px;left:' + tLeft + 'px';

    // arrow
    var bg = getComputedStyle(tip).backgroundColor || '#242424';
    arrow.style.cssText =
      'top:' + aTop + 'px;left:' + aLeft + 'px;' +
      'border:' + as + 'px solid transparent;border-' + pos + '-color:' + bg;
    arrow.classList.add('nx-tooltip-visible');
  }

  function hide() {
    active = null;
    if (tip)  { tip.classList.remove('nx-tooltip-visible');  tip.style.visibility = 'hidden'; }
    if (arrow) arrow.classList.remove('nx-tooltip-visible');
  }

  // Delegate — use mouseover/mouseout
  document.addEventListener('mouseover', function (e) {
    var t = getTrigger(e.target);
    t ? show(t) : hide();
  }, true);

  document.addEventListener('mouseout', function (e) {
    var from = getTrigger(e.target);
    var to   = getTrigger(e.relatedTarget);
    if (from && to !== from) hide();
  }, true);

  document.addEventListener('scroll', hide, true);
  window.addEventListener('resize', hide);
})();
