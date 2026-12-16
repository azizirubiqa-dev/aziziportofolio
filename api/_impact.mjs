// Mengambil data akun (Instagram / YouTube) lewat API resmi dan menyimpannya per hari di Supabase.
// Env di Vercel: SUPABASE_SECRET_KEY (wajib), YOUTUBE_API_KEY (untuk YouTube), CRON_SECRET (untuk rekap harian).
const SB = process.env.SUPABASE_URL || 'https://lhpowwbyisyelwtrgjje.supabase.co';
const IG = 'https://graph.instagram.com';
const DAY = 864e5;
const THROTTLE = 10 * 60e3;
const PERIODS = [7, 30, 90];

export const isUuid = v => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v || '');
export const dayKey = t => new Date(t).toISOString().slice(0, 10);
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

async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15e3) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw Object.assign(new Error(j.error?.message || `HTTP ${r.status}`), { code: j.error?.code });
  return j;
}
const ig = (path, token, params = {}) => getJson(`${IG}/${path}?${new URLSearchParams({ ...params, access_token: token })}`);

async function pool(items, size, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => { while (i < items.length) { const n = i++; out[n] = await fn(items[n]).catch(() => null); } }));
  return out;
}
const totals = j => Object.fromEntries((j.data || []).map(m => [m.name, m.total_value?.value]));

export const igProfile = token => ig('me', token, { fields: 'user_id,username,name,profile_picture_url,followers_count' });
export async function igRefresh(token) {
  const j = await ig('refresh_access_token', token, { grant_type: 'ig_refresh_token' });
  return { token: j.access_token, expires_at: new Date(Date.now() + j.expires_in * 1000).toISOString() };
}

async function syncInstagram(row, priv, budget) {
  let { token } = priv; const patch = {};
  if (priv.expires_at && new Date(priv.expires_at) - Date.now() < 30 * DAY) {
    try { Object.assign(patch, await igRefresh(token)); token = patch.token; } catch { /* token masih dipakai sampai benar-benar habis */ }
  }
  const me = await igProfile(token);
  const now = Date.now(), today = dayKey(now);
  const have = await db(`impact_daily?impact_id=eq.${row.id}&select=day,views&order=day.desc&limit=400`);
  const done = new Set(have.filter(d => d.views != null).map(d => d.day));
  // Data Instagram bisa terlambat sampai 48 jam, jadi 3 hari terakhir selalu diambil ulang
  const days = []; for (let i = 0; i < 180 && days.length < budget; i++) { const d = dayKey(now - i * DAY); if (i < 3 || !done.has(d)) days.push(d); }
  const rows = await pool(days, 12, async day => {
    const since = Date.parse(day) / 1000;
    const t = totals(await ig('me/insights', token, { metric: 'views,total_interactions', period: 'day', metric_type: 'total_value', since, until: since + 86399 }));
    return t.views == null ? null : { impact_id: row.id, day, views: t.views, interactions: t.total_interactions ?? 0 };
  });
  const ok = rows.filter(Boolean);
  if (ok.length) await db('impact_daily?on_conflict=impact_id,day', { method: 'POST', body: ok, prefer: 'resolution=merge-duplicates,return=minimal' });
  await db('impact_daily?on_conflict=impact_id,day', { method: 'POST', body: [{ impact_id: row.id, day: today, followers: me.followers_count }], prefer: 'resolution=merge-duplicates,return=minimal' });

  // Pengikut bersih (follow dikurangi unfollow) per periode; rentang maksimal 30 hari per permintaan
  const net = {};
  await pool(PERIODS, 3, async n => {
    let sum = 0;
    for (let off = 0; off < n; off += 30) {
      const until = now - off * DAY, since = until - Math.min(30, n - off) * DAY;
      const j = await ig('me/insights', token, { metric: 'follows_and_unfollows', period: 'day', metric_type: 'total_value', breakdown: 'follow_type', since: Math.floor(since / 1000), until: Math.floor(until / 1000) });
      const res = j.data?.[0]?.total_value?.breakdowns?.[0]?.results;
      if (!res) return;
      for (const r of res) { const k = r.dimension_values?.[0]; if (k === 'FOLLOWER') sum += r.value; else if (k === 'NON_FOLLOWER') sum -= r.value; }
    }
    net[n] = sum;
  });

  const want = new Map(linksOf(row).map(u => [igCode(u), u]).filter(([c]) => c)); const top = [];
  let page = want.size ? await ig('me/media', token, { fields: 'id,permalink,media_type,media_url,thumbnail_url,like_count,comments_count', limit: 100 }).catch(() => null) : null;
  for (let i = 0; page && i < 5 && top.length < want.size; i++) {
    for (const m of page.data || []) {
      const url = want.get(igCode(m.permalink)); if (!url) continue;
      const t = await ig(`${m.id}/insights`, token, { metric: 'views' }).then(j => j.data?.[0]?.values?.[0]?.value ?? j.data?.[0]?.total_value?.value).catch(() => null);
      top.push({ url, views: t ?? null, likes: m.like_count ?? null, comments: m.comments_count ?? null, thumb: m.thumbnail_url || (m.media_type !== 'VIDEO' ? m.media_url : '') || '', video: m.media_type === 'VIDEO' ? m.media_url || '' : '' });
    }
    page = page.paging?.next ? await getJson(page.paging.next).catch(() => null) : null;
  }
  return { ...patch, account: me.username, data: { username: me.username, avatar: me.profile_picture_url || '', followers: me.followers_count, net, top } };
}

