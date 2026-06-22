// JARVIS — Photo Wall
(function() {
  var TIPS = [
    { title: 'Ctrl+Shift+T', desc: '浏览器恢复关闭标签', link: 'https://support.google.com/chrome/answer/157179' },
    { title: 'Win+V 剪贴板', desc: 'Windows 剪贴板历史', link: 'https://support.microsoft.com/windows/clipboard-in-windows' },
    { title: 'Alt+Tab 切换', desc: '快速切换应用窗口', link: '' },
    { title: 'F2 重命名', desc: '选中文件按F2快速重命名', link: '' },
    { title: 'Win+Shift+S', desc: 'Windows 框选截图', link: '' },
    { title: 'Ctrl+Z 撤销', desc: '几乎所有软件通用撤销', link: '' },
    { title: '中键点击链接', desc: '在新标签页打开链接', link: '' },
    { title: 'Win+. 表情', desc: 'Windows 表情符号面板', link: '' },
  ];

  var SCENERY = [
    { title: '云南·洱海', desc: '苍山洱海，风花雪月', gradient: 'linear-gradient(180deg, #87ceeb 0%, #b0e0f0 40%, #4682b4 60%, #2c5f8a 80%, #1a3a5c 100%)' },
    { title: '西藏·纳木错', desc: '天湖圣境，心灵之旅', gradient: 'linear-gradient(180deg, #87cefa 0%, #e0f0ff 30%, #4682b4 50%, #1a3a6a 70%, #0a1a3a 100%)' },
    { title: '桂林·漓江', desc: '山水甲天下', gradient: 'linear-gradient(180deg, #a8d8ea 0%, #c8e8c8 35%, #6aaa6a 55%, #3a6a3a 75%, #1a3a1a 100%)' },
    { title: '杭州·西湖', desc: '淡妆浓抹总相宜', gradient: 'linear-gradient(180deg, #f0c8a0 0%, #fce8d8 25%, #a8d8ea 50%, #6aaa8a 70%, #3a5a4a 100%)' },
    { title: '四川·九寨沟', desc: '人间仙境，童话世界', gradient: 'linear-gradient(180deg, #87ceeb 0%, #c8f0e0 30%, #40a0c0 50%, #2060a0 70%, #103060 100%)' },
    { title: '新疆·喀纳斯', desc: '神的自留地', gradient: 'linear-gradient(180deg, #90c8e0 0%, #d8f0e8 30%, #60a0c0 50%, #306080 70%, #1a3a50 100%)' },
  ];

  function build() {
    var el = document.createElement('div');
    el.id = 'photo-wall';
    var d = new Date().getDate();
    var s1 = SCENERY[d % SCENERY.length];
    var s2 = SCENERY[(d+3) % SCENERY.length];

    el.innerHTML =
      '<svg class="pw-string" width="4" height="840" viewBox="0 0 4 840" preserveAspectRatio="none">' +
        '<path d="M2 0 Q8 105 2 210 Q-4 315 2 420 Q8 525 2 630 Q-4 735 2 840" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" opacity="0.5"/>' +
      '</svg>' +

      // Card 1: Today's Picks
      '<div class="pw-card pw-tilt1" onclick="window.open(\'https://tophub.today\',\'_blank\')" title="点击查看今日热榜">' +
        '<div class="pw-img pw-img-cover" style="background:url(/static/pet/news.jpg) center/cover;background-color:#e8e0d0;"></div>' +
        '<div class="pw-title">今日必看</div>' +
        '<div class="pw-desc">文章 · 热榜 · 精选</div>' +
      '</div>' +

      // Card 2: Daily Tip / Tutorial
      '<div class="pw-card pw-tilt2" id="pw-tip">' +
        '<div class="pw-img" style="background:linear-gradient(135deg,#667eea,#764ba2);display:flex;align-items:center;justify-content:center;font-size:32px;">💡</div>' +
        '<div class="pw-title" id="pw-tip-title">每日小技巧</div>' +
        '<div class="pw-desc" id="pw-tip-desc">点击学习</div>' +
      '</div>' +

      // Card 3: Community
      '<div class="pw-card pw-tilt3" id="pw-community">' +
        '<div class="pw-img" style="background:linear-gradient(135deg,#fbc2eb,#a6c1ee);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;">' +
          '<span style="font-weight:600;">💬 今日热议</span>' +
          '<span id="pw-hot-topic" style="font-size:10px;">加载中...</span>' +
        '</div>' +
        '<div class="pw-title">暖贴社区</div>' +
        '<div class="pw-desc">热议 · 达人 · 暖心</div>' +
      '</div>' +

      // Card 4: Travel
      '<div class="pw-card pw-tilt4">' +
        '<div class="pw-img" style="background:' + (s2.gradient || '#ccc') + ';position:relative;overflow:hidden;">' +
          '<div style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,0.4);color:#fff;font-size:11px;padding:3px 6px;text-align:center;">' + s2.title + '</div>' +
        '</div>' +
        '<div class="pw-desc" style="text-align:center;">' + s2.desc + '</div>' +
      '</div>';

    document.body.appendChild(el);

    // Tip card
    var tip = TIPS[d % TIPS.length];
    var tipTitle = el.querySelector('#pw-tip-title');
    var tipDesc = el.querySelector('#pw-tip-desc');
    if (tipTitle) tipTitle.textContent = tip.title;
    if (tipDesc) tipDesc.textContent = tip.desc;
    var tipCard = el.querySelector('#pw-tip');
    if (tipCard && tip.link) {
      tipCard.style.cursor = 'pointer';
      tipCard.title = '点击查看详情';
      tipCard.onclick = function(e) { e.stopPropagation(); window.open(tip.link, '_blank'); };
    }

    // Update hot topic from session
    updateHotTopic();
    setInterval(updateHotTopic, 8000);
  }

  function updateHotTopic() {
    try {
      var data = JSON.parse(sessionStorage.getItem('jarvis_fetch_data') || '{}');
      var social = (data.social && data.social.topics) || [];
      if (social.length > 0) {
        var el = document.getElementById('pw-hot-topic');
        if (el) el.textContent = social[0].title.slice(0, 20);
      }
    } catch(e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
