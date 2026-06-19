// JARVIS Hot Topic Assistant — Frontend Logic
window.JARVIS = (function() {
  const MAX_SELECTION = 10;
  let selectedTopics = [];

  // === Hotspot Selection ===
  function initHotspotList() {
    const items = document.querySelectorAll('.hotspot-item');
    items.forEach(item => {
      item.addEventListener('click', function(e) {
        if (e.target.tagName === 'A') return;
        const checkbox = this.querySelector('input[type="checkbox"]');
        toggleCheckbox(checkbox, this);
      });
    });
  }

  function toggleCheckbox(checkbox, itemEl) {
    const topicData = JSON.parse(itemEl.dataset.topic || '{}');

    if (!checkbox.checked) {
      // Try to select
      if (selectedTopics.length >= MAX_SELECTION) {
        showMessage('最多选择 ' + MAX_SELECTION + ' 个热点', 'info');
        return;
      }
      checkbox.checked = true;
      itemEl.classList.add('selected');
      selectedTopics.push(topicData);
    } else {
      checkbox.checked = false;
      itemEl.classList.remove('selected');
      selectedTopics = selectedTopics.filter(t => t.title !== topicData.title);
    }
    updateSelectionUI();
  }

  function updateSelectionUI() {
    const countEl = document.getElementById('selected-count');
    if (countEl) {
      countEl.innerHTML = '已选 <span>' + selectedTopics.length + '</span> 个';
    }
    const btn = document.getElementById('btn-generate');
    if (btn) {
      btn.disabled = selectedTopics.length === 0;
    }
  }

  // === Fetch Hotspots ===
  async function fetchHotspots() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;

    if (!startDate || !endDate) {
      showMessage('请选择起始日期和结束日期', 'error');
      return;
    }

    const listEl = document.getElementById('hotspot-list');
    listEl.innerHTML = '<div class="loading"><div class="spinner"></div><p>正在抓取热点数据，请稍候...</p></div>';
    clearMessage();

    try {
      const resp = await fetch('/api/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ start_date: startDate, end_date: endDate })
      });
      const data = await resp.json();

      if (data.status === 'error') {
        listEl.innerHTML = '';
        showMessage(data.message, 'error');
        return;
      }

      renderHotspotGroups(data);
      if (data.note) {
        showMessage(data.note, 'info');
      }
    } catch (err) {
      listEl.innerHTML = '';
      showMessage('网络请求失败，请检查后端是否运行', 'error');
    }
  }

  function renderSingleGroup(topics, startIndex) {
    var html = '';
    for (var i = 0; i < topics.length; i++) {
      var t = topics[i];
      var idx = startIndex + i + 1;
      var tagsHTML = '';
      var displays = t.platform_display || [];
      var colors = t.platform_colors || [];
      for (var j = 0; j < displays.length; j++) {
        tagsHTML += '<span class=\"platform-tag\" style=\"background:' + (colors[j] || '#999') + '\">' + displays[j] + '</span>';
      }
      var overlapPct = t.overlap_percent || 0;
      var showOverlap = t.source_count >= 2;
      var dataTopic = JSON.stringify(t).replace(/'/g, '&#39;').replace(/"/g, '&quot;');
      html += '<div class=\"hotspot-item\" data-topic=\"' + dataTopic + '\">';
      html += '<input type=\"checkbox\">';
      html += '<div class=\"hotspot-body\">';
      html += '<div class=\"hotspot-title\">' + idx + '. ' + escapeHTML(t.title) + '</div>';
      html += '<div class=\"hotspot-meta\">';
      html += tagsHTML;
      if (showOverlap) {
        html += '<span class=\"overlap-info\">重复度：<span class=\"overlap-bar\"><span class=\"overlap-bar-fill\" style=\"width:' + overlapPct + '%\"></span></span>' + overlapPct + '%</span>';
      }
      html += '</div></div></div>';
    }
    return html;
  }

  function renderHotspotGroups(data) {
    var listEl = document.getElementById('hotspot-list');
    var groups = [];
    if (data.social && data.social.topics && data.social.topics.length > 0) {
      groups.push(data.social);
    }
    if (data.wechat && data.wechat.topics && data.wechat.topics.length > 0) {
      groups.push(data.wechat);
    }

    if (groups.length === 0) {
      listEl.innerHTML = '<p style=\"padding:20px;color:#999;text-align:center;\">暂无数据</p>';
      return;
    }

    var globalIndex = 0;
    var html = '';
    for (var g = 0; g < groups.length; g++) {
      var group = groups[g];
      html += '<div class=\"section-header\"><h2>' + group.label + '</h2><span style=\"font-size:13px;color:#999;\">' + group.total + ' 条</span></div>';
      html += renderSingleGroup(group.topics, globalIndex);
      globalIndex += group.topics.length;
      html += '<div style=\"height:12px;\"></div>';
    }
    listEl.innerHTML = html;

    selectedTopics = [];
    updateSelectionUI();
    initHotspotList();
  }

  // === Generate Topics ===
  async function generateTopics() {
    if (selectedTopics.length === 0) {
      showMessage('请至少选择 1 个热点', 'error');
      return;
    }

    const btn = document.getElementById('btn-generate');
    btn.disabled = true;
    btn.textContent = '生成中...';

    try {
      const modelEl = document.getElementById('model-select');
      const model = modelEl ? modelEl.value : '';
      const resp = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selected_topics: selectedTopics, model: model })
      });
      const data = await resp.json();

      if (data.status === 'error') {
        showMessage(data.message, 'error');
        btn.disabled = false;
        btn.textContent = '✨ 生成热议话题';
        return;
      }

      // Store in sessionStorage and navigate
      sessionStorage.setItem('jarvis_topics', JSON.stringify(data.topics));
      sessionStorage.setItem('jarvis_selected', JSON.stringify(selectedTopics));
      window.location.href = '/topics';
    } catch (err) {
      showMessage('网络请求失败，请检查后端是否运行', 'error');
      btn.disabled = false;
      btn.textContent = '✨ 生成热议话题';
    }
  }

  // === Topics Page ===
  function renderTopicsPage() {
    const topicsJSON = sessionStorage.getItem('jarvis_topics');
    const selectedJSON = sessionStorage.getItem('jarvis_selected');
    if (!topicsJSON) return;

    const topics = JSON.parse(topicsJSON);
    const selected = JSON.parse(selectedJSON || '[]');
    const container = document.getElementById('topics-container');
    if (!container) return;

    container.innerHTML = topics.map((t, i) => {
      const source = selected[i] ? (selected[i].platform_display || []).join(' / ') : '';
      return `
        <div class="topic-card">
          <div class="topic-card-header">
            <span class="topic-card-num">话题 ${i + 1}</span>
            ${source ? '<span class="topic-card-sources">来源：' + source + '</span>' : ''}
          </div>
          <h3>${escapeHTML(t.title)}</h3>
          <p class="background">${escapeHTML(t.background)}</p>
          <div class="options-row">
            <div class="option-box option-a">
              <div class="option-text">${escapeHTML(t.option_a)}</div>
              <div class="option-label">${t.option_a.length}字选项</div>
            </div>
            <div class="option-vs">VS</div>
            <div class="option-box option-b">
              <div class="option-text">${escapeHTML(t.option_b)}</div>
              <div class="option-label">${t.option_b.length}字选项</div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function copyTopics() {
    const cards = document.querySelectorAll('.topic-card');
    let text = '';
    cards.forEach((card, i) => {
      const title = card.querySelector('h3')?.textContent || '';
      const bg = card.querySelector('.background')?.textContent || '';
      const optA = card.querySelector('.option-a .option-text')?.textContent || '';
      const optB = card.querySelector('.option-b .option-text')?.textContent || '';
      text += `【话题${i+1}】${title}\n${bg}\n选项：${optA} vs ${optB}\n\n`;
    });
    navigator.clipboard.writeText(text).then(() => {
      showMessage('已复制到剪贴板', 'success');
    }).catch(() => {
      showMessage('复制失败，请手动选择复制', 'error');
    });
  }

  // === Utilities ===
  function showMessage(text, type) {
    let el = document.getElementById('message-area');
    if (!el) {
      el = document.createElement('div');
      el.id = 'message-area';
      const container = document.querySelector('.container');
      if (container) container.insertBefore(el, container.firstChild);
    }
    el.innerHTML = '<div class="message message-' + type + '">' + text + '</div>';
    if (type !== 'error') {
      setTimeout(() => { if (el) el.innerHTML = ''; }, 5000);
    }
  }

  function clearMessage() {
    const el = document.getElementById('message-area');
    if (el) el.innerHTML = '';
  }

  function escapeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // === Init ===
  document.addEventListener('DOMContentLoaded', function() {
    // Index page
    initHotspotList();
    const fetchBtn = document.getElementById('btn-fetch');
    if (fetchBtn) fetchBtn.addEventListener('click', fetchHotspots);
    const genBtn = document.getElementById('btn-generate');
    if (genBtn) genBtn.addEventListener('click', generateTopics);

    // Topics page
    renderTopicsPage();
    const copyBtn = document.getElementById('btn-copy');
    if (copyBtn) copyBtn.addEventListener('click', copyTopics);
    const backBtn = document.getElementById('btn-back');
    if (backBtn) backBtn.addEventListener('click', () => { window.location.href = '/'; });
  });

  return { fetchHotspots, generateTopics, copyTopics };
})();
