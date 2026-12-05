// Shared picture helpers for the Photo and PDF tools. Everything runs on the user's device.
window.KitImg = (function () {
  // Open a picked file as a bitmap (phone photos are turned the right way up).
  async function load(file) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) {
      // fallback via <img> (older browsers)
      return await new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image();
        im.onload = () => { res(im); URL.revokeObjectURL(u); }; im.onerror = () => { rej(new Error('bad image')); URL.revokeObjectURL(u); }; im.src = u; });
    }
  }
  const W = s => s.naturalWidth || s.width, H = s => s.naturalHeight || s.height;
  // Draw src into a w×h canvas. mode 'fit' = stretch whole picture to w×h (aspect already kept by caller);
  // 'cover' = fill w×h and crop the middle.
  function draw(src, w, h, mode) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (mode === 'cover') {
      const s = Math.max(w / W(src), h / H(src)), dw = W(src) * s, dh = H(src) * s;
      g.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else g.drawImage(src, 0, 0, w, h);
    return c;
  }
  const jpeg = (c, q) => new Promise(r => c.toBlob(r, 'image/jpeg', q));
  // Make a JPEG at most maxKB (and, if asked, at least minKB). render(scale) must return a canvas.
  async function fit(render, maxKB, minKB) {
    const MAX = maxKB ? maxKB * 1024 : Infinity, MIN = minKB ? minKB * 1024 : 0;
    let scale = 1, best = null;
    for (let round = 0; round < 14; round++) {
      const c = render(scale);
      let pick = await jpeg(c, 0.92), q = 0.92;
      if (pick.size > MAX) {
        let lo = 0.3, hi = 0.92; const low = await jpeg(c, lo);
        if (low.size > MAX) {
          best = {blob: low, q: lo, w: c.width, h: c.height};          // best so far (still too big)
          const next = scale * Math.max(0.4, Math.sqrt(MAX / low.size) * 0.93);
          if (c.width < 40 || render(next).width >= c.width) break;      // can't shrink further (e.g. exact pixel size)
          scale = next; continue;
        }
        pick = low; q = lo;
        for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2, b = await jpeg(c, m); if (b.size <= MAX) { pick = b; q = m; lo = m; } else hi = m; }
      }
      best = {blob: pick, q, w: c.width, h: c.height};
      if (pick.size < MIN) {
        // too small for the form's minimum: first raise the quality, then the pixel size
        for (const hq of [0.96, 1]) { const b = await jpeg(c, hq); if (b.size <= MAX) best = {blob: b, q: hq, w: c.width, h: c.height}; if (b.size >= MIN) break; }
        if (best.blob.size >= MIN) break;
        if (scale < 4 && best.blob.size * 1.25 < MAX && render(scale * 1.3).width > c.width) { scale *= 1.3; continue; }
      }
      break;
    }
    return best;
  }
  // Mark a JPEG as 300 dpi so print shops print it at the right size.
  async function dpi(blob, d) {
    const b = new Uint8Array(await blob.arrayBuffer());
    if (b[2] === 0xff && b[3] === 0xe0 && b[6] === 0x4a && b[7] === 0x46) { b[13] = 1; b[14] = d >> 8; b[15] = d & 255; b[16] = d >> 8; b[17] = d & 255; }
    return new Blob([b], {type: 'image/jpeg'});
  }
  const kb = n => n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
  function save(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    if (window.kitTrack) kitTrack('file_saved', {tool: location.pathname.split('/').filter(Boolean).pop() || 'home', file_type: (name.split('.').pop() || '').toLowerCase()});
  }
  return {load, draw, jpeg, fit, dpi, kb, save, W, H};
})();
