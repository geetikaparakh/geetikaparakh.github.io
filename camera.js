/* Two jobs:

   1. Publish the nav's real height as --nav-h. The nav wraps on a narrow
      screen, so a hard-coded value is wrong exactly where it matters: the
      pinned stage sticks to it and sizes itself against it.

   2. One continuous camera: the stage is pinned and the scroll drives
      --t (0 -> 1), which every layer in the scene reads. Nothing animates
      on a timer, and under prefers-reduced-motion the camera is parked and
      the page scrolls normally. */
(function () {
  "use strict";

  var root = document.documentElement;
  var nav = document.querySelector("header.nav");
  var stage = document.querySelector("[data-stage]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var queued = false;

  function syncNav() {
    if (!nav) return;
    var h = Math.round(nav.getBoundingClientRect().height);
    if (h > 0) root.style.setProperty("--nav-h", h + "px");
  }

  function measure() {
    queued = false;
    if (!stage) return;
    var travel = stage.offsetHeight - window.innerHeight;
    if (travel <= 0) {
      stage.style.setProperty("--t", "0");
      return;
    }
    var t = -stage.getBoundingClientRect().top / travel;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    stage.style.setProperty("--t", t.toFixed(4));
  }

  function onScroll() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(measure);
  }

  function onResize() {
    syncNav();
    onScroll();
  }

  function apply() {
    window.removeEventListener("scroll", onScroll);
    syncNav();
    if (reduce.matches) {
      if (stage) stage.style.setProperty("--t", "0");
      return;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    measure();
  }

  apply();
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("orientationchange", onResize);

  /* The nav changes height when it wraps, and when the webfont swaps in. */
  if (window.ResizeObserver && nav) {
    new ResizeObserver(onResize).observe(nav);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(onResize);
  }

  if (reduce.addEventListener) {
    reduce.addEventListener("change", apply);
  } else if (reduce.addListener) {
    reduce.addListener(apply);
  }
})();
