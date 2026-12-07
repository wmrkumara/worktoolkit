// Remove sound from a video (MP4 / MOV) or save only its sound as M4A. Runs on this device; nothing is uploaded.
// Remove: the sound track's box is renamed to "free" (same size), so every other byte stays where it is. No re-encoding, no quality loss.
// Extract: only the sound samples are copied into a new small M4A file.
(function () {
  const box = document.getElementById('conv'); if (!box) return;
  const I = window.KitImg;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  box.innerHTML = `
    <label class="fx-pick" id="fxPick"><b>🎬 Choose a video</b><span>MP4 or MOV from your phone · one at a time · or drop it here</span>
      <input type="file" id="fxFile" accept=".mp4,.m4v,.mov,video/mp4,video/quicktime" hidden></label>
    <div class="fx-row"><span class="fx-l">What do you want?</span><span class="fx-chips" id="fxChips"><button type="button" data-k="mute" class="on">🔇 Remove the sound</button><button type="button" data-k="audio">🎵 Save only the sound</button></span></div>
    <button type="button" class="fx-go" id="fxGo" disabled>Remove the sound</button>
    <p class="fx-msg" id="fxMsg" aria-live="polite"></p>
    <div class="fx-res" id="fxRes"></div>`;
  const $ = id => document.getElementById(id);
  let file = null, mode = 'mute';
  const LABEL = { mute: 'Remove the sound', audio: 'Save only the sound' };
  $('fxChips').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.k; [...$('fxChips').children].forEach(x => x.classList.toggle('on', x === b)); $('fxGo').textContent = LABEL[mode]; };
  const isVid = f => /\.(mp4|m4v|mov)$/i.test(f.name) || /^video\/(mp4|quicktime)/i.test(f.type);
  function setFile(list) {
    const f = [...list][0]; $('fxRes').innerHTML = '';
    if (!f || !isVid(f)) { file = null; $('fxGo').disabled = true; $('fxMsg').innerHTML = '<span class="bad">That is not an MP4 or MOV video. Phone videos are usually one of these. Please choose again.</span>'; return; }
    file = f; $('fxGo').disabled = false; $('fxMsg').textContent = `${f.name} chosen (${I.kb(f.size)}). Now press the button.`;
  }
  $('fxFile').onchange = e => setFile(e.target.files);
  const dz = $('fxPick');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('drag'); setFile(e.dataTransfer.files); });

  // ---- MP4 box helpers ----
  const tag = (dv, o) => String.fromCharCode(dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3));
  function kids(dv, start, end) {
    const out = []; let o = start;
    while (o + 8 <= end) {
      let size = dv.getUint32(o), hdr = 8; const type = tag(dv, o + 4);
      if (size === 1) { size = dv.getUint32(o + 8) * 4294967296 + dv.getUint32(o + 12); hdr = 16; } else if (size === 0) size = end - o;
      if (size < hdr || o + size > end) break;
      out.push({ s: o, size, type, hdr, e: o + size }); o += size;
    }
    return out;
  }
  const find = (dv, p, type) => kids(dv, p.s + p.hdr, p.e).find(k => k.type === type);
  function tracks(dv, moov) {
    return kids(dv, moov.s + moov.hdr, moov.e).filter(k => k.type === 'trak').map(t => {
      const mdia = find(dv, t, 'mdia'), hdlr = mdia && find(dv, mdia, 'hdlr');
      return { box: t, kind: hdlr ? tag(dv, hdlr.s + hdlr.hdr + 8) : '' };
    });
  }
  function parse(buf) {
    const dv = new DataView(buf), top = kids(dv, 0, buf.byteLength);
    const moov = top.find(k => k.type === 'moov');
    if (!moov) throw new Error('This does not look like a normal MP4 or MOV video.');
    if (top.some(k => k.type === 'moof')) throw new Error('This video is the “streaming” kind (fragmented MP4), which this tool cannot edit yet.');
    return { dv, top, moov, trk: tracks(dv, moov) };
  }
  function mute(buf) {
    const p = parse(buf), snd = p.trk.filter(t => t.kind === 'soun');
    if (!snd.length) return null;
    snd.forEach(t => { new Uint8Array(buf, t.box.s + 4, 4).set([102, 114, 101, 101]); }); // 'free'
    return buf;
  }
  function audioOnly(buf) {
    const p = parse(buf), snd = p.trk.filter(t => t.kind === 'soun');
    if (!snd.length) return null;
    const a = snd[0].box, dv = p.dv;
    const stbl = find(dv, find(dv, find(dv, a, 'mdia'), 'minf'), 'stbl');
    const stsz = find(dv, stbl, 'stsz'), stsc = find(dv, stbl, 'stsc'), stco = find(dv, stbl, 'stco') || find(dv, stbl, 'co64');
    if (!stsz || !stsc || !stco) throw new Error('Could not read the sound of this video.');
    const big = stco.type === 'co64', nCh = dv.getUint32(stco.s + stco.hdr + 4);
    const fixed = dv.getUint32(stsz.s + stsz.hdr + 4), nSm = dv.getUint32(stsz.s + stsz.hdr + 8);
    const sz = i => fixed || dv.getUint32(stsz.s + stsz.hdr + 12 + i * 4);
    const nE = dv.getUint32(stsc.s + stsc.hdr + 4), E = [];
    for (let i = 0; i < nE; i++) { const q = stsc.s + stsc.hdr + 8 + i * 12; E.push([dv.getUint32(q), dv.getUint32(q + 4)]); }
    const offs = [], lens = []; let sm = 0, ei = 0;
    for (let c = 1; c <= nCh; c++) {
      while (ei + 1 < E.length && E[ei + 1][0] <= c) ei++;
      let len = 0; for (let k = 0; k < E[ei][1] && sm < nSm; k++, sm++) len += sz(sm);
      const q = stco.s + stco.hdr + 8 + (big ? c - 1 : c - 1) * (big ? 8 : 4);
      offs.push(big ? dv.getUint32(q) * 4294967296 + dv.getUint32(q + 4) : dv.getUint32(q)); lens.push(len);
    }
    // new file: ftyp + moov (copy, other tracks renamed 'free') + mdat with only the sound
    const ftyp = new Uint8Array([0, 0, 0, 28, 102, 116, 121, 112, 77, 52, 65, 32, 0, 0, 0, 0, 77, 52, 65, 32, 109, 112, 52, 50, 105, 115, 111, 109]);
    const moov = new Uint8Array(buf.slice(p.moov.s, p.moov.e)), base = -p.moov.s;
    p.trk.forEach(t => { if (t.box !== a) moov.set([102, 114, 101, 101], t.box.s + base + 4); });
    const total = lens.reduce((x, y) => x + y, 0), mdatStart = ftyp.length + moov.length + 8;
    const mdv = new DataView(moov.buffer); let pos = mdatStart;
    for (let c = 0; c < nCh; c++) {
      const q = stco.s + base + stco.hdr + 8 + c * (big ? 8 : 4);
      if (big) { mdv.setUint32(q, Math.floor(pos / 4294967296)); mdv.setUint32(q + 4, pos % 4294967296); } else mdv.setUint32(q, pos);
      pos += lens[c];
    }
    if (!big && mdatStart + total > 4294967295) throw new Error('This sound is too big to save.');
    const hd = new Uint8Array(8); new DataView(hd.buffer).setUint32(0, total + 8); hd.set([109, 100, 97, 116], 4);
    const parts = [ftyp, moov, hd]; offs.forEach((o, c) => parts.push(buf.slice(o, o + lens[c])));
    return new Blob(parts, { type: 'audio/mp4' });
  }
  window.KitVideo = { mute, audioOnly };

  $('fxGo').onclick = async () => {
    if (!file) return; $('fxGo').disabled = true; $('fxRes').innerHTML = '';
    if (file.size > 1.5 * 1024 * 1024 * 1024) { $('fxMsg').innerHTML = '<span class="bad">This video is bigger than 1.5 GB. Please choose a shorter one.</span>'; $('fxGo').disabled = false; return; }
    $('fxMsg').textContent = 'Working… a big video may take a few seconds.';
    try {
      const buf = await file.arrayBuffer(), base = file.name.replace(/\.[^.]+$/, ''), isMov = /\.mov$/i.test(file.name) || /quicktime/i.test(file.type);
      let blob, name, media;
      if (mode === 'mute') {
        const r = mute(buf);
        if (!r) { $('fxMsg').innerHTML = '<span class="ok">This video has no sound already. Nothing to remove.</span>'; $('fxGo').disabled = false; return; }
        blob = new Blob([r], { type: isMov ? 'video/quicktime' : 'video/mp4' }); name = base + '-no-sound' + (isMov ? '.mov' : '.mp4');
        media = `<video src="${URL.createObjectURL(blob)}" controls muted playsinline preload="metadata" style="width:100%;max-height:260px;border-radius:10px;background:#000"></video>`;
      } else {
        blob = audioOnly(buf);
        if (!blob) { $('fxMsg').innerHTML = '<span class="bad">This video has no sound to save.</span>'; $('fxGo').disabled = false; return; }
        name = base + '-sound.m4a';
        media = `<audio src="${URL.createObjectURL(blob)}" controls style="width:100%"></audio>`;
      }
      $('fxMsg').innerHTML = '<span class="ok">✓ Done.</span> Nothing was uploaded.';
      const d = document.createElement('div'); d.className = 'fx-it'; d.style.display = 'block';
      d.innerHTML = `${media}<div class="t" style="margin-top:8px"><b>${esc(name)}</b><span class="ok">✓ ${I.kb(blob.size)}</span> <span class="dim">· was ${I.kb(file.size)}</span></div>`;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fx-save'; b.textContent = '⬇ Download'; b.onclick = () => I.save(blob, name); d.append(b);
      $('fxRes').append(d);
    } catch (e) { $('fxMsg').innerHTML = '<span class="bad">' + esc(e.message || 'Could not do this video.') + '</span>'; }
    $('fxGo').disabled = false;
  };
})();
