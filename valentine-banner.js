// Valentine's Day banner for the Work Toolkit home page.
// Shows from 60 days before February 14, hides itself after the day.
(function () {
  function show() {
    var nav = document.querySelector('nav.secs');
    if (!nav || document.getElementById('vday')) return;
    var now = new Date();
    var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var target = Date.UTC(now.getFullYear(), 1, 14);
    if (today > target) target = Date.UTC(now.getFullYear() + 1, 1, 14);
    var days = Math.round((target - today) / 86400000);
    if (days > 60) return;
    var text = days === 0
    ? '🌹 Happy Valentine’s Day! 🥰'
      : '💘 ' + days + (days === 1 ? ' day' : ' days') + ' to Valentine’s Day 🌹';
    var style = document.createElement('style');
    style.textContent =
      '#vday{position:relative;overflow:hidden;display:block;margin:12px 0;padding:18px 16px;' +
      'border-radius:16px;text-align:center;text-decoration:none;color:#fff;' +
      'background:linear-gradient(135deg,#be185d,#7e22ce)}' +
      '#vday b{display:block;position:relative;font-size:1.35rem;line-height:1.4}' +
      '#vday small{display:block;position:relative;margin-top:4px;font-size:.95rem}' +
      '#vday i{position:absolute;bottom:-30px;font-style:normal;opacity:0;' +
      'pointer-events:none;animation:vfloat 5s linear infinite}' +
      '@keyframes vfloat{0%{transform:translateY(0);opacity:0}20%{opacity:.8}' +
      '100%{transform:translateY(-140px);opacity:0}}' +
      '@media (prefers-reduced-motion:reduce){#vday i{display:none}}';
    document.head.appendChild(style);
    var box = document.createElement('a');
    box.id = 'vday';
    box.href = 'countdown/valentines-day/';
    box.innerHTML = '<b>' + text + '</b><small>See the live countdown ⏳ →</small>';
    ['❤️', '💕', '🌹', '💖', '🍫', '💌', '💘'].forEach(function (emoji, n) {
      var heart = document.createElement('i');
      heart.textContent = emoji;
      heart.setAttribute('aria-hidden', 'true');
      heart.style.left = (5 + n * 14) + '%';
      heart.style.animationDelay = (n * 0.7) + 's';
      box.appendChild(heart);
    });
    // Sits below the business tools, above the guide links.
    var later = document.querySelector('a.learnbar');
    if (later) later.parentNode.insertBefore(box, later);
    else nav.parentNode.insertBefore(box, nav.nextSibling);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', show);
  } else {
    show();
  }
})();
