// JARVIS Desk Pet — Golden Retriever
(function() {

var SPRITE_PATH = '/static/pet/';
var SPRITES = {
  idle:      { file: 'Golden-Retriever-idle.png',       frames: 10, fps: 6 },
  walk:      { file: 'Golden-Retriever-walk.png',       frames: 8,  fps: 8 },
  run:       { file: 'Golden-Retriever-run.png',        frames: 8,  fps: 10 },
  sit:       { file: 'Golden-Retriever-sitting.png',    frames: 1,  fps: 1 },
  sleep:     { file: 'Golden-Retriever-sleeping.png',   frames: 1,  fps: 1 },
  bark:      { file: 'Golden-Retriever-bark.png',       frames: 3,  fps: 5 },
  itch:      { file: 'Golden-Retriever-itching.png',    frames: 2,  fps: 3 },
  lick:      { file: 'Golden-Retriever-licking1.png',   frames: 4,  fps: 5 },
  liedown:   { file: 'Golden-Retriever-lying-down.png', frames: 7,  fps: 5 },
  stretch:   { file: 'Golden-Retriever-stretching.png', frames: 10, fps: 6 },
};

var SIZE = 140; // display size in px
var currentAnim = 'idle';
var animFrame = 0;
var animTimer = null;
var moveTimer = null;
var behaveTimer = null;

var el, frameEl;
var x = 0, y = 0;
var targetX = 0, targetY = 0;
var speed = 1.5;

function init() {
  el = document.createElement('div');
  el.id = 'jarvis-pet';
  el.title = '🐕 JARVIS — 金毛管家';
  el.innerHTML = '<div id="jarvis-pet-frame"></div>';
  document.body.appendChild(el);
  frameEl = document.getElementById('jarvis-pet-frame');

  // Start position
  x = window.innerWidth - 200;
  y = window.innerHeight - 260;
  el.style.left = x + 'px';
  el.style.top = y + 'px';

  // Click to interact
  el.onclick = function() { doAction('bark'); };

  // Start animation loop
  playAnim('idle');
  scheduleBehavior();
}

function playAnim(name) {
  if (currentAnim === name && animTimer) return;
  currentAnim = name;
  animFrame = 0;
  var s = SPRITES[name];
  if (!s) return;

  frameEl.style.backgroundImage = 'url(' + SPRITE_PATH + s.file + ')';
  frameEl.style.backgroundSize = (SIZE * s.frames) + 'px ' + SIZE + 'px';

  if (animTimer) clearInterval(animTimer);

  function tick() {
    animFrame = (animFrame + 1) % s.frames;
    frameEl.style.backgroundPosition = (-animFrame * SIZE) + 'px 0px';
  }
  tick();
  animTimer = setInterval(tick, 1000 / s.fps);
}

function doAction(name) {
  playAnim(name);
  // For one-shot animations, return to idle
  if (name === 'bark' || name === 'itch' || name === 'stretch') {
    setTimeout(function() { playAnim('idle'); scheduleBehavior(); }, 800 * SPRITES[name].frames / SPRITES[name].fps);
  }
}

function scheduleBehavior() {
  if (behaveTimer) clearTimeout(behaveTimer);
  var delay = 3000 + Math.random() * 8000;
  behaveTimer = setTimeout(randomBehavior, delay);
}

function randomBehavior() {
  var r = Math.random();
  if (r < 0.3) {
    // Walk to random position
    targetX = 50 + Math.random() * (window.innerWidth - 200);
    targetY = 80 + Math.random() * (window.innerHeight - 320);
    playAnim('walk');
    startMoving();
  } else if (r < 0.45) {
    // Sit down
    playAnim('sit');
    scheduleBehavior();
  } else if (r < 0.55) {
    // Lie down
    playAnim('liedown');
    setTimeout(function() { playAnim('idle'); scheduleBehavior(); }, 5000);
  } else if (r < 0.65) {
    // Sleep
    playAnim('sleep');
    setTimeout(function() { playAnim('idle'); scheduleBehavior(); }, 8000);
  } else if (r < 0.75) {
    // Stretch
    doAction('stretch');
  } else if (r < 0.85) {
    // Itch
    doAction('itch');
  } else {
    // Just idle
    playAnim('idle');
    scheduleBehavior();
  }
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
    clearInterval(moveTimer);
    moveTimer = null;
    playAnim('idle');
    scheduleBehavior();
    return;
  }

  x += (dx / dist) * speed;
  y += (dy / dist) * speed;

  // Flip sprite based on direction
  if (dx < 0) {
    el.style.transform = 'scaleX(-1)';
  } else {
    el.style.transform = 'scaleX(1)';
  }

  el.style.left = x + 'px';
  el.style.top = y + 'px';
}

// Watch for chat — when user types, dog sits nearby
function onChatFocus() {
  targetX = 600;
  targetY = 250;
  playAnim('walk');
  startMoving();
  setTimeout(function() {
    clearInterval(moveTimer);
    moveTimer = null;
    playAnim('sit');
  }, 2500);
}

document.addEventListener('DOMContentLoaded', function() {
  init();
  // Sit near chat input when focused
  var ci = document.getElementById('chat-input');
  if (ci) ci.addEventListener('focus', onChatFocus);
});

})();
