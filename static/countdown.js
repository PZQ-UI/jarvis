// JARVIS — Countdown / Memorial Days
(function() {
  var el, listEl;

  var holidays = [
    { name: '国庆节', date: '2026-10-01', emoji: '🇨🇳' },
    { name: '中秋节', date: '2026-10-06', emoji: '🥮' },
    { name: '重阳节', date: '2026-10-29', emoji: '🍂' },
    { name: '元旦', date: '2027-01-01', emoji: '🎉' },
    { name: '春节', date: '2027-01-29', emoji: '🧧' },
    { name: '元宵节', date: '2027-02-12', emoji: '🏮' },
    { name: '清明节', date: '2027-04-05', emoji: '🌿' },
    { name: '劳动节', date: '2027-05-01', emoji: '💼' },
    { name: '端午节', date: '2027-05-30', emoji: '🐲' },
  ];

  // Special days (not holidays, shown separately)
  var birthday = { name: '局外人生日', date: '2026-11-04', emoji: '🎂' };

  function loadCustom() {
    try {
      var s = localStorage.getItem('jarvis_countdowns');
      if (s) return JSON.parse(s);
    } catch(e) {}
    return [];
  }

  function saveCustom(days) {
    try { localStorage.setItem('jarvis_countdowns', JSON.stringify(days)); } catch(e) {}
  }

  function daysUntil(dateStr) {
    var now = new Date(); now.setHours(0,0,0,0);
    var target = new Date(dateStr + 'T00:00:00');
    return Math.ceil((target - now) / 86400000);
  }

  function buildList() {
    var all = [];
    var custom = loadCustom();

    // Add upcoming holidays
    holidays.forEach(function(h) {
      var d = daysUntil(h.date);
      if (d >= 0) all.push({ name: h.name, date: h.date, diff: d, emoji: h.emoji, type: 'holiday' });
    });

    // Add birthday if upcoming
    var bdiff = daysUntil(birthday.date);
    if (bdiff >= 0 && bdiff <= 30) {
      all.push({ name: birthday.name, date: birthday.date, diff: bdiff, emoji: birthday.emoji, type: 'birthday' });
    }

    // Add custom
    custom.forEach(function(c) {
      var d = daysUntil(c.date);
      if (d >= 0) all.push({ name: c.name, date: c.date, diff: d, emoji: c.emoji||'📅', type: 'custom' });
    });

    // Sort by days remaining
    all.sort(function(a, b) { return a.diff - b.diff; });

    return all.slice(0, 2);
  }

  function render() {
    listEl.innerHTML = '';
    var items = buildList();

    items.forEach(function(item, i) {
      var label;
      if (item.diff === 0) {
        label = '🎊 就是今天！';
        if (item.type === 'birthday') triggerCelebration(item);
      } else if (item.diff <= 3) {
        label = '⚠️ 只剩 ' + item.diff + ' 天';
      } else {
        label = '还有 ' + item.diff + ' 天';
      }

      var row = document.createElement('div');
      row.style.cssText = 'font-size:13px;padding:2px 0;color:#666;';
      row.textContent = item.emoji + ' ' + item.name + ' · ' + label;
      if (item.type === 'custom') {
        row.style.cursor = 'pointer';
        row.title = '点击编辑 | 右键删除';
        row.onclick = function() { editCustom(i); };
        row.oncontextmenu = function(e) { e.preventDefault(); deleteCustom(i); };
      }
      listEl.appendChild(row);
    });

    // If birthday is close but not in top 2, still show it
    var bdiff2 = daysUntil(birthday.date);
    if (bdiff2 >= 0 && bdiff2 <= 3) {
      var alreadyShown = items.some(function(it) { return it.type === 'birthday'; });
      if (!alreadyShown) {
        var brow = document.createElement('div');
        brow.style.cssText = 'font-size:13px;padding:2px 0;color:#e94560;font-weight:600;';
        var blabel = bdiff2 === 0 ? '🎊 就是今天！' : '⚠️ 只剩 ' + bdiff2 + ' 天';
        brow.textContent = birthday.emoji + ' ' + birthday.name + ' · ' + blabel;
        listEl.appendChild(brow);
        if (bdiff2 === 0) triggerCelebration(birthday);
      }
    }

    // Add button
    var addBtn = document.createElement('div');
    addBtn.textContent = '+ 添加纪念日';
    addBtn.style.cssText = 'font-size:12px;color:#aaa;padding:3px 0;cursor:pointer;margin-top:2px;';
    addBtn.onclick = addCustom;
    listEl.appendChild(addBtn);

    // Preview celebration button
    var prevBtn = document.createElement('div');
    prevBtn.textContent = '🎊 预览撒花效果';
    prevBtn.style.cssText = 'font-size:12px;color:#e94560;padding:3px 0;cursor:pointer;margin-top:2px;';
    prevBtn.onclick = function() { triggerCelebration({ name: '局外人生日', emoji: '🎂' }); };
    listEl.appendChild(prevBtn);
  }

  function addCustom() {
    var name = prompt('纪念日名称：', '');
    if (!name) return;
    var date = prompt('日期 (YYYY-MM-DD)：', new Date().toISOString().slice(0,10));
    if (!date) return;
    var emoji = prompt('图标 (emoji)：', '❤️') || '❤️';
    var custom = loadCustom();
    custom.push({ name: name, date: date, emoji: emoji });
    saveCustom(custom);
    render();
  }

  function editCustom(i) {
    var custom = loadCustom();
    var d = custom[i]; if (!d) return;
    var name = prompt('纪念日名称：', d.name);
    if (!name) return;
    var date = prompt('日期 (YYYY-MM-DD)：', d.date);
    if (!date) return;
    var emoji = prompt('图标：', d.emoji||'📅') || '📅';
    custom[i] = { name: name, date: date, emoji: emoji };
    saveCustom(custom);
    render();
  }

  function deleteCustom(i) {
    var custom = loadCustom();
    if (confirm('删除「' + custom[i].name + '」？')) {
      custom.splice(i, 1);
      saveCustom(custom);
      render();
    }
  }

  function triggerCelebration(d) {
    for (var i = 0; i < 60; i++) {
      var confetti = document.createElement('div');
      confetti.style.cssText =
        'position:fixed;z-index:99999;width:10px;height:10px;border-radius:2px;' +
        'background:hsl(' + Math.random()*360 + ',80%,60%);' +
        'left:' + Math.random()*100 + '%;top:-20px;' +
        'animation:confetti-fall ' + (2+Math.random()*3) + 's ease-in forwards;' +
        'animation-delay:' + Math.random()*2 + 's;';
      document.body.appendChild(confetti);
      setTimeout(function() { confetti.remove(); }, 5000);
    }
    var msg = document.createElement('div');
    msg.style.cssText =
      'position:fixed;top:0;left:0;right:0;bottom:0;z-index:100000;' +
      'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
      'background:rgba(255,255,255,0.85);backdrop-filter:blur(4px);' +
      'font-family:"PingFang SC","Microsoft YaHei","楷体",KaiTi,serif;' +
      'font-size:10vw;font-weight:900;color:#e94560;text-align:center;' +
      'text-shadow:0 8px 30px rgba(233,69,96,0.3);' +
      'animation:confetti-pop 3s ease-out forwards;pointer-events:none;';
    msg.innerHTML = '<div>' + d.emoji + '</div><div style="margin-top:10px;">' + d.name + '</div><div style="font-size:4vw;font-weight:600;color:#ff6b81;margin-top:16px;">就是今天！贾维斯祝你快乐</div>';
    document.body.appendChild(msg);
    setTimeout(function() { msg.remove(); }, 3000);
  }

  function init() {
    var weather = document.getElementById('weather-widget');
    if (!weather) { setTimeout(init, 300); return; }
    el = document.createElement('div');
    el.id = 'countdown-widget';
    el.innerHTML = '<div style="font-size:18px;font-weight:800;color:#333;margin-bottom:10px;">📅 倒计时 & 纪念日</div>';
    listEl = document.createElement('div');
    el.appendChild(listEl);
    weather.parentNode.insertBefore(el, weather.nextSibling);
    render();

    var s = document.createElement('style');
    s.textContent = '@keyframes confetti-fall{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(100vh) rotate(720deg);opacity:0}}@keyframes confetti-pop{0%{transform:translate(-50%,-50%) scale(0);opacity:1}50%{transform:translate(-50%,-50%) scale(1.2);opacity:1}100%{transform:translate(-50%,-50%) scale(1);opacity:0}}';
    document.head.appendChild(s);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
