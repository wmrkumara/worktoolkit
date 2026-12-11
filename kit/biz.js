// Shared helpers for the small-business tools (Menu, Review QR, Website, Timetable, Tracker).
// No library. Needs kit/qr.js for QR codes. Everything stays in the browser.
(function () {
  'use strict';
  const Biz = window.Biz = {};
  const $ = Biz.$ = id => document.getElementById(id);
  const esc = Biz.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Biz.uid = () => Math.random().toString(36).slice(2, 9);
  Biz.debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms || 300); }; };

  // ---- phone numbers: 0771234567 -> 94771234567 (Sri Lanka default; other countries: type the country code) ----
  Biz.phone = n => { let d = String(n || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2);
    if (d.length === 10 && d[0] === '0') d = '94' + d.slice(1); else if (d.length === 9 && d[0] !== '0') d = '94' + d; return d; };
  Biz.phoneOk = n => /^\d{9,15}$/.test(Biz.phone(n));
  Biz.wa = (num, text) => 'https://wa.me/' + Biz.phone(num) + (text ? '?text=' + encodeURIComponent(text) : '');
  // owner asks RealLanka (WhatsApp) for a short /c/<name>/ link; the owner sends it themselves
  Biz.shortReq = (name, link) => window.open('https://wa.me/94701500743?text=' + encodeURIComponent('Hello, please make a short link for my page: ' + (name || '') + '\n' + link), '_blank', 'noopener');
  Biz.waShare = text => 'https://wa.me/?text=' + encodeURIComponent(text);
  Biz.money = n => 'Rs ' + (Math.round(Number(n) * 100) / 100 || 0).toLocaleString('en-US');
  Biz.urlOk = u => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:'; } catch (e) { return false; } };
  Biz.fixUrl = u => { u = String(u || '').trim(); if (!u) return ''; if (!/^[a-z]+:\/\//i.test(u)) u = 'https://' + u; return Biz.urlOk(u) ? u : ''; };
  Biz.iso = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  Biz.addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return Biz.iso(d); };
  Biz.diffDays = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);

  // ---- link data: JSON -> compressed text for the part of the link after the # (never sent to a server) ----
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); return Uint8Array.from(atob(s + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0)); };
  const pipe = async (u8, S) => { const st = new S('deflate-raw'), w = st.writable.getWriter(); w.write(u8); w.close(); return new Uint8Array(await new Response(st.readable).arrayBuffer()); };
  Biz.enc = async o => {
    const raw = new TextEncoder().encode(JSON.stringify(o)), plain = 'p' + b64(raw);
    if (window.CompressionStream) { try { const z = 'z' + b64(await pipe(raw, CompressionStream)); if (z.length < plain.length) return z; } catch (e) {} }
    return plain;
  };
  Biz.dec = async s => { const u = unb64(s.slice(1)); return JSON.parse(new TextDecoder().decode(s[0] === 'z' ? await pipe(u, DecompressionStream) : u)); };
  Biz.base = () => location.origin + location.pathname;

  // ---- drafts in localStorage ----
  Biz.store = key => ({
    load() { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } },
    save(o) { try { localStorage.setItem(key, JSON.stringify(o)); return true; } catch (e) { return false; } },
    clear() { try { localStorage.removeItem(key); } catch (e) {} },
  });

  // ---- small UI helpers ----
  let tt;
  Biz.toast = msg => { let t = $('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = Biz.tr ? Biz.tr(msg) : msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); };
  Biz.confirm = (msg, ok, danger) => new Promise(res => { const T = s => Biz.tr ? Biz.tr(s) : s; msg = T(msg); ok = T(ok || 'OK');
    const d = document.createElement('dialog'); d.className = 'bz';
    d.innerHTML = '<div class="b">' + esc(msg) + '</div><div class="f2"><button class="btn" data-v="0">' + esc(T('Cancel')) + '</button><button class="btn ' + (danger ? 'danger' : 'pri') + '" data-v="1">' + esc(ok || 'OK') + '</button></div>';
    document.body.append(d); let v = false;
    d.onclick = e => { const b = e.target.closest('button'); if (b) { v = b.dataset.v === '1'; d.close(); } else if (e.target === d) d.close(); };
    d.onclose = () => { d.remove(); res(v); }; d.showModal(); d.querySelector('[data-v="0"]').focus();
  });
  Biz.problems = (el, list) => { el.innerHTML = list.map(p => '<li>' + esc(Biz.tr ? Biz.tr(p) : p) + '</li>').join(''); el.hidden = !list.length; return !list.length; };
  Biz.copy = async text => { try { await navigator.clipboard.writeText(text); } catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); try { document.execCommand('copy'); } catch (x) {} t.remove(); } Biz.toast('Copied ✓'); };
  Biz.download = (data, name, type) => { const b = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  Biz.slug = s => String(s || 'page').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'page';
  Biz.draftNote = el => { const t = new Date(); const T = s => Biz.tr ? Biz.tr(s) : s; el.innerHTML = '<b>' + T('✓ Draft saved') + '</b> ' + T('on this device') + ' · ' + t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };

  // ---- pictures: shrink so they fit in the phone's storage ----
  Biz.img = (file, max, q) => new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const r = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * r)); c.height = Math.max(1, Math.round(im.height * r));
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', q || 0.78)); };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('This file is not a picture.')); }; im.src = u;
  });

  // ---- QR codes (kit/qr.js) ----
  Biz.qrOk = text => { try { KitQR.matrix(text, { ecl: 'L' }); return true; } catch (e) { return false; } };
  Biz.qrSvg = (text, ecl) => { try { return KitQR.svg(text, { size: 240, margin: 2, ecl: ecl || 'M' }); } catch (e) { return ''; } };
  Biz.qrCanvas = (canvas, text, size, ecl) => { try { KitQR.draw(canvas, text, { size: size || 480, margin: 2, ecl: ecl || 'M' }); return true; } catch (e) { return false; } };
  // use the strongest error correction that still fits a not-too-big code
  Biz.qrBest = text => { for (const e of ['M', 'L']) { try { const q = KitQR.matrix(text, { ecl: e }); if (q.size <= 69 || e === 'L') return e; } catch (x) {} } return 'L'; };

  // ---- the colour themes people can pick for their public page ----
  Biz.themes = { orange: ['#c2410c', 'Orange'], green: ['#0f7a3d', 'Green'], blue: ['#1565d8', 'Blue'], teal: ['#0e7490', 'Teal'], purple: ['#6d28d9', 'Purple'], rose: ['#be123c', 'Rose'], brown: ['#92400e', 'Brown'], dark: ['#1f2937', 'Charcoal'] };
  Biz.mix = (hex, p) => { const n = parseInt(hex.slice(1), 16), m = c => Math.round(c + (255 - c) * p); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(c => m(c).toString(16).padStart(2, '0')).join(''); };
  Biz.themeOptions = sel => Object.entries(Biz.themes).map(([k, v]) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + v[1] + '</option>').join('');
  // base style for the customer-facing pages the tools produce
  Biz.pageCss = (theme, lang) => { const a = (Biz.themes[theme] || Biz.themes.orange)[0];
    return ':root{--a:' + a + ';--s:' + Biz.mix(a, 0.92) + ';--l:#e8e2da;--ink:#1d1d1f;--dim:#55555b}*{box-sizing:border-box}' +
      'body{margin:0;background:#faf8f5;color:var(--ink);font:16px/1.5 "Segoe UI",system-ui,-apple-system,"Nirmala UI",sans-serif}[hidden]{display:none!important}' +
      (lang === 'si' || lang === 'ta' ? 'body{line-height:1.75;font-family:"Segoe UI",system-ui,-apple-system,"Nirmala UI","Noto Sans Sinhala","Noto Sans Tamil","Iskoola Pota",Latha,sans-serif}h1,h2,h3{line-height:1.4}.b,button{line-height:1.4}' : '') + 'a{color:var(--a)}button,input,select{font:inherit;color:inherit}' +
      'a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #1565d8;outline-offset:2px}' +
      '.b{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:10px 20px;border-radius:999px;border:1px solid var(--l);background:#fff;font-weight:600;font-size:15px;text-decoration:none;color:var(--ink);cursor:pointer}' +
      '.b.p{background:var(--a);border-color:var(--a);color:#fff}.b.g{background:#0f7a3d;border-color:#0f7a3d;color:#fff}' +
      '.mk,.pw{text-align:center;font-size:13px;color:var(--dim);margin:28px 14px 90px;line-height:1.6}.mk a,.pw a{font-weight:600}@media print{.pw{margin:12px 0 0}}' +
      '@keyframes rlIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:no-preference){body>*:not(script):not(style){animation:rlIn .55s ease-out both}body>*:nth-child(2){animation-delay:.08s}body>*:nth-child(3){animation-delay:.16s}body>*:nth-child(4){animation-delay:.24s}body>*:nth-child(n+5){animation-delay:.32s}}@media print{body>*{animation:none!important}}'; };

  // ---- RealLanka footer (customer-facing; never "Work Toolkit"): on by default, owners can turn it off (paid clients). Saved with the draft and carried in share links as po:1 when OFF. ----
  Biz.PW = 'worktoolkit.app Business Services'; Biz.PW_NUM = '+94701500743'; Biz.PW_WA = 'https://wa.me/94701500743';
  Biz.pwHTML = on => on === false ? '' : '<p class="pw">' + esc(Biz.PW) + '<br><a href="' + Biz.PW_WA + '" target="_blank" rel="noopener">WhatsApp ' + Biz.PW_NUM + '</a></p>';
  Biz.pwField = () => '<label class="chk" for="pw"><input type="checkbox" id="pw"> <span>' + esc(Biz.t ? Biz.t('Show “{0}” at the bottom of the page, in print and on the QR card.', Biz.PW) : 'Show “' + Biz.PW + '” at the bottom of the page, in print and on the QR card.') + ' <em style="font-style:normal;color:var(--dim);font-weight:400">' + esc(Biz.tr ? Biz.tr('Turn it off for paid clients.') : 'Turn it off for paid clients.') + '</em></span></label>';
  Biz.pwBind = (S, after) => { const c = $('pw'); if (!c) return; c.checked = S.pw !== false; c.onchange = () => { S.pw = c.checked; after && after(); }; };
  // ---- confirm / print ----
  Biz.print = html => { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    f.onload = () => { setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { Biz.toast('Printing is not available here.'); } setTimeout(() => f.remove(), 60000); }, 350); };
    f.srcdoc = html; document.body.append(f); };

  // ---- printable QR cards (A6 card, table tent, A4 poster) ----
  // o: {title, sub, cta, si, foot, qr (svg string), accent, logo (data URL)}
  const panel = o => '<div class="pn"><div class="band"></div>' + (o.logo ? '<img class="lg" src="' + esc(o.logo) + '" alt="">' : '') + '<h1>' + esc(o.title) + '</h1>' + (o.sub ? '<p class="sb">' + esc(o.sub) + '</p>' : '') +
    '<div class="qr">' + o.qr + '</div><p class="ct">' + esc(o.cta) + '</p>' + (o.si ? '<p class="si">' + esc(o.si) + '</p>' : '') + (o.foot ? '<p class="ft">' + esc(o.foot) + '</p>' : '') + (o.pw ? '<p class="pwc">' + esc(Biz.PW) + ' · WhatsApp ' + Biz.PW_NUM + '</p>' : '') + '</div>';
  Biz.cardDoc = (kind, o) => {
    const a = o.accent || '#c2410c', sk = kind === 'sticker', big = kind !== 'a6' && !sk;
    const css = '@page{size:' + (kind === 'a6' ? '105mm 148mm' : sk ? '90mm 90mm' : 'A4') + ';margin:0}*{box-sizing:border-box;margin:0}html,body{margin:0;background:#fff}' +
      'body{font-family:"Segoe UI",system-ui,"Nirmala UI",sans-serif;color:#1d1d1f;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.pn{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:' + (big ? '12mm 16mm' : sk ? '4mm 4mm 7mm' : '8mm 8mm') + ';width:' + (kind === 'a6' ? '105mm' : sk ? '90mm' : '210mm') + ';height:' + (kind === 'a6' ? '148mm' : sk ? '90mm' : kind === 'a4' ? '297mm' : '148.5mm') + ';overflow:hidden}' +
      '.band{position:absolute;left:0;right:0;top:0;height:' + (big ? '9mm' : sk ? '3mm' : '6mm') + ';background:' + a + '}' +
      '.lg{max-height:' + (big ? '24mm' : '16mm') + ';max-width:60%;object-fit:contain;margin-bottom:3mm}' +
      'h1{font-size:' + (kind === 'a4' ? '30pt' : big ? '24pt' : sk ? '13pt' : '17pt') + ';line-height:1.15;color:' + a + '}' +
      '.sb{font-size:' + (kind === 'a4' ? '16pt' : big ? '13pt' : '10pt') + ';color:#3b3b40;margin-top:1.5mm}' +
      '.qr{margin:' + (big ? '5mm 0' : sk ? '2mm 0' : '4mm 0') + ';border:1.5mm solid ' + a + ';border-radius:4mm;padding:1.5mm;background:#fff;line-height:0}' +
      '.qr svg{width:' + (kind === 'a4' ? '120mm' : big ? '66mm' : sk ? '50mm' : '58mm') + ';height:' + (kind === 'a4' ? '120mm' : big ? '66mm' : sk ? '50mm' : '58mm') + '}' +
      '.ct{font-size:' + (kind === 'a4' ? '22pt' : big ? '17pt' : sk ? '10.5pt' : '13pt') + ';font-weight:700}' +
      '.si{font-size:' + (kind === 'a4' ? '16pt' : big ? '12pt' : '10pt') + ';color:#3b3b40;margin-top:1mm}' +
      '.ft{font-size:' + (sk ? '9.5pt;font-weight:700' : '8pt') + ';color:#55555b;margin-top:' + (sk ? '1mm' : '2.5mm') + '}.pwc{position:absolute;left:0;right:0;bottom:' + (big ? '5mm' : sk ? '1.5mm' : '3mm') + ';font-size:' + (sk ? '5pt' : '7pt') + ';color:#55555b}' +
      '.tp{transform:rotate(180deg);border-bottom:.3mm dashed #999}.fold{position:relative}' +
      '@media screen{body{background:#ddd}.pn{background:#fff;margin:8px auto}}';
    const body = kind === 'tent' ? '<div class="tp">' + panel(o) + '</div>' + panel(o) : panel(o);
    return '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(o.title) + '</title><style>' + css + '</style></head><body>' + body + '</body></html>';
  };
  const wrap = (g, text, x, y, maxW, lh) => { const words = String(text).split(/\s+/); let line = '', yy = y;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); yy += lh; line = w; } else line = t; }
    if (line) { g.fillText(line, x, yy); yy += lh; } return yy; };
  Biz.cardPng = async (kind, o) => {
    const sk = kind === 'sticker', W = sk ? 900 : kind === 'a6' ? 840 : 1680, H = sk ? 900 : kind === 'a6' ? 1184 : 1188, a = o.accent || '#c2410c', k = sk ? 0.8 : kind === 'a6' ? 1 : 1.4;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = a; g.fillRect(0, 0, W, 50 * k); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    let y = 90 * k;
    if (o.logo) { await new Promise(r => { const im = new Image(); im.onload = () => { const s = Math.min(150 * k / im.height, 420 / im.width, 1.5), w = im.width * s, h = im.height * s; g.drawImage(im, (W - w) / 2, y, w, h); y += h + 20; r(); }; im.onerror = r; im.src = o.logo; }); }
    g.fillStyle = a; g.font = '700 ' + Math.round(70 * k) + 'px "Segoe UI",Arial,sans-serif'; y += 60 * k; y = wrap(g, o.title, W / 2, y, W - 120, 78 * k);
    if (o.sub) { g.fillStyle = '#3b3b40'; g.font = Math.round(36 * k) + 'px "Segoe UI",Arial,sans-serif'; y = wrap(g, o.sub, W / 2, y + 6, W - 140, 44 * k); }
    const qs = Math.min(kind === 'a6' ? 560 : 560, H - y - 260 * k); const q = document.createElement('canvas');
    if (Biz.qrCanvas(q, o.url, qs, o.ecl || 'M')) { const px = Math.floor(qs / q.width) * q.width || qs; const qy = y + 14, qx = (W - px) / 2; g.fillStyle = a; g.fillRect(qx - 14, qy - 14, px + 28, px + 28); g.fillStyle = '#fff'; g.fillRect(qx - 6, qy - 6, px + 12, px + 12); g.imageSmoothingEnabled = false; g.drawImage(q, qx, qy, px, px); y = qy + px + 50 * k; }
    g.fillStyle = '#1d1d1f'; g.font = '700 ' + Math.round(46 * k) + 'px "Segoe UI",Arial,sans-serif'; y = wrap(g, o.cta, W / 2, y + 10, W - 120, 54 * k);
    if (o.si) { g.fillStyle = '#3b3b40'; g.font = Math.round(34 * k) + 'px "Nirmala UI","Iskoola Pota","Segoe UI",Arial,sans-serif'; y = wrap(g, o.si, W / 2, y + 4, W - 120, 46 * k); }
    if (o.pw) { g.fillStyle = '#55555b'; g.font = Math.round(22 * k) + 'px "Segoe UI",Arial,sans-serif'; g.fillText(Biz.PW + ' · WhatsApp ' + Biz.PW_NUM, W / 2, H - 22 * k); }
    return new Promise(r => c.toBlob(r, 'image/png'));
  };
  Biz.qrOnlyPng = async (url, label) => { const q = document.createElement('canvas'); if (!Biz.qrCanvas(q, url, 900, 'M')) return null; const c = document.createElement('canvas'), p = 40;
    c.width = q.width + p * 2; c.height = q.height + p * 2 + (label ? 70 : 0); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.drawImage(q, p, p);
    if (label) { g.fillStyle = '#1d1d1f'; g.font = '600 34px "Segoe UI",Arial,sans-serif'; g.textAlign = 'center'; g.fillText(label.slice(0, 40), c.width / 2, c.height - 28); }
    return new Promise(r => c.toBlob(r, 'image/png')); };
})();
