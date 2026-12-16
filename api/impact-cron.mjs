// Rekap harian semua akun, dipanggil otomatis oleh Vercel (lihat "crons" di vercel.json)
import { db, sync } from './_impact.mjs';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) { res.statusCode = 401; return res.end('Unauthorized'); }
  const rows = await db('impacts?select=*');
  for (const row of rows) await sync(row, { force: true, budget: 60 }).catch(e => console.error('cron', row.id, e.message));
  res.end('ok');
}
