// Converters for the landing pages: <div id="conv" data-mode="heic|pdfjpg"></div>
// heic = iPhone HEIC photos -> JPG.  pdfjpg = PDF pages -> JPG pictures.  Everything runs on this device; nothing is uploaded.
(function () {
  const box = document.getElementById('conv'); if (!box) return;
  const I = window.KitImg, mode = box.dataset.mode, heic = mode === 'heic';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DPIS = [[100, 'Small file'], [150, 'Normal'], [220, 'Sharp']];
  box.innerHTML = `
    <label class="fx-pick" id="fxPick"><b>${heic ? '📷 Choose HEIC photos' : '📄 Choose a PDF'}</b>
      <span>${heic ? 'iPhone photos (.heic) · one or many' : 'One PDF at a time'} · or drop ${heic ? 'them' : 'it'} here</span>
      <input type="file" id="fxFile" ${heic ? 'accept=".heic,.heif,image/heic,image/heif" multiple' : 'accept="application/pdf"'} hidden></label>
    ${heic ? '' : `<div class="fx-row"><span class="fx-l">Picture quality</span><span class="fx-chips" id="fxChips">${DPIS.map(([d, t]) => `<button type="button" data-k="${d}"${d === 150 ? ' class="on"' : ''}>${t}</button>`).join('')}</span></div>`}
    <button type="button" class="fx-go" id="fxGo" disabled>${heic ? 'Convert to JPG' : 'Save pages as JPG'}</button>
    <p class="fx-msg" id="fxMsg" aria-live="polite"></p>
    <div class="fx-res" id="fxRes"></div>`;
  const $ = id => document.getElementById(id);
  let files = [], dpi = 150;
  if (!heic) $('fxChips').onclick = e => { const b = e.target.closest('button'); if (!b) return; dpi = +b.dataset.k; [...$('fxChips').children].forEach(x => x.classList.toggle('on', x === b)); };
  const isHeic = f => /\.(heic|heif)$/i.test(f.name) || /hei[cf]/i.test(f.type);
  const isPdf = f => /pdf/i.test(f.type) || /\.pdf$/i.test(f.name);
  function setFiles(list) {
    files = [...list].filter(heic ? isHeic : isPdf); if (!heic) files = files.slice(0, 1);
    $('fxGo').disabled = !files.length; $('fxRes').innerHTML = '';
    $('fxMsg').innerHTML = files.length ? `${files.length === 1 ? esc(files[0].name) : files.length + ' photos'} chosen (${I.kb(files.reduce((a, f) => a + f.size, 0))}). Now press the button.` :
      `<span class="bad">${heic ? 'That is not a HEIC photo. If it is already a JPG or PNG, you do not need this tool.' : 'That is not a PDF.'} Please choose again.</span>`;
  }
  $('fxFile').onchange = e => setFiles(e.target.files);
  const dz = $('fxPick');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('drag'); setFiles(e.dataTransfer.files); });

  const out = [];
  function row(blob, name, extra) {
    out.push({ name, blob });
    const d = document.createElement('div'); d.className = 'fx-it';
    d.innerHTML = `<img src="${URL.createObjectURL(blob)}" alt="${esc(name)}"><div class="t"><b>${esc(name)}</b><span class="ok">✓ ${I.kb(blob.size)}</span>${extra ? ` <span class="dim">· ${extra}</span>` : ''}</div>`;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'fx-save'; b.textContent = '⬇ Download'; b.onclick = () => I.save(blob, name); d.append(b);
    $('fxRes').append(d);
  }
  const loaded = {};
  const lib = src => loaded[src] || (loaded[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res;
    s.onerror = () => { delete loaded[src]; rej(new Error('Could not load the converter. Connect to the internet once, then try again.')); }; document.head.append(s); }));
  const base = f => f.name.replace(/\.[^.]+$/, '');

  async function doHeic() {
    await lib('../media/lib/heic2any.min.js');
    for (let n = 0; n < files.length; n++) {
      const f = files[n]; $('fxMsg').textContent = `Converting… ${n + 1} of ${files.length}`;
      try {
        let r = await heic2any({ blob: f, toType: 'image/jpeg', quality: 0.92 }); r = Array.isArray(r) ? r : [r];
        r.forEach((b, i) => row(b, base(f) + (r.length > 1 ? `-${i + 1}` : '') + '.jpg', `was ${I.kb(f.size)}`));
      } catch (e) {
        const d = document.createElement('div'); d.className = 'fx-it';
        d.innerHTML = `<div class="t"><b>${esc(f.name)}</b><span class="bad">Could not convert this file.</span> <span class="dim">It may be damaged, or it may not be a real HEIC photo.</span></div>`; $('fxRes').append(d);
      }
    }
  }
  async function doPdf() {
    await lib('../media/lib/pdf.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc = '../media/lib/pdf.worker.min.js';
    const f = files[0], pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
    for (let n = 1; n <= pdf.numPages; n++) {
      $('fxMsg').textContent = `Page ${n} of ${pdf.numPages}…`;
      const pg = await pdf.getPage(n), vp = pg.getViewport({ scale: dpi / 72 });
      const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      await pg.render({ canvasContext: g, viewport: vp }).promise; pg.cleanup();
      row(await I.dpi(await I.jpeg(c, 0.88), dpi), `${base(f)}-page-${n}.jpg`, `${c.width} × ${c.height} px`);
    }
  }
  $('fxGo').onclick = async () => {
    $('fxGo').disabled = true; $('fxRes').innerHTML = ''; out.length = 0;
    try {
      await (heic ? doHeic() : doPdf());
      if (out.length) {
        $('fxMsg').innerHTML = `<span class="ok">Done.</span> ${out.length} picture${out.length > 1 ? 's' : ''} ready. Press <b>Download</b> to save.`;
        if (out.length > 1) { const b = document.createElement('button'); b.type = 'button'; b.className = 'fx-go'; b.textContent = `⬇ Download all ${out.length} as one ZIP`;
          b.onclick = async () => I.save(await window.makeZip(out), (heic ? 'heic-to-jpg' : base(files[0]) + '-pages') + '.zip'); $('fxRes').append(b); }
      } else $('fxMsg').innerHTML = '<span class="bad">Nothing was converted.</span>';
    } catch (e) {
      const m = String(e && e.message || e);
      $('fxMsg').innerHTML = `<span class="bad">${/password/i.test(m) ? 'This PDF has a password, so it can\'t be opened here.' : esc(m)}</span>`;
    } finally { $('fxGo').disabled = false; }
  };
})();
