// Shared by every app: brand colour, About panel, install button, offline support.
(function () {
  const B = window.BRAND || {};
  const root = new URL('../', document.currentScript.src);          // the kit's home folder
  const isHome = !!document.currentScript.dataset.home;
  const ownDisc = !!document.currentScript.dataset.ownDisclaimer;   // page shows its own disclaimer
  const kitName = () => (document.querySelector('meta[name="kit-name"]') || {}).content;
  const pageName = () => kitName() || (document.title || '').replace(/^⏺ [\d:]+ · /, '');
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  if (B.color) document.documentElement.style.setProperty('--accent', B.color);

  // WhatsApp icon (used for the green contact buttons)
  const WA = window.KIT_WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';

  // ---- "tell us" links: open WhatsApp with the page and problem already typed ----
  const waLink = (problem, detail) => B.whatsapp ? 'https://wa.me/' + B.whatsapp + '?text=' + encodeURIComponent(
    'Hello, I found a mistake in ' + (B.product || 'Work Toolkit') + ' — ' + pageName() + '.\n' +
    (problem ? 'Problem: ' + problem + '\n' : 'What is wrong: \n') + (detail ? 'Details: ' + detail + '\n' : '') +
    'Page: ' + location.href + '\nBrowser: ' + navigator.userAgent) : '';
  window.kitReportLink = waLink;

  // ---- private usage counts: only the event name and a tool/type word. Never file names, contents or anything typed. ----
  window.kitTrack = (name, params) => { try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {} };

  // ---- keep the owner's own visits out of the numbers: open the site once in a browser with ?me=1 (undo with ?me=0) ----
  try {
    const m = /[?&]me=([01])(&|$)/.exec(location.search);
    if (m) localStorage.setItem('kit_me', m[1]);
    if (localStorage.getItem('kit_me') === '1' && B.gaId) window['ga-disable-' + B.gaId] = true;
  } catch (e) {}

  // ---- automatic usage events on EVERY page that loads this file.
  //      Privacy: only a fixed event name + a fixed word. Never file names, anything typed, or any contents. ----
  (function () {
    let used = false;
    const used1 = how => { if (used) return; used = true; window.kitTrack('tool_use', { how }); };   // once per page view
    const WORDS = /\b(download|save|export|print|pdf|jpg|jpeg|png|zip|copy)\b/;
    document.addEventListener('change', e => {
      if (e.target && e.target.matches && e.target.matches('input[type=file]')) { window.kitTrack('file_chosen'); used1('file'); }
    }, true);
    document.addEventListener('input', e => {
      if (e.target && e.target.matches && e.target.matches('input:not([type=file]):not([type=search]),textarea,select')) used1('typed');
    }, true);
    document.addEventListener('click', e => {
      if (!e.isTrusted) return;                       // ignore clicks made by the page's own code (e.g. hidden download links) so one action = one count
      const el = e.target && e.target.closest && e.target.closest('a,button,[role=button]'); if (!el) return;
      if (el.closest('dialog')) return window.kitTrack('share_click');                            // share / about panels
      const href = el.getAttribute('href') || '';
      if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return window.kitTrack('whatsapp_click');
      const hit = el.hasAttribute('download') ? 'download' : (WORDS.exec((el.textContent || '').toLowerCase()) || [])[0];
      if (hit) { window.kitTrack('output_action', { action: hit }); used1('output'); return; }
      if (el.closest('.kit-float,.kit-err') || el.tagName === 'A') return;                       // page chrome and plain links
      used1('button');
    }, true);
  })();

  const DISC_TXT = window.KIT_DISC || 'Work Toolkit tools are provided as is. Results are a guide only — for money, health, legal or visa decisions, confirm with your bank, doctor or the official office. Most tools work inside your browser. What you paste into an AI or send to another service goes to that service.';
  const ASK = { en: 'Found a mistake? Please tell us.', si: 'වැරද්දක් තිබුණොත් අපට කියන්න.', ta: 'பிழை இருந்தால் எங்களுக்குச் சொல்லுங்கள்.' };

  // ---- automatic error notice (pages can handle their own by setting window.KIT_OWN_ERRORS) ----
  let errBox = null, lastErr = '';
  function kitError(msg, detail) {
    if (window.KIT_OWN_ERRORS || !document.body) return;
    const key = msg + detail; if (key === lastErr) return; lastErr = key;
    if (!errBox) { errBox = document.createElement('div'); errBox.className = 'kit-err'; errBox.setAttribute('role', 'alert'); document.body.append(errBox); }
    const wa = waLink('Something went wrong on the page', detail);
    errBox.innerHTML = '<b>⚠️ Sorry — something went wrong.</b><span>Reload the page and try again. If it keeps happening, please tell us. · ' + ASK.si + '</span>' +
      '<div>' + (wa ? '<a class="wa" target="_blank" rel="noopener" href="' + esc(wa) + '">' + WA + 'Tell us on WhatsApp</a>' : '') +
      '<button type="button" onclick="location.reload()">↺ Reload</button><button type="button" class="x" aria-label="Close">✕</button></div>';
    errBox.querySelector('.x').onclick = () => errBox.remove() || (errBox = null);
  }
  window.kitError = kitError;
  addEventListener('error', e => {
    const m = String(e.message || '');
    if (!m || m === 'Script error.' || /ResizeObserver/.test(m)) return;          // browser/extension noise
    if (e.filename && !e.filename.startsWith(location.origin)) return;
    kitError(m, m + (e.filename ? ' @ ' + e.filename.split('/').slice(-2).join('/') + ':' + e.lineno : ''));
  });
  addEventListener('unhandledrejection', e => { const r = e.reason; if (r && r.name === 'AbortError') return;
    kitError('promise', r ? (r.name ? r.name + ': ' + (r.message || '') : String(r)) : 'unknown'); });

  // ---- offline support (only works when served over http/https) ----
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register(new URL('sw.js', root), { scope: root.pathname }).catch(() => {});
    // Keep the page that is open (and the files it used) for offline use. The installed app keeps everything.
    addEventListener('load', () => setTimeout(() => navigator.serviceWorker.ready.then(reg => {
      const used = performance.getEntriesByType('resource').map(r => r.name).filter(u => u.startsWith(location.origin));
      reg.active.postMessage({ save: [location.pathname, ...used] });
      if (matchMedia('(display-mode: standalone)').matches) reg.active.postMessage({ all: true });
    }).catch(() => {}), 1500));
  }

  // ---- install prompt (Chrome / Edge / Android) ----
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); installEvt = e;
    document.querySelectorAll('[data-kit-install]').forEach(b => b.hidden = false);
  });
  window.kitInstall = async () => {
    if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null;
      document.querySelectorAll('[data-kit-install]').forEach(b => b.hidden = true); return; }
    const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua), android = /android/i.test(ua);
    const steps = ios ? 'Tap the Share button (the square with an arrow) in Safari, then choose “Add to Home Screen”.'
      : android ? 'Tap the ⋮ menu in Chrome, then choose “Install app” or “Add to Home screen”.'
      : 'In Chrome or Edge, click the install icon at the right end of the address bar, or open the ⋮ menu and choose “Install”. Firefox and Safari on a computer cannot install this site.';
    let d = document.getElementById('kit-install-dlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'kit-install-dlg'; d.className = 'kit-dlg';
      d.innerHTML = '<div class="h"><b>Install the app</b>Add it to your home screen or desktop.</div><div class="b"><p class="s" style="margin:0 0 8px"></p><p style="margin:0;font-size:14px;color:#55555a">The app opens like any other app. It works offline after you have opened it once with internet; the first time needs a connection.</p></div><div class="f"><button class="close" type="button">Close</button></div>';
      document.body.append(d); d.querySelector('.close').onclick = () => d.close();
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
    }
    d.querySelector('.s').textContent = steps; d.showModal();
  };
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;

  // ---- share with a friend ----
  const shareUrl = B.url || root.href;
  const shareText = B.shareText || `Try ${B.product} — free tools for work:`;
  let shareDlg;
  const shareTexts = [['English', shareText], ['සිංහල', B.shareTextSi], ['தமிழ்', B.shareTextTa]].filter(x => x[1]);
  window.kitShare = async () => {
    if (!shareDlg) {
      shareDlg = document.createElement('dialog');
      shareDlg.className = 'kit-dlg';
      const msg = encodeURIComponent(shareText + ' ' + shareUrl);
      const waBtns = shareTexts.map(([lang, t]) =>
        `<a class="wa" href="https://wa.me/?text=${encodeURIComponent(t + ' ' + shareUrl)}" target="_blank" rel="noopener">${WA}WhatsApp — ${lang}</a>`).join('');
      shareDlg.innerHTML = `
        <div class="h"><b>Share ${esc(B.product)}</b>Send it to a friend, family or colleague — it's free.</div>
        <div class="b">
          <div class="share">
            <div class="walangs">${waBtns}</div>
            ${navigator.share ? '<button class="more" type="button">📱 Other apps</button>' : ''}
            <a class="fb" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener">f&nbsp; Facebook</a>
            <a class="em" href="mailto:?subject=${encodeURIComponent(B.product)}&body=${msg}">✉ Email</a>
            <button class="cp" type="button">🔗 Copy link</button>
          </div>
          <input class="lnk" readonly value="${esc(shareUrl)}">
        </div>
        <div class="f"><button class="close" type="button">Close</button></div>`;
      document.body.append(shareDlg);
      const cp = shareDlg.querySelector('.cp');
      cp.onclick = async () => {
        try { await navigator.clipboard.writeText(shareUrl); }
        catch (e) { const i = shareDlg.querySelector('.lnk'); i.select(); document.execCommand('copy'); }
        cp.textContent = '✓ Copied'; setTimeout(() => cp.textContent = '🔗 Copy link', 1600);
      };
      const more = shareDlg.querySelector('.more');   // the phone's own share menu (Messenger, Viber, SMS…)
      if (more) more.onclick = () => navigator.share({ title: B.product, text: shareText, url: shareUrl }).catch(() => {});
      shareDlg.querySelector('.close').onclick = () => shareDlg.close();
      shareDlg.addEventListener('click', e => { if (e.target === shareDlg) shareDlg.close(); });
    }
    document.querySelectorAll('dialog[open]').forEach(d => d !== shareDlg && d.close());
    shareDlg.showModal();
  };

  // ---- styles for the About button + panel (self-contained, works on light & dark apps) ----
  const css = document.createElement('style');
  css.textContent = `
  .kit-btn{min-height:40px;font:600 13px "Segoe UI",system-ui,sans-serif;border:1px solid rgba(128,128,128,.35);background:rgba(128,128,128,.12);color:inherit;border-radius:8px;padding:6px 10px;cursor:pointer;white-space:nowrap}
  .kit-btn:hover{background:rgba(128,128,128,.22)}
  .kit-float{position:fixed;top:10px;left:10px;z-index:50;display:flex;gap:8px}
  .kit-home{display:inline-flex;align-items:center;gap:6px;min-height:40px;box-sizing:border-box;padding:6px 13px;border-radius:999px;background:var(--accent,#f26b1d);border:1px solid var(--accent,#f26b1d);color:#fff!important;font:700 13.5px "Segoe UI",system-ui,sans-serif;text-decoration:none;white-space:nowrap;flex:none;box-shadow:0 2px 8px rgba(0,0,0,.12)}
  .kit-home:hover{filter:brightness(1.08)}
  .kit-dlg{border:0;border-radius:16px;padding:0;width:min(92vw,380px);box-shadow:0 20px 60px rgba(0,0,0,.35);color:#1d1d1f;background:#fff;font:14px/1.5 "Segoe UI",system-ui,sans-serif}
  .kit-dlg::backdrop{background:rgba(0,0,0,.45)}
  .kit-dlg .h{background:var(--accent,#f26b1d);color:#fff;padding:18px 20px}
  .kit-dlg .h b{display:block;font-size:19px}
  .kit-dlg .b{padding:16px 20px}
  .kit-dlg .b p{margin:0 0 10px}
  .kit-dlg .lock{background:#f3f8f3;border:1px solid #d5ead5;border-radius:10px;padding:10px 12px;font-size:13px}
  .kit-dlg .links{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}
  .kit-dlg .links a,.kit-dlg .links button{font:inherit;font-size:13px;text-decoration:none;color:#1d1d1f;border:1px solid #e3ddd5;border-radius:8px;padding:6px 10px;background:#fff;cursor:pointer}
  .kit-dlg .links .pri{background:var(--accent,#f26b1d);border-color:var(--accent,#f26b1d);color:#fff}
  .kit-dlg .links .wa{display:inline-flex;align-items:center;gap:6px;background:#0f7a3d;border-color:#0f7a3d;color:#fff;font-weight:600}
  .kit-dlg .links .wa:hover{background:#1ebe5b}
  .kit-dlg .links .wa svg{width:16px;height:16px;fill:#fff}
  .kit-dlg .f{font-size:12px;color:#6b6b70;padding:0 20px 16px}
  .kit-dlg .share{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .kit-dlg .share a,.kit-dlg .share button{display:flex;align-items:center;justify-content:center;gap:6px;font:600 14px "Segoe UI",system-ui,sans-serif;text-decoration:none;border-radius:10px;padding:11px;border:1px solid #e3ddd5;background:#fff;color:#1d1d1f;cursor:pointer}
  .kit-dlg .share .wa{background:#0f7a3d;border-color:#0f7a3d;color:#fff}
  .kit-dlg .share .wa svg{width:18px;height:18px;fill:#fff}
  .kit-dlg .share .walangs{grid-column:1/-1;display:flex;flex-direction:column;gap:8px}
  .kit-dlg .share .walangs .wa{justify-content:flex-start;padding:12px 14px;font-size:15px}
  .kit-dlg .share .fb{background:#1565d8;border-color:#1565d8;color:#fff}
  .kit-dlg .lnk{width:100%;margin-top:10px;padding:8px 10px;border:1px solid #e3ddd5;border-radius:8px;font:13px Consolas,monospace;color:#555;background:#faf8f5}
  .kit-dlg .close{font:inherit;font-size:13px;border:1px solid #e3ddd5;background:#fff;border-radius:8px;padding:6px 14px;cursor:pointer;float:right}
  .kit-dlg .f::after{content:"";display:block;clear:both}
  .kit-share{display:inline-flex;align-items:center;gap:6px}
  .kit-help{max-width:1100px;margin:28px auto 8px;padding:14px 16px;border:1px solid rgba(128,128,128,.3);border-radius:14px;background:rgba(128,128,128,.07);font:13.5px/1.5 "Segoe UI",system-ui,sans-serif;color:inherit;box-sizing:border-box;width:calc(100% - 28px)}
  .kit-help p{margin:0 0 10px;opacity:.85}
  .kit-help .ask{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}
  .kit-help .ask span{font-weight:600}
  .kit-help .ask small{display:block;font-weight:400;opacity:.8}
  .kit-help .wa,.kit-err .wa{display:inline-flex;max-width:100%;box-sizing:border-box;align-items:center;gap:7px;min-height:42px;padding:8px 14px;border-radius:10px;background:#0f7a3d;color:#fff;font-weight:600;text-decoration:none;white-space:nowrap}
  .kit-help .wa svg,.kit-err .wa svg,.kit-dlg .tell .wa svg{width:18px;height:18px;fill:#fff}
  .kit-err{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:100;width:min(94vw,460px);box-sizing:border-box;background:#3a1d1d;color:#fff;border:1px solid #7a3434;border-radius:14px;padding:14px 16px;box-shadow:0 14px 40px rgba(0,0,0,.4);font:14px/1.45 "Segoe UI",system-ui,sans-serif}
  .kit-err b{display:block;font-size:15px}
  .kit-err span{display:block;color:#f3d0d0;margin:4px 0 10px}
  .kit-err div{display:flex;flex-wrap:wrap;gap:8px}
  .kit-err button{min-height:42px;padding:8px 14px;border-radius:10px;border:1px solid #7a3434;background:#4a2525;color:#fff;font:inherit;font-weight:600;cursor:pointer}
  .kit-err .x{margin-left:auto}
  .kit-dlg .tell{margin-top:8px;background:#f2fbf5;border:1px solid #cdeed8;border-radius:10px;padding:10px 12px;font-size:13px}
  .kit-dlg .tell .wa{display:inline-flex;align-items:center;gap:6px;margin-top:6px;background:#0f7a3d;color:#fff;font-weight:600;text-decoration:none;border-radius:8px;padding:6px 10px}
  .kit-dlg .disc{font-size:12px;color:#66666b;margin-top:8px}`;
  document.head.append(css);

  // The host's "Powered by Netlify" badge sits bottom-right on the live site: leave room so it never covers buttons.
  if (location.protocol === 'https:') {
    const pad = document.createElement('style');
    pad.textContent = 'body::after{content:"";display:block;flex:none;height:52px;width:1px}';
    document.head.append(pad);
  }

  // ---- disclaimer + "found a mistake? tell us" bar, on pages that scroll ----
  function addHelpBar() {
    const flexPage = getComputedStyle(document.body).display === 'flex';   // full-screen tools: shown in the ☰ panel instead
    if (flexPage && !isHome) return;
    const wa = waLink('');
    const bar = document.createElement('aside'); bar.className = 'kit-help'; bar.setAttribute('aria-label', 'Disclaimer and feedback');
    bar.innerHTML = (ownDisc ? '' : '<p>⚠️ <b>Disclaimer:</b> ' + esc(DISC_TXT) + '</p>') +
      '<div class="ask"><span>🙏 ' + ASK.en + '<small>' + ASK.si + ' · ' + ASK.ta + '</small></span>' +
      (wa ? '<a class="wa" target="_blank" rel="noopener" href="' + esc(wa) + '">' + WA + 'Tell us on WhatsApp</a>' : '') + '</div>';
    const foot = isHome && document.querySelector('footer');
    if (foot) { bar.style.margin = '0 0 24px'; bar.style.width = '100%'; foot.before(bar); }
    else { const m = document.querySelector('main'); if (m) m.after(bar); else document.body.append(bar); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addHelpBar); else addHelpBar();

  // ---- trust strip under each tool's title bar: only promises that are true for that tool (never "free forever") ----
  const T = { su: '🙅 No sign-up', up: '🔒 Files stay on your device', dev: '🔒 Saved only on your device', wm: '🚫 No watermark', off: '✈ Works offline after your first visit' };
  const TRUST = {
    photo: ['su','up','wm','off'], pdf: ['su','up','wm','off'], cv: ['su','up','wm','off'],
    docs: ['su','dev','wm','off'], sop: ['su','dev','wm','off'], qr: ['su','wm','off'],
    best: ['su','up','off'], screenshots: ['su','up','off'], csv: ['su','up','off'],
    planner: ['su','dev','off'], shopping: ['su','dev','off'], shots: ['su','dev','off'], notes: ['su','dev','off'],
    calculators: ['su','off'], scientific: ['su','off'], meeting: ['su','off'], money: ['su','dev','off'], teleprompter: ['su','dev','off'],
    booking: ['su'], welcome: ['su'],
    menu: ['su','dev','off'], 'review-qr': ['su','dev','off'], website: ['su','dev','off'], carpenter: ['su','off'], plumber: ['su','off'], electrician: ['su','off'], painter: ['su','off'], 'ac-repair': ['su','off'], 'cleaning-service': ['su','off'], 'tuition-classes': ['su','off'], 'mason-builder': ['su','off'], caregiver: ['su','off'], 'pest-control': ['su','off'], 'school-van': ['su','off'], 'vehicle-hire': ['su','off'], 'office-transport': ['su','off'], 'restaurant-cafe': ['su','off'], 'office-hire': ['su','off'], 'salon-beauty': ['su','off'], 'driver-taxi': ['su','off'], photographer: ['su','off'], 'printing-banners': ['su','off'], 'car-service': ['su','off'], 'interior-design': ['su','off'], 'cctv-installation': ['su','off'], 'wedding-planner': ['su','off'], 'banquet-hall': ['su','off'], 'hotel-guesthouse': ['su','off'], 'tour-agency': ['su','off'], 'travel-agent': ['su','off'], 'insurance-agent': ['su','off'], 'dental-clinic': ['su','off'], 'veterinary-clinic': ['su','off'], 'lawyer': ['su','off'], 'accountant': ['su','off'], 'engineer': ['su','off'], 'architect': ['su','off'], 'nurse': ['su','off'], 'translator': ['su','off'], 'mobile-phone-repair': ['su','off'], 'tailor-dressmaker': ['su','off'], 'gardener-landscaping': ['su','off'], 'computer-laptop-repair': ['su','off'], 'welding-fabrication': ['su','off'], 'laundry-service': ['su','off'], 'courier-cargo': ['su','off'], 'tile-work': ['su','off'], 'barber-shop': ['su','off'], 'cake-maker': ['su','off'], 'bridal-dressing': ['su','off'], 'birthday-party-supplies': ['su','off'], 'wedding-decor-flowers': ['su','off'], 'dj-sound-events': ['su','off'], timetable: ['su','dev','off'], 'client-tracker': ['dev'],
    'resize-image-to-50kb': ['su','up','wm','off'], 'resize-image-to-20kb': ['su','up','wm','off'], 'compress-pdf-to-200kb': ['su','up','wm'], 'compress-pdf-to-300kb': ['su','up','wm'], 'compress-pdf-to-100kb': ['su','up','wm'], 'resize-image-to-100kb': ['su','up','wm','off'], 'receipt-maker': ['su','up','wm'], 'crop-photo': ['su','up','wm','off'], 'heic-to-jpg': ['su','up','wm'], 'id-card-front-back-one-page': ['su','up','wm'], 'remove-sound-from-video': ['su','up','wm','off'], 'pdf-to-jpg': ['su','up','wm']
  };
  function addTrust() {
    if (isHome || getComputedStyle(document.body).display === 'flex') return;
    const tool = (location.pathname.split('/').filter(Boolean).pop() || '').replace(/.html$/, '');
    const keys = TRUST[tool]; if (!keys) return;
    const head = document.querySelector('body > header, body > div > header'); if (!head || head.offsetParent === null) return;
    const st = document.createElement('style');
    st.textContent = '.kit-trust{display:flex;flex-wrap:wrap;gap:6px;margin:8px auto 4px;padding:0 16px;max-width:1100px;font-size:12.5px;list-style:none}' +
      '.kit-trust li{border:1px solid rgba(127,127,127,.35);border-radius:999px;padding:3px 10px;opacity:.9;white-space:nowrap}' +
      '@media print{.kit-trust{display:none}}';
    document.head.append(st);
    const ul = document.createElement('ul'); ul.className = 'kit-trust'; ul.setAttribute('aria-label', 'Why this tool is safe to use');
    ul.innerHTML = keys.map(k => '<li>' + T[k] + '</li>').join('');
    head.after(ul);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addTrust); else addTrust();

  if (isHome) return;   // the home page draws its own header/footer

  // ---- About button ----
  const btn = document.createElement('button');
  const LANG = (document.documentElement.lang || 'en').slice(0, 2);
  btn.className = 'kit-btn'; btn.textContent = '☰ ' + (LANG === 'si' ? 'මෙනුව' : 'Menu'); btn.title = 'Menu · All tools · About';
  const slot = document.getElementById('kit-slot');
  if (slot) slot.replaceWith(btn); else { btn.classList.add('kit-float'); document.body.append(btn); }

  // ---- 🏠 Home button on every tool page (unless the page already has its own) ----
  if (!document.querySelector('a[href="../"], a[data-kit-home]')) {
    const h = document.createElement('a');
    h.className = 'kit-home'; h.href = root.href; h.title = (B.product || 'Work Toolkit') + ' home — all tools';
    h.innerHTML = '<span aria-hidden="true">🏠</span>Home';
    if (btn.classList.contains('kit-float')) {          // full-screen tools: float Home + ☰ together, top-left
      const g = document.createElement('div'); g.className = 'kit-float';
      btn.classList.remove('kit-float'); btn.replaceWith(g); g.append(h, btn);
    } else btn.parentElement.insertBefore(h, btn.parentElement.firstChild);
  }

  // ---- section menu: order follows what visitors actually open (GA4, 28 days to 20 Dec 2026) ----
  // [id, icon, English, Sinhala, folder, English hint, Sinhala hint, other folders that count as "this section"]
  const SECTIONS = [
    ['home', '🏠', 'Home', 'මුල් පිටුව', '', 'All tools in one place', 'සියලු මෙවලම් එක තැනක', []],
    ['ai', '🤖', 'AI Hub', 'AI Hub', 'ai/', 'AI this week, guides and prompts', 'AI පුවත්, මාර්ගෝපදේශ, prompts', ['prompts/']],
    ['prompts', '🧩', 'Prompt Library', 'Prompt Library', 'prompts/', 'Ready prompts for ChatGPT and Claude', 'ChatGPT, Claude සඳහා prompts', []],
    ['biz', '🌐', 'For your business', 'ව්‍යාපාර සඳහා', 'website/', 'Website, booking, menu, QR', 'වෙබ් පිටුව, booking, menu, QR', ['booking/', 'menu/', 'timetable/', 'review-qr/']],
    ['money', '💰', 'Money Compass', 'Money Compass', 'money/', 'Budget, bills and savings planner', 'අයවැය, බිල්පත්, ඉතිරිකිරීම්', []],
    ['learn', '📚', 'Learn', 'ඉගෙන ගන්න', 'learn/', 'Simple guides on money, work and study', 'මුදල්, රැකියා, අධ්‍යාපන මාර්ගෝපදේශ', []],
    ['countdown', '⏳', 'Countdown timers', 'Countdown timers', 'countdown/', 'Christmas, New Year and your own dates', 'නත්තල්, අලුත් අවුරුද්ද සහ ඔයාගේ දවස්', []],
    ['tools', '🛠', 'All tools', 'සියලු මෙවලම්', '#tools', 'Calculators, PDF, photo, CV', 'ගණක, PDF, photo, CV', ['calculators/', 'pdf/', 'photo/', 'cv/', 'docs/']],
    ['maths', '🧮', 'Maths lessons', 'ගණිත පාඩම්', 'maths-lessons/', 'Lessons that draw along', 'ඇඳගෙන යන ගණිත පාඩම්', ['maths-tutor/']]
  ];
  if (LANG === 'si' && !isHome) document.querySelectorAll('a[data-kit-home]').forEach(a => { a.href = root.href + 'si/'; });   // Sinhala pages go back to the Sinhala home
  const rootPath = root.pathname, rel = location.pathname.slice(rootPath.length).replace(/index\.html$/, '');
  const menuHtml = '<nav class="menu" aria-label="' + (LANG === 'si' ? 'කොටස්' : 'Sections') + '">' + SECTIONS.map(([id, ic, en, si, dir, hEn, hSi, alt]) => {
    const t = LANG === 'si' ? si : en, hint = LANG === 'si' ? hSi : hEn;
    let href = root.href + (LANG === 'si' && (id === 'home' || dir.startsWith('#')) ? 'si/' : '') + dir;
    if (id === 'maths' && LANG === 'si') href = root.href + 'maths-lessons/si/';
    const folders = [dir, ...alt].filter(d => d && !d.startsWith('#'));
    const cur = id === 'home' ? (rel === '' || rel === 'si/') : folders.some(f => rel.startsWith(f));
    return '<a class="m' + (cur ? ' cur' : '') + '" href="' + esc(href) + '"' + (cur ? ' aria-current="page"' : '') + '><span aria-hidden="true">' + ic + '</span><div><b>' + esc(t) + '</b><small>' + esc(hint) + '</small></div></a>';
  }).join('') + '</nav>';
  const menuCss = document.createElement('style');
  menuCss.textContent = `.kit-dlg{max-height:90vh;overflow:auto}
  .kit-dlg .menu{display:grid;gap:6px;margin:0 0 14px}
  .kit-dlg .menu .m{display:flex;align-items:center;gap:12px;padding:9px 12px;border:1px solid #e3ddd5;border-radius:12px;text-decoration:none;color:#1d1d1f;background:#fff}
  .kit-dlg .menu .m:hover{background:#faf6f1}
  .kit-dlg .menu .m>span{font-size:22px;line-height:1}
  .kit-dlg .menu .m b{display:block;font-size:15px}
  .kit-dlg .menu .m small{display:block;font-size:12px;color:#66666b}
  .kit-dlg .menu .m.cur{background:#fff3eb;border-color:var(--accent,#c2410c)}`;
  document.head.append(menuCss);

  const dlg = document.createElement('dialog');
  dlg.className = 'kit-dlg';
  const contact = [
    B.website && `<a href="${esc(B.website)}" target="_blank" rel="noopener">🌐 Website</a>`,
    B.whatsapp && `<a class="wa" href="https://wa.me/${esc(B.whatsapp)}" target="_blank" rel="noopener">${WA}WhatsApp</a>`,
    B.email && `<a href="mailto:${esc(B.email)}">✉ Email</a>`
  ].filter(Boolean).join('');
  dlg.innerHTML = `
    <div class="h"><b>${esc(pageName())}</b>Part of ${esc(B.product)} by ${esc(B.brand)}</div>
    <div class="b">
      ${menuHtml}
      <p>${esc(B.tagline)}</p>
      <div class="lock">🔒 ${esc(window.KIT_LOCK || 'Most tools work inside your browser, so your files and entries stay on your device. What you paste into an AI or send by WhatsApp goes to that service, and short links are stored on our server. We count visits with Google Analytics.')}</div>
      <div class="tell">🙏 ${ASK.en} ${ASK.si}<br>${B.whatsapp ? '<a class="wa" target="_blank" rel="noopener" href="' + esc(waLink('')) + '">' + WA + 'Tell us on WhatsApp</a>' : ''}</div>
      <div class="disc">⚠️ ${esc(DISC_TXT)}</div>
      ${B.launchNote ? `<div class="lock" style="margin-top:8px;background:#fff7ef;border-color:#f6dcc8">🎁 ${esc(B.launchNote)}</div>` : ''}
      <div class="links">
        <a class="pri" href="${root.href}">⌂ All tools</a>
        ${installed ? '' : '<button data-kit-install onclick="kitInstall()">⬇ Install app</button>'}
        <button onclick="kitShare()">📤 Share with a friend</button>
        ${contact}
        <a href="${root.href}privacy/">🔒 Privacy</a>
      </div>
    </div>
    <div class="f">Created by ${esc(B.creator)}, ${esc(B.title)}${B.brand && B.brand !== B.creator ? ', ' + esc(B.brand) : ''} · © ${esc(B.year)}</div>`;
  document.body.append(dlg);
  btn.onclick = () => dlg.showModal();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
