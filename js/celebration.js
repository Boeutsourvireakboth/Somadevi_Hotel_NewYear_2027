/* celebration.js - builds the full-screen popup and starts the fireworks. */

let celebrationStarted = false;
let celebrationBox = null;

// Create the overlay markup once and add it to the page.
// The overlay starts hidden. The HTML banner and the top-left brand are
// force-hidden with inline styles, and are only revealed when fireworks.js
// calls window.onFireworksTextShown().
function createCelebrationDOM() {
  // Use the SAME logo address the main page already loads, so it can
  // never be a different (broken) path. Falls back to the usual path.
  let heroLogo = document.querySelector('.hero-logo-img');
  let logoSrc = heroLogo ? heroLogo.src : './img/Somadevi-Angkor logo@3x.png';

  let box = document.createElement('div');
  box.id = 'celebration';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Happy New Year 2027');
  box.innerHTML =
    '<canvas id="fireworks-canvas"></canvas>' +
    '<button class="wish-close" type="button">Close</button>' +

    // ---- TOP-LEFT: SHINING LOGO + COLORED HOTEL NAME ----
    '<div class="wish-corner" style="opacity:0;visibility:hidden;transform:translateY(-8px);">' +
      '<div class="wish-logo">' +
        '<div class="wish-logo-shine">' +
          '<img class="wish-logo-img" src="../img/Somadevi-Angkor logo@3x.png" alt="Somadevi Angkor Hotel &amp; Spa Logo">' +
        '</div>' +
      '</div>' +
      '<div class="wish-brand">' +
        '<div class="wish-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</div>' +
        '<p class="wish-company">KHEK LEANG CO., LTD.</p>' +
        '<p class="wish-hotelname">HOTEL SOMADEVI ANGKOR RESORT &amp; SPA</p>' +
        '<p class="wish-place">SIEM REAP, KINGDOM OF CAMBODIA</p>' +
      '</div>' +
    '</div>' +

    // ---- CENTER: HAPPY NEW YEAR + MESSAGE + BOTTOM WISH ----
    '<div class="wish" style="opacity:0;visibility:hidden;transform:translateY(12px);">' +
      '<div class="wish-frame">' +
        '<h1 class="wish-title">' +
          '<span>HAPPY NEW YEAR</span>' +
          '<span class="wish-year">2027</span>' +
        '</h1>' +
        '<p class="wish-text">A new year, a fresh beginning, and endless possibilities. Wishing you happiness and success in every step ahead.</p>' +
        '<p class="wish-hotel">Warmest Wishes From All of Us at Hotel Somadevi Angkor Resort &amp; Spa</p>' +
      '</div>' +
    '</div>';
  document.body.appendChild(box);
  box.querySelector('.wish-close').addEventListener('click', stopCelebration);
  return box;
}

// Called automatically at midnight (no click needed)
function startCelebration() {
  if (celebrationStarted) return;
  celebrationStarted = true;

  celebrationBox = document.getElementById('celebration') || createCelebrationDOM();

  // Show the overlay so the canvas is on screen, but keep the
  // HTML banner hidden (inline style, untouched here).
  celebrationBox.classList.add('show');
  document.body.style.overflow = 'hidden';

  // Register the callback BEFORE starting fireworks.
  // fireworks.js will call this the instant the canvas text blooms.
  window.onFireworksTextShown = function () {
    window.onFireworksTextShown = null;
    if (!celebrationStarted || !celebrationBox) return;

    let wish = celebrationBox.querySelector('.wish');
    let corner = celebrationBox.querySelector('.wish-corner');

    // Reveal the HTML banner now.
    if (wish) {
      wish.style.transition = 'opacity 0.9s ease, transform 0.9s ease, visibility 0s';
      wish.style.opacity = '1';
      wish.style.visibility = 'visible';
      wish.style.transform = 'translateY(0)';
    }

    // Reveal the top-left logo + hotel name.
    if (corner) {
      corner.style.transition = 'opacity 0.9s ease, transform 0.9s ease, visibility 0s';
      corner.style.opacity = '1';
      corner.style.visibility = 'visible';
      corner.style.transform = 'translateY(0)';
    }
  };

  // Launch the rocket.
  startFireworks(document.getElementById('fireworks-canvas'));
}

// Optional: guests can close the popup. Fireworks stop only then.
function stopCelebration() {
  stopFireworks();

  if (celebrationBox) {
    celebrationBox.classList.remove('show');
  }

  document.body.style.overflow = '';
  celebrationStarted = false;
  celebrationBox = null;
  window.onFireworksTextShown = null;
}
