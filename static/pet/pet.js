// JARVIS Desk Pet — 月薪喵 Complete Edition
(function() {
var PATH = '/static/pet/';
var el, img, menu, audio;
var x, y, size = 180, volume = 0.6;
var dancing = false;
var isDragging = false, wasDragged = false, dragX, dragY;
var actionLocked = false;
var typing = false;
var idleTimer, moveInterval, bgmName = 'music.mp3';

// GIF mapping (loaded from localStorage or defaults)
var gifs = {};

var DEFAULT_GIFS = {
  idle: 'gifs/article1_9.gif',
  hover: 'gifs/article1_34.gif',
  hold: 'gifs/article1_24.gif',
  typing: 'review.gif',
  walk1: 'gifs/article2_16.gif',
  walk2: 'gifs/article2_35.gif',
  dance: 'gifs/article2_3.gif',
  catnip: 'gifs/article1_35.gif',
  music: 'gifs/article1_4.gif',
  love: 'gifs/article1_26.gif',
  screenshot: 'gifs/article2_60.gif',
  edgeBottom: 'gifs/article1_31.gif',
  edgeSide: 'gifs/article2_2.gif'
};
var walkToggle = false;
var EDGE_THRESHOLD = 30;

function checkEdgeProximity() {
  var chatBox = document.getElementById('chat-box');
  var chatRect = chatBox ? chatBox.getBoundingClientRect() : null;

  // Chat box area — pet overlapping with chat box
  if (chatRect && x + size >= chatRect.left && x <= chatRect.right &&
      y + size >= chatRect.top && y <= chatRect.bottom) {
    return 'bottom';
  }
  // Screen bottom edge
  if (y + size >= window.innerHeight - EDGE_THRESHOLD) {
    return 'bottom';
  }
  // Right edge
  if (x + size >= window.innerWidth - EDGE_THRESHOLD) {
    return 'right';
  }
  // Left edge
  if (x <= EDGE_THRESHOLD) {
    return 'left';
  }
  return null;
}

var edgeLooping = false;

function playEdgeAnimation(edge) {
  actionLocked = true;
  if (moveInterval) { clearInterval(moveInterval); moveInterval = null; }
  if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
  edgeLooping = true;
  if (edge === 'bottom') {
    setGif('edgeBottom');
  } else if (edge === 'left') {
    el.style.transform = 'scaleX(-1)';
    setGif('edgeSide');
  } else if (edge === 'right') {
    el.style.transform = 'scaleX(1)';
    setGif('edgeSide');
  }
}

function stopEdgeLoop() {
  edgeLooping = false;
  actionLocked = false;
  el.style.transform = 'scaleX(1)';
  setGif('idle');
  scheduleIdle();
}

function loadGifs() {
  gifs = Object.assign({}, DEFAULT_GIFS);
  try {
    var s = JSON.parse(localStorage.getItem('jarvis_pet_gifs') || '{}');
    for (var k in DEFAULT_GIFS) { if (s[k]) gifs[k] = s[k]; }
  } catch(e) {}
}

function saveGifs() {
  try { localStorage.setItem('jarvis_pet_gifs', JSON.stringify(gifs)); } catch(e) {}
}

// === Init ===
function init() {
  loadGifs();
  try {
    var s = JSON.parse(localStorage.getItem('jarvis_pet_settings') || '{}');
    if (s.size) size = s.size;
    if (s.volume !== undefined) volume = s.volume;
    if (s.bgm) bgmName = s.bgm;
  } catch(e) {}

  el = document.createElement('div');
  el.id = 'jarvis-pet';
  el.style.cssText = 'position:fixed;z-index:9999;cursor:pointer;width:'+size+'px;height:'+size+'px;transition:none;';
  img = document.createElement('img');
  img.draggable = false;
  img.style.cssText = 'width:100%;height:100%;object-fit:contain;pointer-events:none;image-rendering:auto;';
  el.appendChild(img);
  document.body.appendChild(el);

  audio = document.createElement('audio');
  audio.loop = true; audio.volume = volume;
  audio.src = PATH + bgmName;
  document.body.appendChild(audio);

  x = window.innerWidth - size - 60;
  y = window.innerHeight - size - 160;
  updatePos();
  setGif('idle');

  // Events
  el.addEventListener('mouseenter', function() {
    if (!isDragging && !dancing && !actionLocked && !typing) { dragX = undefined; setGif('hover'); }
  });
  el.addEventListener('mouseleave', function() { if (!isDragging && !dancing && !actionLocked) setGif('idle'); });

  el.addEventListener('mousedown', function(e) {
    if (e.button !== 0) return;
    if (dancing || actionLocked || typing) { dragX = undefined; e.preventDefault(); return; }
    if (edgeLooping) stopEdgeLoop();
    if (!dancing) setGif('hold');
    dragX = e.clientX - x; dragY = e.clientY - y;
    e.preventDefault();
  });

  document.addEventListener('mousemove', function(e) {
    if (!(dragX !== undefined)) return; // not in a potential drag
    var dx = Math.abs(e.clientX - dragX - x);
    var dy = Math.abs(e.clientY - dragY - y);
    if (dx > 3 || dy > 3) {
      if (!isDragging) { isDragging = true; wasDragged = true; }
    }
    if (!isDragging) return;
    x = Math.max(0, Math.min(e.clientX - dragX, window.innerWidth - size));
    y = Math.max(0, Math.min(e.clientY - dragY, window.innerHeight - size));
    updatePos();
  });

  document.addEventListener('mouseup', function() {
    if (isDragging) {
      isDragging = false;
      dragX = undefined;
      var edge = checkEdgeProximity();
      if (edge) { playEdgeAnimation(edge); return; }
      if (!dancing) { setGif('idle'); scheduleIdle(); }
    }
    if (!dancing && !wasDragged) setGif('idle');
    setTimeout(function() { wasDragged = false; }, 500);
  });

  el.addEventListener('click', function(e) {
    if (wasDragged) { wasDragged = false; return; }
    dragX = undefined; // prevent accidental drag during dance
    if (dancing) { stopDance(); } else { startDance(); }
    e.stopPropagation();
  });

  el.addEventListener('contextmenu', function(e) { e.preventDefault(); showMenu(e.clientX, e.clientY); });

  // Typing detection: any keypress triggers typing GIF
  var typingTimer;
  document.addEventListener('keydown', function(e) {
    if (dancing) return;
    // Ignore modifier keys alone
    if (['Shift','Control','Alt','Meta','CapsLock','Tab','Escape'].indexOf(e.key) >= 0) return;
    typing = true;
    dragX = undefined; isDragging = false;
    setGif('typing');
    if (typingTimer) clearTimeout(typingTimer);
    typingTimer = setTimeout(function() { typing = false; if (!dancing) { setGif('idle'); scheduleIdle(); } }, 2000);
  });

  document.addEventListener('click', function() { hideMenu(); });
  scheduleIdle();

  // Dance CSS
  var s = document.createElement('style');
  s.textContent = '@keyframes pet-dance{0%{transform:translateY(0) rotate(-8deg) scaleX(1)}50%{transform:translateY(-18px) rotate(0deg) scaleX(1.1)}100%{transform:translateY(0) rotate(8deg) scaleX(1)}}';
  document.head.appendChild(s);
}

// === GIF control ===
function setGif(name) {
  // If setting idle, stop all movement
  if (name === 'idle') {
    if (moveInterval) { clearInterval(moveInterval); moveInterval = null; }
    walking = false;
  }
  var src = gifs[name] || DEFAULT_GIFS[name] || DEFAULT_GIFS['idle'];
  if (src.indexOf('blob:') === 0 || src.indexOf('http') === 0) {
    img.src = src;
  } else {
    img.src = PATH + src;
  }
}

// === Position ===
function updatePos() { el.style.left = x + 'px'; el.style.top = y + 'px'; }

// === Dance ===
function startDance() {
  dancing = true; actionLocked = true;
  dragX = undefined; isDragging = false;
  setGif('dance');
  audio.play().catch(function(){});
  el.style.animation = 'pet-dance 0.4s ease-in-out infinite alternate';
}
function stopDance() {
  dancing = false; actionLocked = false; audio.pause(); audio.currentTime = 0;
  el.style.animation = '';
  if (moveInterval) { clearInterval(moveInterval); moveInterval = null; walking = false; }
  setGif('idle'); scheduleIdle();
}

// === Idle cycle ===
var walking = false;

function scheduleIdle() {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(function() {
    if (dancing || isDragging || walking || typing) { scheduleIdle(); return; }
    var acts = ['idle','walkLeft','walkRight'];
    var pick = acts[Math.floor(Math.random()*acts.length)];
    if (pick === 'idle') { setGif('idle'); scheduleIdle(); return; }
    startWalk(pick === 'walkLeft');
  }, 7000 + Math.random()*10000);
}

function startWalk(goLeft) {
  walking = true;
  if (goLeft) {
    setGif('walk1');
    el.style.transform = 'scaleX(1)';
  } else {
    setGif('walk2');
    el.style.transform = 'scaleX(1)';
  }
  var dist = 160 + Math.random() * 240;
  var targetX = goLeft ? x - dist : x + dist;
  targetX = Math.max(0, Math.min(targetX, window.innerWidth - size));
  var steps = 40;
  var dx = (targetX - x) / steps;
  var step = 0;
  if (moveInterval) clearInterval(moveInterval);
  moveInterval = setInterval(function() {
    step++;
    x += dx;
    updatePos();
    if (step >= steps) {
      clearInterval(moveInterval);
      moveInterval = null;
      walking = false;
      setGif('idle');
      scheduleIdle();
    }
  }, 100);
  setTimeout(function() {
    if (moveInterval) { clearInterval(moveInterval); moveInterval = null; }
    if (walking) { walking = false; setGif('idle'); scheduleIdle(); }
  }, 6000);
}

function doAction(name, autoStopMs) {
  if (edgeLooping) stopEdgeLoop();
  // Stop dance/BGM if currently dancing
  if (dancing) {
    dancing = false; actionLocked = false;
    audio.pause(); audio.currentTime = 0;
    el.style.animation = '';
  }
  actionLocked = true;
  if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
  if (moveInterval) { clearInterval(moveInterval); moveInterval = null; walking = false; }
  setGif(name);
  // Screenshot loops until capture ends (or auto-stops for system screenshot)
  if (name === 'screenshot') {
    var keepScreenshot = setInterval(function() { setGif('screenshot'); }, 2500);
    var origStop = stopScreenshotGif;
    stopScreenshotGif = function() {
      clearInterval(keepScreenshot);
      origStop();
      stopScreenshotGif = origStop;
    };
    if (autoStopMs) {
      setTimeout(function() { stopScreenshotGif(); }, autoStopMs);
    }
    return;
  }
  var duration = autoStopMs || 4000;
  setTimeout(function() {
    actionLocked = false;
    if (!dancing) { setGif('idle'); scheduleIdle(); }
  }, duration);
}

function stopScreenshotGif() {
  actionLocked = false;
  if (idleTimer) { clearTimeout(idleTimer); }
  setGif('idle'); scheduleIdle();
}

// === Menu ===
function showMenu(mx, my) {
  hideMenu();
  menu = document.createElement('div');
  menu.style.cssText = 'position:fixed;z-index:99999;left:'+mx+'px;top:'+my+'px;background:#fff;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,0.2);padding:8px 0;min-width:200px;font-size:13px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;';

  var items = [
    ['🐱 吸猫', function() { doAction('catnip'); }],
    ['🎧 听歌', function() { doAction('music'); }],
    ['❤️ 爱你', function() { doAction('love'); }],
    ['🕺 跳舞', function() { if (!dancing) startDance(); }],
    ['---'],
    ['📷 桌面截图', desktopScreenshot],
    ['---'],
    ['🖼️ 自定义待机GIF', function() { browseGifs('idle'); }],
    ['🖼️ 自定义悬浮GIF', function() { browseGifs('hover'); }],
    ['🖼️ 自定义按住GIF', function() { browseGifs('hold'); }],
    ['🖼️ 自定义打字GIF', function() { browseGifs('typing'); }],
    ['🖼️ 自定义跳舞GIF', function() { browseGifs('dance'); }],
    ['🖼️ 从本地选择GIF', function() { uploadGif('idle'); }],
    ['🔄 恢复全部默认GIF', resetGifs],
    ['---'],
    ['🎵 自定义跳舞BGM', pickBGM],
    ['🔄 恢复内置BGM', function() { bgmName='music.mp3'; audio.src=PATH+'music.mp3'; saveSettings(); }],
    ['---'],
    ['📏 大小: '+size+'px', changeSize],
    ['🔊 跳舞音量: '+Math.round(volume*100)+'%', changeVolume],
    ['---'],
    ['❌ 退出', function() { el.remove(); audio.remove(); hideMenu(); }],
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
      row.onclick = function(e) { e.stopPropagation(); item[1](); hideMenu(); };
      menu.appendChild(row);
    }
  });
  document.body.appendChild(menu);

  var mr = menu.getBoundingClientRect();
  if (mr.right > window.innerWidth) menu.style.left = Math.max(0, mx - mr.width) + 'px';
  if (mr.bottom > window.innerHeight) menu.style.top = Math.max(0, my - mr.height) + 'px';
  if (mr.top < 0) menu.style.top = '5px';
}

