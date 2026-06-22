// JARVIS — Retro TV Music Player
(function() {
  var playlist = [
    { name: '内置BGM', src: '/static/pet/music.mp3' },
  ];
  var currentIdx = 0;
  var audio = new Audio();
  var el, panel, isOpen = false;

  function loadPlaylist() {
    try {
      var s = localStorage.getItem('jarvis_playlist');
      if (s) playlist = JSON.parse(s);
    } catch(e) {}
    // Daily rotation: different song each day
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

  function buildTV() {
    el = document.createElement('div');
    el.id = 'music-tv';
    el.title = '📺 音乐播放器';
    el.innerHTML =
      '<div class="tv-antenna"></div>' +
      '<div class="tv-body">' +
        '<div class="tv-screen" id="tv-screen">' +
          '<div class="tv-info">' +
            '<span>📻</span>' +
            '<span id="tv-song-name" style="font-size:12px;">--</span>' +
          '</div>' +
          '<input type="range" id="tv-progress" min="0" max="100" value="0" class="tv-progress">' +
          '<div class="tv-controls">' +
            '<button id="tv-prev-btn" class="tv-btn">⏮</button>' +
            '<button id="tv-play-btn" class="tv-btn">▶</button>' +
            '<button id="tv-next-btn" class="tv-btn">⏭</button>' +
          '</div>' +
          '<div class="tv-playlist" id="tv-playlist"></div>' +
          '<div class="tv-add">+ 添加歌曲</div>' +
        '</div>' +
        '<div class="tv-legs"><div></div><div></div></div>' +
      '</div>';
    document.body.appendChild(el);

    // Events
    document.getElementById('tv-play-btn').onclick = togglePlay;
    document.getElementById('tv-prev-btn').onclick = prev;
    document.getElementById('tv-next-btn').onclick = next;
    document.getElementById('tv-progress').oninput = function() {
      if (audio.duration) audio.currentTime = (this.value / 100) * audio.duration;
    };
    el.querySelector('.tv-add').onclick = addSong;

    // Click TV body to open/close
    el.querySelector('.tv-body').onclick = function(e) {
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
      isOpen = !isOpen;
      el.classList.toggle('open', isOpen);
    };

    audio.ontimeupdate = updateUI;
    audio.onended = next;
    audio.onloadedmetadata = updateUI;
    renderPlaylist();

    // Auto-play daily song
    play();
  }

  function renderPlaylist() {
    var list = document.getElementById('tv-playlist');
    if (!list) return;
    list.innerHTML = '<div style="font-size:11px;color:#888;margin-bottom:4px;">歌单</div>';
    playlist.forEach(function(s, i) {
      var row = document.createElement('div');
      row.textContent = (i === currentIdx ? '♪ ' : '  ') + s.name;
      row.style.cssText = 'font-size:11px;padding:2px 0;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
      if (i === currentIdx) row.style.color = '#e94560';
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
