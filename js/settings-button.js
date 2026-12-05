/* =====================================================
   settings-button.js
   SOMADEVI ANGKOR HOTEL & SPA - SMALL SETTINGS BUTTON

   Adds a small gold gear button to the main page. Click it to
   open a small panel where you choose the countdown target
   (year, month, day, hour, minute, second) and press Save.

   It needs settings-store.js (loaded BEFORE this file).
   It adds its own button, panel and styles, so you do not
   need to change your HTML or CSS - just add the script tag.

   The timezone is always Cambodia (Asia/Phnom_Penh, UTC+7)
   and cannot be changed here.
===================================================== */

(function () {
  'use strict';

  var Store = window.CountdownSettings;
  if (!Store) return;                        // settings-store.js missing -> do nothing

  /* true  = the button is always visible
     false = the button only appears when the address ends with ?admin
             (example: yoursite.com/index.html?admin)               */
  var ALWAYS_VISIBLE = true;

  if (!ALWAYS_VISIBLE && !/[?&]admin(&|=|$)/.test(window.location.search)) return;

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                'August', 'September', 'October', 'November', 'December'];

  function pad(n) { return String(n).padStart(2, '0'); }


  /* ---------------------------------------------------
     STYLES (solid colors only, no gradients, no glow)
     All class names start with "sdset-" so they never
     clash with your website's own CSS.
  --------------------------------------------------- */
  var CSS = '' +
    '.sdset-btn{position:fixed;right:16px;bottom:16px;z-index:2147483000;width:44px;height:44px;' +
      'padding:0;border:1px solid #C9A24B;border-radius:50%;background:#0A1428;color:#C9A24B;' +
      'cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.sdset-btn:hover{background:#C9A24B;color:#05070C}' +
    '.sdset-btn svg{width:22px;height:22px}' +
    '.sdset-overlay{position:fixed;inset:0;z-index:2147483001;background:rgba(5,7,12,.8);' +
      'display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.sdset-overlay[hidden]{display:none}' +
    '.sdset-panel{width:100%;max-width:400px;max-height:100%;overflow:auto;background:#0A1428;' +
      'border:1px solid #C9A24B;border-radius:12px;padding:22px;color:#fff;' +
      'font-family:Montserrat,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:14px;font-weight:400;line-height:1.4;text-align:left;letter-spacing:normal;text-transform:none}' +
    '.sdset-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}' +
    '.sdset-title{margin:0;color:#C9A24B;font-size:12px;font-weight:600;letter-spacing:.22em;text-transform:uppercase}' +
    '.sdset-close{width:32px;height:32px;padding:0;border:0;background:transparent;color:#A8B2C6;' +
      'font-size:24px;line-height:1;cursor:pointer}' +
    '.sdset-close:hover{color:#fff}' +
    '.sdset-current{margin:0 0 16px;color:#A8B2C6;font-size:12px}' +
    '.sdset-row{display:grid;gap:10px;margin-bottom:10px}' +
    '.sdset-row.date{grid-template-columns:1fr 1.6fr .9fr}' +
    '.sdset-row.time{grid-template-columns:repeat(3,1fr)}' +
    '.sdset-field label{display:block;margin-bottom:4px;color:#A8B2C6;font-size:10px;letter-spacing:.16em;text-transform:uppercase}' +
    '.sdset-field select{width:100%;min-height:42px;padding:0 8px;background:#101D38;color:#fff;' +
      'border:1px solid #22304F;border-radius:8px;font:inherit;font-size:14px;cursor:pointer}' +
    '.sdset-field select:hover{border-color:#C9A24B}' +
    '.sdset-field option{background:#0A1428;color:#fff}' +
    '.sdset-tz{margin:12px 0 0;padding:10px 12px;border:1px dashed #22304F;border-radius:8px;color:#A8B2C6;font-size:12px}' +
    '.sdset-warn{margin:10px 0 0;padding:8px 12px;border:1px solid #C9A24B;border-radius:8px;color:#C9A24B;font-size:12px}' +
    '.sdset-warn[hidden]{display:none}' +
    '.sdset-actions{display:flex;gap:10px;margin-top:16px}' +
    '.sdset-action{flex:1;min-height:44px;padding:0 10px;border:1px solid #C9A24B;border-radius:8px;font:inherit;' +
      'font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}' +
    '.sdset-save{background:#C9A24B;color:#05070C}' +
    '.sdset-save:hover{background:#DDB962;border-color:#DDB962}' +
    '.sdset-reset{background:transparent;color:#C9A24B}' +
    '.sdset-reset:hover{background:#C9A24B;color:#05070C}' +
    '.sdset-status{margin:10px 0 0;color:#fff;font-size:12px}' +
    '.sdset-status:empty{display:none}' +
    '.sdset-btn:focus-visible,.sdset-close:focus-visible,.sdset-action:focus-visible,.sdset-field select:focus-visible{' +
      'outline:2px solid #C9A24B;outline-offset:2px}';

  /* A simple gear icon (inline SVG, no image file needed) */
  var GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="3"></circle>' +
    '<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>' +
    '</svg>';

  /* The panel's HTML */
  var PANEL = '' +
    '<div class="sdset-panel" role="dialog" aria-modal="true" aria-labelledby="sdset-title">' +
      '<div class="sdset-head">' +
        '<h2 class="sdset-title" id="sdset-title">Countdown target</h2>' +
        '<button type="button" class="sdset-close" id="sdset-close" aria-label="Close">&times;</button>' +
      '</div>' +
      '<p class="sdset-current" id="sdset-current"></p>' +
      '<div class="sdset-row date">' +
        '<div class="sdset-field"><label for="sdset-year">Year</label><select id="sdset-year"></select></div>' +
        '<div class="sdset-field"><label for="sdset-month">Month</label><select id="sdset-month"></select></div>' +
        '<div class="sdset-field"><label for="sdset-day">Day</label><select id="sdset-day"></select></div>' +
      '</div>' +
      '<div class="sdset-row time">' +
        '<div class="sdset-field"><label for="sdset-hour">Hour</label><select id="sdset-hour"></select></div>' +
        '<div class="sdset-field"><label for="sdset-minute">Minute</label><select id="sdset-minute"></select></div>' +
        '<div class="sdset-field"><label for="sdset-second">Second</label><select id="sdset-second"></select></div>' +
      '</div>' +
      '<p class="sdset-tz">Timezone: Cambodia (Asia/Phnom_Penh, UTC+7) - locked</p>' +
      '<p class="sdset-warn" id="sdset-warn" hidden>This time has already passed in Cambodia. The celebration will start right away.</p>' +
      '<div class="sdset-actions">' +
        '<button type="button" class="sdset-action sdset-save" id="sdset-save">Save</button>' +
        '<button type="button" class="sdset-action sdset-reset" id="sdset-reset">Reset to default</button>' +
      '</div>' +
      '<p class="sdset-status" id="sdset-status" role="status" aria-live="polite"></p>' +
    '</div>';


  function init() {

    /* ---- add the styles, the button and the (hidden) panel to the page ---- */
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'sdset-btn';
    button.setAttribute('aria-label', 'Countdown settings');
    button.title = 'Countdown settings';
    button.innerHTML = GEAR;
    document.body.appendChild(button);

    var overlay = document.createElement('div');
    overlay.className = 'sdset-overlay';
    overlay.hidden = true;
    overlay.innerHTML = PANEL;
    document.body.appendChild(overlay);

    function $(id) { return document.getElementById(id); }

    var els = {
      year: $('sdset-year'), month: $('sdset-month'), day: $('sdset-day'),
      hour: $('sdset-hour'), minute: $('sdset-minute'), second: $('sdset-second'),
      current: $('sdset-current'), warn: $('sdset-warn'), status: $('sdset-status'),
      save: $('sdset-save'), reset: $('sdset-reset'), close: $('sdset-close')
    };


    /* ---- dropdown helpers ---- */

    function fillSelect(select, from, to, selected, labelFn) {
      select.innerHTML = '';
      for (var v = from; v <= to; v++) {
        var option = document.createElement('option');
        option.value = String(v);
        option.textContent = labelFn ? labelFn(v) : pad(v);
        select.appendChild(option);
      }
      select.value = String(selected);
    }

    /* The day list depends on the month and year (28 / 29 / 30 / 31 days) */
    function fillDays(wantedDay) {
      var max = Store.daysInMonth(Number(els.year.value), Number(els.month.value));
      fillSelect(els.day, 1, max, Math.min(wantedDay, max), String);
    }

    function fillForm(s) {
      fillSelect(els.year, Math.min(2026, s.year), Math.max(2040, s.year), s.year, String);
      fillSelect(els.month, 1, 12, s.month, function (m) { return MONTHS[m - 1]; });
      fillSelect(els.hour, 0, 23, s.hour);
      fillSelect(els.minute, 0, 59, s.minute);
      fillSelect(els.second, 0, 59, s.second);
      fillDays(s.day);
    }

    function readForm() {
      return {
        year: Number(els.year.value), month: Number(els.month.value),
        day: Number(els.day.value), hour: Number(els.hour.value),
        minute: Number(els.minute.value), second: Number(els.second.value)
      };
    }

    /* Show a warning when the chosen time is already in the past */
    function updateWarning() {
      els.warn.hidden = Store.toTimestamp(readForm()) > Date.now();
    }

    /* Example: "1 January 2027, 00:00:00" */
    function formatTarget(s) {
      return s.day + ' ' + MONTHS[s.month - 1] + ' ' + s.year + ', ' +
             pad(s.hour) + ':' + pad(s.minute) + ':' + pad(s.second);
    }


    /* ---- open / close ---- */

    function openPanel() {
      var saved = Store.load();
      fillForm(saved);
      els.current.textContent = 'Current: ' + formatTarget(saved) + ' (Cambodia time)';
      els.status.textContent = '';
      updateWarning();
      overlay.hidden = false;
      els.year.focus();
    }

    function closePanel() {
      overlay.hidden = true;
      button.focus();
    }

    button.addEventListener('click', openPanel);
    els.close.addEventListener('click', closePanel);

    // click on the dark area outside the panel closes it
    overlay.addEventListener('mousedown', function (e) {
      if (e.target === overlay) closePanel();
    });

    // Esc key closes it
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !overlay.hidden) closePanel();
    });


    /* ---- dropdown changes ---- */

    els.year.addEventListener('change', function () { fillDays(Number(els.day.value)); updateWarning(); });
    els.month.addEventListener('change', function () { fillDays(Number(els.day.value)); updateWarning(); });
    ['day', 'hour', 'minute', 'second'].forEach(function (name) {
      els[name].addEventListener('change', updateWarning);
    });


    /* ---- SAVE: store it, then reload so countdown.js uses the new target ---- */

    els.save.addEventListener('click', function () {
      if (Store.save(readForm())) {
        els.status.textContent = 'Saved. Updating the countdown...';
        window.location.reload();
      } else {
        els.status.textContent = 'Could not save. Your browser may be blocking storage.';
      }
    });


    /* ---- RESET: back to 1 January 2027, 00:00:00 Cambodia time ---- */

    els.reset.addEventListener('click', function () {
      if (Store.reset()) {
        els.status.textContent = 'Reset to default. Updating the countdown...';
        window.location.reload();
      } else {
        els.status.textContent = 'Could not reset. Your browser may be blocking storage.';
      }
    });
  }

  if (document.body) {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init);
  }
})();
