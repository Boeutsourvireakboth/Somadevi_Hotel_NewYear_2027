    /* =====================================================
    settings.js
    SOMADEVI ANGKOR HOTEL & SPA - SETTINGS PAGE (settings.html)

    This file only controls the settings page: the dropdowns,
    the Save / Reset buttons and the information on screen.
    The saving and the Cambodia-time maths live in
    settings-store.js (loaded before this file).
    ===================================================== */

    (function () {
    "use strict";

    var Store = window.CountdownSettings;

    var MONTHS = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];
    var WEEKDAYS = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
    ];

    function $(id) {
        return document.getElementById(id);
    }
    function pad(n) {
        return String(n).padStart(2, "0");
    }

    /* All the elements we need from settings.html */
    var els = {
        year: $("sel-year"),
        month: $("sel-month"),
        day: $("sel-day"),
        hour: $("sel-hour"),
        minute: $("sel-minute"),
        second: $("sel-second"),
        current: $("current-target"),
        now: $("now-cambodia"),
        remaining: $("remaining"),
        source: $("source"),
        preview: $("preview"),
        unsaved: $("unsaved"),
        warning: $("warning"),
        status: $("status"),
        save: $("btn-save"),
        reset: $("btn-reset"),
    };

    /* Safety check: settings-store.js must be in the same folder */
    if (!Store) {
        els.status.textContent =
        "Error: settings-store.js was not found. " +
        "Please put it in the same folder as settings.html.";
        els.status.className = "status error";
        els.save.disabled = true;
        els.reset.disabled = true;
        return;
    }

    var savedTarget = 0; // the target that is currently saved (timestamp)

    /* ---------------------------------------------------
        FILLING THE DROPDOWNS
    --------------------------------------------------- */

    /* Fill one <select> with numbers from..to and choose one of them */
    function fillSelect(select, from, to, selected, labelFn) {
        select.innerHTML = "";
        for (var v = from; v <= to; v++) {
        var option = document.createElement("option");
        option.value = String(v);
        option.textContent = labelFn ? labelFn(v) : pad(v);
        select.appendChild(option);
        }
        select.value = String(selected);
    }

    /* The day list depends on the month and year (28, 29, 30 or 31 days) */
    function fillDays(wantedDay) {
        var max = Store.daysInMonth(
        Number(els.year.value),
        Number(els.month.value),
        );
        fillSelect(els.day, 1, max, Math.min(wantedDay, max), String);
    }

    /* Put a settings object into all six dropdowns */
    function fillForm(s) {
        fillSelect(
        els.year,
        Math.min(2026, s.year),
        Math.max(2040, s.year),
        s.year,
        String,
        );
        fillSelect(els.month, 1, 12, s.month, function (m) {
        return MONTHS[m - 1];
        });
        fillSelect(els.hour, 0, 23, s.hour);
        fillSelect(els.minute, 0, 59, s.minute);
        fillSelect(els.second, 0, 59, s.second);
        fillDays(s.day);
    }

    /* Read the six dropdowns back into a settings object */
    function readForm() {
        return {
        year: Number(els.year.value),
        month: Number(els.month.value),
        day: Number(els.day.value),
        hour: Number(els.hour.value),
        minute: Number(els.minute.value),
        second: Number(els.second.value),
        };
    }

    /* ---------------------------------------------------
        TEXT HELPERS
    --------------------------------------------------- */

    /* Example: "Friday, 1 January 2027 at 00:00:00" */
    function formatDateTime(p) {
        return (
        WEEKDAYS[p.weekday] +
        ", " +
        p.day +
        " " +
        MONTHS[p.month - 1] +
        " " +
        p.year +
        " at " +
        pad(p.hour) +
        ":" +
        pad(p.minute) +
        ":" +
        pad(p.second)
        );
    }

    /* Example: "26 days 11h 07m 20s" */
    function formatDuration(ms) {
        if (ms <= 0) return "Time reached";
        var total = Math.floor(ms / 1000);
        var d = Math.floor(total / 86400);
        var h = Math.floor((total % 86400) / 3600);
        var m = Math.floor((total % 3600) / 60);
        var s = total % 60;
        return (
        d +
        (d === 1 ? " day " : " days ") +
        pad(h) +
        "h " +
        pad(m) +
        "m " +
        pad(s) +
        "s"
        );
    }

    function showStatus(message, isError) {
        els.status.textContent = message;
        els.status.className = "status " + (isError ? "error" : "ok");
    }

    /* ---------------------------------------------------
        SCREEN UPDATES
    --------------------------------------------------- */

    /* "Current target" card (what is saved right now) */
    function renderCurrent() {
        var saved = Store.load();
        savedTarget = Store.toTimestamp(saved);

        els.current.textContent = formatDateTime(Store.fromTimestamp(savedTarget));
        els.source.textContent = Store.hasSaved()
        ? "Saved in this browser"
        : "Default settings";
    }

    /* Live clock + remaining time, runs every second */
    function tick() {
        var now = Date.now();
        els.now.textContent = formatDateTime(Store.fromTimestamp(now));
        els.remaining.textContent = formatDuration(savedTarget - now);
    }

    /* Line under the dropdowns: what is selected + warnings */
    function updatePreview() {
        var selectedTarget = Store.toTimestamp(readForm());

        els.preview.textContent =
        formatDateTime(Store.fromTimestamp(selectedTarget)) + " (Cambodia time)";

        // Show "Not saved yet" when the dropdowns differ from the saved target
        els.unsaved.hidden = selectedTarget === savedTarget;

        // Warn if the chosen time is already in the past
        els.warning.hidden = selectedTarget > Date.now();
    }

    /* ---------------------------------------------------
        BUTTONS AND DROPDOWN EVENTS
    --------------------------------------------------- */

    /* Changing the year or month changes how many days we can choose */
    els.year.addEventListener("change", function () {
        fillDays(Number(els.day.value));
        updatePreview();
    });
    els.month.addEventListener("change", function () {
        fillDays(Number(els.day.value));
        updatePreview();
    });

    ["day", "hour", "minute", "second"].forEach(function (name) {
        els[name].addEventListener("change", updatePreview);
    });

    /* SAVE */
    els.save.addEventListener("click", function () {
        if (Store.save(readForm())) {
        renderCurrent();
        updatePreview();
        tick();
        showStatus(
            "Settings saved. Open the main website in this browser to see the new countdown.",
            false,
        );
        } else {
        showStatus(
            "Could not save. Your browser may be blocking storage (for example private mode).",
            true,
        );
        }
    });

    /* RESET TO DEFAULT (1 January 2027, 00:00:00 Cambodia time) */
    els.reset.addEventListener("click", function () {
        if (Store.reset()) {
        fillForm(Store.DEFAULTS);
        renderCurrent();
        updatePreview();
        tick();
        showStatus(
            "Settings reset to default: 1 January 2027 at 00:00:00 (Cambodia time).",
            false,
        );
        } else {
        showStatus(
            "Could not reset. Your browser may be blocking storage.",
            true,
        );
        }
    });

    /* ---------------------------------------------------
        START
    --------------------------------------------------- */
    renderCurrent();
    fillForm(Store.load());
    updatePreview();
    tick();
    setInterval(tick, 1000);
    })();