function hideMenu() { if (menu) { menu.remove(); menu = null; } }

// === Desktop Screenshot with area selection ===
function desktopScreenshot() {
  hideMenu();
  doAction('screenshot');
  // Create overlay
  var overlay = document.createElement('div');
  overlay.id = 'screenshot-overlay';
  overlay.style.cssText = 'position:fixed;z-index:99999;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.3);cursor:crosshair;';
  var tip = document.createElement('div');
  tip.textContent = '拖动鼠标框选截图区域，按 ESC 取消';
  tip.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:8px 20px;border-radius:20px;font-size:14px;z-index:100000;';
  overlay.appendChild(tip);

  var sel = document.createElement('div');
  sel.style.cssText = 'position:fixed;border:2px dashed #fff;background:rgba(255,255,255,0.15);display:none;z-index:99999;';
  overlay.appendChild(sel);

  var sx, sy, ex, ey;
  overlay.onmousedown = function(e) {
    sx = e.clientX; sy = e.clientY;
    sel.style.display = 'block';
    sel.style.left = sx + 'px'; sel.style.top = sy + 'px';
    sel.style.width = '0px'; sel.style.height = '0px';
  };
  overlay.onmousemove = function(e) {
    if (sx === undefined) return;
    ex = e.clientX; ey = e.clientY;
    sel.style.left = Math.min(sx, ex) + 'px';
    sel.style.top = Math.min(sy, ey) + 'px';
    sel.style.width = Math.abs(ex - sx) + 'px';
    sel.style.height = Math.abs(ey - sy) + 'px';
  };
  overlay.onmouseup = function() {
    if (sx === undefined || Math.abs(ex - sx) < 10) { overlay.remove(); stopScreenshotGif(); return; }
    overlay.remove();
    captureArea(Math.min(sx,ex), Math.min(sy,ey), Math.abs(ex-sx), Math.abs(ey-sy));
  };
  document.addEventListener('keydown', function esc(e) {
    if (e.key === 'Escape') { overlay.remove(); stopScreenshotGif(); document.removeEventListener('keydown', esc); }
  });
  document.body.appendChild(overlay);
}

