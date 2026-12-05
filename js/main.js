/* main.js - site settings and small page setup.
   Edit CONFIG to change the hotel name or the target time. */
let CONFIG = {
  hotelName: 'Somadevi Angkor Hotel & Spa',
  // Jan 1, 2027 00:00:00 in Cambodia (UTC+7) = Dec 31, 2026 17:00:00 UTC.
  // Using Date.UTC means the target is the same for every visitor, wherever they are.
  targetTime: Date.UTC(2026, 11, 31, 17, 0, 0)  // month 11 = December
};

// Fill every ".hotel-name" element with the name from CONFIG
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.hotel-name').forEach(function (el) {
    el.textContent = CONFIG.hotelName;
  });
});
