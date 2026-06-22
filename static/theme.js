// JARVIS — Theme Manager
(function() {
  var themes = ['auto','day','night','cute','forest','cyber','glass'];
  var themeNames = { auto:'🌓 自动', day:'☀️ 昼', night:'🌙 夜', cute:'💖 萌系', forest:'🌿 森系', cyber:'💜 赛博', glass:'✨ 毛玻璃' };

  function currentTheme() {
    try { return localStorage.getItem('jarvis_theme') || 'auto'; } catch(e) { return 'auto'; }
  }

  function saveTheme(t) {
    try { localStorage.setItem('jarvis_theme', t); } catch(e) {}
  }

  function isNight() {
    var h = new Date().getHours();
    return h < 6 || h >= 18;
  }

  function effectiveTheme() {
    var t = currentTheme();
    if (t === 'auto') return isNight() ? 'night' : 'day';
    return t;
  }

  function apply() {
    document.documentElement.setAttribute('data-theme', effectiveTheme());
  }

  function buildUI() {
    var el = document.createElement('div');
    el.id = 'theme-switcher';
    el.title = '切换主题';
    el.textContent = '🎨';
    el.onclick = function(e) {
      e.stopPropagation();
      showMenu(el);
    };
    document.body.appendChild(el);
  }

  function showMenu(btn) {
    var old = document.getElementById('theme-menu');
    if (old) { old.remove(); return; }

    var menu = document.createElement('div');
    menu.id = 'theme-menu';
    menu.style.cssText = 'position:fixed;z-index:100002;background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.15);padding:6px 0;min-width:120px;font-size:13px;';

    var cur = currentTheme();
    themes.forEach(function(t) {
      var row = document.createElement('div');
      row.textContent = (t === cur ? '● ' : '  ') + themeNames[t];
      row.style.cssText = 'padding:7px 16px;cursor:pointer;white-space:nowrap;';
      if (t === cur) row.style.fontWeight = '600';
      row.onmouseenter = function() { row.style.background = '#f5f5f5'; };
      row.onmouseleave = function() { row.style.background = ''; };
      row.onclick = function() {
        saveTheme(t);
        apply();
        menu.remove();
        btn.textContent = getIcon(t);
        buildUI(); // refresh button icon
      };
      menu.appendChild(row);
    });

    document.body.appendChild(menu);
    var r = btn.getBoundingClientRect();
    var ml = Math.min(r.left, window.innerWidth - 140);
    var mt = r.top - 4;
    // Check if menu goes below screen — flip upward
    if (r.bottom + 180 > window.innerHeight) {
      mt = r.top - 180;
    }
    menu.style.left = ml + 'px';
    menu.style.top = mt + 'px';

    document.addEventListener('click', function h() { menu.remove(); document.removeEventListener('click', h); });
  }

  function getIcon(t) {
    var icons = { auto:'🌓', day:'☀️', night:'🌙', cute:'💖', forest:'🌿', cyber:'💜', glass:'✨' };
    return icons[t] || '🎨';
  }

  function init() {
    buildUI();
    apply();
    // Refresh icon on load
    var btn = document.getElementById('theme-switcher');
    if (btn) btn.textContent = getIcon(currentTheme());
    // Listen for time changes (check every minute)
    setInterval(function() {
      if (currentTheme() === 'auto') apply();
    }, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
