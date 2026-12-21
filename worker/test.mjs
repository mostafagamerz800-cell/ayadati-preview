import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { webcrypto } = require('crypto');
const c = webcrypto;
const worker = (await import('./push.js')).default;

const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un = (s) => new Uint8Array(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64'));
const cat = (...a) => { const n = a.reduce((x, y) => x + y.length, 0); const o = new Uint8Array(n); let k = 0; for (const v of a) { o.set(v, k); k += v.length; } return o; };
const hmac = async (k, m) => new Uint8Array(await c.subtle.sign('HMAC', await c.subtle.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), m));

const PRIV = fs.readFileSync('/downloads/aya-vapid-private.json', 'utf8');
const PUB = fs.readFileSync('./vapid-public.txt', 'utf8').trim();
const env = { PUSH_TOKEN: 'test-token-abc', VAPID_PRIVATE: PRIV, VAPID_PUBLIC: PUB, VAPID_SUBJECT: 'mailto:test@example.com' };

// A browser-side subscription, as the browser would create it.
const ua = await c.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
const uaPub = new Uint8Array(await c.subtle.exportKey('raw', ua.publicKey));
const auth = c.getRandomValues(new Uint8Array(16));
const sub = { endpoint: 'https://fcm.googleapis.com/wp/demo-endpoint-123', keys: { p256dh: b64u(uaPub), auth: b64u(auth) } };

let captured = null;
globalThis.fetch = async (url, init) => {
  captured = { url, init };
  return new Response('', { status: 201 });
};

const req = (tok, body) => new Request('https://w.example/push', {
  method: 'POST',
  headers: tok ? { authorization: 'Bearer ' + tok, 'content-type': 'application/json' } : { 'content-type': 'application/json' },
  body: JSON.stringify(body)
});

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra); } };

const payload = { subscription: sub, title: 'تذكير بموعدك', body: 'موعدك بعد ساعة', url: '/?v=test#/patient', tag: 'b1', bookingId: 'bk1', kind: 'reminder' };

// 1. no token
let r = await worker.fetch(req('', payload), env);
ok('no token -> 401', r.status === 401, String(r.status));
// 2. wrong token
r = await worker.fetch(req('nope', payload), env);
ok('wrong token -> 401', r.status === 401, String(r.status));
// 3. right token
r = await worker.fetch(req('test-token-abc', payload), env);
const out = await r.json();
ok('right token -> 200 ok', r.status === 200 && out.ok === true, JSON.stringify(out));
ok('pushed once to the subscription endpoint', captured && captured.url === sub.endpoint);

// 4. headers
const h = captured.init.headers;
ok('content-encoding aes128gcm', h['content-encoding'] === 'aes128gcm');
ok('ttl present', h.ttl === '86400');
ok('vapid authorization', /^vapid t=eyJ[a-zA-Z0-9._-]+, k=BJ/.test(h.authorization), h.authorization.slice(0, 40));

// 5. VAPID JWT verifies against the public key
const jwt = h.authorization.match(/t=([^,]+)/)[1];
const [jh, jc, js] = jwt.split('.');
const pubKey = await c.subtle.importKey('raw', un(PUB), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
const sigOk = await c.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pubKey, un(js), new TextEncoder().encode(jh + '.' + jc));
ok('VAPID JWT signature verifies', sigOk);
const claims = JSON.parse(Buffer.from(jc, 'base64url').toString());
ok('VAPID aud is the push origin', claims.aud === 'https://fcm.googleapis.com', claims.aud);
ok('VAPID exp within 24h', claims.exp > Date.now() / 1000 && claims.exp < Date.now() / 1000 + 86401);

// 6. decrypt the body as the browser would (RFC 8291)
const body = new Uint8Array(captured.init.body);
const salt = body.slice(0, 16);
const idlen = body[20];
const asPub = body.slice(21, 21 + idlen);
const ct = body.slice(21 + idlen);
const asKey = await c.subtle.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
const shared = new Uint8Array(await c.subtle.deriveBits({ name: 'ECDH', public: asKey }, ua.privateKey, 256));
const ikm = await hmac(auth, shared).then(async (prk0) => {
  // HKDF(salt=auth, ikm=shared, info) -> do it properly:
  const prk = await hmac(auth, shared);
  const info = cat(new TextEncoder().encode('WebPush: info\0'), uaPub, asPub);
  return new Uint8Array(await c.subtle.sign('HMAC', await c.subtle.importKey('raw', prk, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), cat(info, new Uint8Array([1]))));
});
const prk2 = await hmac(salt, ikm.slice(0, 32));
const exp = async (info, len) => {
  const k = await c.subtle.importKey('raw', prk2, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const t = new Uint8Array(await c.subtle.sign('HMAC', k, cat(new TextEncoder().encode(info), new Uint8Array([1]))));
  return t.slice(0, len);
};
const cek = await exp('Content-Encoding: aes128gcm\0', 16);
const nonce = await exp('Content-Encoding: nonce\0', 12);
const plain = new Uint8Array(await c.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, await c.subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, ['decrypt']), ct));
let end = plain.length; while (end > 0 && plain[end - 1] === 0) end--; if (plain[end - 1] === 2) end--;
const text = Buffer.from(plain.slice(0, end)).toString('utf8');
const got = JSON.parse(text);
ok('payload decrypts to what was sent', got.title === payload.title && got.body === payload.body && got.bookingId === 'bk1' && got.kind === 'reminder', text);
ok('Arabic survives encryption intact', got.title === 'تذكير بموعدك', got.title);

// 7. a bad subscription is refused before any send
r = await worker.fetch(req('test-token-abc', { subscription: { endpoint: 'https://x/y', keys: { p256dh: 'AA', auth: 'AA' } } }), env);
ok('bad keys -> 400', r.status === 400, String(r.status));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
