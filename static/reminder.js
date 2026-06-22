// JARVIS — Sleep & Nap Reminders
(function() {
  var shown = {}; // track which reminders already showed this session

  function check() {
    var h = new Date().getHours();
    var m = new Date().getMinutes();

    // Night sleep reminder: 23:00 - 23:30
    if (h === 23 && m >= 0 && m < 30 && !shown['sleep']) {
      shown['sleep'] = true;
      showToast('🌙 夜深了，局外人。', '早点休息，明天贾维斯还在。', 8000);
    }

    // Nap reminder: 12:30 - 13:00
    if (h === 12 && m >= 30 && m < 60 && !shown['nap']) {
      shown['nap'] = true;
      showToast('☕ 午间小憩提醒', '休息十分钟，下午精神百倍。', 6000);
    }
  }

  function showToast(title, msg, duration) {
    var toast = document.createElement('div');
    toast.style.cssText =
      'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);z-index:100000;' +
      'background:var(--card-bg);color:var(--text);padding:14px 24px;border-radius:14px;' +
      'box-shadow:0 8px 30px rgba(0,0,0,0.15);text-align:center;' +
      'animation:toast-in 0.5s ease-out;max-width:90%;';
    toast.innerHTML = '<div style="font-size:16px;font-weight:700;margin-bottom:4px;">' + title + '</div>' +
      '<div style="font-size:13px;opacity:0.7;">' + msg + '</div>';
    document.body.appendChild(toast);

    setTimeout(function() {
      toast.style.animation = 'toast-out 0.5s ease-in forwards';
      setTimeout(function() { toast.remove(); }, 500);
    }, duration);
  }

  // CSS
  var s = document.createElement('style');
  s.textContent = '@keyframes toast-in{from{opacity:0;transform:translateX(-50%) translateY(20px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}@keyframes toast-out{from{opacity:1;transform:translateX(-50%) translateY(0)}to{opacity:0;transform:translateX(-50%) translateY(20px)}}';
  document.head.appendChild(s);

  // Preview button (click the weather or countdown area)
  function addPreviewButton() {
    var ct = document.getElementById('countdown-widget');
    if (!ct) { setTimeout(addPreviewButton, 1000); return; }
    var btn = document.createElement('div');
    btn.textContent = '💤 预览晚安提醒';
    btn.style.cssText = 'font-size:12px;color:#aaa;padding:3px 0;cursor:pointer;margin-top:4px;';
    btn.onclick = function(e) { e.stopPropagation(); showToast('🌙 夜深了，局外人。', '早点休息，明天贾维斯还在。', 4000); };
    var btn2 = document.createElement('div');
    btn2.textContent = '☕ 预览午睡提醒';
    btn2.style.cssText = 'font-size:12px;color:#aaa;padding:2px 0;cursor:pointer;';
    btn2.onclick = function(e) { e.stopPropagation(); showToast('☕ 午间小憩提醒', '休息十分钟，下午精神百倍。', 4000); };
    ct.appendChild(btn);
    ct.appendChild(btn2);
    return;
  }

  // Check immediately
  check();
  // Check every 5 minutes
  setInterval(check, 300000);
  // Add preview after page loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addPreviewButton);
  } else {
    addPreviewButton();
  }
})();
