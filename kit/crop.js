// Crop-a-photo tool: <div id="cropper"></div>. Everything runs on this device; nothing is uploaded.
(function () {
  const box = document.getElementById('cropper'); if (!box) return;
  const I = window.KitImg;
  const RATIOS = [['free', 'Free', 0], ['1', 'Square 1:1', 1], ['4:5', '4:5', 4 / 5], ['3:4', '3:4', 3 / 4], ['16:9', '16:9', 16 / 9], ['9:16', '9:16', 9 / 16], ['pp', 'Passport 35×45', 35 / 45], ['id', '2×2 in', 1]];
  box.innerHTML = `
    <style>
      .cr-stage{display:none;margin:12px 0;text-align:center}.cr-stage.on{display:block}
      #crCv{max-width:100%;touch-action:none;border-radius:6px;box-shadow:0 1px 6px rgba(0,0,0,.25);background:#ddd;cursor:crosshair}
      .cr-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
      .cr-row button,.cr-row select{min-height:44px;padding:6px 14px;border:1px solid #d9cfc6;border-radius:12px;background:#fff;font:inherit;cursor:pointer}
      .cr-row button.on{border-color:#d4520f;background:#fff1e8;color:#a63a08;font-weight:700}
      .cr-info{font-size:14px;color:#555;margin:6px 0}
    </style>
    <label class="fx-pick" id="fxPick"><b>📷 Choose a photo</b><span>JPG, PNG or WebP · or drop it here</span>
      <input type="file" id="crFile" accept="image/*" hidden></label>
    <div class="cr-stage" id="crStage">
      <div class="cr-row" id="crRatios" role="group" aria-label="Shape of the crop">${RATIOS.map(([k, t]) => `<button type="button" data-k="${k}"${k === 'free' ? ' class="on"' : ''}>${t}</button>`).join('')}</div>
      <canvas id="crCv" aria-label="Photo with crop box. Drag the box or its corners."></canvas>
      <p class="cr-info" id="crInfo"></p>
      <div class="cr-row"><button type="button" id="crL">↺ Turn left</button><button type="button" id="crR">↻ Turn right</button>
        <select id="crFmt" aria-label="Save as"><option value="jpg">Save as JPG</option><option value="png">Save as PNG</option></select></div>
      <button type="button" class="fx-go" id="crGo">⬇ Crop &amp; download</button>
    </div>
    <p class="fx-msg" id="crMsg" aria-live="polite"></p>`;
  const $ = id => document.getElementById(id), cv = $('crCv'), g = cv.getContext('2d');
  let src = null, base = null, name = 'photo', ratio = 0, R = null, sc = 1, drag = null;
  const MIN = 24;
  function setBase(rot) {          // base = source turned by rot*90 degrees (full resolution)
    const w = I.W(src), h = I.H(src), q = rot % 2;
    base = document.createElement('canvas'); base.width = q ? h : w; base.height = q ? w : h;
    const b = base.getContext('2d'); b.translate(base.width / 2, base.height / 2); b.rotate(rot * Math.PI / 2); b.drawImage(src, -w / 2, -h / 2);
  }
  let rot = 0;
  function initRect() {
    const bw = base.width, bh = base.height; let w = bw * .8, h = bh * .8;
    if (ratio) { if (w / h > ratio) w = h * ratio; else h = w / ratio; }
    R = { x: (bw - w) / 2, y: (bh - h) / 2, w, h };
  }
  function layout() {
    const maxW = Math.min(box.clientWidth || 360, 640), maxH = Math.round(innerHeight * .6);
    sc = Math.min(maxW / base.width, maxH / base.height, 1);
    cv.width = Math.round(base.width * sc); cv.height = Math.round(base.height * sc); paint();
  }
  function paint() {
    g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0, cv.width, cv.height);
    const x = R.x * sc, y = R.y * sc, w = R.w * sc, h = R.h * sc;
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, cv.width, y); g.fillRect(0, y + h, cv.width, cv.height - y - h); g.fillRect(0, y, x, h); g.fillRect(x + w, y, cv.width - x - w, h);
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath();
    for (let i = 1; i < 3; i++) { g.moveTo(x + w * i / 3, y); g.lineTo(x + w * i / 3, y + h); g.moveTo(x, y + h * i / 3); g.lineTo(x + w, y + h * i / 3); } g.stroke();
    g.fillStyle = '#fff'; g.strokeStyle = '#d4520f'; g.lineWidth = 2;
    for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); g.stroke(); }
    $('crInfo').textContent = `Crop size: ${Math.round(R.w)} × ${Math.round(R.h)} pixels. Drag the box to move it, drag a corner to resize.`;
  }
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width / sc, (e.clientY - r.top) * cv.height / r.height / sc]; };
  cv.addEventListener('pointerdown', e => {
    if (!R) return; const [px, py] = pt(e), tol = 24 / sc;
    const corners = [[R.x, R.y, 'nw'], [R.x + R.w, R.y, 'ne'], [R.x, R.y + R.h, 'sw'], [R.x + R.w, R.y + R.h, 'se']];
    const c = corners.find(([cx, cy]) => Math.hypot(px - cx, py - cy) < tol);
    if (c) drag = { m: 'size', k: c[2] };
    else if (px > R.x && px < R.x + R.w && py > R.y && py < R.y + R.h) drag = { m: 'move', dx: px - R.x, dy: py - R.y };
    else return;
    cv.setPointerCapture(e.pointerId); e.preventDefault();
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return; const [px0, py0] = pt(e), bw = base.width, bh = base.height;
    const px = Math.max(0, Math.min(bw, px0)), py = Math.max(0, Math.min(bh, py0));
    if (drag.m === 'move') { R.x = Math.max(0, Math.min(bw - R.w, px0 - drag.dx)); R.y = Math.max(0, Math.min(bh - R.h, py0 - drag.dy)); }
    else {
      const k = drag.k, ax = k.includes('w') ? R.x + R.w : R.x, ay = k.includes('n') ? R.y + R.h : R.y;   // the fixed (opposite) corner
      let w = Math.abs(px - ax), h = Math.abs(py - ay);
      if (ratio) { if (w / ratio > h) h = w / ratio; else w = h * ratio; }
      const sx = px < ax ? -1 : 1, sy = py < ay ? -1 : 1;
      const maxW = sx < 0 ? ax : bw - ax, maxH = sy < 0 ? ay : bh - ay;
      if (w > maxW) { w = maxW; if (ratio) h = w / ratio; } if (h > maxH) { h = maxH; if (ratio) w = h * ratio; }
      if (w < MIN || h < MIN) return;
      R = { x: sx < 0 ? ax - w : ax, y: sy < 0 ? ay - h : ay, w, h };
      drag.k = (sy < 0 ? 'n' : 's') + (sx < 0 ? 'w' : 'e');
    }
    paint();
  });
  const end = () => { drag = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

  async function open(f) {
    if (!f) return;
    try { src = await I.load(f); } catch (e) {
      $('crMsg').innerHTML = /heic|heif/i.test(f.name + f.type) ? '<span class="bad">iPhone HEIC photo: convert it first with <a href="../heic-to-jpg/">HEIC to JPG</a> (free), then come back.</span>' : '<span class="bad">Could not open this picture. Please choose a JPG, PNG or WebP photo.</span>'; return; }
    name = f.name.replace(/\.[^.]+$/, ''); rot = 0; setBase(0); initRect(); $('crStage').classList.add('on'); $('crMsg').textContent = ''; layout();
  }
  $('crFile').onchange = e => open(e.target.files[0]);
  const dz = $('fxPick');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('drag'); open(e.dataTransfer.files[0]); });
  $('crRatios').onclick = e => { const b = e.target.closest('button'); if (!b || !src) return; [...$('crRatios').children].forEach(x => x.classList.toggle('on', x === b)); ratio = RATIOS.find(r => r[0] === b.dataset.k)[2]; initRect(); paint(); };
  const turn = d => { if (!src) return; rot = (rot + d + 4) % 4; setBase(rot); initRect(); layout(); };
  $('crL').onclick = () => turn(-1); $('crR').onclick = () => turn(1);
  addEventListener('resize', () => { if (base) layout(); });
  $('crGo').onclick = async () => {
    const out = document.createElement('canvas'); out.width = Math.round(R.w); out.height = Math.round(R.h);
    const o = out.getContext('2d'); o.fillStyle = '#fff'; o.fillRect(0, 0, out.width, out.height); o.drawImage(base, R.x, R.y, R.w, R.h, 0, 0, out.width, out.height);
    const png = $('crFmt').value === 'png', blob = png ? await new Promise(r => out.toBlob(r, 'image/png')) : await I.jpeg(out, 0.92);
    const fn = `${name}-cropped.${png ? 'png' : 'jpg'}`; I.save(blob, fn);
    $('crMsg').innerHTML = `<span class="ok">✓ Saved "${fn}"</span> · ${out.width} × ${out.height} px · ${I.kb(blob.size)}. Need it under a size limit? Try <a href="../resize-image-to-50kb/">Resize image to 50 KB</a>.`;
  };
})();
