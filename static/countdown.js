// JARVIS — Countdown / Memorial Days
(function() {
  var el, listEl;
  var defaults = [
    { name: '元旦', date: '2027-01-01', emoji: '🎉' },
    { name: '春节', date: '2027-01-29', emoji: '🧧' },
  ];

  function loadDays() {
    try {
      var s = localStorage.getItem('jarvis_countdowns');
      if (s) return JSON.parse(s);
    } catch(e) {}
    return defaults.slice();
  }

  function saveDays(days) {
    try { localStorage.setItem('jarvis_countdowns', JSON.stringify(days)); } catch(e) {}
  }

  function daysUntil(dateStr) {
    var now = new Date(); now.setHours(0,0,0,0);
    var target = new Date(dateStr); target.setHours(0,0,0,0);
    return Math.ceil((target - now) / 86400000);
  }

  function render() {
    var days = loadDays();
    listEl.innerHTML = '';
    var count = 0;
    days.forEach(function(d, i) {
      var diff = daysUntil(d.date);
      var label;
      if (diff < 0) {
        label = '已过 ' + Math.abs(diff) + ' 天';
      } else if (diff === 0) {
        label = '🎊 就是今天！🎊';
        triggerCelebration(d);
      } else if (diff <= 3) {
        label = '⚠️ 只剩 ' + diff + ' 天';
      } else {
        label = '还有 ' + diff + ' 天';
      }
      if (count < 3) {
        var row = document.createElement('div');
        row.style.cssText = 'font-size:13px;padding:2px 0;color:#666;cursor:pointer;';
        row.title = '点击编辑 | 右键删除';
        row.textContent = (d.emoji||'📅') + ' ' + d.name + ' · ' + label;
        row.onclick = function() { editDay(i); };
        row.oncontextmenu = function(e) { e.preventDefault(); deleteDay(i); };
        listEl.appendChild(row);
        count++;
      }
    });
    // Add button
    var addBtn = document.createElement('div');
    addBtn.textContent = '+ 添加纪念日';
    addBtn.style.cssText = 'font-size:12px;color:#aaa;padding:3px 0;cursor:pointer;margin-top:2px;';
    addBtn.onclick = addDay;
    listEl.appendChild(addBtn);
  }

  function addDay() {
    var name = prompt('纪念日名称：', '');
    if (!name) return;
    var date = prompt('日期 (YYYY-MM-DD)：', new Date().toISOString().slice(0,10));
    if (!date) return;
    var emoji = prompt('图标 (emoji)：', '📅') || '📅';
    var days = loadDays();
    days.push({ name: name, date: date, emoji: emoji });
    saveDays(days);
    render();
  }

  function editDay(i) {
    var days = loadDays();
    var d = days[i];
    var name = prompt('纪念日名称：', d.name);
    if (!name) return;
    var date = prompt('日期 (YYYY-MM-DD)：', d.date);
    if (!date) return;
    var emoji = prompt('图标：', d.emoji||'📅') || '📅';
    days[i] = { name: name, date: date, emoji: emoji };
    saveDays(days);
    render();
  }

  function deleteDay(i) {
    var days = loadDays();
    if (confirm('删除「' + days[i].name + '」？')) {
      days.splice(i, 1);
      saveDays(days);
      render();
    }
  }

  function triggerCelebration(d) {
    // Full-screen confetti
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
    // Big message
    var msg = document.createElement('div');
    msg.style.cssText =
      'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:100000;' +
      'font-size:36px;font-weight:800;color:#e94560;text-align:center;' +
      'animation:confetti-pop 2s ease-out forwards;pointer-events:none;';
    msg.innerHTML = (d.emoji||'🎉') + ' ' + d.name + '<br><span style="font-size:20px;">就是今天！贾维斯祝你快乐</span>';
    document.body.appendChild(msg);
    setTimeout(function() { msg.remove(); }, 3000);
  }

  function init() {
    var weather = document.getElementById('weather-widget');
    if (!weather) { setTimeout(init, 500); return; }
    el = document.createElement('div');
    el.id = 'countdown-widget';
    el.innerHTML = '<div style="font-size:12px;color:#999;margin-bottom:4px;">📅 纪念日 / 倒计时</div>';
    listEl = document.createElement('div');
    el.appendChild(listEl);
    weather.parentNode.insertBefore(el, weather.nextSibling);
    render();

    // CSS for confetti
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
