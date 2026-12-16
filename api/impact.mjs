// GET  /api/impact?id=…&days=7|30|90   ringkasan akun (publik)
// GET  /api/impact?id=…&img=avatar|0…  foto profil / sampul konten (publik)
// POST /api/impact {id, token}         hubungkan akun Instagram (admin yang login)
import { isUuid, periods, getImpact, getPrivate, sync, summary, requireUser, igProfile, igRefresh, cleanHandle, db } from './_impact.mjs';

const IMG_HOST = /(^|\.)(cdninstagram\.com|fbcdn\.net|ytimg\.com|ggpht\.com|googleusercontent\.com)$/;
const send = (res, code, body) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!process.env.SUPABASE_SECRET_KEY) return send(res, 503, { status: 'setup' });
    if (req.method === 'POST') return await connect(req, res);
    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
    const q = new URL(req.url, 'http://x').searchParams, id = q.get('id');
    if (!isUuid(id)) return send(res, 400, { error: 'id tidak valid' });
    if (q.has('img')) return await image(id, q.get('img'), res);
    const days = periods.includes(+q.get('days')) ? +q.get('days') : 30;
    const row = await getImpact(id);
    if (!row) return send(res, 404, { error: 'Akun tidak ditemukan' });
    await sync(row);
    send(res, 200, await summary(row, days));
  } catch (e) { console.error('impact', e.message); send(res, 500, { status: 'error' }); }
}

async function image(id, which, res) {
  const d = (await getPrivate(id))?.data || {};
  const url = which === 'avatar' ? d.avatar : d.top?.find(t => t.url === which)?.thumb;
  if (!url || !IMG_HOST.test(new URL(url).hostname)) return send(res, 404, { error: 'Tidak ada gambar' });
  const r = await fetch(url, { signal: AbortSignal.timeout(10e3) });
  const type = r.headers.get('content-type') || '';
  if (!r.ok || !/^image\/(jpeg|png|webp|gif|avif)/.test(type)) return send(res, 404, { error: 'Gambar tidak tersedia' });
  res.setHeader('Content-Type', type); res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=21600');
  res.end(Buffer.from(await r.arrayBuffer()));
}

async function body(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  let s = ''; for await (const c of req) { s += c; if (s.length > 5000) throw new Error('Terlalu besar'); }
  return JSON.parse(s || '{}');
}

async function connect(req, res) {
  if (!await requireUser(req)) return send(res, 401, { error: 'Login admin dulu.' });
  const { id, token } = await body(req);
  if (!isUuid(id) || typeof token !== 'string' || token.trim().length < 20) return send(res, 400, { error: 'Token belum diisi dengan benar.' });
  const row = await getImpact(id);
  if (row?.platform !== 'instagram') return send(res, 400, { error: 'Token ini hanya untuk akun Instagram.' });
  let t = token.trim(), expires_at = new Date(Date.now() + 59 * 864e5).toISOString(), me;
  try { me = await igProfile(t); } catch { return send(res, 400, { error: 'Token ditolak Instagram. Buat token baru lalu coba lagi.' }); }
  if (me.username.toLowerCase() !== cleanHandle(row.handle)) return send(res, 400, { error: `Token ini milik @${me.username}, bukan @${cleanHandle(row.handle)}.` });
  try { ({ token: t, expires_at } = await igRefresh(t)); } catch { /* token baru belum bisa diperpanjang sebelum 24 jam */ }
  await db('impact_private?on_conflict=impact_id', { method: 'POST', body: [{ impact_id: id, account: me.username, token: t, expires_at, status: 'ok' }], prefer: 'resolution=merge-duplicates,return=minimal' });
  await sync(row, { force: true, budget: 180 });
  send(res, 200, await summary(row, 30));
}
