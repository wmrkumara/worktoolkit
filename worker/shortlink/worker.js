// Work Toolkit short links: Cloudflare Worker + KV.
// Routes (set in wrangler.toml): worktoolkit.app/go/*  and  worktoolkit.app/api/*
// KV keys: "l:<code>" -> {u: longUrl, t: createdMs}   "c:<code>" -> click count (string)

const CODE_CHARS = 'abcdefghijkmnpqrstuvwxyz23456789'; // no look-alikes (l, 1, o, 0)
const MAX_URL = 2000;
const RESERVED = new Set(['api', 'go', 'admin', 'new', 'stats', 'shorten']);

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

function randomCode(len = 6) {
  const b = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(b, (x) => CODE_CHARS[x % CODE_CHARS.length]).join('');
}

function cleanUrl(raw, selfHost) {
  let u = String(raw || '').trim();
  if (!u) throw 'Paste a link first.';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
  if (u.length > MAX_URL) throw 'That link is too long.';
  let p;
  try { p = new URL(u); } catch { throw 'That does not look like a valid link.'; }
  if (p.protocol !== 'http:' && p.protocol !== 'https:') throw 'Only http and https links can be shortened.';
  if (!p.hostname.includes('.')) throw 'That does not look like a valid link.';
  if ((p.hostname === selfHost || p.hostname === 'www.' + selfHost) && p.pathname.startsWith('/go/'))
    throw 'That is already a short link.';
  return p.toString();
}

async function shorten(request, env, url) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  let long;
  try { long = cleanUrl(body.url, url.hostname); } catch (e) { return json({ error: String(e) }, 400); }

  let code = String(body.alias || '').trim().toLowerCase();
  if (code) {
    if (!/^[a-z0-9-]{3,30}$/.test(code)) return json({ error: 'Custom name: 3 to 30 letters, numbers or dashes.' }, 400);
    if (RESERVED.has(code)) return json({ error: 'That name is reserved. Try another.' }, 400);
    if (await env.LINKS.get('l:' + code)) return json({ error: 'That name is taken. Try another.' }, 409);
  } else {
    for (let i = 0; i < 5; i++) {
      const c = randomCode(i < 3 ? 6 : 7);
      if (!(await env.LINKS.get('l:' + c))) { code = c; break; }
    }
    if (!code) return json({ error: 'Please try again.' }, 500);
  }
  await env.LINKS.put('l:' + code, JSON.stringify({ u: long, t: Date.now() }));
  return json({ code, short: `${url.origin}/go/${code}`, url: long });
}

async function stats(code, env) {
  const raw = await env.LINKS.get('l:' + code);
  if (!raw) return json({ error: 'No such short link.' }, 404);
  const d = JSON.parse(raw);
  const clicks = parseInt((await env.LINKS.get('c:' + code)) || '0', 10);
  return json({ code, url: d.u, created: d.t, clicks });
}

async function go(code, env, ctx) {
  const raw = /^[a-z0-9-]{3,30}$/.test(code) ? await env.LINKS.get('l:' + code) : null;
  if (!raw) return Response.redirect('https://worktoolkit.app/shorten/?missing=' + encodeURIComponent(code), 302);
  const { u } = JSON.parse(raw);
  // Count the click without delaying the redirect (approximate; KV is not atomic).
  ctx.waitUntil((async () => {
    const n = parseInt((await env.LINKS.get('c:' + code)) || '0', 10) + 1;
    await env.LINKS.put('c:' + code, String(n));
  })());
  return new Response(null, { status: 302, headers: { location: u, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (path.startsWith('/go/')) return go(path.slice(4).replace(/\/+$/, ''), env, ctx);
      if (path.startsWith('/api/stats/')) return stats(path.slice(11).toLowerCase(), env);
    }
    if (request.method === 'POST' && path === '/api/shorten') return shorten(request, env, url);
    return json({ error: 'Not found.' }, 404);
  },
};
