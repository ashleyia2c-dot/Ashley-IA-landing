// Ashley on the phone — the address relay.
//
// Each time Ashley starts on a PC, its Cloudflare quick tunnel gets a new
// address. The PC stores that address here under a random id from its QR
// (PUT, with a secret only the PC knows); the phone page asks for it (GET)
// when the old address stops answering, and carries on by itself.
//
// Stored per id, in the RELAY KV namespace, for 30 days: the address and a
// SHA-256 of the PC's secret. Nothing else: no token (that one never leaves
// the PC and the phone), no chat, no IP.

const ID_RE = /^[A-Za-z0-9_-]{22,64}$/;
const SECRET_RE = /^[A-Za-z0-9_-]{32,128}$/;
const URL_RE = /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/;
const TTL_SECONDS = 60 * 60 * 24 * 30;
// The same address again within this window isn't written (KV writes are
// the scarce part of the free plan).
const REWRITE_AFTER_MS = 1000 * 60 * 60 * 24;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      'x-content-type-options': 'nosniff',
    },
  });
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function sameHash(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function onRequestGet({ params, env }) {
  const id = String(params.id || '');
  if (!ID_RE.test(id)) return json({ error: 'bad_id' }, 400);
  if (!env.RELAY) return json({ error: 'unavailable' }, 503);
  const rec = await env.RELAY.get('r:' + id, 'json');
  if (!rec || !rec.url) return json({ error: 'not_found' }, 404);
  return json({ url: rec.url, at: rec.at });
}

export async function onRequestPut({ params, env, request }) {
  const id = String(params.id || '');
  if (!ID_RE.test(id)) return json({ error: 'bad_id' }, 400);
  if (!env.RELAY) return json({ error: 'unavailable' }, 503);
  const raw = await request.text();
  if (raw.length > 1024) return json({ error: 'too_large' }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: 'bad_json' }, 400); }
  const url = String((body && body.url) || '');
  const secret = String((body && body.secret) || '');
  if (!URL_RE.test(url) || !SECRET_RE.test(secret)) return json({ error: 'bad_request' }, 400);

  const hash = await sha256Hex(secret);
  const key = 'r:' + id;
  const rec = await env.RELAY.get(key, 'json');
  // The first PC to write an id owns it; nobody else can move it.
  if (rec && !sameHash(rec.h, hash)) return json({ error: 'forbidden' }, 403);
  if (rec && rec.url === url && Date.now() - Date.parse(rec.at || 0) < REWRITE_AFTER_MS) {
    return json({ ok: true, unchanged: true });
  }
  await env.RELAY.put(key, JSON.stringify({ url, h: hash, at: new Date().toISOString() }), {
    expirationTtl: TTL_SECONDS,
  });
  return json({ ok: true });
}

export function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, OPTIONS',
      'access-control-max-age': '86400',
    },
  });
}
