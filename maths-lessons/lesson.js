/* Draw-along maths lessons: a small step engine. No AI, nothing uploaded.
   A page sets window.LESSON = { lang, slug, steps:[caption,...], ui:{...} } and marks elements with
   data-from="N" (visible from step N) and optionally data-to="M" (hidden again from step M). */
(function () {
  const L = window.LESSON; if (!L) return;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const N = L.steps.length, U = L.ui; let i = 0, tracked = false, done = false;
  const cap = $('#cap'), back = $('#bk'), next = $('#nx'), reset = $('#rs'), say = $('#sy'), count = $('#cnt'), dots = $('#dots'), msg = $('#lmsg');
  const track = (a, extra) => { if (window.kitTrack) kitTrack('tool_use', Object.assign({ tool: 'maths-lesson', lesson: L.slug, action: a }, extra || {})); };
  dots.innerHTML = L.steps.map((_, k) => '<i data-k="' + k + '"></i>').join('');
  const els = $$('[data-from]');
  function render() {
    els.forEach(e => {
      const f = +e.dataset.from, t = e.dataset.to === undefined ? Infinity : +e.dataset.to;
      e.classList.toggle('on', i >= f && i < t);
    });
    cap.textContent = L.steps[i];
    count.textContent = U.step + ' ' + (i + 1) + ' / ' + N;
    $$('i', dots).forEach((d, k) => d.className = k < i ? 'd' : k === i ? 'c' : '');
    back.disabled = i === 0; next.disabled = i === N - 1;
    reset.hidden = i !== N - 1;
    if (i === N - 1 && !done) { done = true; track('done'); }
  }
  function go(d) { i = Math.max(0, Math.min(N - 1, i + d)); stop(); render(); if (!tracked) { tracked = true; track('start'); } }
  next.onclick = () => go(1); back.onclick = () => go(-1);
  reset.onclick = () => { i = 0; stop(); render(); };
  document.addEventListener('keydown', e => {
    if (e.target.matches('input,select,textarea')) return;
    if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
  });
  // read aloud with the device's own voice (nothing is uploaded)
  const S = window.speechSynthesis;
  function stop() { if (S) S.cancel(); say.textContent = U.listen; }
  if (!S || !window.SpeechSynthesisUtterance) { say.hidden = true; }
  else say.onclick = () => {
    if (S.speaking) { stop(); return; }
    const lang = L.lang === 'si' ? 'si' : 'en', v = (S.getVoices() || []).filter(x => x.lang && x.lang.toLowerCase().startsWith(lang));
    if (L.lang === 'si' && !v.length) { msg.hidden = false; msg.textContent = U.novoice; return; }
    msg.hidden = true;
    const u = new SpeechSynthesisUtterance(L.steps[i]); u.lang = L.lang === 'si' ? 'si-LK' : 'en-US'; if (v[0]) u.voice = v[0];
    u.onend = () => { say.textContent = U.listen; }; say.textContent = U.stop; S.speak(u); track('listen');
  };
  render();
})();
