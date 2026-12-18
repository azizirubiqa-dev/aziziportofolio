// Mengambil data akun (Instagram / YouTube) lewat API resmi dan menyimpannya per hari di Supabase.
// Env di Vercel: SUPABASE_SECRET_KEY (wajib), YOUTUBE_API_KEY (untuk YouTube), CRON_SECRET (untuk rekap harian).
const SB = process.env.SUPABASE_URL || 'https://lhpowwbyisyelwtrgjje.supabase.co';
const FB = 'https://graph.facebook.com/v27.0';
const DAY = 864e5;
// Jadwal hemat supaya akun Instagram perantara (yang memegang token) tetap aman:
const EVERY = { instagram: 6 * 36e5, youtube: 36e5 };   // tiap akun dibaca paling sering 6 jam sekali (YouTube 1 jam)
const SCANNING = 36e5;           // selama membaca ulang konten lama secara bertahap: 1 jam sekali
const SCAN_EVERY = 7 * DAY;      // semua konten dibaca ulang seminggu sekali, bertahap
const BRAKE = 24 * 36e5;         // ada tanda dari Meta: semua akun Instagram berhenti 24 jam
const PAUSE = +(process.env.IMPACT_PAUSE_MS ?? 2000);   // jeda antar permintaan beruntun
// Batas permintaan, diblokir sementara, izin dicabut, token tidak berlaku
const BRAKE_CODES = new Set([4, 17, 32, 368, 613, 80002, 10, 200, 190]);
export const wait = ms => new Promise(r => setTimeout(r, ms));
const PERIODS = ['7', '30', '90', '365', '730', 'all'];

