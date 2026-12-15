// Remove sound from a video (MP4 / MOV) or save only its sound as M4A. Runs on this device; nothing is uploaded.
// Remove: the sound track's box is renamed to "free" (same size), so every other byte stays where it is. No re-encoding, no quality loss.
// Extract: only the sound samples are copied into a new small M4A file.
// Rotate / flip: only the small display-orientation matrix in each video track header (tkhd) is changed. The picture is not re-encoded, so no quality loss and the length does not change.
(function () {
  const box = document.getElementById('conv'); if (!box) return;
  const I = window.KitImg;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  box.innerHTML = `
    <label class="fx-pick" id="fxPick"><b>🎬 Choose a video</b><span>MP4 or MOV from your phone · one at a time · or drop it here</span>
      <input type="file" id="fxFile" accept=".mp4,.m4v,.mov,video/mp4,video/quicktime" hidden></label>
    <div class="fx-row"><span class="fx-l">What do you want?</span><span class="fx-chips" id="fxChips"><button type="button" data-k="video" class="on">🎬 Save the video</button><button type="button" data-k="audio">🎵 Save only the sound</button></span></div>
    <div id="fxVid">
      <div class="fx-stage" id="fxStage" hidden><video id="fxPrev" muted playsinline preload="metadata"></video></div>
      <div class="fx-row"><span class="fx-l">Rotate video</span><span class="fx-chips" id="fxRot">
        <button type="button" data-r="L" title="Rotate left 90°">⟲ Rotate left 90°</button>
        <button type="button" data-r="R" title="Rotate right 90°">⟳ Rotate right 90°</button>
        <button type="button" data-r="H" title="Flip horizontal">⇋ Flip horizontal</button>
        <button type="button" data-r="V" title="Flip vertical">⇵ Flip vertical</button>
        <button type="button" data-r="0" title="Reset rotation">↺ Reset rotation</button></span></div>
      <label class="fx-chk"><input type="checkbox" id="fxMute" checked><span>Remove the sound</span></label>
    </div>
    <button type="button" class="fx-go" id="fxGo" disabled>Export video</button>
    <p class="fx-msg" id="fxMsg" aria-live="polite"></p>
    <div class="fx-res" id="fxRes"></div>`;
  const $ = id => document.getElementById(id);
  let file = null, mode = 'video', U = [1, 0, 0, 1], prevUrl = null, resUrl = null; // U = [a,b,c,d]: turn / flip chosen by the user
  const isId = () => U[0] === 1 && U[1] === 0 && U[2] === 0 && U[3] === 1;
  const mul = (P, Q) => [P[0] * Q[0] + P[2] * Q[1], P[1] * Q[0] + P[3] * Q[1], P[0] * Q[2] + P[2] * Q[3], P[1] * Q[2] + P[3] * Q[3]]; // P x Q, matrices as [a,b,c,d] = [[a,c],[b,d]]
  const STEP = { R: [0, 1, -1, 0], L: [0, -1, 1, 0], H: [-1, 0, 0, 1], V: [1, 0, 0, -1] };
  function label() {
    const mute = $('fxMute').checked;
    $('fxGo').textContent = mode === 'audio' ? 'Save only the sound' : (mute ? 'Export video (no sound)' : 'Export video');
    $('fxGo').disabled = !file;
  }
  function layout() { // fit the (turned) preview inside its box without cropping
    const v = $('fxPrev'), st = $('fxStage'); if (!v.videoWidth) return;
    const w = v.videoWidth, h = v.videoHeight, swap = U[0] === 0, ew = swap ? h : w, eh = swap ? w : h;
    const W = st.clientWidth, H = Math.min(340, Math.max(180, window.innerHeight * 0.45)), k = Math.min(W / ew, H / eh, 1);
    st.style.height = Math.round(eh * k) + 'px';
    v.style.width = Math.round(w * k) + 'px'; v.style.height = Math.round(h * k) + 'px';
    v.style.transform = `matrix(${U[0]},${U[1]},${U[2]},${U[3]},0,0)`;
  }
  window.addEventListener('resize', layout); $('fxPrev').addEventListener('loadedmetadata', layout);
  function stopPrev() { if (prevUrl) { URL.revokeObjectURL(prevUrl); prevUrl = null; } $('fxPrev').removeAttribute('src'); $('fxStage').hidden = true; }
  function clearRes() { if (resUrl) { URL.revokeObjectURL(resUrl); resUrl = null; } $('fxRes').innerHTML = ''; }
  $('fxChips').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.k; [...$('fxChips').children].forEach(x => x.classList.toggle('on', x === b)); $('fxVid').hidden = mode === 'audio'; label(); };
  $('fxRot').onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = b.dataset.r; U = r === '0' ? [1, 0, 0, 1] : mul(STEP[r], U); clearRes(); layout(); };
  $('fxMute').onchange = () => { clearRes(); label(); };
  const isVid = f => /\.(mp4|m4v|mov)$/i.test(f.name) || /^video\/(mp4|quicktime)/i.test(f.type);
  function setFile(list) {
    const f = [...list][0]; clearRes(); stopPrev(); U = [1, 0, 0, 1];
    if (!f || !isVid(f)) { file = null; label(); $('fxMsg').innerHTML = '<span class="bad">That is not an MP4 or MOV video. Phone videos are usually one of these. Please choose again.</span>'; return; }
    file = f; label(); $('fxMsg').textContent = `${f.name} chosen (${I.kb(f.size)}). Turn it if you need to, then press the button.`;
    prevUrl = URL.createObjectURL(f); $('fxStage').hidden = false; $('fxPrev').src = prevUrl; layout();
  }
  $('fxMute').addEventListener('change', label);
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
  // Read the video's own turn (WhatsApp / phone videos are often stored sideways), add the user's turn, write it back.
  function orient(buf, U) {
    const p = parse(buf), vid = p.trk.filter(t => t.kind === 'vide');
    if (!vid.length) throw new Error('This file has no picture to turn.');
    const dv = p.dv, f = n => n / 65536, fx = n => Math.round(n * 65536);
    vid.forEach(t => {
      const tk = find(dv, t.box, 'tkhd'); if (!tk) return;
      const body = tk.s + tk.hdr, m = body + (dv.getUint8(body) === 1 ? 52 : 40), w = dv.getUint32(m + 36) / 65536, h = dv.getUint32(m + 40) / 65536;
      const a = f(dv.getInt32(m)), b = f(dv.getInt32(m + 4)), c = f(dv.getInt32(m + 12)), d = f(dv.getInt32(m + 16));
      const [A, B, C, D] = [U[0] * a + U[2] * b, U[1] * a + U[3] * b, U[0] * c + U[2] * d, U[1] * c + U[3] * d].map(Math.round);
      const xs = [0, A * w, C * h, A * w + C * h], ys = [0, B * w, D * h, B * w + D * h]; // keep the picture inside the positive area
      dv.setInt32(m, fx(A)); dv.setInt32(m + 4, fx(B)); dv.setInt32(m + 12, fx(C)); dv.setInt32(m + 16, fx(D));
      dv.setInt32(m + 24, fx(-Math.min(...xs))); dv.setInt32(m + 28, fx(-Math.min(...ys)));
    });
    return buf;
  }
  window.KitVideo = { mute, audioOnly, orient };

  $('fxGo').onclick = async () => {
    if (!file) return; $('fxGo').disabled = true; clearRes();
    if (file.size > 1.5 * 1024 * 1024 * 1024) { $('fxMsg').innerHTML = '<span class="bad">This video is bigger than 1.5 GB. Please choose a shorter one.</span>'; label(); return; }
    $('fxMsg').textContent = 'Working… 10%: reading the video';
    try {
      const buf = await file.arrayBuffer(), base = file.name.replace(/\.[^.]+$/, ''), isMov = /\.mov$/i.test(file.name) || /quicktime/i.test(file.type);
      $('fxMsg').textContent = 'Working… 60%: changing the video';
      let blob, name, media; const wantMute = $('fxMute').checked;
      if (mode === 'video') {
        const turn = !isId(); let did = false, note = '';
        if (wantMute) { if (mute(buf)) did = true; else note = ' This video had no sound already.'; }
        if (turn) { orient(buf, U); did = true; }
        if (!did) { $('fxMsg').innerHTML = '<span class="ok">Nothing to change.' + (note || ' Turn the video, or tick “Remove the sound”.') + '</span>'; label(); return; }
        blob = new Blob([buf], { type: isMov ? 'video/quicktime' : 'video/mp4' });
        name = base + (turn ? '-rotated' : '') + (wantMute ? '-no-sound' : '') + (isMov ? '.mov' : '.mp4');
        resUrl = URL.createObjectURL(blob);
        media = `<video src="${resUrl}" controls ${wantMute ? 'muted ' : ''}playsinline preload="metadata" style="width:100%;max-height:320px;border-radius:10px;background:#000"></video>`;
      } else {
        blob = audioOnly(buf);
        if (!blob) { $('fxMsg').innerHTML = '<span class="bad">This video has no sound to save.</span>'; label(); return; }
        name = base + '-sound.m4a'; resUrl = URL.createObjectURL(blob);
        media = `<audio src="${resUrl}" controls style="width:100%"></audio>`;
      }
      $('fxMsg').innerHTML = '<span class="ok">✓ 100% Done.</span> Nothing was uploaded.';
      const d = document.createElement('div'); d.className = 'fx-it'; d.style.display = 'block';
      d.innerHTML = `${media}<div class="t" style="margin-top:8px"><b>${esc(name)}</b><span class="ok">✓ ${I.kb(blob.size)}</span> <span class="dim">· was ${I.kb(file.size)}</span></div>`;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fx-save'; b.textContent = '⬇ Download'; b.onclick = () => I.save(blob, name); d.append(b);
      $('fxRes').append(d);
    } catch (e) { $('fxMsg').innerHTML = '<span class="bad">' + esc(e.message || 'Could not do this video.') + '</span>'; }
    label();
  };
})();
