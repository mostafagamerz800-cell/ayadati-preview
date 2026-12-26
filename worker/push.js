/* Ayadati push sender — Cloudflare Worker.
   One job: sign and send exactly one Web Push message (RFC 8291 payload encryption,
   RFC 8292 VAPID) to exactly one subscription. Nothing else is reachable.
   Without the bearer token it answers 401 and sends nothing. */

const enc = new TextEncoder();

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'GET') {
      return json({ ok: true, service: 'ayadati-push',
        configured: { token: !!env.PUSH_TOKEN, key: !!env.VAPID_PRIVATE, pub: !!env.VAPID_PUBLIC, subject: !!env.VAPID_SUBJECT } }, 200);
    }
    if (url.pathname === '/verify-mail') {
      if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
      const h = request.headers.get('authorization') || '';
      const t = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
      if (!env.PUSH_TOKEN || !t || !same(t, env.PUSH_TOKEN)) return json({ ok: false, error: 'unauthorized' }, 401);
      const rawMail = await request.text();
      if (rawMail.length > 4096) return json({ ok: false, error: 'too_large' }, 413);
      let mail;
      try { mail = JSON.parse(rawMail); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }
      const to = typeof mail.to === 'string' ? mail.to.trim() : '';
      const link = typeof mail.link === 'string' ? mail.link.trim() : '';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to) || !/^https:\/\/[^\s]+$/.test(link)) return json({ ok: false, error: 'bad_input' }, 400);
      if (!env.RESEND_KEY) return json({ ok: false, error: 'not_configured' }, 503);
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: 'Bearer ' + env.RESEND_KEY, 'content-type': 'application/json' },
        body: JSON.stringify({
          from: 'عيادتي حالًا <noreply@ayadatihalan.com>',
          to: [to],
          reply_to: 'info@ayadatihalan.com',
          subject: 'تأكيد البريد الإلكتروني',
          html: verifyHtml(str(mail.name, '', 80), link)
        })
      });
      const detail = (await res.text().catch(() => '')).slice(0, 300);
      if (!res.ok) return json({ ok: false, error: 'send_failed', status: res.status, detail }, 502);
      return json({ ok: true, status: res.status }, 200);
    }
    if (url.pathname !== '/push') return json({ ok: false, error: 'not_found' }, 404);
    if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);

    const header = request.headers.get('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!env.PUSH_TOKEN || !token || !same(token, env.PUSH_TOKEN)) {
      return json({ ok: false, error: 'unauthorized' }, 401);
    }

    const raw = await request.text();
    if (raw.length > 8192) return json({ ok: false, error: 'too_large' }, 413);
    let body;
    try { body = JSON.parse(raw); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }

    const sub = body && body.subscription;
    const bad = checkSub(sub);
    if (bad) return json({ ok: false, error: bad }, 400);

    const payload = JSON.stringify({
      title: str(body.title, 'عيادتي حالًا', 120),
      body: str(body.body, '', 400),
      url: str(body.url, '/', 500),
      tag: str(body.tag, 'aya-booking', 64),
      bookingId: str(body.bookingId, '', 64),
      kind: str(body.kind, 'info', 20)
    });

    try {
      const built = await build(sub, payload, env);
      const res = await fetch(sub.endpoint, { method: 'POST', headers: built.headers, body: built.body });
      const detail = (await res.text().catch(() => '')).slice(0, 200);
      if (res.status === 404 || res.status === 410) return json({ ok: false, error: 'gone', status: res.status, detail }, 410);
      if (!res.ok) return json({ ok: false, error: 'push_failed', status: res.status, detail }, 502);
      return json({ ok: true, status: res.status }, 200);
    } catch (e) {
      return json({ ok: false, error: 'send_failed', detail: String((e && e.message) || e).slice(0, 200) }, 500);
    }
  }
};

