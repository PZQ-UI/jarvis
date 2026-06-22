// JARVIS — Photo Wall
(function() {
  var SCENERY = [
    { title: '云南·洱海', desc: '苍山洱海，风花雪月', img: 'https://images.unsplash.com/photo-1528164344705-47542687000d?w=300&h=200&fit=crop' },
    { title: '西藏·纳木错', desc: '天湖圣境，心灵之旅', img: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=300&h=200&fit=crop' },
    { title: '桂林·漓江', desc: '山水甲天下', img: 'https://images.unsplash.com/photo-1529921879218-f99546d15b4a?w=300&h=200&fit=crop' },
    { title: '杭州·西湖', desc: '淡妆浓抹总相宜', img: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=300&h=200&fit=crop' },
    { title: '四川·九寨沟', desc: '人间仙境，童话世界', img: 'https://images.unsplash.com/photo-1513415756790-2ac1db1297d0?w=300&h=200&fit=crop' },
    { title: '新疆·喀纳斯', desc: '神的自留地', img: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop' },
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
        '<div class="pw-img pw-img-cover" style="background:url(https://images.unsplash.com/photo-1504711434969-e33886168d6c?w=400&h=300&fit=crop) center/cover;"></div>' +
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
        '<div class="pw-img" style="background:url(' + (s2.img || '') + ') center/cover;position:relative;overflow:hidden;">' +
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
