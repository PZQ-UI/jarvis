// JARVIS Desk Pet — 月薪喵 Complete Edition
(function() {
var PATH = '/static/pet/';
var el, img, menu, audio;
var x, y, size = 180, volume = 0.6;
var state = 'idle'; // idle, hover, hold, typing, dance, fan, sleep, love
var dancing = false;
var facing = 1;
var dragX, dragY, isDragging = false;
var idleTimer, bgmName = 'music.mp3';

// === Init ===
function init() {
  // Load saved settings
  try {
    var s = JSON.parse(localStorage.getItem('jarvis_pet_settings') || '{}');
    if (s.size) size = s.size;
    if (s.volume !== undefined) volume = s.volume;
    if (s.bgm) bgmName = s.bgm;
  } catch(e) {}

  el = document.createElement('div');
  el.id = 'jarvis-pet';
  el.style.cssText = 'position:fixed;z-index:9999;cursor:pointer;width:'+size+'px;height:'+size+'px;';
  img = document.createElement('img');
  img.draggable = false;
  img.style.cssText = 'width:100%;height:100%;object-fit:contain;pointer-events:none;';
  el.appendChild(img);
  document.body.appendChild(el);

  // Audio
  audio = document.createElement('audio');
  audio.loop = true;
  audio.volume = volume;
  audio.src = PATH + bgmName;
  document.body.appendChild(audio);

  x = window.innerWidth - size - 60;
  y = window.innerHeight - size - 160;
  updatePos();
  setState('idle');

  // === Event handlers ===
  el.addEventListener('mouseenter', function() { if (!isDragging && !dancing) setState('hover'); });
  el.addEventListener('mouseleave', function() { if (!isDragging && !dancing) setState('idle'); });

  el.addEventListener('mousedown', function(e) {
    if (e.button === 0) {
      if (dancing) { stopDance(); return; }
      isDragging = true;
      setState('hold');
      dragX = e.clientX - x;
      dragY = e.clientY - y;
      e.preventDefault();
    }
  });

  document.addEventListener('mousemove', function(e) {
    if (!isDragging) return;
    x = e.clientX - dragX;
    y = e.clientY - dragY;
    x = Math.max(0, Math.min(x, window.innerWidth - size));
    y = Math.max(0, Math.min(y, window.innerHeight - size));
    updatePos();
  });

  document.addEventListener('mouseup', function() {
    if (isDragging) {
      isDragging = false;
      if (!dancing) setState('idle');
    }
  });

  // Click to dance/stop
  el.addEventListener('click', function(e) {
    if (isDragging) { isDragging = false; return; }
    if (dancing) { stopDance(); } else { startDance(); }
    e.stopPropagation();
  });

  // Right-click menu
  el.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    showMenu(e.clientX, e.clientY);
  });

  // Typing detection
  var ci = document.getElementById('chat-input');
  if (ci) {
    ci.addEventListener('focus', function() { if (!dancing) setState('typing'); });
    ci.addEventListener('blur', function() { if (!dancing) setState('idle'); });
  }

  // Hide menu on click elsewhere
  document.addEventListener('click', function() { hideMenu(); });

  // Idle cycle
  scheduleIdle();
}

// === State Management ===
function setState(s) {
  state = s;
  var map = {
    idle: 'idle.gif',
    hover: 'waving.gif',
    hold: 'jumping.gif',
    typing: 'review.gif',
    dance: 'jumping.gif',
    fan: 'idle.gif',   // using idle + CSS overlay
    sleep: 'waiting.gif',
    love: 'waving.gif',
  };
  img.src = PATH + (map[s] || 'idle.gif');
}

function updatePos() {
  el.style.left = x + 'px';
  el.style.top = y + 'px';
}

// === Dance ===
function startDance() {
  dancing = true;
  setState('dance');
  audio.play().catch(function(){});
  el.style.animation = 'pet-dance 0.3s ease-in-out infinite alternate';
}

function stopDance() {
  dancing = false;
  audio.pause();
  audio.currentTime = 0;
  el.style.animation = '';
  setState('idle');
  scheduleIdle();
}

// === Idle cycle ===
function scheduleIdle() {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(function() {
    if (dancing || isDragging) { scheduleIdle(); return; }
    var actions = ['idle', 'sleep', 'love', 'fan'];
    var pick = actions[Math.floor(Math.random() * actions.length)];
    if (pick === 'idle') { setState('idle'); scheduleIdle(); return; }
    setState(pick);
    setTimeout(function() { setState('idle'); scheduleIdle(); }, 4000 + Math.random() * 3000);
  }, 6000 + Math.random() * 10000);
}

