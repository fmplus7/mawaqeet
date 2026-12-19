// Netlify Function: يستقبل تفويض متجر سلة ويحفظ الرموز في Netlify Blobs.
import { timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store'
  }
});

function safeEqual(received, expected) {
  const a = Buffer.from(String(received || ''), 'utf8');
  const b = Buffer.from(String(expected || ''), 'utf8');
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}

export default async (request) => {
  if (request.method !== 'POST') {
    return json({ ok: false, error: 'method_not_allowed' }, 405);
  }

  const secret = process.env.SALLA_WEBHOOK_SECRET;
  if (!secret) {
    return json({ ok: false, error: 'webhook_secret_not_configured' }, 503);
  }

  const strategy = request.headers.get('x-salla-security-strategy');
  const authorization = request.headers.get('authorization') || '';
  const suppliedToken = authorization.replace(/^Bearer\\s+/i, '').trim();

  if (strategy && strategy.toLowerCase() !== 'token') {
    return json({ ok: false, error: 'unsupported_security_strategy' }, 401);
  }
  if (!safeEqual(suppliedToken, secret)) {
    return json({ ok: false, error: 'unauthorized' }, 401);
  }

  let payload;
  try {
    const raw = await request.text();
    if (!raw || raw.length > 1024 * 1024) {
      return json({ ok: false, error: 'invalid_payload_size' }, 400);
    }
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400);
  }

  // سلة قد ترسل أحداث دورة حياة أخرى إلى العنوان نفسه؛ لا نحتاج إلا حدث التفويض.
  if (payload?.event !== 'app.store.authorize') {
    return json({ ok: true, ignored: true });
  }

  const access = payload?.data?.access_token;
  const refresh = payload?.data?.refresh_token;

  if (typeof access !== 'string' || !access || typeof refresh !== 'string' || !refresh) {
    return json({ ok: false, error: 'authorization_tokens_missing' }, 400);
  }

  try {
    const store = getStore('salla');
    await store.setJSON('tokens', {
      access,
      refresh,
      merchant: payload.merchant ?? null,
      expires: payload.data.expires ?? null,
      updated_at: new Date().toISOString()
    });
    return json({ ok: true, saved: true });
  } catch {
    // لا نسجل جسم الطلب أو الرموز في السجلات.
    return json({ ok: false, error: 'token_storage_failed' }, 500);
  }
};

export const config = { path: '/api/salla-webhook' };
