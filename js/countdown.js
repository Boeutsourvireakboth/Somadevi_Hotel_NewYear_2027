/* countdown.js - real-time countdown to midnight in Cambodia. */

(function () {
  let timerId = null;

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
    el.classList.add('tick');
  }

  function getRemaining() {
    const target = testTarget ?? getTarget();   // <-- read fresh every tick
    let diff = Math.max(0, target - Date.now());
    let totalSeconds = Math.floor(diff / 1000);
    return {
      done: diff <= 0,
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };
  }

  function render() {
    let t = getRemaining();
    setValue(els.days, pad(t.days));
    setValue(els.hours, pad(t.hours));
    setValue(els.minutes, pad(t.minutes));
    setValue(els.seconds, pad(t.seconds));

    if (t.done) {
      clearInterval(timerId);
      startCelebration();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    els.days = document.getElementById('cd-days');
    els.hours = document.getElementById('cd-hours');
    els.minutes = document.getElementById('cd-minutes');
    els.seconds = document.getElementById('cd-seconds');
    render();
    timerId = setInterval(render, 1000);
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