// Rekap harian, dipanggil otomatis oleh Vercel (lihat "crons" di vercel.json).
// Hanya akun yang sudah waktunya dibaca; satu per satu dengan jeda, berhenti sebelum batas waktu fungsi.
import { db, sync, wait } from './_impact.mjs';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) { res.statusCode = 401; return res.end('Unauthorized'); }
  const rows = await db('impacts?select=*&order=sort_order.asc'), t0 = Date.now();
  for (const row of rows) {
    if (Date.now() - t0 > 30e3) break;   // sisanya menyusul besok atau saat ada pengunjung
    if (await sync(row).catch(e => { console.error('cron', row.id, e.message); return false; })) await wait(+(process.env.IMPACT_PAUSE_MS ?? 3000));
  }
  res.end('ok');
}
