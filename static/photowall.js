// JARVIS — Photo Wall
(function() {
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
        '<div class="pw-img" style="background:linear-gradient(180deg, #2c3e50 0%, #3a5068 15%, #c8a87c 25%, #e8d5b0 35%, #f5e6c8 45%, #dfc8a0 55%, #b8956e 65%, #8b6b4a 75%, #5a4030 85%, #3a2a1a 100%);position:relative;overflow:hidden;">' +
          '<div style="position:absolute;top:30%;left:10%;right:10%;height:40%;background:rgba(255,250,240,0.15);border-radius:2px;border:1px solid rgba(0,0,0,0.1);"></div>' +
          '<div style="position:absolute;top:33%;left:15%;width:25%;height:3px;background:rgba(0,0,0,0.15);border-radius:1px;"></div>' +
          '<div style="position:absolute;top:40%;left:15%;width:35%;height:3px;background:rgba(0,0,0,0.12);border-radius:1px;"></div>' +
          '<div style="position:absolute;top:47%;left:15%;width:30%;height:3px;background:rgba(0,0,0,0.12);border-radius:1px;"></div>' +
          '<div style="position:absolute;top:54%;left:15%;width:40%;height:3px;background:rgba(0,0,0,0.1);border-radius:1px;"></div>' +
          '<div style="position:absolute;top:33%;left:50%;width:35%;height:3px;background:rgba(0,0,0,0.12);border-radius:1px;"></div>' +
          '<div style="position:absolute;top:40%;left:50%;width:30%;height:3px;background:rgba(0,0,0,0.1);border-radius:1px;"></div>' +
          '<div style="position:absolute;top:47%;left:50%;width:38%;height:3px;background:rgba(0,0,0,0.1);border-radius:1px;"></div>' +
          '<div style="position:absolute;bottom:15%;left:20%;right:20%;height:15%;background:rgba(255,250,240,0.2);border-radius:1px;border:1px solid rgba(0,0,0,0.06);"></div>' +
        '</div>' +
        '<div class="pw-title">今日必看</div>' +
        '<div class="pw-desc">文章 · 热榜 · 精选</div>' +
      '</div>' +

      // Card 2: Daily Habits
      '<div class="pw-card pw-tilt2" id="pw-habits">' +
        '<div class="pw-img pw-img-habits" style="background:linear-gradient(135deg,#a1c4fd,#c2e9fb);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11px;">' +
          '<span>☀️ 早起</span><span>🏃 运动</span><span>📖 阅读</span><span>💧 喝水</span>' +
        '</div>' +
        '<div class="pw-title">今日打卡</div>' +
        '<div class="pw-desc">点击完成打卡</div>' +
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

    // Habit card: click to toggle
    var habitEl = el.querySelector('#pw-habits');
    if (habitEl) {
      habitEl.onclick = function(e) { e.stopPropagation(); toggleHabit(habitEl); };
    }

    // Update hot topic from session
    updateHotTopic();
    setInterval(updateHotTopic, 8000);
  }

  function toggleHabit(el) {
    var items = el.querySelectorAll('.pw-img-habits span');
    for (var i = 0; i < items.length; i++) {
      if (items[i].style.textDecoration === 'line-through') {
        items[i].style.textDecoration = '';
        items[i].style.opacity = '1';
      } else {
        items[i].style.textDecoration = 'line-through';
        items[i].style.opacity = '0.5';
        break;
      }
    }
    el.querySelector('.pw-desc').textContent = '继续加油！';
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
