// JARVIS — Photo Wall (hand-drawn string + polaroids)
(function() {
  var el, photos = [];

  var SCENERY = [
    { title: '云南·洱海', desc: '苍山洱海，风花雪月', color: '#4a90d9' },
    { title: '西藏·纳木错', desc: '天湖圣境，心灵之旅', color: '#5b9ecf' },
    { title: '桂林·漓江', desc: '山水甲天下', color: '#6aad8e' },
    { title: '杭州·西湖', desc: '淡妆浓抹总相宜', color: '#7eb8a0' },
    { title: '四川·九寨沟', desc: '人间仙境，童话世界', color: '#4a9eb5' },
    { title: '新疆·喀纳斯', desc: '神的自留地', color: '#5aad8a' },
    { title: '稻城·亚丁', desc: '蓝色星球最后一片净土', color: '#3a8ab5' },
  ];

  function getTodayScenery() {
    var d = new Date().getDate();
    return [SCENERY[d % SCENERY.length], SCENERY[(d+1) % SCENERY.length]];
  }

  function build() {
    el = document.createElement('div');
    el.id = 'photo-wall';

    var sceneries = getTodayScenery();

    // Hand-drawn string SVG line
    var lineSvg = '<svg class="pw-string" width="4" height="840" viewBox="0 0 4 840" preserveAspectRatio="none">' +
      '<path d="M2 0 Q8 105 2 210 Q-4 315 2 420 Q8 525 2 630 Q-4 735 2 840" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" opacity="0.5"/>' +
      '</svg>';

    el.innerHTML = lineSvg +
      // Photo 1: News
      '<div class="pw-card pw-tilt1" id="pw-news1">' +
        '<div class="pw-img" style="background:linear-gradient(135deg,#ffecd2,#fcb69f);"><span>📰</span></div>' +
        '<div class="pw-label">今日新闻</div>' +
      '</div>' +
      // Photo 2: News
      '<div class="pw-card pw-tilt2" id="pw-news2">' +
        '<div class="pw-img" style="background:linear-gradient(135deg,#a1c4fd,#c2e9fb);"><span>📰</span></div>' +
        '<div class="pw-label">今日新闻</div>' +
      '</div>' +
      // Photo 3: Scenery
      '<div class="pw-card pw-tilt3" id="pw-scene1">' +
        '<div class="pw-img" style="background:linear-gradient(135deg,' + sceneries[0].color + ',#c2e9fb);"><span>🏔️</span></div>' +
        '<div class="pw-title">' + sceneries[0].title + '</div>' +
        '<div class="pw-desc">' + sceneries[0].desc + '</div>' +
      '</div>' +
      // Photo 4: Scenery
      '<div class="pw-card pw-tilt4" id="pw-scene2">' +
        '<div class="pw-img" style="background:linear-gradient(135deg,' + sceneries[1].color + ',#b8e6c8);"><span>🌄</span></div>' +
        '<div class="pw-title">' + sceneries[1].title + '</div>' +
        '<div class="pw-desc">' + sceneries[1].desc + '</div>' +
      '</div>';

    document.body.appendChild(el);

    // Fill news from page data if available
    updateNews();
  }

  function updateNews() {
    try {
      var data = JSON.parse(sessionStorage.getItem('jarvis_fetch_data') || '{}');
      var social = (data.social && data.social.topics) || [];
      if (social.length >= 2) {
        var n1 = document.getElementById('pw-news1');
        var n2 = document.getElementById('pw-news2');
        if (n1) n1.querySelector('.pw-label').textContent = (social[0].title || '').slice(0, 18);
        if (n2) n2.querySelector('.pw-label').textContent = (social[1].title || '').slice(0, 18);
      }
    } catch(e) {}
  }

  // Listen for fetch events to update news
  var origFetch = window.JARVIS && window.JARVIS.fetchHotspots;
  setInterval(updateNews, 5000);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
