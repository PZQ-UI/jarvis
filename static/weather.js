// JARVIS — Weather, Time & Clothing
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

  function clothingTip(temp, code) {
    if (temp >= 35) return '建议短袖短裤，注意防晒';
    if (temp >= 28) return '建议短袖，轻薄透气';
    if (temp >= 22) return '建议薄长袖或短袖+薄外套';
    if (temp >= 16) return '建议长袖+薄外套';
    if (temp >= 10) return '建议毛衣+外套';
    if (temp >= 0)  return '建议厚外套+围巾';
    return '建议羽绒服+保暖衣物';
  }

  function weatherIcon(code) {
    if (code <= 1) return '☀️';
    if (code <= 3) return '🌤️';
    if (code <= 48) return '☁️';
    if (code <= 57) return '🌧️';
    if (code <= 67) return '🌧️';
    if (code <= 77) return '❄️';
    if (code <= 82) return '🌧️';
    return '⛈️';
  }

  function updateTime() {
    var now = new Date();
    var h = now.getHours();
    var m = now.getMinutes();
    document.getElementById('w-greeting').textContent = getGreeting(h);
    document.getElementById('w-time').textContent = h + ':' + (m < 10 ? '0' + m : m);
  }

  function fetchWeather(lat, lon) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current_weather=true&timezone=auto';
    fetch(url)
      .then(function(r) { return r.json(); })
      .then(function(data) {
        var w = data.current_weather;
        var temp = Math.round(w.temperature);
        var code = w.weathercode;
        document.getElementById('w-temp').textContent = weatherIcon(code) + ' ' + temp + '°C';
        document.getElementById('w-clothing').textContent = clothingTip(temp, code);
      })
      .catch(function() {
        document.getElementById('w-temp').textContent = '';
        document.getElementById('w-clothing').textContent = '';
      });
  }

  function fetchLocation() {
    // Try multiple free IP geo APIs for accuracy
    fetch('https://api.ip.sb/geoip/')
      .then(function(r) { return r.json(); })
      .then(function(d) {
        var city = d.city || d.region || '';
        if (city) document.getElementById('w-city').textContent = city;
      })
      .catch(function() {
        // Fallback
        fetch('https://ipapi.co/json/')
          .then(function(r) { return r.json(); })
          .then(function(d) {
            var city = d.city || d.region || '';
            if (city) document.getElementById('w-city').textContent = city;
          })
          .catch(function() {});
      });
  }

  function init() {
    el = document.createElement('div');
    el.id = 'weather-widget';
    el.innerHTML =
      '<div style="font-size:22px;font-weight:700;line-height:1.3;">' +
        '<span id="w-greeting"></span>' +
        '<span id="w-time" style="margin-left:10px;"></span>' +
      '</div>' +
      '<div style="font-size:16px;margin-top:4px;">' +
        '<span id="w-temp"></span>' +
        '<span id="w-city" style="margin-left:8px;font-size:13px;color:#888;"></span>' +
      '</div>' +
      '<div style="font-size:13px;color:#888;margin-top:2px;">' +
        '<span id="w-clothing" style="font-style:italic;"></span>' +
      '</div>';
    document.body.appendChild(el);

    updateTime();
    setInterval(updateTime, 30000);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function(pos) {
          fetchWeather(pos.coords.latitude, pos.coords.longitude);
          fetchLocation();
        },
        function() {
          fetch('https://ipapi.co/json/')
            .then(function(r) { return r.json(); })
            .then(function(d) {
              fetchWeather(d.latitude, d.longitude);
              fetchLocation();
            })
            .catch(function() {});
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
