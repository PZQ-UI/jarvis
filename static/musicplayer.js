// JARVIS — Hand-drawn Retro TV Music Player
(function() {
  var playlist = [
    { name: '内置BGM', src: '/static/pet/music.mp3' },
  ];
  // Daily hot songs — rotated from public preview URLs
  var dailyHits = [
    { name: '每日推荐 🎵 晴天 — 周杰伦', src: '' },
    { name: '每日推荐 🎵 夜曲 — 周杰伦', src: '' },
    { name: '每日推荐 🎵 稻香 — 周杰伦', src: '' },
    { name: '每日推荐 🎵 起风了 — 买辣椒也用券', src: '' },
    { name: '每日推荐 🎵 孤勇者 — 陈奕迅', src: '' },
    { name: '每日推荐 🎵 错位时空 — 艾辰', src: '' },
    { name: '每日推荐 🎵 赤伶 — HITA', src: '' },
  ];
  var currentIdx = 0;
  var audio = new Audio();
  var el, isOpen = false;

  function loadPlaylist() {
    try {
      var s = localStorage.getItem('jarvis_playlist');
      if (s) playlist = JSON.parse(s);
    } catch(e) {}
    // Daily hot song at index 0
    var day = new Date().getDate();
    var hot = dailyHits[day % dailyHits.length];
    var hotName = hot.name.replace('每日推荐 🎵 ', '');
    if (playlist.length === 0 || playlist[0].name.indexOf('每日推荐') !== 0) {
      playlist.unshift({ name: hot.name, src: '' });
    } else {
      playlist[0] = { name: hot.name, src: playlist[0].src || '' };
    }
    currentIdx = 0;
    // Fetch real audio URL for daily song
    fetchDailySong(hotName);
  }

  function fetchDailySong(query) {
    fetch('https://api.uomg.com/api/netease.search?key=' + encodeURIComponent(query) + '&limit=1')
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (d.code === 1 && d.data && d.data[0] && (d.data[0].url || d.data[0].mp3url)) {
          playlist[0].src = d.data[0].url || d.data[0].mp3url;
          if (currentIdx === 0 && audio.src === '' || audio.src === window.location.href + '/static/pet/music.mp3') {
            play(0);
          }
        }
      })
      .catch(function() {});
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
  var YARN_SVG = '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4 3" opacity="0.85"/><circle cx="32" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 4" opacity="0.6"/><path d="M32 10 Q44 22 32 28 Q20 34 32 40 Q44 46 32 54" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 3" opacity="0.5"/><circle cx="32" cy="32" r="5" fill="currentColor" opacity="0.35"/></svg>';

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
        '<div class="tv-search-row"><input id="tv-search" placeholder="🔍 搜索歌曲..." style="width:100%;padding:6px 8px;border:1px solid var(--border);border-radius:6px;font-size:12px;background:var(--card-bg);color:var(--text);"><div id="tv-search-results" style="max-height:120px;overflow-y:auto;font-size:11px;"></div></div>' +
        '<div class="tv-playlist" id="tv-playlist"></div>' +
        '<div class="tv-add">+ 本地歌曲</div>' +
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

    // Search
    var searchTimer;
    document.getElementById('tv-search').oninput = function(e) {
      e.stopPropagation();
      clearTimeout(searchTimer);
      var q = this.value.trim();
      if (!q) { document.getElementById('tv-search-results').innerHTML = ''; return; }
      searchTimer = setTimeout(function() { searchSongs(q); }, 500);
    };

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

  function searchSongs(q) {
    var results = document.getElementById('tv-search-results');
    results.innerHTML = '<div style="color:var(--text3);">搜索中...</div>';
    fetch('https://api.uomg.com/api/netease.search?key=' + encodeURIComponent(q) + '&limit=6')
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (d.code === 1 && d.data && d.data.length) {
          results.innerHTML = '';
          d.data.forEach(function(s) {
            var row = document.createElement('div');
            row.textContent = s.songname + ' — ' + s.artist;
            row.style.cssText = 'padding:3px 0;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
            row.title = '点击播放（试听）';
            row.onclick = function(e) {
              e.stopPropagation();
              // Use preview URL if available, otherwise mark as unavailable
              if (s.url || s.mp3url) {
                playlist.push({ name: s.songname + ' - ' + s.artist, src: s.url || s.mp3url });
                savePlaylist();
                renderPlaylist();
                play(playlist.length - 1);
              } else {
                results.innerHTML = '<div style="color:var(--accent2);">暂无播放源，请尝试其他歌曲</div>';
              }
            };
            results.appendChild(row);
          });
        } else {
          results.innerHTML = '<div style="color:var(--text3);">未找到，换个关键词试试</div>';
        }
      })
      .catch(function() {
        results.innerHTML = '<div style="color:var(--text3);">搜索服务暂不可用，可添加本地歌曲</div>';
      });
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
