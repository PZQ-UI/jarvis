// JARVIS — Hand-drawn Retro TV Music Player
(function() {
  var playlist = [
    { name: '内置BGM', src: '/static/pet/music.mp3' },
    { name: '内置BGM (wav)', src: '/static/pet/bgm.wav' },
  ];
  var dailySongs = [
    { name: '晴天', artist: '周杰伦' },
    { name: '夜曲', artist: '周杰伦' },
    { name: '稻香', artist: '周杰伦' },
    { name: '起风了', artist: '买辣椒也用券' },
    { name: '孤勇者', artist: '陈奕迅' },
    { name: '错位时空', artist: '艾辰' },
    { name: '赤伶', artist: 'HITA' },
    { name: '年少有为', artist: '李荣浩' },
    { name: '光年之外', artist: '邓紫棋' },
    { name: '平凡之路', artist: '朴树' },
    { name: '演员', artist: '薛之谦' },
    { name: '体面', artist: '于文文' },
  ];
  var currentIdx = 0;
  var audio = new Audio();
  var el, isOpen = false;

  function getTodaySong() {
    var day = new Date().getDate();
    return dailySongs[day % dailySongs.length];
  }

  function loadPlaylist() {
    try {
      var s = localStorage.getItem('jarvis_playlist');
      if (s) playlist = JSON.parse(s);
    } catch(e) {}
    currentIdx = 0;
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
  var YARN_SVG = '<svg width="80" height="80" viewBox="0 0 80 80"><circle cx="40" cy="36" r="24" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4 3" opacity="0.85"/><circle cx="40" cy="36" r="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 4" opacity="0.6"/><path d="M40 12 Q52 24 40 32 Q28 40 40 48 Q52 56 40 60" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 3" opacity="0.45"/><circle cx="40" cy="36" r="5" fill="currentColor" opacity="0.3"/><path d="M52 54 Q60 60 56 68 Q54 74 50 72 Q48 68 52 64 Q54 60 56 58" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 2" opacity="0.6"/></svg>';

  // Hand-drawn TV SVG (open state)
  var TV_SVG = '<svg width="140" height="110" viewBox="0 0 140 110"><rect x="25" y="30" width="90" height="60" rx="6" fill="var(--card-bg)" stroke="currentColor" stroke-width="2.5" stroke-dasharray="2 1" opacity="0.9"/><rect x="33" y="38" width="74" height="44" rx="3" fill="var(--greeting-bg)" opacity="0.8"/><line x1="25" y1="30" x2="12" y2="14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.7"/><rect x="25" y="100" width="10" height="8" rx="2" fill="currentColor" opacity="0.6"/><rect x="50" y="100" width="10" height="8" rx="2" fill="currentColor" opacity="0.6"/><rect x="75" y="100" width="10" height="8" rx="2" fill="currentColor" opacity="0.6"/><rect x="100" y="100" width="10" height="8" rx="2" fill="currentColor" opacity="0.6"/><text x="70" y="54" text-anchor="middle" font-size="9" fill="var(--accent)" font-style="italic">♪</text></svg>';

  function buildTV() {
    el = document.createElement('div');
    el.id = 'music-tv';
    el.title = '📺 音乐播放器 · 每日一曲';
    el.innerHTML =
      '<div class="tv-icon yarn" id="tv-icon">' + YARN_SVG + '</div>' +
      '<div class="tv-panel" id="tv-panel" style="display:none;">' +
        '<div class="tv-close-btn" id="tv-close">✕</div>' +
        '<div class="tv-drawing">' + TV_SVG + '</div>' +
        '<div style="text-align:center;font-size:11px;color:var(--accent2);margin-bottom:4px;">🎵 今日推荐</div>' +
        '<div style="text-align:center;font-size:13px;font-weight:600;margin-bottom:2px;" id="tv-daily-name"></div>' +
        '<div style="text-align:center;font-size:11px;color:var(--text3);margin-bottom:8px;" id="tv-daily-artist"></div>' +
        '<div class="tv-info-row"><span>📻</span><span id="tv-song-name">--</span></div>' +
        '<input type="range" id="tv-progress" min="0" max="100" value="0" class="tv-progress">' +
        '<div class="tv-controls">' +
          '<button id="tv-prev-btn" class="tv-btn">⏮</button>' +
          '<button id="tv-play-btn" class="tv-btn">▶</button>' +
          '<button id="tv-next-btn" class="tv-btn">⏭</button>' +
        '</div>' +
        '<div class="tv-playlist" id="tv-playlist"></div>' +
        '<div class="tv-add">+ 添加本地歌曲</div>' +
      '</div>';
    document.body.appendChild(el);

    el.querySelector('#tv-icon').onclick = function() { togglePanel(); };
    el.querySelector('#tv-close').onclick = function(e) { e.stopPropagation(); togglePanel(); };
    document.getElementById('tv-play-btn').onclick = function(e) { e.stopPropagation(); togglePlay(); };
    document.getElementById('tv-prev-btn').onclick = function(e) { e.stopPropagation(); prev(); };
    document.getElementById('tv-next-btn').onclick = function(e) { e.stopPropagation(); next(); };
    document.getElementById('tv-progress').oninput = function(e) {
      e.stopPropagation();
      if (audio.duration) audio.currentTime = (this.value / 100) * audio.duration;
    };
    el.querySelector('.tv-add').onclick = function(e) { e.stopPropagation(); addSong(); };

    // Set daily recommendation
    var today = getTodaySong();
    document.getElementById('tv-daily-name').textContent = today.name;
    document.getElementById('tv-daily-artist').textContent = '— ' + today.artist;
    document.getElementById('tv-daily-name').style.cursor = 'pointer';
    document.getElementById('tv-daily-name').title = '点击在线搜索试听';
    document.getElementById('tv-daily-name').onclick = function(e) {
      e.stopPropagation();
      fetchDailyPreview(today);
    };
    // Auto-fetch preview
    fetchDailyPreview(today);

    audio.ontimeupdate = updateUI;
    audio.onended = next;
    audio.onloadedmetadata = updateUI;
    renderPlaylist();
    // Don't auto-play — wait for user to click play
    audio.src = playlist[0].src;
    updateUI();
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

  function fetchDailyPreview(song) {
    var query = song.name + ' ' + song.artist;
    fetch('https://api.uomg.com/api/netease.search?key=' + encodeURIComponent(query) + '&limit=1')
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (d.code === 1 && d.data && d.data[0]) {
          var s = d.data[0];
          var url = s.url || s.mp3url || '';
          if (url) {
            document.getElementById('tv-daily-artist').textContent = '— ' + song.artist + ' ✅ 可播放';
            document.getElementById('tv-daily-artist').style.color = 'var(--accent)';
            // Add to playlist and play
            playlist.unshift({ name: '每日推荐: ' + song.name + ' - ' + song.artist, src: url });
            savePlaylist();
            renderPlaylist();
            play(0);
          } else {
            document.getElementById('tv-daily-artist').textContent = '— ' + song.artist + ' (点击重试)';
          }
        }
      })
      .catch(function() {
        document.getElementById('tv-daily-artist').textContent = '— ' + song.artist + ' (试听需联网)';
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