export const isUuid = v => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v || '');
export const dayKey = t => new Date(+new Date(t) + 7 * 36e5).toISOString().slice(0, 10); // tanggal WIB
export const cleanHandle = v => {
  const s = (v || '').trim();
  const m = s.match(/(?:instagram\.com|tiktok\.com|youtube\.com)\/@?([\w.-]+)/i);
  return (m ? m[1] : s.split(/[\s·]/)[0]).replace(/^@/, '').toLowerCase();
};
export const igCode = u => (String(u).match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/i) || [])[1];
export const ytId = u => (String(u).match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
const linksOf = row => (row.viral_links || '').split(/\s+/).filter(l => /^https?:\/\//i.test(l)).slice(0, 12);

export async function db(path, { method = 'GET', body, prefer } = {}) {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw Object.assign(new Error('SUPABASE_SECRET_KEY belum diisi di Vercel'), { code: 'setup' });
  const headers = { apikey: key, 'Content-Type': 'application/json' };
  if (!key.startsWith('sb_')) headers.Authorization = `Bearer ${key}`;
  if (prefer) headers.Prefer = prefer;
  const r = await fetch(`${SB}/rest/v1/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15e3) });
  const text = await r.text();
  if (!r.ok) throw new Error(`Database ${r.status}: ${text.slice(0, 160)}`);
  return text ? JSON.parse(text) : null;
}

// Hanya admin yang login di Supabase yang boleh menghubungkan akun
export async function requireUser(req) {
  const auth = req.headers.authorization || '';
  if (!/^Bearer \S+$/.test(auth)) return false;
  const r = await fetch(`${SB}/auth/v1/user`, { headers: { apikey: process.env.SUPABASE_SECRET_KEY || '', Authorization: auth }, signal: AbortSignal.timeout(10e3) });
  return r.ok;
}

// Pemakaian kuota tertinggi (%) yang dilaporkan Meta lewat header jawaban
let usage = 0;
const usageOf = o => !o || typeof o !== 'object' ? [] : Array.isArray(o) ? o.flatMap(usageOf)
  : Object.entries(o).flatMap(([k, v]) => ['call_count', 'total_cputime', 'total_time'].includes(k) ? [+v || 0] : k === 'estimated_time_to_regain_access' ? [v > 0 ? 100 : 0] : usageOf(v));
async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15e3) });
  for (const h of ['x-app-usage', 'x-business-use-case-usage']) { const v = r.headers.get(h); if (v) try { usage = Math.max(usage, ...usageOf(JSON.parse(v))); } catch {} }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw Object.assign(new Error(j.error?.message || `HTTP ${r.status}`), { code: j.error?.code });
  return j;
}
const fb = (path, token, params = {}) => getJson(`${FB}/${path}?${new URLSearchParams({ ...params, access_token: token })}`);
const fail = (message, code) => Object.assign(new Error(message), { code });
const num = v => v == null ? null : +v;

// ---- Instagram: "Business Discovery", jalur resmi Meta untuk data publik akun profesional ----
// Satu token dipakai bersama untuk semua akun Instagram. Disimpan sebagai "<id akun perantara>|<token>".
const IG_FULL = 'like_count,comments_count,view_count,timestamp,permalink,media_type,media_url,thumbnail_url,caption';
const IG_BASIC = 'like_count,comments_count,view_count,timestamp,permalink,media_type';

export async function bestToken() {
  const r = (await db('impact_private?token=like.*%7C*&select=token,expires_at&order=expires_at.desc.nullsfirst&limit=1'))?.[0];
  if (!r) return null;
  const i = r.token.indexOf('|');
  return { via: r.token.slice(0, i), token: r.token.slice(i + 1), expires_at: r.expires_at };
}

export async function igCheckToken(token) {
  const { data: t } = await fb('debug_token', token, { input_token: token });
  if (!t?.is_valid) throw fail('Token tidak berlaku', 190);
  let via = t.granular_scopes?.find(s => s.scope === 'instagram_basic')?.target_ids?.[0];
  if (!via) via = (await fb('me/accounts', token, { fields: 'instagram_business_account' })).data?.find(p => p.instagram_business_account)?.instagram_business_account.id;
  return { via, expires_at: t.expires_at ? new Date(t.expires_at * 1000).toISOString() : null };
}

export async function igDiscover({ via, token }, handle, { after = '', limit = 50, fields = IG_FULL } = {}) {
  if (!/^[\w.]+$/.test(handle)) throw fail('Username Instagram tidak valid');
  const media = `media${after ? `.after(${after})` : ''}.limit(${limit}){${fields}}`;
  try { return (await fb(via, token, { fields: `business_discovery.username(${handle}){username,profile_picture_url,followers_count,${media}}` })).business_discovery; }
  catch (e) { if (e.code === 100 && fields === IG_FULL) return igDiscover({ via, token }, handle, { after, limit, fields: IG_BASIC }); throw e; }
}

const saveDay = (id, followers) => followers == null ? null : db('impact_daily?on_conflict=impact_id,day', { method: 'POST', body: [{ impact_id: id, day: dayKey(Date.now()), followers }], prefer: 'resolution=merge-duplicates,return=minimal' });

// Gabungkan konten yang baru dibaca dengan yang sudah tersimpan. Rekap penuh mengganti semuanya, jadi konten yang dihapus ikut hilang.
function mergePosts(old, fresh, full) {
  if (full || !fresh.length) return full ? fresh : old;
  const seen = new Set(fresh.map(p => p.k));
  return [...fresh, ...old.filter(p => !seen.has(p.k))].sort((a, b) => b.t - a.t);
}

// Link Instagram di Selected Work ikut dicari di akun-akun ini, supaya sampul & videonya bisa tampil di situs
const workCodes = async () => [...new Set(((await db('projects?type=eq.link&select=media').catch(() => null)) || []).map(p => igCode(p.media)).filter(Boolean))];

async function syncInstagram(row, auth, old, { start, budget }, work) {
  const handle = cleanHandle(row.handle), now = Date.now(), media = {};
  const want = new Set([...linksOf(row).map(igCode).filter(Boolean), ...work]);
  let posts = old.posts || [], scan = old.scan || null, fullAt = old.fullAt || 0;
  if (!scan && (start || now - fullAt > SCAN_EVERY)) scan = { at: now, after: '' };
  const take = p => {
    const out = [];
    for (const m of p.media?.data || []) {
      const code = igCode(m.permalink), video = m.media_type === 'VIDEO';
      out.push({ k: code, t: Date.parse(m.timestamp.replace(/\+0000$/, 'Z')), v: num(m.view_count), l: num(m.like_count), c: num(m.comments_count), s: now });
      if (want.has(code)) media[code] = { thumb: m.thumbnail_url || (!video && m.media_url) || '', video: (video && m.media_url) || '', cap: m.caption || '' };
    }
    posts = mergePosts(posts, out);
    return p.media?.paging?.cursors?.after || 'end';
  };
  // Konten terbaru selalu dibaca: 1 permintaan
  const me = await igDiscover(auth, handle, { limit: 100 });
  const next = take(me);
  if (scan && !scan.after) scan.after = next;
  // Konten lama dibaca bertahap: beberapa halaman per giliran, dengan jeda, bukan semuanya sekaligus
  try {
    for (let n = 1; scan && scan.after !== 'end' && n < budget; n++) {
      await wait(PAUSE);
      scan.after = take(await igDiscover(auth, handle, { after: scan.after, limit: 100 }));
    }
  } catch (e) {
    if (BRAKE_CODES.has(e.code)) throw e;
    console.error('impact scan', row.id, e.message); scan = null; fullAt = now - SCAN_EVERY + DAY;   // coba lagi besok
  }
  // Selesai membaca semua: konten yang sudah dihapus pemiliknya ikut hilang
  if (scan?.after === 'end') { posts = posts.filter(p => (p.s || 0) >= scan.at); fullAt = now; scan = null; }
  await saveDay(row.id, me.followers_count);
  return { account: handle, data: { username: handle, avatar: me.profile_picture_url || '', followers: me.followers_count, posts, media: { ...old.media, ...media }, scan, fullAt } };
}

async function syncYoutube(row, old, full) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw fail('YOUTUBE_API_KEY belum diisi di Vercel', 'setup');
  const yt = (p, q) => getJson(`https://www.googleapis.com/youtube/v3/${p}?${new URLSearchParams({ ...q, key })}`);
  const handle = cleanHandle(row.handle);
  const ch = (await yt('channels', { part: 'snippet,statistics,contentDetails', forHandle: `@${handle}` })).items?.[0];
  if (!ch) throw fail(`Channel @${handle} tidak ditemukan`);
  const followers = ch.statistics.hiddenSubscriberCount ? null : +ch.statistics.subscriberCount;
  const post = v => ({ k: v.id, t: Date.parse(v.snippet.publishedAt), v: num(v.statistics.viewCount), l: num(v.statistics.likeCount), c: num(v.statistics.commentCount) });
  const videos = async ids => ids.length ? (await yt('videos', { part: 'snippet,statistics', id: ids.join(',') })).items.map(post) : [];
  const fresh = []; let pageToken = '', done = false;
  for (let i = 0; i < (full ? 20 : 1) && !done; i++) {
    const p = await yt('playlistItems', { part: 'contentDetails', playlistId: ch.contentDetails.relatedPlaylists.uploads, maxResults: 50, ...(pageToken && { pageToken }) }).catch(() => ({ items: [] }));
    fresh.push(...await videos(p.items.map(i => i.contentDetails.videoId)));
    pageToken = p.nextPageToken || ''; done = !pageToken;
  }
  fresh.sort((a, b) => b.t - a.t);
  await saveDay(row.id, followers);
  return { account: handle, data: { username: handle, avatar: ch.snippet.thumbnails?.medium?.url || ch.snippet.thumbnails?.default?.url || '', followers, posts: mergePosts(old.posts || [], fresh, full || done) } };
}

export const getImpact = async id => (await db(`impacts?id=eq.${id}&select=*`))[0];
export const getPrivate = async id => (await db(`impact_private?impact_id=eq.${id}&select=impact_id,account,synced_at,status,data`))[0];

// synced_at = waktu paling cepat akun ini boleh dibaca lagi.
// Menghubungkan token (full) boleh lebih cepat, kecuali semua sedang dijeda karena tanda dari Meta.
// Mengembalikan true kalau benar-benar membaca data.
export async function sync(row, { full = false } = {}) {
  if (!['instagram', 'youtube'].includes(row.platform)) return false;
  const ig = row.platform === 'instagram';
  const auth = ig ? await bestToken() : null;
  if (ig && !auth) return false;
  await db('impact_private?on_conflict=impact_id', { method: 'POST', body: [{ impact_id: row.id }], prefer: 'resolution=ignore-duplicates,return=minimal' });
  const now = Date.now(), iso = t => new Date(t).toISOString();
  const cutoff = iso(now + (full ? EVERY.instagram + 60e3 : 0));
  const claimed = await db(`impact_private?impact_id=eq.${row.id}&synced_at=lte.${encodeURIComponent(cutoff)}`, { method: 'PATCH', body: { synced_at: iso(now + EVERY[row.platform]) }, prefer: 'return=representation' });
  const priv = claimed?.[0];
  if (!priv) return false;
  const same = priv.account === cleanHandle(row.handle) && Array.isArray(priv.data?.posts);
  const old = same ? priv.data : {};
  const work = ig ? await workCodes() : [];
  let start = full || !same;
  // Link yang baru dipilih tapi kontennya sudah lama: mulai membaca ulang bertahap supaya sampul & videonya ketemu
  if (same && ig && !old.scan) {
    const known = new Set(old.posts.map(p => p.k));
    if ([...linksOf(row).map(igCode), ...work].some(c => known.has(c) && old.media?.[c]?.cap == null)) start = true;
  }
  usage = 0;
  let patch, next = EVERY[row.platform];
  try {
    if (ig) patch = { status: 'ok', ...await syncInstagram(row, auth, old, { start, budget: start && !same || full ? 10 : 3 }, work) };
    else {
      const yfull = full || !same || now - (old.fullAt || 0) > SCAN_EVERY;
      patch = { status: 'ok', ...await syncYoutube(row, old, yfull) }; patch.data.fullAt = yfull ? now : old.fullAt;
    }
    patch.data.at = iso(Date.now());
    if (patch.data.scan) next = SCANNING;
  } catch (e) {
    console.error('impact sync', row.id, e.code, e.message);
    patch = { status: e.code === 190 ? 'expired' : e.code === 'setup' ? 'setup' : ig && BRAKE_CODES.has(e.code) ? 'paused' : 'error' };
    if (ig && BRAKE_CODES.has(e.code)) next = BRAKE;
  }
  // Kuota Meta sudah terpakai separuh: semua akun Instagram berhenti 24 jam
  if (ig && usage >= 50) { next = BRAKE; if (patch.status === 'ok') patch.status = 'paused'; }
  patch.synced_at = iso(Date.now() + next);
  await db(`impact_private?impact_id=eq.${row.id}`, { method: 'PATCH', body: patch, prefer: 'return=minimal' });
  if (next === BRAKE) {
    const ids = (await db('impacts?platform=eq.instagram&select=id')).map(r => r.id).join(',');
    if (ids) await db(`impact_private?impact_id=in.(${ids})`, { method: 'PATCH', body: { synced_at: patch.synced_at }, prefer: 'return=minimal' });
  }
  return true;
}

// Kolom "metrics" = followers saat mulai, "period" = tanggal mulai (YYYY-MM-DD)
const startOf = row => {
  const n = /^[\d.,\s]+$/.test(row.metrics || '') ? +row.metrics.replace(/\D/g, '') : 0;
  return n > 0 && /^\d{4}-\d{2}-\d{2}$/.test(row.period || '') ? { followers: n, day: row.period } : null;
};
const pct = (a, b) => b > 0 ? (a - b) / b * 100 : null;
const within = (posts, now, p) => p === 'all' ? posts : posts.filter(x => x.t > now - p * DAY);

// Views dikelompokkan menurut tanggal unggah: per hari (7/30), per minggu (90), per bulan (1 tahun ke atas)
function buckets(posts, period, now) {
  if (!posts.length) return { unit: 'day', series: [] };
  if (period === '7' || period === '30' || period === '90') {
    const step = period === '90' ? 7 : 1, n = Math.ceil(period / step), out = Array.from({ length: n }, (_, i) => ({ d: dayKey(now - ((n - i) * step - 1) * DAY), v: 0 }));
    for (const p of posts) { const day = dayKey(p.t); let i = out.length - 1; while (i > 0 && out[i].d > day) i--; out[i].v += p.v || 0; }
    return { unit: step === 7 ? 'week' : 'day', series: out };
  }
  const start = period === 'all' ? Math.min(...posts.map(p => p.t)) : now - period * DAY, out = [];
  let [y, m] = dayKey(start).split('-').map(Number); const end = dayKey(now).slice(0, 7);
  for (let k; (k = `${y}-${String(m).padStart(2, '0')}`) <= end;) { out.push({ d: `${k}-01`, v: 0 }); if (++m > 12) { m = 1; y++; } }
  const by = new Map(out.map(o => [o.d.slice(0, 7), o]));
  for (const p of posts) by.get(dayKey(p.t).slice(0, 7)).v += p.v || 0;
  return { unit: 'month', series: out };
}

// Angka untuk satu periode
function periodOf(row, d, snaps, days, now) {
  const posts = within(d.posts, now, days);
  const viewed = posts.filter(p => p.v != null), rated = viewed.filter(p => p.l != null);
  const sum = (l, f) => l.reduce((a, p) => a + (f(p) || 0), 0);
  const rv = sum(rated, p => p.v);
  const out = {
    days, posts: posts.length, viewed: viewed.length, views: viewed.length ? sum(viewed, p => p.v) : null,
    interactions: sum(posts, p => (p.l || 0) + (p.c || 0)), er: rv ? sum(rated, p => p.l + (p.c || 0)) / rv * 100 : null,
    followersNet: null, since: null, ...buckets(viewed, days, now),
  };
  const start = days === 'all' ? '' : dayKey(now - days * DAY);
  const base = [...snaps].reverse().find(r => r.day <= start) || snaps[0];
  if (base && d.followers != null && base.day < dayKey(now)) {
    out.followersNet = d.followers - base.followers; out.followersChange = pct(d.followers, base.followers);
    if (base.day > start) out.since = base.day;
  }
  // Angka awal dari admin (followers & tanggal saat mulai). Hanya untuk 2 tahun / semua, selama rekap otomatis belum menjangkau periodenya.
  const from = startOf(row);
  if ((days === '730' || days === 'all') && from && d.followers != null && from.day < dayKey(now) && (!base || from.day < base.day) && (days === 'all' || !base || base.day > start)) {
    out.followersNet = d.followers - from.followers; out.followersChange = pct(d.followers, from.followers); out.since = from.day;
  }
  return out;
}

// Ringkasan satu akun untuk situs, semua periode sekaligus. Token tidak pernah ikut dikirim.
// first = tampilan awal: 2 tahun, atau semua kalau tidak ada konten dalam 2 tahun terakhir.
function build(row, priv, snaps) {
  const d = priv?.data || {};
  const matches = priv && priv.account === cleanHandle(row.handle) && Array.isArray(d.posts);
  if (!matches) return { status: priv && priv.status !== 'ok' ? priv.status : 'disconnected', platform: row.platform };
  const now = Date.now(), known = new Map(d.posts.map(p => [p.k, p]));
  return {
    status: priv.status, platform: row.platform, updatedAt: d.at, followers: d.followers, avatar: !!d.avatar,
    first: within(d.posts, now, '730').length ? '730' : 'all',
    periods: Object.fromEntries(PERIODS.map(p => [p, periodOf(row, d, snaps, p, now)])),
    top: linksOf(row).map(url => {
      const k = row.platform === 'youtube' ? ytId(url) : igCode(url), p = known.get(k), m = d.media?.[k];
      return { url, ...(p && { views: p.v, likes: p.l, comments: p.c, date: dayKey(p.t) }), caption: m?.cap || '', thumb: row.platform === 'youtube' ? !!k : !!m?.thumb, video: m?.video || '' };
    }),
  };
}
const SNAPS = 'followers=not.is.null&select=impact_id,day,followers&order=day.asc&limit=20000';
export async function summary(row) {
  const [priv, snaps] = await Promise.all([getPrivate(row.id), db(`impact_daily?impact_id=eq.${row.id}&${SNAPS}`)]);
  return build(row, priv, snaps || []);
}

// Semua akun dalam satu jawaban. Akun yang belum pernah direkap dilewati (dibaca lewat ?id atau rekap harian), supaya jawaban ini selalu cepat.
export async function overview() {
  const load = () => db('impact_private?select=impact_id,account,synced_at,status,data');
  let [rows, privs] = await Promise.all([db('impacts?select=*&order=sort_order.asc'), load()]);
  // Paling banyak satu akun diperbarui per permintaan (yang paling lama menunggu), supaya tidak ada lonjakan
  const due = rows.map(r => [r, privs.find(x => x.impact_id === r.id)]).filter(([r, p]) => p && p.account === cleanHandle(r.handle) && new Date(p.synced_at) <= Date.now())
    .sort((a, b) => new Date(a[1].synced_at) - new Date(b[1].synced_at));
  if (due.length) { await sync(due[0][0]).catch(e => console.error('impact', due[0][0].id, e.message)); privs = await load(); }
  const [snaps, codes] = await Promise.all([db(`impact_daily?${SNAPS}`).then(r => r || []), workCodes()]);
  const work = {};
  for (const c of codes) for (const p of privs) {
    const m = p.data?.media?.[c];
    if (m?.thumb && rows.some(r => r.id === p.impact_id) && (!work[c] || (!work[c].video && m.video))) work[c] = { id: p.impact_id, video: m.video || '' };
  }
  return { rows, stats: Object.fromEntries(rows.map(r => [r.id, build(r, privs.find(p => p.impact_id === r.id), snaps.filter(s => s.impact_id === r.id))])), work };
}
export const thumbOf = (row, d, url) => row.platform === 'youtube' ? ytId(url) && `https://i.ytimg.com/vi/${ytId(url)}/hqdefault.jpg` : d.media?.[igCode(url)]?.thumb;
