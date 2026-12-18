// GET  /api/impact?all=1               semua akun & semua periode sekaligus, disimpan di CDN Vercel (publik)
// GET  /api/impact?id=…                ringkasan satu akun, selalu terbaru (publik)
// GET  /api/impact?id=…&img=avatar|0…  foto profil / sampul konten (publik)
// GET  /api/impact?token=1             masa berlaku token Instagram (admin yang login)
// POST /api/impact {id, token}         pasang token Instagram, berlaku untuk semua akun Instagram (admin yang login)
import { isUuid, getImpact, getPrivate, sync, summary, overview, thumbOf, requireUser, bestToken, igCheckToken, igDiscover, cleanHandle, db } from './_impact.mjs';

const IMG_HOST = /(^|\.)(cdninstagram\.com|fbcdn\.net|ytimg\.com|ggpht\.com|googleusercontent\.com)$/;
const send = (res, code, body) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!process.env.SUPABASE_SECRET_KEY) return send(res, 503, { status: 'setup' });
    if (req.method === 'POST') return await connect(req, res);
    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
    const q = new URL(req.url, 'http://x').searchParams, id = q.get('id');
    if (q.has('token')) {
      if (!await requireUser(req)) return send(res, 401, { error: 'Login admin dulu.' });
      const t = await bestToken(); return send(res, 200, { connected: !!t, expires_at: t?.expires_at || null });
    }
    if (q.has('all')) {
      const data = await overview();
      // Pengunjung langsung mendapat salinan di CDN; salinannya diperbarui di belakang layar
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=604800');
      return send(res, 200, data);
    }
    if (!isUuid(id)) return send(res, 400, { error: 'id tidak valid' });
    if (q.has('img')) return await image(id, q.get('img'), res);
    const row = await getImpact(id);
    if (!row) return send(res, 404, { error: 'Akun tidak ditemukan' });
    await sync(row);
    send(res, 200, await summary(row));
  } catch (e) { console.error('impact', e.message); send(res, 500, { status: 'error' }); }
}

async function image(id, which, res) {
  const [row, priv] = await Promise.all([getImpact(id), getPrivate(id)]), d = priv?.data || {};
  const url = which === 'avatar' ? d.avatar : row && (row.platform === 'instagram' || (row.viral_links || '').split(/\s+/).includes(which)) && thumbOf(row, d, which);
  if (!url || !IMG_HOST.test(new URL(url).hostname)) return send(res, 404, { error: 'Tidak ada gambar' });
  const r = await fetch(url, { signal: AbortSignal.timeout(10e3) });
  const type = r.headers.get('content-type') || '';
  if (!r.ok || !/^image\/(jpeg|png|webp|gif|avif)/.test(type)) return send(res, 404, { error: 'Gambar tidak tersedia' });
  res.setHeader('Content-Type', type); res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800');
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
  const t = token.trim(), handle = cleanHandle(row.handle);
  let info;
  try { info = await igCheckToken(t); } catch { return send(res, 400, { error: 'Token ditolak Meta. Buat token baru di Graph API Explorer lalu coba lagi.' }); }
  if (!info.via) return send(res, 400, { error: 'Token ini tidak punya akses ke akun Instagram. Saat membuat token, centang akun Instagram-mu.' });
  if (info.expires_at && new Date(info.expires_at) - Date.now() < 2 * 864e5) return send(res, 400, { error: 'Token ini hanya berlaku sebentar. Klik “Extend Access Token” dulu, lalu tempel token yang baru.' });
  try { await igDiscover({ via: info.via, token: t }, handle, { limit: 1 }); }
  catch (e) { console.error('impact connect', e.message); return send(res, 400, { error: `Token berlaku, tapi @${handle} tidak bisa dibaca. Pastikan username benar dan akunnya profesional.` }); }
  const all = await db('impacts?platform=eq.instagram&select=id');
  await db('impact_private?on_conflict=impact_id', { method: 'POST', body: all.map(a => ({ impact_id: a.id, token: `${info.via}|${t}`, expires_at: info.expires_at })), prefer: 'resolution=merge-duplicates,return=minimal' });
  // Jeda karena token habis dibuka lagi dengan token baru. Jeda karena batas Meta tetap berjalan sampai 24 jam.
  const ids = all.map(a => a.id).join(',');
  if ((await db(`impact_private?impact_id=in.(${ids})&status=eq.expired&select=impact_id`)).length) await db(`impact_private?impact_id=in.(${ids})`, { method: 'PATCH', body: { synced_at: new Date().toISOString() }, prefer: 'return=minimal' });
  await sync(row, { full: true });
  send(res, 200, { ...await summary(row), expires_at: info.expires_at });
}
