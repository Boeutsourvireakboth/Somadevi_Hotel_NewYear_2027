/* countdown.js - real-time countdown to midnight in Cambodia. */

(function () {
  let timerId = null;
  const FINAL_SECONDS = 30;   // switch to "seconds only" mode at 30s

  // Reads the target from settings-store.js every tick.
  // If settings-store.js is missing, we use a safe fallback so the
  // countdown still runs (1 Jan 2027 00:00 Cambodia time).
  const FALLBACK_TARGET = Date.UTC(2027, 0, 1, 0, 0, 0) - 7 * 60 * 60 * 1000;

  function getTarget() {
    if (window.CountdownSettings) {
      try { return CountdownSettings.getTargetTime(); }
      catch (e) { return FALLBACK_TARGET; }
    }
    return FALLBACK_TARGET;
  }

  // Test mode: ?test=10 counts down 10 seconds.
  // Try ?test=40 to see the final 30-second mode kick in.
  let testSeconds = parseInt(new URLSearchParams(window.location.search).get('test'), 10);
  let testTarget = testSeconds > 0 ? Date.now() + testSeconds * 1000 : null;

  // Reload when settings change in another tab.
  window.addEventListener('storage', function (e) {
    if (window.CountdownSettings &&
        (e.key === CountdownSettings.STORAGE_KEY || e.key === null)) {
      window.location.reload();
    }
  });

  let els = {};

  function pad(n) { return String(n).padStart(2, '0'); }

  function setValue(el, text) {
    if (!el) return;
    if (el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('tick');
    void el.offsetWidth;
    el.classList.add('tick');      // CSS uses this for the seconds pop
  }

  function getRemaining() {
    const target = testTarget ?? getTarget();   // read fresh every tick
    let diff = Math.max(0, target - Date.now());
    let totalSeconds = Math.floor(diff / 1000);
    return {
      done: diff <= 0,
      ms: diff,
      total: totalSeconds,
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };
  }

  // Final mode: only Seconds is shown for the last 30 seconds.
  function updateFinalMode(t) {
    if (!els.wrap) return;
    els.wrap.classList.toggle('is-final', t.total <= FINAL_SECONDS);
  }

  // Wake up just after the next second boundary so the display stays exact.
  function scheduleNext(ms) {
    let wait = ms % 1000;
    if (wait === 0) wait = 1000;
    timerId = setTimeout(render, wait + 15);
  }

  function render() {
    let t = getRemaining();
    setValue(els.days, pad(t.days));
    setValue(els.hours, pad(t.hours));
    setValue(els.minutes, pad(t.minutes));
    setValue(els.seconds, pad(t.seconds));
    updateFinalMode(t);

    if (t.done) {
      clearTimeout(timerId);
      startCelebration();          // fires only after 00 has been shown
      return;
    }
    scheduleNext(t.ms);
  }

  document.addEventListener('DOMContentLoaded', function () {
    els.days = document.getElementById('cd-days');
    els.hours = document.getElementById('cd-hours');
    els.minutes = document.getElementById('cd-minutes');
    els.seconds = document.getElementById('cd-seconds');

    // The container holding the 4 boxes (gets the .cd-wrap styles automatically)
    if (els.seconds) {
      const box = els.seconds.closest('.cd-box');
      els.wrap = els.seconds.closest('.cd-wrap') || (box ? box.parentElement : null);
      if (els.wrap) els.wrap.classList.add('cd-wrap');
    }

    render();
  });
})();

function updateCountdownNumber(element, newValue) {
  if (!element) return;
  if (element.textContent === String(newValue)) return;
  element.textContent = newValue;
  element.classList.remove("counting");
  void element.offsetWidth;
  element.classList.add("counting");
}