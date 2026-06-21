// JARVIS Desk Pet — CSS Golden Retriever (vector, always crisp)
(function() {

var el, x, y, targetX, targetY, speed = 2;
var moveTimer, behaveTimer;

function init() {
  el = document.createElement('div');
  el.id = 'jarvis-pet';
  el.title = '🐕 JARVIS — 金毛管家';
  el.innerHTML =
    '<div class="pet-body">' +
      '<div class="pet-ear left"></div>' +
      '<div class="pet-ear right"></div>' +
      '<div class="pet-head">' +
        '<div class="pet-eye left"></div>' +
        '<div class="pet-eye right"></div>' +
        '<div class="pet-nose"></div>' +
        '<div class="pet-mouth"></div>' +
        '<div class="pet-tongue"></div>' +
      '</div>' +
      '<div class="pet-tail"></div>' +
      '<div class="pet-paw fl"></div>' +
      '<div class="pet-paw fr"></div>' +
      '<div class="pet-paw bl"></div>' +
      '<div class="pet-paw br"></div>' +
      '<div class="pet-shadow"></div>' +
    '</div>';
  document.body.appendChild(el);

  // Start position
  x = window.innerWidth - 220;
  y = window.innerHeight - 320;
  el.style.left = x + 'px';
  el.style.top = y + 'px';

  el.onclick = function() { bark(); };
  scheduleBehavior();
}

function setState(cls) {
  el.className = cls || '';
}

function bark() {
  setState('barking');
  setTimeout(function() { setState(''); scheduleBehavior(); }, 600);
}

function walkTo(nx, ny) {
  targetX = Math.max(10, Math.min(nx, window.innerWidth - 180));
  targetY = Math.max(10, Math.min(ny, window.innerHeight - 340));
  setState('walking');
  if (targetX < x) {
    el.style.transform = 'scaleX(-1)';
  } else {
    el.style.transform = 'scaleX(1)';
  }
  startMoving();
}

function startMoving() {
  if (moveTimer) clearInterval(moveTimer);
  moveTimer = setInterval(moveStep, 30);
}

function moveStep() {
  var dx = targetX - x;
  var dy = targetY - y;
  var dist = Math.sqrt(dx*dx + dy*dy);
  if (dist < 5) {
    clearInterval(moveTimer); moveTimer = null;
    setState('');
    scheduleBehavior();
    return;
  }
  x += (dx / dist) * speed;
  y += (dy / dist) * speed;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
}

function scheduleBehavior() {
  if (behaveTimer) clearTimeout(behaveTimer);
  behaveTimer = setTimeout(randomBehavior, 2000 + Math.random() * 6000);
}

function randomBehavior() {
  var r = Math.random();
  if (r < 0.35) {
    // Walk to random spot
    walkTo(20 + Math.random() * (window.innerWidth - 200), 80 + Math.random() * (window.innerHeight - 400));
  } else if (r < 0.55) {
    // Sit
    setState('sitting');
    scheduleBehavior();
  } else if (r < 0.7) {
    // Sleep
    setState('sleeping');
    setTimeout(function() { setState(''); scheduleBehavior(); }, 6000 + Math.random() * 4000);
  } else {
    setState('');
    scheduleBehavior();
  }
}

// Go near chat input when user focuses it
document.addEventListener('DOMContentLoaded', function() {
  init();
  var ci = document.getElementById('chat-input');
  if (ci) {
    ci.addEventListener('focus', function() {
      var rect = ci.getBoundingClientRect();
      walkTo(rect.left + rect.width + 80, rect.top - 100);
    });
  }
});

})();
