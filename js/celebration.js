/* celebration.js - builds the full-screen popup and starts the fireworks. */

let celebrationStarted = false;
let celebrationBox = null;

// Create the overlay markup once and add it to the page.
// The overlay starts hidden. The HTML banner is force-hidden with
// inline styles, and is only revealed when fireworks.js calls
// window.onFireworksTextShown().
function createCelebrationDOM() {
  let box = document.createElement('div');
  box.id = 'celebration';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Happy New Year 2027');
  box.innerHTML =
    '<canvas id="fireworks-canvas"></canvas>' +
    '<button class="wish-close" type="button">Close</button>' +
    '<div class="wish" style="opacity:0;visibility:hidden;transform:translateY(12px);">' +
      '<div class="wish-frame">' +
        '<h1 class="wish-title">' +
          '<span>HAPPY NEW YEAR</span>' +
          '<span class="wish-year">2027</span>' +
        '</h1>' +
        '<p class="wish-text">May the New Year bring you happiness, success, prosperity, and unforgettable moments.</p>' +
        '<p class="wish-hotel">Warmest Wishes From All of Us at ' + CONFIG.hotelName + '</p>' +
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
    if (!wish) return;

    // Reveal the HTML banner now.
    wish.style.transition = 'opacity 0.9s ease, transform 0.9s ease, visibility 0s';
    wish.style.opacity = '1';
    wish.style.visibility = 'visible';
    wish.style.transform = 'translateY(0)';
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