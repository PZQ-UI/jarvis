// JARVIS Hot Topic Assistant — Frontend Logic
(function() {
  var MAX_SELECTION = 10;
  var selectedTopics = [];

  // === Selection Logic ===
  function setupCheckboxes() {
    var items = document.querySelectorAll('.hotspot-item');
    for (var i = 0; i < items.length; i++) {
      items[i].onclick = function(e) {
        if (e.target.tagName === 'A') return;
        e.preventDefault();
        var cb = this.querySelector('input[type="checkbox"]');
        toggleItem(cb, this);
      };
    }
  }

  function toggleItem(cb, itemEl) {
    var raw = itemEl.getAttribute('data-topic') || '';
    var topicData = {};
    try { topicData = JSON.parse(decodeURIComponent(raw)); } catch(e) { return; }

    // Check if already selected by matching title
    var idx = -1;
    for (var k = 0; k < selectedTopics.length; k++) {
      if (selectedTopics[k].title === topicData.title) { idx = k; break; }
    }

    if (idx === -1) {
      if (selectedTopics.length >= MAX_SELECTION) {
        showMessage('最多选择 ' + MAX_SELECTION + ' 个热点', 'info');
        return;
      }
      cb.checked = true;
      itemEl.classList.add('selected');
      selectedTopics.push(topicData);
    } else {
      cb.checked = false;
      itemEl.classList.remove('selected');
      selectedTopics.splice(idx, 1);
    }
    updateCount();
  }

  function updateCount() {
    var el = document.getElementById('selected-count');
    if (el) el.innerHTML = '已选 <span>' + selectedTopics.length + '</span> 个';
    var btn = document.getElementById('btn-generate');
    if (btn) btn.disabled = (selectedTopics.length === 0);
  }

  // === Fetch ===
  function doFetch() {
    var sd = document.getElementById('start-date').value;
    var ed = document.getElementById('end-date').value;
    if (!sd || !ed) {
      showMessage('请选择起始日期和结束日期', 'error');
      return;
    }

    // Show loading
    document.getElementById('empty-state').style.display = 'none';
    document.getElementById('hotspot-columns').style.display = 'none';
    document.getElementById('bottom-bar').style.display = 'none';
    var la = document.getElementById('loading-area');
    la.style.display = 'block';
    clearMessage();

    fetch('/api/fetch', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({start_date: sd, end_date: ed})
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      la.style.display = 'none';
      if (data.status === 'error') {
        document.getElementById('empty-state').style.display = 'block';
        showMessage(data.message, 'error');
        return;
      }
      // Save fetch state for back-navigation
      sessionStorage.setItem('jarvis_fetch_data', JSON.stringify(data));
      sessionStorage.setItem('jarvis_fetch_dates', JSON.stringify({start: sd, end: ed}));
      // Render both columns
      renderColumn('social', data.social);
      renderColumn('wechat', data.wechat);
      setupCheckboxes();
      selectedTopics = [];
      updateCount();
      document.getElementById('hotspot-columns').style.display = 'flex';
      document.getElementById('bottom-bar').style.display = 'block';
      document.getElementById('empty-state').style.display = 'none';
      if (data.note) showMessage(data.note, 'info');
    })
    .catch(function(err) {
      la.style.display = 'none';
      document.getElementById('empty-state').style.display = 'block';
      showMessage('网络请求失败，请检查后端是否运行', 'error');
    });
  }

  function renderColumn(key, group) {
    var listEl = document.getElementById(key + '-list');
    var countEl = document.getElementById(key + '-count');
    var labelEl = document.getElementById(key + '-label');

    if (!group || !group.topics || group.topics.length === 0) {
      listEl.innerHTML = '<p style="padding:20px;color:#999;text-align:center;">暂无数据</p>';
      countEl.textContent = '0';
      if (labelEl) labelEl.textContent = group ? group.label : '';
      return;
    }

    if (labelEl) labelEl.textContent = group.label;
    countEl.textContent = group.topics.length;

    var html = '';
    var topics = group.topics;
    for (var i = 0; i < topics.length; i++) {
      var t = topics[i];
      var tagsHTML = '';
      var displays = t.platform_display || [];
      var colors = t.platform_colors || [];
      for (var j = 0; j < displays.length; j++) {
        tagsHTML += '<span class="platform-tag" style="background:' + (colors[j] || '#999') + ';">' + displays[j] + '</span>';
      }
      var overlapPct = t.overlap_percent || 0;
      var showOverlap = t.source_count >= 2;
      // Safe JSON for data attribute
      var safe = encodeURIComponent(JSON.stringify(t));
      html += '<div class="hotspot-item" data-topic="' + safe + '">';
      html += '<input type="checkbox">';
      html += '<div class="hotspot-body">';
      html += '<div class="hotspot-title">' + (i + 1) + '. ' + escapeHTML(t.title) + '</div>';
      html += '<div class="hotspot-meta">' + tagsHTML;
      if (showOverlap) {
        html += '<span class="overlap-info">重复度：<span class="overlap-bar"><span class="overlap-bar-fill" style="width:' + overlapPct + '%;"></span></span>' + overlapPct + '%</span>';
      }
      html += '</div></div></div>';
    }
    listEl.innerHTML = html;
  }

  // === Generate Topics ===
  function doGenerate() {
    if (selectedTopics.length === 0) {
      showMessage('请至少选择 1 个热点', 'error');
      return;
    }
    var btn = document.getElementById('btn-generate');
    btn.disabled = true;
    btn.textContent = 'AI生成中...首次可能较慢(30-60秒)';
    showMessage('正在调用AI生成话题，请耐心等待...', 'info');
    var modelEl = document.getElementById('model-select');
    var model = modelEl ? modelEl.value : '';

    fetch('/api/generate', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({selected_topics: selectedTopics, model: model})
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.status === 'error') {
        showMessage(data.message, 'error');
        btn.disabled = false;
        btn.textContent = '✨ 生成热议话题';
        return;
      }
      sessionStorage.setItem('jarvis_topics', JSON.stringify(data.topics));
      sessionStorage.setItem('jarvis_selected', JSON.stringify(selectedTopics));
      window.location.href = '/topics';
    })
    .catch(function() {
      showMessage('网络请求失败，请检查后端是否运行', 'error');
      btn.disabled = false;
      btn.textContent = '✨ 生成热议话题';
    });
  }

  // === Topics Page ===
  function renderTopicsPage() {
    var json = sessionStorage.getItem('jarvis_topics');
    if (!json) return;
    var topics;
    try { topics = JSON.parse(json); } catch(e) { return; }
    if (!topics || topics.length === 0) return;

    var sel = sessionStorage.getItem('jarvis_selected');
    var selected;
    try { selected = JSON.parse(sel || '[]'); } catch(e) { selected = []; }

    var container = document.getElementById('topics-container');
    if (!container) return;

    var html = '';
    for (var i = 0; i < topics.length; i++) {
      var t = topics[i];
      var src = selected[i] ? (selected[i].platform_display || []).join(' / ') : '';
      html += '<div class="topic-card">' +
        '<div class="topic-card-header">' +
          '<span class="topic-card-num">话题 ' + (i + 1) + '</span>' +
          (src ? '<span class="topic-card-sources">来源：' + src + '</span>' : '') +
        '</div>' +
        '<h3>' + escapeHTML(t.title) + '</h3>' +
        '<p class="background">' + escapeHTML(t.background) + '</p>' +
        '<div class="options-row">' +
          '<div class="option-box option-a"><div class="option-text">' + escapeHTML(t.option_a) + '</div><div class="option-label">' + (t.option_a || '').length + '字选项</div></div>' +
          '<div class="option-vs">VS</div>' +
          '<div class="option-box option-b"><div class="option-text">' + escapeHTML(t.option_b) + '</div><div class="option-label">' + (t.option_b || '').length + '字选项</div></div>' +
        '</div>' +
      '</div>';
    }
    container.innerHTML = html;
  }

  function doCopy() {
    var cards = document.querySelectorAll('.topic-card');
    var text = '';
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      text += '【话题' + (i+1) + '】' + (card.querySelector('h3')?.textContent || '') + '\n';
      text += (card.querySelector('.background')?.textContent || '') + '\n';
      text += '选项：' + (card.querySelector('.option-a .option-text')?.textContent || '') + ' vs ' + (card.querySelector('.option-b .option-text')?.textContent || '') + '\n\n';
    }
    navigator.clipboard.writeText(text).then(function() {
      showMessage('已复制到剪贴板', 'success');
    }).catch(function() {
      showMessage('复制失败', 'error');
    });
  }

  // === Utilities ===
  function showMessage(text, type) {
    var el = document.getElementById('message-area');
    if (!el) { el = document.createElement('div'); el.id = 'message-area'; document.querySelector('.container').insertBefore(el, document.querySelector('.container').firstChild); }
    el.innerHTML = '<div class="message message-' + type + '">' + text + '</div>';
    if (type !== 'error') setTimeout(function() { el.innerHTML = ''; }, 5000);
  }

  function clearMessage() {
    var el = document.getElementById('message-area');
    if (el) el.innerHTML = '';
  }

  function escapeHTML(str) {
    if (!str) return '';
    var d = document.createElement('div');
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
  }

  // === Chat ===
  function sendChat() {
    var input = document.getElementById('chat-input');
    var msg = input.value.trim();
    if (!msg) return;
    // Show user message
    appendChat('user', msg);
    input.value = '';
    // Show thinking
    var thinks = ['贾维斯正在思考...', '贾维斯正在消化局外人的话...', '让我想想...', '容我斟酌一下...'];
    var thinkDiv = appendChat('jarvis thinking', thinks[Math.floor(Math.random() * thinks.length)]);
    var modelEl = document.getElementById('model-select');
    var model = modelEl ? modelEl.value : '';
    fetch('/api/chat', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({message: msg, model: model})
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      thinkDiv.remove();
      if (data.status === 'ok') {
        appendChat('jarvis', data.reply);
      } else {
        appendChat('jarvis error', '抱歉，我暂时无法回应。');
      }
    })
    .catch(function() {
      thinkDiv.remove();
      appendChat('jarvis error', '连接失败，请确认AI后端正在运行。');
    });
  }

  function appendChat(role, text) {
    var container = document.getElementById('chat-messages');
    var div = document.createElement('div');
    div.className = 'chat-msg chat-' + role;
    div.textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div;
  }

  // === Init ===
  function init() {
    var fb = document.getElementById('btn-fetch');
    if (fb) fb.onclick = doFetch;
    var gb = document.getElementById('btn-generate');
    if (gb) gb.onclick = doGenerate;
    // Chat
    var cs = document.getElementById('chat-send');
    if (cs) cs.onclick = sendChat;
    var ci = document.getElementById('chat-input');
    if (ci) ci.onkeydown = function(e) { if (e.key === 'Enter') sendChat(); };

    // Restore saved fetch state (only on index page, not topics)
    if (document.getElementById('start-date')) {
      var savedData = sessionStorage.getItem('jarvis_fetch_data');
      var savedDates = sessionStorage.getItem('jarvis_fetch_dates');
      if (savedData && savedDates) {
        try {
          var dates = JSON.parse(savedDates);
          document.getElementById('start-date').value = dates.start;
          document.getElementById('end-date').value = dates.end;
          var data = JSON.parse(savedData);
          if (data.social && data.wechat) {
            renderColumn('social', data.social);
            renderColumn('wechat', data.wechat);
            setupCheckboxes();
            selectedTopics = [];
            updateCount();
            document.getElementById('hotspot-columns').style.display = 'flex';
            document.getElementById('bottom-bar').style.display = 'block';
            document.getElementById('empty-state').style.display = 'none';
          }
        } catch(e) {}
      }
    }

    renderTopicsPage();
    var cb = document.getElementById('btn-copy');
    if (cb) cb.onclick = doCopy;
    var bb = document.getElementById('btn-back');
    if (bb) bb.onclick = function() { window.location.href = '/'; };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