function captureArea(left, top, w, h) {
  if (typeof html2canvas !== 'undefined') {
    html2canvas(document.body, { x: left, y: top, width: w, height: h, useCORS: true }).then(function(canvas) {
      canvas.toBlob(function(blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'JARVIS_' + Date.now() + '.png';
        a.click();
        stopScreenshotGif();
      });
    }).catch(function() { alert('截图失败'); stopScreenshotGif(); });
  } else {
    alert('截图库加载中，请刷新页面后重试');
    stopScreenshotGif();
  }
}

// === GIF browser (pick from 120+ built-in GIFs) ===
function browseGifs(action) {
  hideMenu();
  var overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;z-index:99998;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);';
  overlay.onclick = function() { overlay.remove(); };
  document.body.appendChild(overlay);

  var panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;z-index:99999;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,0.3);padding:16px;width:640px;max-height:80vh;overflow-y:auto;';

  var title = document.createElement('h3');
  title.textContent = '选择 ' + action + ' GIF（点击选中）';
  title.style.cssText = 'margin:0 0 12px;font-size:16px;';
  panel.appendChild(title);

  var grid = document.createElement('div');
  grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;';

  // Build list: built-in named GIFs + all numbered GIFs
  var builtin = ['idle','running','running-left','running-right','jumping','waving','waiting','review','failed'];
  var files = [];
  builtin.forEach(function(f) { files.push(PATH + f + '.gif'); });
  // Add all numbered GIFs from the gifs/ folder
  for (var a = 1; a <= 2; a++) {
    for (var b = 1; b <= 85; b++) {
      files.push(PATH + 'gifs/article' + a + '_' + b + '.gif');
    }
  }

  var count = 0;
  files.forEach(function(f) {
    var item = document.createElement('div');
    item.style.cssText = 'width:90px;height:90px;border:2px solid #eee;border-radius:8px;overflow:hidden;cursor:pointer;';
    item.onclick = function() {
      gifs[action] = f.replace(PATH, '');
      saveGifs();
      if (!dancing) setGif(action);
      overlay.remove();
      setTimeout(function() { if (!dancing) setGif('idle'); }, 1500);
    };
    var gi = document.createElement('img');
    gi.src = f;
    gi.style.cssText = 'width:100%;height:100%;object-fit:contain;';
    gi.onerror = function() { item.style.display = 'none'; };
    gi.onload = function() { count++; };
    item.appendChild(gi);
    grid.appendChild(item);
  });

  panel.appendChild(grid);
  overlay.appendChild(panel);
}

