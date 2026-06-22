// JARVIS — Weather & Time Greeting
(function() {
  var el;

  function getGreeting(h) {
    if (h < 6) return '夜深了 🌙';
    if (h < 9) return '早安 ☀️';
    if (h < 12) return '上午好 🌤️';
    if (h < 14) return '中午好 ☀️';
    if (h < 18) return '下午好 🌈';
    if (h < 21) return '傍晚好 🌅';
    return '夜深了 🌙';
  }

  function updateTime() {
    var now = new Date();
    var h = now.getHours();
    var m = now.getMinutes();
    var timeStr = h + ':' + (m < 10 ? '0' + m : m);
    document.getElementById('w-greeting').textContent = getGreeting(h);
    document.getElementById('w-time').textContent = timeStr;
  }

  function fetchWeather(lat, lon) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current_weather=true&timezone=auto';
    fetch(url)
      .then(function(r) { return r.json(); })
      .then(function(data) {
        var w = data.current_weather;
        var code = w.weathercode;
        var temp = Math.round(w.temperature);
        var icon = '';
        if (code <= 1) icon = '☀️';
        else if (code <= 3) icon = '⛅';
        else if (code <= 48) icon = '☁️';
        else if (code <= 57) icon = '🌧️';
        else if (code <= 67) icon = '🌧️';
        else if (code <= 77) icon = '❄️';
        else if (code <= 82) icon = '🌧️';
        else icon = '⛈️';
        document.getElementById('w-weather').textContent = icon + ' ' + temp + '°C';
      })
      .catch(function() {
        document.getElementById('w-weather').textContent = '';
      });
  }

  function init() {
    console.log('weather init');
    el = document.createElement('div');
    el.id = 'weather-widget';
    el.innerHTML =
      '<span id="w-greeting">--</span>' +
      '<span id="w-weather" style="margin-left:10px;">--</span>' +
      '<span id="w-time" style="margin-left:10px;font-weight:700;">--:--</span>';
    document.body.appendChild(el);
    console.log('weather appended', el);

    updateTime();
    setInterval(updateTime, 30000);

    // Get location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function(pos) { fetchWeather(pos.coords.latitude, pos.coords.longitude); },
        function() {
          // Fallback: IP-based location
          fetch('https://ipapi.co/json/')
            .then(function(r) { return r.json(); })
            .then(function(d) { fetchWeather(d.latitude, d.longitude); })
            .catch(function() { document.getElementById('w-weather').textContent = ''; });
        }
      );
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
