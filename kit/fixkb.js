// Small "make it under N KB" tool for the problem pages (resize-image-to-50kb, compress-pdf-to-200kb…).
// <div id="fix" data-kind="photo|pdf" data-kb="50"></div>. Everything runs on this device; nothing is uploaded.
(function () {
  const box = document.getElementById('fix'); if (!box) return;
  const I = window.KitImg, kind = box.dataset.kind, KB0 = +box.dataset.kb || 50;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chips = kind === 'pdf' ? [100, 200, 300, 500, 1024] : [20, 50, 100, 200];
  const lbl = k => k >= 1024 ? (k / 1024) + ' MB' : k + ' KB';
  box.innerHTML = `
    <label class="fx-pick" id="fxPick"><b>${kind === 'pdf' ? '📄 Choose a PDF' : '📷 Choose photos'}</b>
      <span>${kind === 'pdf' ? 'One PDF at a time' : 'JPG, PNG or WebP · one or many'} · or drop ${kind === 'pdf' ? 'it' : 'them'} here</span>
      <input type="file" id="fxFile" ${kind === 'pdf' ? 'accept="application/pdf"' : 'accept="image/*" multiple'} hidden></label>
    <div class="fx-row"><span class="fx-l">Make it smaller than</span>
      <span class="fx-chips" id="fxChips">${chips.map(k => `<button type="button" data-k="${k}">${lbl(k)}</button>`).join('')}</span>
      <label class="fx-own">or <input type="number" id="fxKb" min="5" value="${KB0}" inputmode="numeric"> KB</label></div>
    ${kind === 'pdf' ? '' : `<label class="fx-chk"><input type="checkbox" id="fxSafe" checked> Leave a small safety margin (recommended: forms often count KB a little differently)</label>`}
    <button type="button" class="fx-go" id="fxGo" disabled>${kind === 'pdf' ? 'Make the PDF smaller' : 'Make them smaller'}</button>
    <p class="fx-msg" id="fxMsg" aria-live="polite"></p>
    <div class="fx-res" id="fxRes"></div>`;
  const $ = id => document.getElementById(id);
  let files = [];
  const chipOn = () => [...$('fxChips').children].forEach(b => b.classList.toggle('on', b.dataset.k === $('fxKb').value));
  $('fxChips').onclick = e => { const b = e.target.closest('button'); if (b) { $('fxKb').value = b.dataset.k; chipOn(); } };
  $('fxKb').oninput = chipOn; chipOn();
  function setFiles(list) {
    files = [...list].filter(f => kind === 'pdf' ? /pdf/i.test(f.type) || /\.pdf$/i.test(f.name) : /^image\//.test(f.type) || /\.(heic|heif)$/i.test(f.name));
    if (kind === 'pdf') files = files.slice(0, 1);
    $('fxGo').disabled = !files.length; $('fxRes').innerHTML = '';
    $('fxMsg').innerHTML = files.length ? `${files.length === 1 ? esc(files[0].name) : files.length + ' photos'} chosen (${I.kb(files.reduce((a, f) => a + f.size, 0))}). Now press the button.` :
      `<span class="bad">That is not ${kind === 'pdf' ? 'a PDF' : 'a photo'}. Please choose again.</span>`;
  }
  $('fxFile').onchange = e => setFiles(e.target.files);
  const dz = $('fxPick');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('drag'); setFiles(e.dataTransfer.files); });

  function row(html) { const d = document.createElement('div'); d.className = 'fx-it'; d.innerHTML = html; $('fxRes').append(d); return d; }
  function saveBtn(d, blob, name) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'fx-save'; b.textContent = '⬇ Download';
    b.onclick = () => I.save(blob, name); d.append(b);
  }

  // ---- photos ----
  async function doPhotos(maxKB) {
    const target = $('fxSafe').checked ? Math.max(maxKB - Math.max(1, Math.round(maxKB * 0.04)), 1) : maxKB;
    for (let n = 0; n < files.length; n++) {
      const f = files[n]; $('fxMsg').textContent = `Working… ${n + 1} of ${files.length}`;
      let src;
      try { src = await I.load(f); } catch (e) {
        row(`<div class="t"><b>${esc(f.name)}</b><span class="bad">Could not open this picture.</span> ${/heic|heif/i.test(f.name + f.type) ? 'iPhone HEIC photo: convert it first with <a href="../heic-to-jpg/">HEIC to JPG</a> (free), then come back.' : ''}</div>`); continue; }
      const sw = I.W(src), sh = I.H(src), s0 = Math.min(1, 4000 / Math.max(sw, sh)), bw = Math.round(sw * s0), bh = Math.round(sh * s0);
      const r = await I.fit(sc => I.draw(src, Math.max(16, Math.round(bw * sc)), Math.max(16, Math.round(bh * sc)), 'fit'), target, 0);
      if (src.close) src.close();
      const blob = r.blob, name = f.name.replace(/\.[^.]+$/, '') + `-${maxKB}kb.jpg`, ok = blob.size <= maxKB * 1024;
      const d = row(`<img src="${URL.createObjectURL(blob)}" alt="Smaller copy of ${esc(f.name)}"><div class="t"><b>${esc(name)}</b>` +
        (ok ? `<span class="ok">✓ ${I.kb(blob.size)}</span>` : `<span class="bad">Still ${I.kb(blob.size)}</span>`) +
        ` <span class="dim">· ${r.w} × ${r.h} px · was ${I.kb(f.size)}</span></div>`);
      saveBtn(d, blob, name);
    }
    $('fxMsg').innerHTML = `<span class="ok">Done.</span> Press <b>Download</b> to save. Need an exact pixel size or a minimum KB too? Use <a href="../photo/?kb=${maxKB}">Photo for Forms</a>.`;
  }

  // ---- PDF ----
  const loaded = {};
  const lib = src => loaded[src] || (loaded[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res;
    s.onerror = () => { delete loaded[src]; rej(new Error('Could not load the PDF reader. Connect to the internet once, then try again.')); }; document.head.append(s); }));
  const pdfLib = () => lib('../media/lib/pdf-lib.min.js').then(() => window.PDFLib);
  const pdfJs = () => lib('../media/lib/pdf.min.js').then(() => { pdfjsLib.GlobalWorkerOptions.workerSrc = '../media/lib/pdf.worker.min.js'; return pdfjsLib; });
  async function pages(file, dpi) {
    const pdf = await (await pdfJs()).getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise, res = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      $('fxMsg').textContent = `Reading page ${n} of ${pdf.numPages}…`;
      const page = await pdf.getPage(n), vp = page.getViewport({ scale: dpi / 72 });
      const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: g, viewport: vp }).promise;
      const v1 = page.getViewport({ scale: 1 }); res.push({ c, w: v1.width, h: v1.height }); page.cleanup();
    }
    return res;
  }
  async function rebuild(list, q) {
    const { PDFDocument } = await pdfLib(), doc = await PDFDocument.create();
    for (const p of list) { const e = await doc.embedJpg(new Uint8Array(await (await I.jpeg(p.c, q)).arrayBuffer())); doc.addPage([p.w, p.h]).drawImage(e, { x: 0, y: 0, width: p.w, height: p.h }); }
    return new Blob([await doc.save()], { type: 'application/pdf' });
  }
  async function doPdf(maxKB) {
    const f = files[0], MAX = maxKB * 1024;
    if (f.size <= MAX) { $('fxMsg').innerHTML = `<span class="ok">This PDF is already ${I.kb(f.size)}, smaller than ${lbl(maxKB)}.</span> You can use it as it is.`; return; }
    const tries = [[150, 0.75], [150, 0.55], [120, 0.5], [100, 0.45], [85, 0.4], [72, 0.35], [60, 0.3], [50, 0.25]];
    let best = null, list = null, dpiNow = 0;
    for (const [dpi, q] of tries) {
      if (dpi !== dpiNow) { list = await pages(f, dpi); dpiNow = dpi; }
      $('fxMsg').textContent = `Trying a smaller version (${dpi} dpi)…`;
      const b = await rebuild(list, q); if (!best || b.size < best.size) best = b; if (b.size <= MAX) break;
    }
    const ok = best.size <= MAX, name = f.name.replace(/\.[^.]+$/, '') + `-${maxKB}kb.pdf`;
    const d = row(`<span class="fx-ico">📄</span><div class="t"><b>${esc(name)}</b>` + (ok ? `<span class="ok">✓ ${I.kb(best.size)}</span>` : `<span class="bad">${I.kb(best.size)}: the smallest we could make it while keeping it readable</span>`) +
      ` <span class="dim">· was ${I.kb(f.size)}</span></div>`);
    saveBtn(d, best, name);
    $('fxMsg').innerHTML = (ok ? '<span class="ok">Done.</span> Press <b>Download</b> to save.' : 'Try a bigger limit, or split the PDF into parts.') +
      ' <span class="dim">Keep your original too: in the smaller copy the text can\'t be selected.</span>';
  }

  $('fxGo').onclick = async () => {
    const maxKB = +$('fxKb').value || KB0; if (maxKB < 5) return;
    $('fxGo').disabled = true; $('fxRes').innerHTML = '';
    try { await (kind === 'pdf' ? doPdf(maxKB) : doPhotos(maxKB)); }
    catch (e) { const m = String(e && e.message || e); $('fxMsg').innerHTML = `<span class="bad">${/password/i.test(m) ? 'This PDF has a password, so it can\'t be changed here.' : esc(m)}</span>`; }
    finally { $('fxGo').disabled = false; }
  };
})();
