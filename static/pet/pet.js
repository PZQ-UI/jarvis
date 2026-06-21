// JARVIS Desk Pet — 月薪喵 (Yuexin Miao)
(function() {

var PET_PATH = '/static/pet/';
var el, img, x, y, targetX, targetY;
var speed = 3, moveTimer, behaveTimer;
var facing = 1; // 1=right, -1=left

function init() {
  el = document.createElement('div');
  el.id = 'jarvis-pet';
  el.title = '🐱 月薪喵';
  el.style.cssText = 'position:fixed;z-index:9999;cursor:pointer;width:180px;height:180px;';
  img = document.createElement('img');
  img.draggable = false;
  img.style.cssText = 'width:100%;height:100%;object-fit:contain;';
  img.src = PET_PATH + 'idle.gif';
  el.appendChild(img);
  document.body.appendChild(el);

  x = window.innerWidth - 240;
  y = window.innerHeight - 340;
  updatePos();

  el.onclick = function() { jump(); };

  scheduleBehavior();
}

function updatePos() {
  el.style.left = x + 'px';
  el.style.top = y + 'px';
}

function setGif(name) {
  img.src = PET_PATH + name + '.gif';
}

function jump() {
  setGif('jumping');
  setTimeout(function() { setGif('idle'); scheduleBehavior(); }, 800);
}

function wave() {
  setGif('waving');
  setTimeout(function() { setGif('idle'); scheduleBehavior(); }, 1200);
}

function walkTo(nx, ny) {
  targetX = Math.max(10, Math.min(nx, window.innerWidth - 200));
  targetY = Math.max(10, Math.min(ny, window.innerHeight - 340));

  if (targetX < x) {
    if (facing !== -1) { facing = -1; el.style.transform = 'scaleX(-1)'; }
  } else {
    if (facing !== 1) { facing = 1; el.style.transform = 'scaleX(1)'; }
  }

  setGif('running');
  startMoving();
}

function startMoving() {
  if (moveTimer) clearInterval(moveTimer);
  moveTimer = setInterval(moveStep, 25);
}

function moveStep() {
  var dx = targetX - x;
  var dy = targetY - y;
  var dist = Math.sqrt(dx*dx + dy*dy);
  if (dist < 6) {
    clearInterval(moveTimer); moveTimer = null;
    setGif('idle');
    scheduleBehavior();
    return;
  }
  x += (dx / dist) * speed;
  y += (dy / dist) * speed;
  updatePos();
}

function scheduleBehavior() {
  if (behaveTimer) clearTimeout(behaveTimer);
  behaveTimer = setTimeout(randomBehavior, 2500 + Math.random() * 7000);
}

function randomBehavior() {
  var r = Math.random();
  if (r < 0.4) {
    // Walk somewhere
    walkTo(30 + Math.random() * (window.innerWidth - 260), 100 + Math.random() * (window.innerHeight - 460));
  } else if (r < 0.6) {
    // Sit and wait
    setGif('waiting');
    setTimeout(function() { setGif('idle'); scheduleBehavior(); }, 4000 + Math.random() * 4000);
  } else if (r < 0.75) {
    // Wave
    wave();
  } else if (r < 0.9) {
    // Review / look around
    setGif('review');
    setTimeout(function() { setGif('idle'); scheduleBehavior(); }, 3000);
  } else {
    // Failed / fall
    setGif('failed');
    setTimeout(function() { setGif('idle'); scheduleBehavior(); }, 2000);
  }
}

document.addEventListener('DOMContentLoaded', function() {
  init();
  // Go near chat when user focuses input
  var ci = document.getElementById('chat-input');
  if (ci) {
    ci.addEventListener('focus', function() {
      var rect = ci.getBoundingClientRect();
      walkTo(rect.left + rect.width + 100, rect.top - 140);
      setTimeout(function() {
        clearInterval(moveTimer); moveTimer = null;
        setGif('waiting');
      }, 3000);
    });
  }
});

})();
