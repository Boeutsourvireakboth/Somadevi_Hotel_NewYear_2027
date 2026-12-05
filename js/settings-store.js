/* =====================================================
   settings-store.js
   SOMADEVI ANGKOR HOTEL & SPA - COUNTDOWN SETTINGS STORE

   This small file is shared by two pages:
     - index.html     (main website)  -> only READS the target time
     - settings.html  (admin page)    -> READS and WRITES the target time

   It keeps all settings logic in ONE place, so countdown.js
   never needs to be edited when you change the date or time.

   TIMEZONE RULE
   The target is ALWAYS Cambodia time (Asia/Phnom_Penh, UTC+7).
   Cambodia has no daylight saving time, so the offset is always +7.
   The visitor's own computer timezone is never used.
===================================================== */

(function () {
  'use strict';

  /* The name used to save the settings inside the browser */
  var STORAGE_KEY = 'somadevi.countdown.settings.v1';

  /* Cambodia timezone - fixed, cannot be changed from the settings page */
  var TIMEZONE_NAME = 'Asia/Phnom_Penh';
  var UTC_OFFSET_HOURS = 7;
  var HOUR_MS = 60 * 60 * 1000;

  /* Default target: 1 January 2027, 00:00:00 Cambodia time */
  var DEFAULTS = { year: 2027, month: 1, day: 1, hour: 0, minute: 0, second: 0 };

  var FIELDS = ['year', 'month', 'day', 'hour', 'minute', 'second'];


  /* How many days are in a month? (month is 1-12) */
  function daysInMonth(year, month) {
    // Day 0 of the NEXT month is the last day of this month
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
  }

  /* Make a clean copy that only contains the six fields we use */
  function copy(s) {
    var out = {};
    for (var i = 0; i < FIELDS.length; i++) { out[FIELDS[i]] = s[FIELDS[i]]; }
    return out;
  }

  /* Is this a real, valid date and time? (blocks things like 30 February) */
  function isValid(s) {
    if (!s || typeof s !== 'object') return false;

    for (var i = 0; i < FIELDS.length; i++) {
      var v = s[FIELDS[i]];
      if (typeof v !== 'number' || !isFinite(v) || Math.floor(v) !== v) return false;
    }

    if (s.year < 2000 || s.year > 2100) return false;
    if (s.month < 1 || s.month > 12) return false;
    if (s.day < 1 || s.day > daysInMonth(s.year, s.month)) return false;
    if (s.hour < 0 || s.hour > 23) return false;
    if (s.minute < 0 || s.minute > 59) return false;
    if (s.second < 0 || s.second > 59) return false;

    return true;
  }

  /* Read the saved settings. If nothing valid is saved, use the defaults. */
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var saved = JSON.parse(raw);
        if (isValid(saved)) return copy(saved);
      }
    } catch (e) {
      // Storage blocked or data damaged -> fall back to the defaults below
    }
    return copy(DEFAULTS);
  }

  /* Is there a valid saved setting? (false = we are using the defaults) */
  function hasSaved() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return !!raw && isValid(JSON.parse(raw));
    } catch (e) {
      return false;
    }
  }

  /* Save new settings. Returns true if it worked. */
  function save(s) {
    if (!isValid(s)) return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(copy(s)));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* Delete the saved settings -> the defaults are used again */
  function reset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------------------------------------------------
     CAMBODIA TIME  <->  REAL TIMESTAMP

     Date.UTC() ignores the computer's timezone completely.
     Cambodia time is 7 hours AHEAD of UTC, so:
        real moment (UTC) = Cambodia clock time - 7 hours
     This is why the countdown is the same for every visitor.
  --------------------------------------------------- */
  function toTimestamp(s) {
    return Date.UTC(s.year, s.month - 1, s.day, s.hour, s.minute, s.second) -
           UTC_OFFSET_HOURS * HOUR_MS;
  }

  /* Turn a real timestamp into the Cambodia clock (year, month, day...) */
  function fromTimestamp(ts) {
    var d = new Date(ts + UTC_OFFSET_HOURS * HOUR_MS);   // shift, then read as UTC
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      day: d.getUTCDate(),
      hour: d.getUTCHours(),
      minute: d.getUTCMinutes(),
      second: d.getUTCSeconds(),
      weekday: d.getUTCDay()          // 0 = Sunday
    };
  }

  /* The ONE function countdown.js needs: the target as a timestamp (ms) */
  function getTargetTime() {
    return toTimestamp(load());
  }


  window.CountdownSettings = {
    STORAGE_KEY: STORAGE_KEY,
    TIMEZONE_NAME: TIMEZONE_NAME,
    UTC_OFFSET_HOURS: UTC_OFFSET_HOURS,
    DEFAULTS: copy(DEFAULTS),
    daysInMonth: daysInMonth,
    isValid: isValid,
    load: load,
    hasSaved: hasSaved,
    save: save,
    reset: reset,
    toTimestamp: toTimestamp,
    fromTimestamp: fromTimestamp,
    getTargetTime: getTargetTime
  };
})();
