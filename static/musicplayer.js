// JARVIS — Hand-drawn Retro TV Music Player
(function() {
  var playlist = [
    { name: '内置BGM', src: '/static/pet/music.mp3' },
  ];
  var currentIdx = 0;
  var audio = new Audio();
  var el, isOpen = false;

  function loadPlaylist() {
    try {
      var s = localStorage.getItem('jarvis_playlist');
      if (s) playlist = JSON.parse(s);
    } catch(e) {}
    var day = new Date().getDate();
    currentIdx = day % playlist.length;
  }

  function savePlaylist() {
    try { localStorage.setItem('jarvis_playlist', JSON.stringify(playlist)); } catch(e) {}
  }

  function play(idx) {
    if (idx !== undefined) currentIdx = idx;
    audio.src = playlist[currentIdx].src;
    audio.play().catch(function(){});
    updateUI();
  }

  function togglePlay() {
    if (audio.paused) { audio.play().catch(function(){}); }
    else { audio.pause(); }
    updateUI();
  }

  function prev() { play((currentIdx - 1 + playlist.length) % playlist.length); }
  function next() { play((currentIdx + 1) % playlist.length); }

  function updateUI() {
    var nameEl = document.getElementById('tv-song-name');
    if (nameEl) nameEl.textContent = playlist[currentIdx].name;
    var btn = document.getElementById('tv-play-btn');
    if (btn) btn.textContent = audio.paused ? '▶' : '⏸';
    var prog = document.getElementById('tv-progress');
    if (prog && audio.duration) prog.value = (audio.currentTime / audio.duration) * 100;
  }

  // Hand-drawn yarn ball SVG (closed state)
  var YARN_SVG = '<svg width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 2" opacity="0.8"/><circle cx="24" cy="24" r="10" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3" opacity="0.6"/><path d="M24 8 Q32 16 24 20 Q16 24 24 28 Q32 32 24 40" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2" opacity="0.5"/><circle cx="24" cy="24" r="4" fill="currentColor" opacity="0.3"/></svg>';

  // Hand-drawn TV SVG (open state)
  var TV_SVG = '<svg width="140" height="100" viewBox="0 0 140 100"><rect x="10" y="30" width="90" height="60" rx="6" fill="var(--card-bg)" stroke="currentColor" stroke-width="2.5" stroke-dasharray="2 1" opacity="0.9"/><rect x="18" y="38" width="74" height="44" rx="3" fill="var(--greeting-bg)" opacity="0.8"/><line x1="10" y1="30" x2="4" y2="14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="4" cy="12" r="3" fill="currentColor" opacity="0.7"/><rect x="10" y="100" width="10" height="8" rx="2" fill="currentColor" opacity="0.6"/><rect x="36" y="100" width="10" height="8" rx="2" fill="currentColor" opacity="0.6"/><rect x="66" y="100" width="10" height="8" rx="2" fill="currentColor" opacity="0.6"/><text x="55" y="54" text-anchor="middle" font-size="9" fill="var(--accent)" font-style="italic">♪</text></svg>';

  function buildTV() {
    el = document.createElement('div');
    el.id = 'music-tv';
    el.title = '📺 音乐播放器 · 每日一曲';
    el.innerHTML =
      '<div class="tv-icon yarn" id="tv-icon">' + YARN_SVG + '</div>' +
      '<div class="tv-panel" id="tv-panel" style="display:none;">' +
        '<div class="tv-drawing">' + TV_SVG + '</div>' +
        '<div class="tv-info-row"><span>📻</span><span id="tv-song-name">--</span></div>' +
        '<input type="range" id="tv-progress" min="0" max="100" value="0" class="tv-progress">' +
        '<div class="tv-controls">' +
          '<button id="tv-prev-btn" class="tv-btn">⏮</button>' +
          '<button id="tv-play-btn" class="tv-btn">▶</button>' +
          '<button id="tv-next-btn" class="tv-btn">⏭</button>' +
        '</div>' +
        '<div class="tv-playlist" id="tv-playlist"></div>' +
        '<div class="tv-add">+ 添加歌曲</div>' +
      '</div>';
    document.body.appendChild(el);

    el.querySelector('#tv-icon').onclick = function() { togglePanel(); };
    document.getElementById('tv-play-btn').onclick = function(e) { e.stopPropagation(); togglePlay(); };
    document.getElementById('tv-prev-btn').onclick = function(e) { e.stopPropagation(); prev(); };
    document.getElementById('tv-next-btn').onclick = function(e) { e.stopPropagation(); next(); };
    document.getElementById('tv-progress').oninput = function(e) {
      e.stopPropagation();
      if (audio.duration) audio.currentTime = (this.value / 100) * audio.duration;
    };
    el.querySelector('.tv-add').onclick = function(e) { e.stopPropagation(); addSong(); };

    audio.ontimeupdate = updateUI;
    audio.onended = next;
    audio.onloadedmetadata = updateUI;
    renderPlaylist();
    play();
  }

  function togglePanel() {
    isOpen = !isOpen;
    var panel = document.getElementById('tv-panel');
    var icon = document.getElementById('tv-icon');
    if (isOpen) {
      panel.style.display = 'block';
      icon.style.display = 'none';
    } else {
      panel.style.display = 'none';
      icon.style.display = 'block';
    }
  }

  function renderPlaylist() {
    var list = document.getElementById('tv-playlist');
    if (!list) return;
    list.innerHTML = '<div style="font-size:11px;color:var(--text3);margin-bottom:4px;">歌单</div>';
    playlist.forEach(function(s, i) {
      var row = document.createElement('div');
      row.textContent = (i === currentIdx ? '♪ ' : '  ') + s.name;
      row.style.cssText = 'font-size:11px;padding:2px 0;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
      if (i === currentIdx) row.style.color = 'var(--accent2)';
      row.onclick = function(e) { e.stopPropagation(); play(i); renderPlaylist(); };
      row.oncontextmenu = function(e) { e.stopPropagation(); e.preventDefault(); removeSong(i); };
      list.appendChild(row);
    });
  }

  function addSong() {
    var name = prompt('歌曲名：', '');
    if (!name) return;
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'audio/*';
    inp.onchange = function() {
      if (inp.files[0]) {
        playlist.push({ name: name, src: URL.createObjectURL(inp.files[0]) });
        savePlaylist();
        renderPlaylist();
        play(playlist.length - 1);
      }
    };
    inp.click();
  }

  function removeSong(i) {
    if (playlist.length <= 1) return;
    if (confirm('删除「' + playlist[i].name + '」？')) {
      playlist.splice(i, 1);
      savePlaylist();
      if (currentIdx >= playlist.length) currentIdx = 0;
      renderPlaylist();
      play(currentIdx);
    }
  }

  function init() {
    loadPlaylist();
    buildTV();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
