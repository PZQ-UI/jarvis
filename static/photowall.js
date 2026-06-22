// JARVIS — Photo Wall
(function() {
  var TIPS = [
    { title: '白醋除水垢', desc: '水壶加白醋烧开，水垢自动脱落', link: 'https://www.baidu.com/s?wd=白醋除水垢小妙招' },
    { title: '牙膏擦小白鞋', desc: '牙膏+旧牙刷，小白鞋焕然一新', link: 'https://www.baidu.com/s?wd=牙膏清洗小白鞋方法' },
    { title: '微波炉清洁', desc: '一碗水+柠檬片加热3分钟', link: 'https://www.baidu.com/s?wd=微波炉清洁小妙招' },
    { title: '鸡蛋保鲜测试', desc: '放水里：沉底新鲜，浮起别吃', link: 'https://www.baidu.com/s?wd=鸡蛋新鲜度测试方法' },
    { title: '香蕉保鲜', desc: '保鲜膜包香蕉根部，多放3天', link: 'https://www.baidu.com/s?wd=香蕉保鲜方法' },
    { title: '衣服去油渍', desc: '洗洁精+小苏打，涂抹静置再洗', link: 'https://www.baidu.com/s?wd=衣服去油渍小妙招' },
    { title: '冰箱除味', desc: '放一卷卫生纸或咖啡渣', link: 'https://www.baidu.com/s?wd=冰箱除味小妙招' },
    { title: '毛巾变硬', desc: '白醋+小苏打泡洗，毛巾恢复柔软', link: 'https://www.baidu.com/s?wd=毛巾变硬怎么恢复柔软' },
    { title: '眼镜当手机支架', desc: '墨镜倒过来就是手机支架', link: 'https://www.baidu.com/s?wd=生活小妙招手机支架' },
    { title: '切洋葱不流泪', desc: '先放冰箱冻10分钟再切', link: 'https://www.baidu.com/s?wd=切洋葱不流泪的方法' },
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