async function syncYoutube(row) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw Object.assign(new Error('YOUTUBE_API_KEY belum diisi di Vercel'), { code: 'setup' });
  const yt = (p, q) => getJson(`https://www.googleapis.com/youtube/v3/${p}?${new URLSearchParams({ ...q, key })}`);
  const handle = cleanHandle(row.handle);
  const ch = (await yt('channels', { part: 'snippet,statistics,contentDetails', forHandle: `@${handle}` })).items?.[0];
  if (!ch) throw new Error(`Channel @${handle} tidak ditemukan`);
  const s = ch.statistics, followers = s.hiddenSubscriberCount ? null : +s.subscriberCount;
  await db('impact_daily?on_conflict=impact_id,day', { method: 'POST', body: [{ impact_id: row.id, day: dayKey(Date.now()), followers, total_views: +s.viewCount }], prefer: 'resolution=merge-duplicates,return=minimal' });
  const recent = await yt('playlistItems', { part: 'contentDetails', playlistId: ch.contentDetails.relatedPlaylists.uploads, maxResults: 50 }).then(j => j.items.map(i => i.contentDetails.videoId)).catch(() => []);
  const links = linksOf(row).map(u => [ytId(u), u]).filter(([i]) => i);
  const stats = async ids => ids.length ? (await yt('videos', { part: 'statistics', id: ids.join(',') })).items : [];
  const [rv, tv] = await Promise.all([stats(recent), stats(links.map(l => l[0]))]);
  const sum = f => rv.reduce((a, v) => a + (+v.statistics[f] || 0), 0);
  const views = sum('viewCount');
  return { account: handle, data: {
    username: handle, avatar: ch.snippet.thumbnails?.medium?.url || ch.snippet.thumbnails?.default?.url || '', followers, totalViews: +s.viewCount,
    er: views ? (sum('likeCount') + sum('commentCount')) / views * 100 : null,
    top: links.map(([id, url]) => { const v = tv.find(x => x.id === id)?.statistics; return { url, views: v ? +v.viewCount : null, likes: v?.likeCount ? +v.likeCount : null, comments: v?.commentCount ? +v.commentCount : null, thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, video: '' }; }),
  } };
}

export const getImpact = async id => (await db(`impacts?id=eq.${id}&select=*`))[0];
export const getPrivate = async id => (await db(`impact_private?impact_id=eq.${id}&select=*`))[0];

