/* One continuous camera: the stage is pinned and the scroll drives --t (0 -> 1),
   which every layer in the scene reads. Nothing animates on a timer, and under
   prefers-reduced-motion the camera is parked and the page scrolls normally. */
(function () {
  "use strict";

  var stage = document.querySelector("[data-stage]");
  if (!stage) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var queued = false;

  function measure() {
    queued = false;
    var travel = stage.offsetHeight - window.innerHeight;
    if (travel <= 0) {
      stage.style.setProperty("--t", "0");
      return;
    }
    var past = -stage.getBoundingClientRect().top;
    var t = past / travel;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    stage.style.setProperty("--t", t.toFixed(4));
  }

  function onScroll() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(measure);
  }

  function apply() {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    if (reduce.matches) {
      stage.style.setProperty("--t", "0");
      return;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    measure();
  }

  apply();

  if (reduce.addEventListener) {
    reduce.addEventListener("change", apply);
  } else if (reduce.addListener) {
    reduce.addListener(apply);
  }
})();