function json(o, status) {
  return new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
function str(v, dflt, max) {
  if (typeof v !== 'string') return dflt;
  const t = v.trim();
  if (!t) return dflt;
  return t.length > max ? t.slice(0, max) : t;
}
function checkSub(s) {
  if (!s || typeof s !== 'object') return 'no_subscription';
  if (typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint)) return 'bad_endpoint';
  if (!s.keys || typeof s.keys.p256dh !== 'string' || typeof s.keys.auth !== 'string') return 'bad_keys';
  try {
    if (b64uDec(s.keys.p256dh).length !== 65) return 'bad_p256dh';
    if (b64uDec(s.keys.auth).length !== 16) return 'bad_auth';
  } catch (e) { return 'bad_keys'; }
  return '';
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}
function cat() {
  let n = 0;
  for (let i = 0; i < arguments.length; i++) n += arguments[i].length;
  const out = new Uint8Array(n);
  let o = 0;
  for (let i = 0; i < arguments.length; i++) { out.set(arguments[i], o); o += arguments[i].length; }
  return out;
}
function b64uDec(s) {
  const t = s.replace(/-/g, '+').replace(/_/g, '/');
  const pad = t.length % 4 ? '='.repeat(4 - (t.length % 4)) : '';
  const bin = atob(t + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64u(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, msg));
}
async function hkdf(salt, ikm, info, len) {
  const prk = await hmac(salt, ikm);
  const t = await hmac(prk, cat(info, new Uint8Array([1])));
  return t.slice(0, len);
}

async function expand(prk, info, len) {
  const t = await hmac(prk, cat(info, new Uint8Array([1])));
  return t.slice(0, len);
}
async function vapidKey(env) {
  if (!env.VAPID_PRIVATE) throw new Error('no VAPID_PRIVATE');
  const raw = env.VAPID_PRIVATE.trim();
  if (raw.startsWith('{')) {
    const jwk = JSON.parse(raw);
    return crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  }
  // A bare 32-byte private scalar: the matching public point comes from VAPID_PUBLIC.
  const d = b64uDec(raw);
  if (d.length !== 32) throw new Error('VAPID_PRIVATE is neither a JWK nor a 32-byte scalar');
  const pub = b64uDec(env.VAPID_PUBLIC || '');
  if (pub.length !== 65) throw new Error('VAPID_PUBLIC must be the 65-byte uncompressed point');
  const jwk = { kty: 'EC', crv: 'P-256', ext: true, d: b64u(d), x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)) };
  return crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
}

async function vapid(endpoint, env) {
  if (!env.VAPID_PUBLIC) throw new Error('no VAPID_PUBLIC');
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u(enc.encode(JSON.stringify({
    aud,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: env.VAPID_SUBJECT || 'mailto:admin@example.com'
  })));
  const signing = head + '.' + claims;
  const key = await vapidKey(env);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(signing)));
  if (sig.length !== 64) throw new Error('unexpected signature length');
  return 'vapid t=' + signing + '.' + b64u(sig) + ', k=' + env.VAPID_PUBLIC;
}

async function build(sub, payload, env) {
  const uaPub = b64uDec(sub.keys.p256dh);
  const authSecret = b64uDec(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(authSecret, shared, cat(enc.encode('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = await expand(prk, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await expand(prk, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, cat(enc.encode(payload), new Uint8Array([2]))));
  const body = cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub, ct);
  return {
    body,
    headers: {
      'content-encoding': 'aes128gcm',
      'content-type': 'application/octet-stream',
      'ttl': '86400',
      'urgency': 'high',
      'authorization': await vapid(sub.endpoint, env)
    }
  };
}

/* The verification mail, in the same formal Arabic as the rest of the site. The body is the
   copy the parent approved; the link is the one Firebase's oobCode resolves to. */
function verifyHtml(name, link) {
  const safe = escapeHtml(link);
  const who = name ? escapeHtml(name) : '';
  return '<div dir="rtl" style="text-align:right;line-height:1.8;font-family:Arial,Helvetica,sans-serif">'
    + (who ? '<p>مرحبًا ' + who + '،</p>' : '<p>مرحبًا،</p>')
    + '<p>اضغط على الرابط التالي لتأكيد بريدك الإلكتروني.</p>'
    + '<p><a href="' + safe + '">' + safe + '</a></p>'
    + '<p>إذا لم تطلب تأكيد هذا البريد، يمكنك تجاهل هذه الرسالة.</p>'
    + '<p>شكرًا،<br>فريق عيادتي حالًا</p>'
    + '</div>';
}
function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