// === Custom GIF upload ===
function uploadGif(action) {
  var inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/gif';
  inp.onchange = function() {
    if (inp.files[0]) {
      var url = URL.createObjectURL(inp.files[0]);
      gifs[action] = url;
      saveGifs();
      if (!dancing) setGif(action);
      setTimeout(function() { if (!dancing) setGif('idle'); }, 2000);
    }
  };
  inp.click();
}

function resetGifs() {
  gifs = Object.assign({}, DEFAULT_GIFS);
  saveGifs();
  if (!dancing) setGif('idle');
}

// === BGM ===
function pickBGM() {
  var inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'audio/*';
  inp.onchange = function() {
    if (inp.files[0]) {
      bgmName = 'custom';
      audio.src = URL.createObjectURL(inp.files[0]);
      saveSettings();
    }
  };
  inp.click();
}

function changeSize() {
  var ns = parseInt(prompt('月薪喵大小 (80-400px):', size));
  if (ns >= 80 && ns <= 400) { size = ns; el.style.width = size+'px'; el.style.height = size+'px'; saveSettings(); }
}

function changeVolume() {
  var nv = parseInt(prompt('跳舞音量 (0-100):', Math.round(volume*100)));
  if (nv >= 0 && nv <= 100) { volume = nv/100; audio.volume = volume; saveSettings(); }
}

function saveSettings() {
  try { localStorage.setItem('jarvis_pet_settings', JSON.stringify({size:size,volume:volume,bgm:bgmName})); } catch(e) {}
}

document.addEventListener('DOMContentLoaded', init);
})();