// Sinkronisasi paling sering 10 menit sekali per akun, berapa pun jumlah pengunjungnya
export async function sync(row, { force = false, budget = 45 } = {}) {
  if (!['instagram', 'youtube'].includes(row.platform)) return;
  if (row.platform === 'youtube') await db('impact_private?on_conflict=impact_id', { method: 'POST', body: [{ impact_id: row.id }], prefer: 'resolution=ignore-duplicates,return=minimal' });
  const cutoff = new Date(Date.now() - (force ? 0 : THROTTLE)).toISOString();
  const claimed = await db(`impact_private?impact_id=eq.${row.id}&synced_at=lte.${encodeURIComponent(cutoff)}`, { method: 'PATCH', body: { synced_at: new Date().toISOString() }, prefer: 'return=representation' });
  const priv = claimed?.[0];
  if (!priv || (row.platform === 'instagram' && !priv.token)) return;
  let patch;
  try { patch = { status: 'ok', ...(row.platform === 'instagram' ? await syncInstagram(row, priv, budget) : await syncYoutube(row)) }; }
  catch (e) { console.error('impact sync', row.id, e.message); patch = { status: e.code === 190 ? 'expired' : e.code === 'setup' ? 'setup' : 'error' }; }
  await db(`impact_private?impact_id=eq.${row.id}`, { method: 'PATCH', body: patch, prefer: 'return=minimal' });
}

const pct = (a, b) => b > 0 ? (a - b) / b * 100 : null;

// Ringkasan untuk situs. Token tidak pernah ikut dikirim.
export async function summary(row, days) {
  const priv = await getPrivate(row.id);
  const d = priv?.data || {};
  const matches = priv && (!priv.account || priv.account.toLowerCase() === cleanHandle(row.handle));
  if (!priv || !matches || d.followers === undefined) return { status: priv && matches && priv.status !== 'ok' ? priv.status : 'disconnected', platform: row.platform };
  const now = Date.now();
  const list = await db(`impact_daily?impact_id=eq.${row.id}&day=gte.${dayKey(now - (2 * days + 1) * DAY)}&select=*&order=day.asc`);
  const by = new Map(list.map(r => [r.day, r]));
  const keys = (from, n) => Array.from({ length: n }, (_, i) => dayKey(now - (from + n - 1 - i) * DAY));
  const cur = keys(0, days), start = dayKey(now - days * DAY);
  const out = { status: priv.status, platform: row.platform, updatedAt: priv.synced_at, days, followers: d.followers, avatar: !!d.avatar, er: null, views: null, viewsChange: null, followersNet: null, since: null, series: [] };

  if (row.platform === 'instagram') {
    const have = cur.map(k => by.get(k)).filter(r => r?.views != null);
    const prev = keys(days, days).map(k => by.get(k)).filter(r => r?.views != null);
    const s = (l, f) => l.reduce((a, r) => a + Number(r[f] || 0), 0);
    if (have.length) {
      out.views = s(have, 'views'); out.series = have.map(r => ({ d: r.day, v: Number(r.views) }));
      out.er = out.views ? s(have, 'interactions') / out.views * 100 : null;
      if (have.length === days && prev.length === days) out.viewsChange = pct(out.views, s(prev, 'views'));
      if (have[0].day > cur[1]) out.since = have[0].day;
    }
    out.followersNet = d.net?.[days] ?? null;
  } else {
    const snaps = list.filter(r => r.total_views != null);
    const base = [...snaps].reverse().find(r => r.day <= start) || snaps[0];
    const run = base ? snaps.filter(r => r.day >= base.day) : [];
    out.er = d.er ?? null; out.totalViews = d.totalViews;
    if (run.length > 1) {
      const last = run[run.length - 1];
      out.views = last.total_views - base.total_views;
      out.series = run.slice(1).map((r, i) => ({ d: r.day, v: r.total_views - run[i].total_views }));
      if (base.followers != null && last.followers != null) out.followersNet = last.followers - base.followers;
      if (base.day > start) out.since = base.day;
    }
  }
  if (out.followersNet != null && out.followers != null) out.followersChange = pct(out.followers, out.followers - out.followersNet);
  const known = new Map((d.top || []).map(t => [t.url, t]));
  out.top = linksOf(row).map(url => { const t = known.get(url); return t ? { ...t, thumb: !!t.thumb } : { url }; });
  return out;
}
export const periods = PERIODS;
