// دالة Netlify: تجلب فرص التبرع من متجر الجمعية على سلة وتعيدها للتطبيق (المفاتيح تبقى في الخادم فقط).
// متغيرات البيئة (Netlify ← Site configuration ← Environment variables):
//   SALLA_CLIENT_ID, SALLA_CLIENT_SECRET, SALLA_ACCESS_TOKEN, SALLA_REFRESH_TOKEN   (للحصول على بيانات التبرع الكاملة)
//   SALLA_STORE_ID  (اختياري، الافتراضي 486941948 لمتجر store.tec.org.sa)
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300', 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, OPTIONS', 'access-control-allow-headers': 'content-type' } });
const strip = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const num = v => (v && typeof v === 'object' ? v.amount : v);
function norm(p) {
  const img = p.main_image || (p.image && (p.image.url || p.image)) || (p.images && p.images[0] && p.images[0].url) || '';
  const url = p.url || (p.urls && p.urls.customer) || 'https://store.tec.org.sa';
  const d = p.donation && typeof p.donation === 'object' ? p.donation : null;
  return {
    id: p.id, name: p.name, url, image: typeof img === 'string' ? img : '',
    desc: strip(p.promotion_title || p.description).slice(0, 150),
    price: num(p.sale_price) && num(p.sale_price) !== num(p.price) ? num(p.sale_price) : num(p.price),
    type: p.type, status: p.status,
    donation: d ? { target_amount: Number(d.target_amount) || 0, collected_amount: Number(d.collected_amount) || 0, can_donate: d.can_donate_over_target_amount } : null
  };
}
let store = null;
async function blobs() {
  if (store !== null) return store;
  try { const m = await import('@netlify/blobs'); store = m.getStore('salla'); } catch { store = false; }
  return store;
}
async function tokens() {
  const b = await blobs();
  if (b) { try { const t = await b.get('tokens', { type: 'json' }); if (t && t.refresh) return t; } catch {} }
  return { access: process.env.SALLA_ACCESS_TOKEN, refresh: process.env.SALLA_REFRESH_TOKEN };
}
async function refresh(t) {
  const r = await fetch('https://accounts.salla.sa/oauth2/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: t.refresh, client_id: process.env.SALLA_CLIENT_ID, client_secret: process.env.SALLA_CLIENT_SECRET })
  });
  if (!r.ok) throw new Error('refresh ' + r.status);
  const j = await r.json(); const n = { access: j.access_token, refresh: j.refresh_token || t.refresh };
  const b = await blobs(); if (b) { try { await b.setJSON('tokens', n); } catch {} }
  return n;
}
async function viaMerchant() {
  let t = await tokens(); if (!t.access && !t.refresh) return null;
  const get = a => fetch('https://api.salla.dev/admin/v2/products?per_page=30&status=sale', { headers: { authorization: 'Bearer ' + a, accept: 'application/json' } });
  let r = t.access ? await get(t.access) : { status: 401 };
  if (r.status === 401 && t.refresh && process.env.SALLA_CLIENT_ID) { t = await refresh(t); r = await get(t.access); }
  if (!r.ok) throw new Error('merchant ' + r.status);
  return (await r.json()).data || [];
}
async function viaStorefront() {
  const id = process.env.SALLA_STORE_ID || '486941948';
  const r = await fetch('https://api.salla.dev/store/v1/products?source=latest&per_page=30', { headers: { 'store-identifier': id, accept: 'application/json' } });
  if (!r.ok) throw new Error('storefront ' + r.status);
  return (await r.json()).data || [];
}
export default async () => {
  try {
    let list = null, via = 'merchant', err = '';
    try { list = await viaMerchant(); } catch (e) { err = String(e.message || e); }
    if (!list) { via = 'storefront'; list = await viaStorefront(); }
    let items = list.map(norm).filter(p => p.name && (!p.status || p.status === 'sale'));
    items.sort((a, b) => (b.type === 'donating') - (a.type === 'donating'));
    return J({ ok: true, via, merchantError: err || undefined, items });
  } catch (e) { return J({ ok: false, error: String(e.message || e) }, 502); }
};
export const config = { path: '/api/projects' };
