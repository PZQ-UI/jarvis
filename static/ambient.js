// JARVIS — Ambient micro-animations (clouds, stars, leaves)
(function() {
  var emojis = ['☁️','✨','🌿','💧','🍃','⭐','🫧'];
  var particles = [];
  var maxParticles = 8;

  function spawn() {
    if (particles.length >= maxParticles) return;
    var el = document.createElement('div');
    el.className = 'ambient-particle';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.fontSize = (16 + Math.random() * 24) + 'px';
    el.style.left = (5 + Math.random() * 90) + '%';
    el.style.animationDuration = (12 + Math.random() * 20) + 's';
    el.style.animationDelay = Math.random() * 5 + 's';
    document.body.appendChild(el);
    particles.push(el);

    // Remove after animation
    setTimeout(function() {
      el.remove();
      particles = particles.filter(function(p) { return p !== el; });
    }, 30000);
  }

  // Spawn every few seconds
  setInterval(spawn, 4000);
  spawn(); spawn();

  // Twinkling stars for night theme
  var starField = document.createElement('div');
  starField.id = 'star-field';
  starField.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;pointer-events:none;z-index:-1;';
  for (var i = 0; i < 30; i++) {
    var star = document.createElement('div');
    star.style.cssText =
      'position:absolute;width:3px;height:3px;background:#fff;border-radius:50%;' +
      'left:' + Math.random()*100 + '%;top:' + Math.random()*100 + '%;' +
      'animation:twinkle ' + (2+Math.random()*4) + 's ease-in-out infinite;' +
      'animation-delay:' + Math.random()*3 + 's;';
    starField.appendChild(star);
  }
  document.body.appendChild(starField);

  // Grass blades at bottom
  for (var g = 0; g < 12; g++) {
    var grass = document.createElement('div');
    grass.className = 'grass-blade';
    grass.style.cssText =
      'left:' + (5 + g * 8) + '%;height:' + (40 + Math.random()*60) + 'px;width:3px;' +
      'background:linear-gradient(to top, var(--accent), transparent);' +
      'opacity:' + (0.1 + Math.random()*0.15) + ';' +
      'animation-delay:' + Math.random()*2 + 's;' +
      'animation-duration:' + (2+Math.random()*2) + 's;';
    document.body.appendChild(grass);
  }

  // Theme-aware: show stars more in night mode
  function updateVisibility() {
    var theme = document.documentElement.getAttribute('data-theme') || 'day';
    var isNight = (theme === 'night' || theme === 'cyber');
    starField.style.opacity = isNight ? '0.8' : '0.15';
  }
  updateVisibility();
  setInterval(updateVisibility, 30000);
})();