// === Custom Right-Click Menu ===
function showMenu(mx, my) {
  hideMenu();
  menu = document.createElement('div');
  menu.id = 'pet-menu';
  menu.style.cssText = 'position:fixed;z-index:99999;left:'+mx+'px;top:'+my+'px;background:#fff;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,0.2);padding:8px 0;min-width:180px;font-size:14px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;';

  var items = [
    ['💨 吹风扇', function() { action('fan'); }],
    ['😴 睡觉', function() { action('sleep'); }],
    ['❤️ 爱你', function() { action('love'); }],
    ['🕺 跳舞', function() { if(dancing) stopDance(); else startDance(); }],
    ['---'],
    ['📷 截图', screenshot],
    ['---'],
    ['🎵 自定义BGM', function() { pickBGM(); }],
    ['🔄 恢复内置BGM', function() { bgmName='music.mp3'; audio.src=PATH+'music.mp3'; saveSettings(); }],
    ['---'],
    ['📏 大小: ' + size + 'px', function() { changeSize(); }],
    ['🔊 音量: ' + Math.round(volume*100) + '%', function() { changeVolume(); }],
    ['---'],
    ['❌ 退出', function() { el.remove(); if(audio) audio.remove(); hideMenu(); }],
  ];

  items.forEach(function(item) {
    if (item[0] === '---') {
      var sep = document.createElement('div');
      sep.style.cssText = 'border-top:1px solid #eee;margin:4px 0;';
      menu.appendChild(sep);
    } else {
      var row = document.createElement('div');
      row.textContent = item[0];
      row.style.cssText = 'padding:8px 20px;cursor:pointer;white-space:nowrap;';
      row.onmouseenter = function() { row.style.background = '#f5f5f5'; };
      row.onmouseleave = function() { row.style.background = ''; };
      row.onclick = function() { item[1](); hideMenu(); };
      menu.appendChild(row);
    }
  });

  document.body.appendChild(menu);
  // Keep menu in viewport
  var mr = menu.getBoundingClientRect();
  if (mr.right > window.innerWidth) menu.style.left = (mx - mr.width) + 'px';
  if (mr.bottom > window.innerHeight) menu.style.top = (my - mr.height) + 'px';
}

function hideMenu() {
  if (menu) { menu.remove(); menu = null; }
}

function action(name) {
  setState(name);
  setTimeout(function() { if (!dancing) { setState('idle'); scheduleIdle(); } }, 3000);
}

// === Screenshot ===
function screenshot() {
  var canvas = document.createElement('canvas');
  canvas.width = size * 2;
  canvas.height = size * 2;
  var ctx = canvas.getContext('2d');
  var tmpImg = new Image();
  tmpImg.crossOrigin = 'anonymous';
  tmpImg.src = img.src;
  tmpImg.onload = function() {
    ctx.drawImage(tmpImg, 0, 0, size*2, size*2);
    canvas.toBlob(function(blob) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = '月薪喵_'+Date.now()+'.png';
      a.click();
      URL.revokeObjectURL(url);
    });
  };
}

// === BGM picker ===
function pickBGM() {
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = 'audio/*';
  input.onchange = function() {
    if (input.files[0]) {
      bgmName = 'custom';
      audio.src = URL.createObjectURL(input.files[0]);
      saveSettings();
    }
  };
  input.click();
}

// === Size control ===
function changeSize() {
  var ns = parseInt(prompt('月薪喵大小 (80-400px):', size));
  if (ns && ns >= 80 && ns <= 400) {
    size = ns;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    saveSettings();
  }
}

// === Volume control ===
function changeVolume() {
  var nv = parseInt(prompt('音量 (0-100):', Math.round(volume*100)));
  if (!isNaN(nv) && nv >= 0 && nv <= 100) {
    volume = nv / 100;
    audio.volume = volume;
    saveSettings();
  }
}

// === Settings persistence ===
function saveSettings() {
  try {
    localStorage.setItem('jarvis_pet_settings', JSON.stringify({
      size: size, volume: volume, bgm: bgmName
    }));
  } catch(e) {}
}

// === Start ===
document.addEventListener('DOMContentLoaded', init);

// CSS dance animation
var style = document.createElement('style');
style.textContent = '@keyframes pet-dance{0%{transform:translateY(0) rotate(-5deg)}100%{transform:translateY(-15px) rotate(5deg)}}';
document.head.appendChild(style);

})();
