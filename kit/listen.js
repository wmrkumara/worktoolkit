// "🔊 Listen" for Learn articles: reads the article aloud with the device's own voice (Web Speech API).
// Nothing is uploaded. Put <div id="listen"></div> where the button should go. Language = <html lang>.
(function () {
  const box = document.getElementById('listen'); if (!box) return;
  const S = window.speechSynthesis, lang = (document.documentElement.lang || 'en').slice(0, 2);
  const T = {
    en: { play: '🔊 Listen to this guide', pause: '⏸ Pause', resume: '▶ Continue', stop: '⏹ Stop', speed: 'Speed', none: 'Your browser cannot read aloud. Try Chrome, Edge or Safari.', novoice: '' },
    si: { play: '🔊 මේ ලිපිය අහන්න', pause: '⏸ නවත්වන්න', resume: '▶ දිගටම', stop: '⏹ නතර කරන්න', speed: 'වේගය', none: 'මේ browser එකට කියවන්න බෑ. Chrome, Edge හෝ Safari උත්සාහ කරන්න.',
          novoice: 'මේ phone එකේ / computer එකේ සිංහල හඬක් නැහැ. Phone එකේ Settings → "Text-to-speech" එකේ සිංහල හඬ install කරන්න පුළුවන්, නැත්නම් ඉංග්‍රීසි ලිපිය අහන්න.' }
  }[lang] || null;
  const L = T || { play: '🔊 Listen', pause: '⏸ Pause', resume: '▶ Continue', stop: '⏹ Stop', speed: 'Speed', none: 'Read aloud is not available here.', novoice: '' };
  if (!S || !window.SpeechSynthesisUtterance) { box.innerHTML = `<p class="ls-msg">${L.none}</p>`; return; }

  box.className = 'listen';
  box.innerHTML = `<button type="button" id="lsPlay">${L.play}</button><button type="button" id="lsStop" hidden>${L.stop}</button>
    <label class="ls-sp">${L.speed} <select id="lsRate"><option value="0.8">0.8×</option><option value="0.9">0.9×</option><option value="1" selected>1×</option><option value="1.2">1.2×</option></select></label>
    <p class="ls-msg" id="lsMsg" hidden></p>`;
  const st = document.createElement('style');
  st.textContent = '.listen{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 18px}' +
    '.listen button{font:inherit;font-weight:700;font-size:15px;border:0;border-radius:999px;padding:9px 16px;background:#1d4ed8;color:#fff;cursor:pointer}' +
    '.listen #lsStop{background:#fff;color:#1d1d1f;border:1px solid #d9cbbb}.ls-sp{font-size:14px;color:#55555a}.ls-sp select{font:inherit;font-size:14px}' +
    '.ls-msg{flex-basis:100%;font-size:14px;color:#9a3412;margin:2px 0 0}.ls-now{background:#fff3c4;border-radius:4px}@media print{.listen{display:none}}';
  document.head.append(st);
  const $ = id => document.getElementById(id);

  // The text to read: headings, paragraphs, list items and table rows inside the article (not the contents list, buttons or share box).
  function parts() {
    const art = document.querySelector('article'); const out = [];
    art.querySelectorAll('h1, .lead, .lesson h2, .lesson p, .lesson li, .lesson tr, #try h2, #try > p').forEach(el => {
      if (el.closest('.toc, .share, .listen, thead')) return;
      let t = el.innerText.replace(/\s+/g, ' ').trim();
      if (el.matches('h2')) t = t.replace(/^\d+\s*/, '');
      if (el.matches('tr')) t = [...el.children].map(c => c.innerText.trim()).join('. ');
      if (t) out.push({ el, t });
    });
    // long text → short chunks (some browsers stop speaking after ~15 seconds of one long sentence)
    const chunks = [];
    for (const p of out) {
      const sent = p.t.match(/[^.!?។]+[.!?។]*\s*/g) || [p.t]; let cur = '';
      for (const s of sent) { if ((cur + s).length > 220 && cur) { chunks.push({ el: p.el, t: cur.trim() }); cur = ''; } cur += s; }
      if (cur.trim()) chunks.push({ el: p.el, t: cur.trim() });
    }
    return chunks;
  }
  const voice = () => { const v = S.getVoices(); return v.find(x => x.lang && x.lang.toLowerCase().startsWith(lang) && /google|natural|online/i.test(x.name)) || v.find(x => x.lang && x.lang.toLowerCase().startsWith(lang)); };

  let queue = [], i = 0, on = false, paused = false, lastEl = null, gen = 0;
  const mark = el => { if (lastEl) lastEl.classList.remove('ls-now'); lastEl = el; if (el) { el.classList.add('ls-now'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } };
  function next() {
    if (!on || i >= queue.length) return stop();
    const c = queue[i], u = new SpeechSynthesisUtterance(c.t), v = voice();
    const g = gen; if (v) u.voice = v; u.lang = v ? v.lang : (lang === 'si' ? 'si-LK' : 'en-US'); u.rate = +$('lsRate').value;
    u.onend = () => { if (g !== gen) return; i++; next(); }; u.onerror = e => { if (g !== gen) return; if (e.error !== 'interrupted' && e.error !== 'canceled') { i++; next(); } };
    mark(c.el); S.speak(u);
  }
  function stop() { gen++; on = false; paused = false; S.cancel(); mark(null); $('lsPlay').textContent = L.play; $('lsStop').hidden = true; }
  $('lsPlay').onclick = () => {
    if (!on) {
      if (S.getVoices().length && !voice() && lang !== 'en') { $('lsMsg').textContent = L.novoice; $('lsMsg').hidden = false; if (window.kitTrack) kitTrack('listen_novoice', { lang }); return; }
      queue = parts(); i = 0; on = true; paused = false; gen++; S.cancel(); next();
      $('lsPlay').textContent = L.pause; $('lsStop').hidden = false;
      if (window.kitTrack) kitTrack('listen_start', { page: location.pathname.split('/').filter(Boolean).slice(-2).join('/'), lang });
    } else if (!paused) { S.pause(); paused = true; $('lsPlay').textContent = L.resume; }
    else { S.resume(); paused = false; $('lsPlay').textContent = L.pause; }
  };
  $('lsStop').onclick = stop;
  $('lsRate').onchange = () => { if (on) { gen++; S.cancel(); paused = false; $('lsPlay').textContent = L.pause; setTimeout(next, 50); } };
  if (S.onvoiceschanged !== undefined) S.onvoiceschanged = () => {};
  addEventListener('pagehide', () => S.cancel());
})();
