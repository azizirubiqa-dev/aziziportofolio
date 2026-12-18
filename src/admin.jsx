import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Eye, EyeOff, Mail, Lock, ArrowLeft, CheckCircle2, AlertTriangle, Film, User, BookOpen, Briefcase, Trophy, LogOut, Plus, Pencil, Trash2, X, Loader2, Search, ChevronDown, Clapperboard, Megaphone, Menu, Upload, FileText, Phone, ChevronUp, Wrench, ListOrdered, Building2, Star, GripVertical, CheckSquare, Square, Undo2, FolderInput, TrendingUp } from 'lucide-react';
import { DEFAULT_TOOLS, DEFAULT_STEPS, DEFAULT_CLIENTS } from './toolkit.js';
import { DEFAULT_TEXTS, TEXT_GROUPS } from './siteTexts.js';
import { heroToHtml, heroForDisplay, sanitizeHero } from './heroText.js';
import { supabase } from './supabaseClient';
import './admin.css';
import { toHtml, sanitizeHtml } from './experience.js';

const emptyProject = { type: 'youtube', title: '', description: '', media: '', role: '', year: '', category: 'Film', image: '' };

const input = 'w-full rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none transition';
const label = 'flex flex-col gap-1.5 text-xs font-medium text-slate-500';
const card = 'admin-card rounded-3xl border border-white/70 bg-white/85 p-6 backdrop-blur-xl';
const btnPrimary = 'btn-grad inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 disabled:cursor-not-allowed';
const btnGhost = 'inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition';
const btnDanger = 'inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition';
const btnIcon = 'inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 transition';

// Logo "Z" biru (sama dengan ikon tab situs)
function ZMark({ size = 44, className = '' }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true"><defs><linearGradient id="zg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4da3ff"/><stop offset="1" stopColor="#0a84ff"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#zg)"/><path d="M18 17h28v7L28 40h19v7H17v-7l18-16H18z" fill="#fff"/></svg>;
}

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(0);
  const submit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { setError(/invalid/i.test(error.message) ? 'Email atau password salah. Coba lagi.' : error.message); setShake(n => n + 1); }
  };
  const field = 'w-full rounded-xl border border-slate-200 bg-white/80 py-3 pl-11 pr-11 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm transition focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/15';
  return <div className="login-bg relative flex min-h-screen items-center justify-center overflow-hidden px-4">
    <div className="login-orb login-orb-a"/><div className="login-orb login-orb-b"/>
    <form key={shake} onSubmit={submit} className={`relative w-full max-w-[400px] rounded-[28px] border border-white/70 bg-white/75 p-8 shadow-[0_40px_90px_-40px_rgba(20,60,160,.45)] backdrop-blur-xl ${shake ? 'login-shake' : 'login-rise'}`}>
      <div className="mb-7 text-center">
        <ZMark size={56} className="mx-auto mb-4 drop-shadow-[0_12px_20px_rgba(10,132,255,.35)]"/>
        <h1 className="text-[22px] font-extrabold tracking-tight text-slate-900">AZIZI<span className="text-brand">.</span> Admin</h1>
        <p className="mt-1 text-sm text-slate-500">Masuk untuk mengelola portofolio</p>
      </div>
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-500">Email
          <span className="relative block"><Mail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/><input className={field} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="username" required autoFocus/></span>
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-500">Password
          <span className="relative block"><Lock size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/><input className={field} type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Masukkan password" autoComplete="current-password" required/>
            <button type="button" onClick={() => setShow(v => !v)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} aria-pressed={show} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-brand">{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span>
        </label>
        {error && <p role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600"><AlertTriangle size={16} className="mt-0.5 flex-shrink-0"/>{error}</p>}
        <button type="submit" disabled={loading} className="mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0a84ff] to-[#5e5ce6] text-sm font-bold text-white shadow-[0_14px_28px_-12px_rgba(10,100,255,.7)] transition hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60">{loading && <Loader2 size={16} className="animate-spin"/>}{loading ? 'Masuk…' : 'Masuk'}</button>
      </div>
      <a href="./index.html" className="mt-6 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-brand"><ArrowLeft size={14}/>Kembali ke situs</a>
    </form>
  </div>;
}

function fileDisplayName(url) {
  if (!url) return '';
  try {
    const last = decodeURIComponent(url.split('/').pop().split('?')[0]);
    return last.replace(/^\d{10,}-/, '');
  } catch { return url; }
}
const isUploadedFile = url => !!url && url.includes('/storage/v1/object/public/');

// Banyak foto sekaligus (urutan = urutan sudut putar). Disimpan sebagai satu URL per baris.
function MultiImageField({ label: lbl, value, onChange, hint }) {
  const urls = String(value || '').split('\n').map(u => u.trim()).filter(Boolean);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = list => onChange(list.join('\n'));
  const add = async e => {
    const files = [...e.target.files]; e.target.value = '';
    if (!files.length) return;
    setBusy(true); setErr('');
    const added = [];
    for (const file of files) {
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
      const { error } = await supabase.storage.from('media').upload(path, file, { upsert: false });
      if (error) { setErr(error.message); break; }
      added.push(supabase.storage.from('media').getPublicUrl(path).data.publicUrl);
    }
    setBusy(false);
    if (added.length) set([...urls, ...added]);
  };
  const move = (i, d) => { const l = [...urls]; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; set(l); };
  return <div className={`${label} sm:col-span-2`}>
    <span>{lbl}</span>
    <div className="flex flex-wrap gap-3">
      {urls.map((u, i) => <div key={u + i} className="relative w-28 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
        <img src={u} alt="" className="h-20 w-full rounded-lg bg-white object-contain"/>
        <div className="mt-1 flex items-center justify-between text-slate-500">
          <button type="button" className="rounded px-1.5 py-0.5 hover:bg-slate-200 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Geser ke kiri">←</button>
          <span className="text-[10px] font-bold">{i + 1}</span>
          <button type="button" className="rounded px-1.5 py-0.5 hover:bg-slate-200 disabled:opacity-30" disabled={i === urls.length - 1} onClick={() => move(i, 1)} aria-label="Geser ke kanan">→</button>
        </div>
        <button type="button" onClick={() => set(urls.filter((_, k) => k !== i))} className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white shadow hover:bg-rose-600" aria-label="Hapus foto"><X size={12}/></button>
      </div>)}
      <label className="flex h-[118px] w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-500 transition hover:border-brand hover:text-brand">
        {busy ? <Loader2 size={18} className="animate-spin"/> : <Plus size={18}/>}{busy ? 'Mengunggah…' : 'Tambah foto'}
        <input type="file" accept="image/*" multiple className="hidden" onChange={add}/>
      </label>
    </div>
    {err && <span className="text-xs text-rose-600">{err}</span>}
    {hint && <span className="text-xs font-normal text-slate-400">{hint}</span>}
  </div>;
}

// Model 3D: upload .glb sendiri, atau pakai model siap pakai yang sudah ada di situs
const READY_MODELS = [['./Asset/models/laptop-gaming.glb', 'Lenovo LOQ 15 (laptop gaming)']];
function ModelField({ label: lbl, value, onChange, hint }) {
  return <div className="sm:col-span-2">
    <UploadField label={lbl} value={value} onChange={onChange} accept=".glb,.gltf,model/gltf-binary" placeholder="Upload file .glb atau tempel link .glb" wide/>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {READY_MODELS.map(([path, name]) => <button key={path} type="button" onClick={() => onChange(path)} className={`${btnGhost} ${value === path ? 'border-brand text-brand' : ''}`}>{value === path ? '✓ Dipakai: ' : 'Pakai model siap pakai: '}{name}</button>)}
      {value && <button type="button" onClick={() => onChange('')} className="text-xs font-semibold text-slate-400 hover:text-rose-600">Hapus model 3D</button>}
    </div>
    {hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>}
  </div>;
}

function UploadField({ label: fieldLabel, value, onChange, accept = 'image/*', placeholder, wide, required }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const handleFile = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true); setError('');
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
    const { error: upErr } = await supabase.storage.from('media').upload(path, file, { upsert: false });
    if (upErr) { setError(upErr.message); setUploading(false); return; }
    const { data } = supabase.storage.from('media').getPublicUrl(path);
    onChange(data.publicUrl);
    setUploading(false);
  };
  const showChip = isUploadedFile(value);
  const isImage = accept.includes('image');
  return <label className={`${label} ${wide ? 'sm:col-span-2' : ''}`}>{fieldLabel}
    {isImage && value && <img src={value} alt="" className="mb-2 h-20 w-20 rounded-lg border border-slate-200 object-cover"/>}
    {showChip ? <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
      <FileText size={15} className="flex-shrink-0 text-slate-400"/>
      <span className="flex-1 truncate" title={value}>{fileDisplayName(value)}</span>
      <a href={value} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 text-xs font-medium text-brand hover:underline">Lihat</a>
      <button type="button" onClick={() => onChange('')} className="flex-shrink-0 text-slate-400 hover:text-rose-600"><X size={14}/></button>
    </div> : <div className="flex gap-2">
      <input className={input} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder || 'https:// atau link Google Drive, atau upload file'} required={required}/>
      <label className={`${btnGhost} cursor-pointer whitespace-nowrap flex-shrink-0`}>
        {uploading ? <Loader2 size={14} className="animate-spin"/> : <Upload size={14}/>}
        {uploading ? 'Mengunggah…' : 'Upload'}
        <input type="file" accept={accept} className="hidden" onChange={handleFile}/>
      </label>
    </div>}
    {error && <span className="text-xs text-rose-600">{error}</span>}
  </label>;
}

// ---------- Notifikasi (modal tengah) untuk berhasil / gagal ----------
let toastListener = null;
const notify = (type, title, message = '') => { if (toastListener) toastListener({ id: Date.now() + Math.random(), type, title, message }); };
const errText = e => (e && (e.message || String(e))) || 'Terjadi kesalahan tak dikenal.';
const TABLE_LABEL = { projects: 'Karya', experience: 'Pengalaman', tools: 'Tool', process_steps: 'Langkah proses', clients: 'Brand', awards: 'Achievement', impacts: 'Akun', certificates: 'Sertifikat', categories: 'Kategori' };

function ToastHost() {
  const [t, setT] = useState(null);
  useEffect(() => { toastListener = setT; return () => { toastListener = null; }; }, []);
  useEffect(() => {
    if (!t || t.type !== 'success') return;
    const id = setTimeout(() => setT(null), 2000);
    return () => clearTimeout(id);
  }, [t]);
  if (!t) return null;
  const ok = t.type === 'success';
  return <div className={`fixed inset-0 z-[300] flex items-center justify-center p-4 ${ok ? 'pointer-events-none' : 'bg-slate-900/40 backdrop-blur-sm'}`} onClick={() => !ok && setT(null)}>
    <div role={ok ? 'status' : 'alertdialog'} aria-live="assertive" key={t.id} onClick={e => e.stopPropagation()} className="toast-pop pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl bg-white p-6 text-center shadow-2xl ring-1 ring-black/5">
      <span className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full ${ok ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>{ok ? <CheckCircle2 size={30}/> : <AlertTriangle size={28}/>}</span>
      <h4 className="text-base font-bold text-slate-900">{t.title}</h4>
      {t.message && <p className="mt-1 text-sm text-slate-500 break-words">{t.message}</p>}
      {!ok && <button autoFocus className={`${btnPrimary} mt-4`} onClick={() => setT(null)}>Tutup</button>}
      {ok && <span className="toast-bar absolute bottom-0 left-0 h-1 bg-emerald-500"/>}
    </div>
  </div>;
}

function SaveBar({ saving, saved, error, onSave }) {
  return <div className="mt-2 flex items-center gap-4">
    <button onClick={onSave} disabled={saving} className={btnPrimary}>{saving && <Loader2 size={15} className="animate-spin"/>}{saving ? 'Menyimpan…' : 'Simpan Perubahan'}</button>
    {saved && <span className="text-sm font-medium text-emerald-600">Tersimpan ✓</span>}
    {error && <span className="text-sm text-rose-600">{error}</span>}
  </div>;
}

function useSiteSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    supabase.from('site_settings').select('*').eq('id', 1).single().then(({ data, error }) => {
      if (!error) setSettings(data);
      setLoading(false);
    });
  }, []);
  const save = async partial => {
    const { data, error } = await supabase.from('site_settings').update(partial).eq('id', 1).select().single();
    if (!error) { setSettings(data); notify('success', 'Berhasil disimpan', 'Perubahan sudah tersimpan dan tampil di situs.'); }
    else notify('error', 'Gagal menyimpan', errText(error));
    return { data, error };
  };
  return { settings, loading, save };
}

function PageHeader({ title, subtitle }) {
  return <div className="mb-6"><h2 className="text-2xl font-bold text-slate-900">{title}</h2>{subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}</div>;
}

function ProfilPage() {
  const { settings, loading, save } = useSiteSettings();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (settings) setForm(settings); }, [settings]);
  if (loading || !form) return <p className="text-slate-500">Memuat…</p>;
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setSaved(false); };
  const onSave = async () => {
    setSaving(true); setError(''); setSaved(false);
    const { error } = await save({
      hero_role_line1: form.hero_role_line1, hero_role_line2: form.hero_role_line2,
      hero_description: form.hero_description, hero_location: form.hero_location,
      cv_url: form.cv_url, portrait_url: form.portrait_url,
    });
    setSaving(false);
    if (error) setError(error.message); else setSaved(true);
  };
  return <div>
    <PageHeader title="Profil & Hero" subtitle="Foto, role, deskripsi, lokasi, dan CV di section pembuka. Sapaan, nama, dan kartu statistik ada di menu “Teks Situs”."/>
    <div className={`${card} grid grid-cols-1 sm:grid-cols-2 gap-5`}>
      <label className={label}>Role baris 1<input className={input} value={form.hero_role_line1 || ''} onChange={e => set('hero_role_line1', e.target.value)}/></label>
      <label className={label}>Role baris 2<input className={input} value={form.hero_role_line2 || ''} onChange={e => set('hero_role_line2', e.target.value)}/></label>
      <HeroEditor value={form.hero_description} onChange={v => set('hero_description', v)}/>
      <label className={label}>Lokasi<input className={input} value={form.hero_location || ''} onChange={e => set('hero_location', e.target.value)}/></label>
      <UploadField label="Foto Portrait (Hero)" value={form.portrait_url} onChange={v => set('portrait_url', v)} accept="image/*" placeholder="Upload foto baru" wide/>
      <UploadField label="CV" value={form.cv_url} onChange={v => set('cv_url', v)} accept="application/pdf" placeholder="Upload file PDF, atau paste link Google Drive" wide/>
    </div>
    <SaveBar saving={saving} saved={saved} error={error} onSave={onSave}/>
  </div>;
}

function TentangPage() {
  const { settings, loading, save } = useSiteSettings();
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [education, setEducation] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [confirmNode, ask] = useConfirm();
  useEffect(() => {
    if (settings) {
      setBio(settings.about_bio || '');
      setSkills((settings.skills || []).join(', '));
      setEducation(settings.education && settings.education.length ? settings.education : [{ title: '', meta: '', text: '' }]);
    }
  }, [settings]);
  if (loading) return <p className="text-slate-500">Memuat…</p>;
  const setEdu = (i, k, v) => { setEducation(list => list.map((e, idx) => idx === i ? { ...e, [k]: v } : e)); setSaved(false); };
  const addEdu = () => setEducation(list => [...list, { title: '', meta: '', text: '' }]);
  const removeEdu = async i => {
    const row = education[i];
    const name = (row.title || '').trim() || 'baris kosong ini';
    const yes = await ask({ title: 'Hapus baris pendidikan?', message: `“${name}” akan dihapus permanen dari database dan hilang dari situs. Tindakan ini tidak bisa dibatalkan.` });
    if (!yes) return;
    const next = education.filter((_, idx) => idx !== i);
    setEducation(next);
    if (!(row.title || row.meta || row.text)) return; // baris kosong yang belum pernah disimpan
    setSaving(true); setError('');
    const { error } = await save({ skills: skills.split(',').map(x => x.trim()).filter(Boolean), education: next.filter(e => (e.title || '').trim()) });
    setSaving(false);
    if (error) setError(error.message); else setSaved(true);
  };
  const onSave = async () => {
    setSaving(true); setError(''); setSaved(false);
    const { error } = await save({ skills: skills.split(',').map(s => s.trim()).filter(Boolean), education });
    setSaving(false);
    if (error) setError(error.message); else setSaved(true);
  };
  return <div>
    <PageHeader title="Pendidikan & Skill" subtitle="Bagian atas kartu “Education & achievements” di section Journey (riwayat pendidikan). Skill tags tampil di section Toolkit. Menghapus baris langsung tersimpan; perubahan lain disimpan dengan tombol Simpan."/>
    {confirmNode}
    <div className={`${card} flex flex-col gap-5 mb-5`}>
      <label className={label}>Skill tags (pisah pakai koma)<input className={input} value={skills} onChange={e => { setSkills(e.target.value); setSaved(false); }} placeholder="Video Editing, Color Grading, Storytelling"/></label>
    </div>
    <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">Pendidikan</h3>
    <div className="flex flex-col gap-3 mb-4">
      {education.map((e, i) => <div className={card} key={i}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
          <label className={label}>Nama Sekolah/Tempat<input className={input} value={e.title} onChange={ev => setEdu(i, 'title', ev.target.value)}/></label>
          <label className={label}>Keterangan (jurusan/tahun)<input className={input} value={e.meta} onChange={ev => setEdu(i, 'meta', ev.target.value)}/></label>
          <label className={`${label} sm:col-span-2`}>Deskripsi<input className={input} value={e.text} onChange={ev => setEdu(i, 'text', ev.target.value)}/></label>
        </div>
        <button type="button" className={btnDanger} onClick={() => removeEdu(i)}><Trash2 size={13}/>Hapus Baris</button>
      </div>)}
    </div>
    <button type="button" className={btnGhost} onClick={addEdu}><Plus size={15}/>Tambah Pendidikan</button>
    <SaveBar saving={saving} saved={saved} error={error} onSave={onSave}/>
  </div>;
}

// Dialog konfirmasi / pemberitahuan di dalam halaman (tidak memakai confirm bawaan browser yang bisa diblokir)
function useConfirm() {
  const [dlg, setDlg] = useState(null);
  const ask = opts => new Promise(resolve => setDlg({ ...opts, resolve }));
  const close = v => { dlg?.resolve(v); setDlg(null); };
  const node = dlg ? <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm" onClick={() => close(false)}>
    <div role="alertdialog" aria-modal="true" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
      <div className="mb-3 flex items-start gap-3">
        <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${dlg.info ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'}`}>{dlg.info ? <X size={18}/> : <Trash2 size={18}/>}</span>
        <div><h4 className="text-base font-bold text-slate-900">{dlg.title}</h4><p className="mt-1 text-sm text-slate-500">{dlg.message}</p></div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        {!dlg.info && <button autoFocus className={btnGhost} onClick={() => close(false)}>Batal</button>}
        <button autoFocus={!!dlg.info} className={dlg.info ? btnPrimary : 'inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition'} onClick={() => close(true)}>{dlg.info ? 'Mengerti' : (dlg.confirmLabel || 'Ya, hapus')}</button>
      </div>
    </div>
  </div> : null;
  return [node, ask];
}

// Bar "Urungkan" di bawah layar setelah menghapus / memindahkan (bisa dibatalkan selama 20 detik)
function UndoBar({ undo, onUndo, onClose }) {
  const [left, setLeft] = useState(20);
  useEffect(() => { setLeft(20); const t = setInterval(() => setLeft(v => v - 1), 1000); return () => clearInterval(t); }, [undo]);
  useEffect(() => { if (left <= 0) onClose(); }, [left]);
  return <div className="undo-bar fixed bottom-6 left-1/2 z-[150] flex -translate-x-1/2 items-center gap-3 rounded-full bg-slate-900 py-2 pl-5 pr-2 text-sm text-white shadow-2xl">
    <span className="whitespace-nowrap">{undo.label}</span>
    <button onClick={onUndo} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 hover:bg-slate-100"><Undo2 size={14}/>Urungkan <span className="font-medium text-slate-400">{left}</span></button>
    <button onClick={onClose} aria-label="Tutup" className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"><X size={15}/></button>
  </div>;
}

function ListCRUD({ table, title, fields, renderSummary, renderMeta, renderThumb, emptyItem, orderBy = 'sort_order', onChanged, reorder, seed, setupSql, star, starHint, bulkField }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmNode, ask] = useConfirm();
  // Mode pilih: centang beberapa item lalu hapus / pindahkan sekaligus
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState(() => new Set());
  const [undo, setUndo] = useState(null);
  const [bulkValue, setBulkValue] = useState('');
  const itemLabel = TABLE_LABEL[table] || 'Data';
  const toggleSel = id => setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allSel = items.length > 0 && items.every(i => selected.has(i.id));
  const exitSelect = () => { setSelecting(false); setSelected(new Set()); setBulkValue(''); };
  const deleteRows = async (rows, confirmMsg) => {
    const yes = await ask({ title: rows.length > 1 ? `Hapus ${rows.length} ${itemLabel.toLowerCase()}?` : 'Hapus data ini?', message: confirmMsg, confirmLabel: rows.length > 1 ? `Ya, hapus ${rows.length}` : 'Ya, hapus' });
    if (!yes) return false;
    setBusy(true);
    const { data, error } = await supabase.from(table).delete().in('id', rows.map(r => r.id)).select('id');
    setBusy(false);
    if (error) { notify('error', 'Gagal menghapus', errText(error)); return false; }
    if (!data || data.length === 0) { notify('error', 'Tidak bisa dihapus', 'Database menolak penghapusan (izin hapus untuk tabel ini belum ada). Jalankan “npm run db:migrate” di terminal, lalu coba lagi.'); return false; }
    const gone = new Set(data.map(d => d.id));
    setUndo({ kind: 'delete', rows: rows.filter(r => gone.has(r.id)), label: `${gone.size} ${itemLabel.toLowerCase()} dihapus` });
    load();
    return true;
  };
  const bulkDelete = async () => {
    const rows = items.filter(i => selected.has(i.id)); if (!rows.length) return;
    const names = rows.slice(0, 4).map(r => `“${String(renderSummary(r)).slice(0, 40)}”`).join(', ') + (rows.length > 4 ? `, dan ${rows.length - 4} lainnya` : '');
    if (await deleteRows(rows, `${names} akan dihapus dari database dan situs. Kalau keliru, tekan “Urungkan” di bawah layar dalam 20 detik.`)) exitSelect();
  };
  const bulkMove = async () => {
    const rows = items.filter(i => selected.has(i.id) && i[bulkField.key] !== bulkValue); if (!bulkValue) return;
    if (!rows.length) { notify('success', 'Sudah di kategori itu', `Semua yang dipilih sudah ada di “${bulkValue}”.`); return; }
    setBusy(true);
    const { error } = await supabase.from(table).update({ [bulkField.key]: bulkValue }).in('id', rows.map(r => r.id));
    setBusy(false);
    if (error) { notify('error', 'Gagal memindahkan', errText(error)); return; }
    setUndo({ kind: 'update', key: bulkField.key, rows: rows.map(r => ({ id: r.id, value: r[bulkField.key] })), label: `${rows.length} ${itemLabel.toLowerCase()} dipindah ke “${bulkValue}”` });
    exitSelect(); load();
  };
  const runUndo = async () => {
    const u = undo; setUndo(null); if (!u) return;
    setBusy(true);
    let error;
    if (u.kind === 'delete') ({ error } = await supabase.from(table).insert(u.rows));
    else { const res = await Promise.all(u.rows.map(r => supabase.from(table).update({ [u.key]: r.value }).eq('id', r.id))); error = res.find(r => r.error)?.error; }
    setBusy(false);
    if (error) { notify('error', 'Gagal mengurungkan', errText(error)); load(); return; }
    notify('success', 'Berhasil dikembalikan', u.kind === 'delete' ? `${u.rows.length} ${itemLabel.toLowerCase()} kembali seperti semula.` : 'Kategori kembali seperti semula.');
    load();
  };
  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from(table).select('*').order(orderBy, { ascending: true });
    if (!error) { setItems(data || []); setLoadError(''); } else setLoadError(error.message);
    setLoading(false);
    onChanged && onChanged();
  };
  useEffect(() => { load(); }, []);
  const nextOrder = items.length ? Math.max(...items.map(i => i.sort_order || 0)) + 1 : 0;
  // Drag untuk mengurutkan: urutan baru disimpan setelah item dilepas
  const itemsRef = useRef(items); itemsRef.current = items;
  const listRef = useRef(null);
  const [dragId, setDragId] = useState(null);
  const startDrag = (e, item) => {
    if (!reorder || busy || e.button !== 0 || e.target.closest('button,a,input,select,textarea')) return;
    if (e.pointerType === 'touch' && !e.target.closest('.drag-grip')) return;
    e.preventDefault();
    const rowOf = id => listRef.current?.querySelector(`[data-row="${id}"]`);
    const gap = 8;
    let startY = e.clientY, moved = false;
    setDragId(item.id);
    const onMove = ev => {
      const el = rowOf(item.id); if (!el) return;
      let dy = ev.clientY - startY;
      if (Math.abs(dy) > 3) moved = true;
      const list = itemsRef.current; const i = list.findIndex(x => x.id === item.id);
      const next = list[i + 1] && rowOf(list[i + 1].id), prev = list[i - 1] && rowOf(list[i - 1].id);
      if (next && dy > (next.offsetHeight + gap) / 2) { const h = next.offsetHeight + gap; const l = [...list]; [l[i], l[i + 1]] = [l[i + 1], l[i]]; itemsRef.current = l; setItems(l); startY += h; dy -= h; }
      else if (prev && dy < -(prev.offsetHeight + gap) / 2) { const h = prev.offsetHeight + gap; const l = [...list]; [l[i], l[i - 1]] = [l[i - 1], l[i]]; itemsRef.current = l; setItems(l); startY -= h; dy += h; }
      el.style.transform = `translateY(${dy}px) scale(1.02)`;
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp);
      const el = rowOf(item.id); if (el) { el.style.transition = 'transform .2s'; el.style.transform = ''; setTimeout(() => { if (el) el.style.transition = ''; }, 220); }
      setDragId(null);
      if (moved) saveOrder();
    };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
  };
  const saveOrder = async () => {
    const list = itemsRef.current;
    const changes = list.map((it, i) => [it, i]).filter(([it, i]) => it.sort_order !== i);
    if (!changes.length) return;
    setBusy(true);
    const res = await Promise.all(changes.map(([it, i]) => supabase.from(table).update({ sort_order: i }).eq('id', it.id)));
    setBusy(false);
    const err = res.find(r => r.error)?.error;
    if (err) { notify('error', 'Gagal mengubah urutan', errText(err)); load(); return; }
    setItems(list.map((it, i) => ({ ...it, sort_order: i })));
    notify('success', 'Urutan diperbarui', 'Urutan baru langsung tampil di situs.');
  };
  const move = async (i, d) => {
    const a = items[i], b = items[i + d]; if (!a || !b) return;
    setBusy(true);
    const ao = a.sort_order ?? i, bo = b.sort_order ?? (i + d);
    const [sa, sb] = ao === bo ? [i + d, i] : [bo, ao];
    const r1 = await supabase.from(table).update({ sort_order: sa }).eq('id', a.id);
    const r2 = await supabase.from(table).update({ sort_order: sb }).eq('id', b.id);
    setBusy(false);
    if (r1.error || r2.error) { notify('error', 'Gagal mengubah urutan', errText(r1.error || r2.error)); return; }
    notify('success', 'Urutan diperbarui', 'Urutan baru langsung tampil di situs.'); load();
  };
  const seedNow = async () => {
    setBusy(true);
    const { error } = await supabase.from(table).insert(seed.map((r, i) => ({ ...r, sort_order: i })));
    setBusy(false);
    if (error) notify('error', 'Gagal mengisi data awal', errText(error)); else { notify('success', 'Data awal berhasil dimasukkan', 'Sekarang Anda bisa mengubah, menambah, dan mengurutkannya.'); load(); }
  };
  const toggleStar = async item => {
    const next = !item[star];
    setItems(list => list.map(x => x.id === item.id ? { ...x, [star]: next } : x));
    const { error } = await supabase.from(table).update({ [star]: next }).eq('id', item.id);
    if (error) { notify('error', 'Gagal menyimpan', errText(error)); load(); return; }
    notify('success', next ? 'Ditampilkan di Selected work' : 'Dilepas dari Selected work', next ? 'Karya ini tampil pertama di section Work.' : 'Karya ini tetap ada di “All work”.');
  };
  const remove = async item => {
    const name = (renderSummary && renderSummary(item)) || 'item ini';
    await deleteRows([item], `“${String(name).slice(0, 90)}” akan dihapus dari database dan situs. Kalau keliru, tekan “Urungkan” di bawah layar dalam 20 detik.`);
  };
  if (loadError && setupSql) return <div className={`${card} border-amber-300 bg-amber-50`}>
    <p className="mb-1 text-sm font-semibold text-amber-900">Tabel “{table}” belum dibuat di Supabase</p>
    <p className="mb-3 text-xs text-amber-800">Buka Supabase → SQL Editor, tempel SQL di bawah, klik Run, lalu muat ulang halaman ini. Cukup dilakukan sekali.</p>
    <pre className="max-h-56 overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] leading-relaxed text-slate-100 whitespace-pre-wrap">{setupSql}</pre>
    <div className="mt-3 flex gap-2"><button className={btnPrimary} onClick={() => { try { navigator.clipboard.writeText(setupSql); } catch {} }}>Salin SQL</button><button className={btnGhost} onClick={load}>Saya sudah menjalankannya, muat ulang</button></div>
  </div>;
  return <div>
    <div className="mb-4 flex items-center justify-between">
      <h3 className="text-lg font-bold text-slate-900">{title} <span className="text-slate-400 font-normal">({items.length})</span>{star && <span className="ml-2 align-middle text-xs font-semibold text-amber-600">★ {items.filter(i => i[star]).length} unggulan</span>}</h3>
      {!editing && !selecting && <div className="flex items-center gap-2">
        {items.length > 0 && <button onClick={() => setSelecting(true)} className={btnGhost}><CheckSquare size={15}/>Pilih</button>}
        <button onClick={() => setEditing('new')} className={btnPrimary}><Plus size={15}/>Tambah</button>
      </div>}
      {!editing && selecting && <button onClick={exitSelect} className={btnGhost}>Selesai</button>}
    </div>
    {confirmNode}
    {undo && <UndoBar undo={undo} onUndo={runUndo} onClose={() => setUndo(null)}/>}
    {!editing && selecting && <div className="select-bar sticky top-0 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-blue-100 bg-blue-50/95 px-3 py-2.5 backdrop-blur">
      <button onClick={() => setSelected(allSel ? new Set() : new Set(items.map(i => i.id)))} className="inline-flex items-center gap-2 rounded-full px-2 py-1 text-sm font-semibold text-slate-700 hover:bg-white">{allSel ? <CheckSquare size={17} className="text-brand"/> : <Square size={17} className="text-slate-400"/>}Pilih semua</button>
      <span className="text-sm text-slate-500">{selected.size} dipilih</span>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        {bulkField && selected.size > 0 && <>
          <select value={bulkValue} onChange={e => setBulkValue(e.target.value)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand/20" aria-label={bulkField.label}>
            <option value="">{bulkField.label}…</option>
            {bulkField.options.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <button disabled={!bulkValue || busy} onClick={bulkMove} className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40"><FolderInput size={14}/>Pindahkan</button>
        </>}
        <button disabled={!selected.size || busy} onClick={bulkDelete} className={`${btnDanger} disabled:opacity-40`}><Trash2 size={13}/>Hapus{selected.size ? ` (${selected.size})` : ''}</button>
      </div>
    </div>}
    {editing === 'new' && <ItemForm table={table} fields={fields} emptyItem={emptyItem} extra={reorder ? { sort_order: nextOrder } : undefined} onDone={() => { setEditing(null); load(); }}/>}
    {typeof editing === 'object' && editing && <ItemForm table={table} fields={fields} initial={editing} emptyItem={emptyItem} onDone={() => { setEditing(null); load(); }}/>}
    {!editing && !selecting && star && starHint && <p className="mb-3 text-xs text-slate-500">{starHint}</p>}
    {!editing && (loading ? <p className="text-slate-500">Memuat…</p> : <div className="flex flex-col gap-2">
      {items.length === 0 && <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center"><p className="text-sm text-slate-500">Belum ada data.</p>{seed && <button className={`${btnPrimary} mt-3`} disabled={busy} onClick={seedNow}>{busy && <Loader2 size={15} className="animate-spin"/>}Isi dengan data awal situs</button>}</div>}
      <div ref={listRef} className="flex flex-col gap-2">
      {items.map((item, idx) => <div key={item.id} data-row={item.id} onPointerDown={e => !selecting && startDrag(e, item)} onClick={() => selecting && toggleSel(item.id)} className={`admin-row flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 backdrop-blur ${selecting ? `cursor-pointer select-none ${selected.has(item.id) ? 'is-selected border-blue-300 bg-blue-50/90' : 'border-white/70 bg-white/85'}` : `border-white/70 bg-white/85 ${reorder ? 'cursor-grab select-none' : ''}`} ${dragId === item.id ? 'is-dragging' : ''}`}>
        {selecting && <span className="flex flex-shrink-0 items-center" role="checkbox" aria-checked={selected.has(item.id)}>{selected.has(item.id) ? <CheckSquare size={20} className="text-brand"/> : <Square size={20} className="text-slate-300"/>}</span>}
        {reorder && !selecting && <span className="drag-grip -my-2 -ml-1 flex flex-shrink-0 items-center px-1 py-2 text-slate-300" style={{ touchAction: 'none' }} title="Geser ke atas / bawah untuk mengurutkan" aria-hidden="true"><GripVertical size={18}/></span>}
        {renderThumb && renderThumb(item)}
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{renderSummary(item)}</p>{renderMeta && <p className="text-xs text-slate-400">{renderMeta(item)}</p>}</div>
        {!selecting && <div className="flex flex-shrink-0 items-center gap-2">
          {star && <button onClick={() => toggleStar(item)} title={item[star] ? 'Lepas dari Selected work' : 'Tampilkan di Selected work'} aria-pressed={!!item[star]} className={`star-btn ${item[star] ? 'on' : ''}`}><Star size={15} fill={item[star] ? 'currentColor' : 'none'}/></button>}
          <button onClick={() => setEditing(item)} className={btnIcon}><Pencil size={13}/>Edit</button>
          <button onClick={() => remove(item)} className={btnDanger}><Trash2 size={13}/>Hapus</button>
        </div>}
      </div>)}
      </div>
      {reorder && !selecting && items.length > 1 && <p className="mt-1 text-xs text-slate-400">Tahan dan geser baris ke atas / bawah untuk mengubah urutan di situs.</p>}
    </div>)}
  </div>;
}

// Editor deskripsi hero: tebal, miring, garis bawah, warna teks, sorot (semua warna)
const PALETTE = ['#0a84ff', '#0a6bff', '#5e5ce6', '#af52de', '#ff2d55', '#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#30b0c7', '#0f172a', '#64748b', '#ffffff'];
function ColorMenu({ label: lbl, icon, onPick, onSave }) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState('#0a84ff');
  const box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const off = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', off); return () => document.removeEventListener('mousedown', off);
  }, [open]);
  const pick = c => { onPick(c); setOpen(false); };
  return <div className="relative" ref={box}>
    <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200" onMouseDown={e => { e.preventDefault(); onSave(); }} onClick={() => setOpen(v => !v)} aria-expanded={open}>{icon}{lbl}<ChevronDown size={12}/></button>
    {open && <div className="absolute left-0 top-9 z-30 w-56 rounded-xl border border-slate-200 bg-white p-3 shadow-xl" onMouseDown={e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }}>
      <div className="grid grid-cols-7 gap-1.5">{PALETTE.map(c => <button key={c} type="button" title={c} onClick={() => pick(c)} className="h-6 w-6 rounded-full border border-slate-200 transition hover:scale-110" style={{ background: c }}/>)}</div>
      <label className="mt-3 flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">Warna bebas
        <span className="flex items-center gap-2"><input type="color" value={custom} onChange={e => setCustom(e.target.value)} className="h-7 w-9 cursor-pointer rounded border border-slate-200 bg-white p-0.5"/><button type="button" onClick={() => pick(custom)} className="rounded-md bg-brand px-2.5 py-1 text-[11px] font-bold text-white">Pakai</button></span>
      </label>
    </div>}
  </div>;
}

function HeroEditor({ value, onChange }) {
  const ref = useRef(null);
  const saved = useRef(null);
  const [html, setHtml] = useState(() => heroToHtml(value));
  useEffect(() => { if (ref.current) ref.current.innerHTML = heroToHtml(value); }, []);
  const emit = () => { const h = sanitizeHero(ref.current.innerHTML); setHtml(h); onChange(h); };
  const sel = () => { const s = window.getSelection(); return s && s.rangeCount && ref.current.contains(s.anchorNode) ? s : null; };
  const remember = () => { const s = sel(); if (s) saved.current = s.getRangeAt(0).cloneRange(); };
  const restore = () => { ref.current.focus(); if (saved.current) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(saved.current); } };
  const needSelection = () => { const s = sel(); if (!s || s.getRangeAt(0).collapsed) { notify('error', 'Blok tulisannya dulu', 'Seret kursor untuk memilih kata yang ingin diubah, lalu klik tombolnya.'); return false; } return true; };
  const cmd = (name, arg) => { restore(); document.execCommand('styleWithCSS', false, true); document.execCommand(name, false, arg); emit(); remember(); };
  const colorCmd = (name, c) => { restore(); if (!needSelection()) return; cmd(name, c); };
  const markAncestor = n => { while (n && n !== ref.current) { if (n.nodeName === 'MARK') return n; n = n.parentNode; } return null; };
  const highlight = () => {
    restore(); const s = sel(); if (!s) return;
    const m = markAncestor(s.anchorNode);
    if (m) { m.replaceWith(...m.childNodes); emit(); return; }
    if (!needSelection()) return;
    const r = s.getRangeAt(0); const mk = document.createElement('mark'); mk.appendChild(r.extractContents()); r.insertNode(mk); s.removeAllRanges(); emit();
  };
  const clear = () => { restore(); document.execCommand('removeFormat'); ref.current.querySelectorAll('mark').forEach(m => m.replaceWith(...m.childNodes)); ref.current.querySelectorAll('strong,b,em,i,u,span,font').forEach(m => m.replaceWith(...m.childNodes)); emit(); };
  const tool = 'inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 transition';
  const pre = e => e.preventDefault();
  return <div className={`${label} sm:col-span-2`}>
    <span>Deskripsi Hero</span>
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
      <div className="flex flex-wrap items-center gap-1 rounded-t-lg border-b border-slate-200 bg-slate-50 px-2 py-1.5">
        <button type="button" className={tool} onMouseDown={pre} onClick={() => cmd('bold')} title="Tebal"><b>B</b></button>
        <button type="button" className={tool} onMouseDown={pre} onClick={() => cmd('italic')} title="Miring"><i>I</i></button>
        <button type="button" className={tool} onMouseDown={pre} onClick={() => cmd('underline')} title="Garis bawah"><u>U</u></button>
        <span className="mx-1 h-5 w-px bg-slate-200"/>
        <ColorMenu label="Warna teks" icon={<span className="font-extrabold text-brand underline decoration-2">A</span>} onSave={remember} onPick={c => colorCmd('foreColor', c)}/>
        <ColorMenu label="Warna sorot" icon={<span className="rounded bg-amber-200 px-1 font-bold text-slate-700">A</span>} onSave={remember} onPick={c => colorCmd('hiliteColor', c)}/>
        <button type="button" className={tool} onMouseDown={pre} onClick={highlight} title="Sorot biru bawaan (biru tebal)"><span className="rounded bg-brand/15 px-1.5 font-bold text-brand">Aa</span> Sorot biru</button>
        <span className="mx-1 h-5 w-px bg-slate-200"/>
        <button type="button" className={tool} onMouseDown={pre} onClick={clear}>Bersihkan</button>
      </div>
      <div ref={ref} className="hero-editor" contentEditable suppressContentEditableWarning spellCheck={false}
        onInput={emit} onBlur={() => { remember(); emit(); }} onMouseUp={remember} onKeyUp={remember}
        onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }}
        onPaste={e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' ')); }}/>
    </div>
    <span className="text-xs font-normal text-slate-400">Blok kata di dalam kotak, lalu pilih: <b>B</b> tebal, <i>I</i> miring, <u>U</u> garis bawah, <b>Warna teks</b>, <b>Warna sorot</b> (latar warna apa saja, atau “Warna bebas” untuk semua warna), atau <b>Sorot biru</b> bawaan. Klik <b>Bersihkan</b> untuk menghapus semua format.</span>
    <div className="mt-1 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3">
      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Pratinjau di situs</p>
      <p className="hero-preview text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: heroForDisplay(html) }}/>
    </div>
  </div>;
}

function RichEditor({ value, onChange, hint, label: lbl, wide, placeholder }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.innerHTML = toHtml(value); }, []);
  const emit = () => onChange(sanitizeHtml(ref.current.innerHTML));
  const exec = (cmd, arg) => { ref.current.focus(); document.execCommand(cmd, false, arg); emit(); };
  const link = () => { const url = window.prompt('Alamat link (https://…)'); if (url) exec('createLink', url); };
  const tool = 'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 transition';
  return <div className={`${label} ${wide ? 'sm:col-span-2' : ''}`}>
    <span>{lbl}</span>
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1.5 rounded-t-lg">
        <button type="button" className={tool} title="Tebal" onMouseDown={e => e.preventDefault()} onClick={() => exec('bold')}><b>B</b></button>
        <button type="button" className={tool} title="Miring" onMouseDown={e => e.preventDefault()} onClick={() => exec('italic')}><i>I</i></button>
        <button type="button" className={tool} title="Garis bawah" onMouseDown={e => e.preventDefault()} onClick={() => exec('underline')}><u>U</u></button>
        <span className="mx-1 h-5 w-px bg-slate-200"/>
        <button type="button" className={tool} title="Daftar poin (•)" onMouseDown={e => e.preventDefault()} onClick={() => exec('insertUnorderedList')}>• Poin</button>
        <button type="button" className={tool} title="Daftar angka (1. 2. 3.)" onMouseDown={e => e.preventDefault()} onClick={() => exec('insertOrderedList')}>1. Angka</button>
        <span className="mx-1 h-5 w-px bg-slate-200"/>
        <button type="button" className={tool} title="Link" onMouseDown={e => e.preventDefault()} onClick={link}>Link</button>
        <button type="button" className={tool} title="Hapus format" onMouseDown={e => e.preventDefault()} onClick={() => exec('removeFormat')}>Bersihkan</button>
      </div>
      <div ref={ref} className="rich-editor" contentEditable suppressContentEditableWarning data-placeholder={placeholder || "Tulis ringkasan, lalu buat daftar poin atau angka…"} onInput={emit} onBlur={emit}/>
    </div>
    {hint && <span className="text-xs font-normal text-slate-400">{hint}</span>}
  </div>;
}

const ytId = v => { const m = (v || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : (v || '').trim(); };

async function uploadBlob(blob, name) {
  const path = `${Date.now()}-${name}`;
  const { error } = await supabase.storage.from('media').upload(path, blob, { upsert: false, contentType: blob.type });
  if (error) throw error;
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}

// Ambil thumbnail otomatis dari link (YouTube langsung; Instagram/TikTok/Vimeo/dll lewat pratinjau link lalu disimpan ke storage supaya tidak kedaluwarsa)
async function fetchBlob(url) {
  for (const u of [url, `https://images.weserv.nl/?url=${encodeURIComponent(url.replace(/^https?:\/\//, ''))}&output=jpg&q=88`]) {
    try { const r = await fetch(u); if (r.ok) { const b = await r.blob(); if (b.type.startsWith('image/') && b.size > 1000) return b; } } catch {}
  }
  throw new Error('gagal mengunduh gambar');
}
async function autoThumb(link) {
  const l = (link || '').trim();
  const yt = l.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || (/^[\w-]{11}$/.test(l) ? [0, l] : null);
  if (yt) return `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg`;
  if (!/^https?:\/\//i.test(l)) throw new Error('Tempel link lengkap (https://…) dulu.');
  if (/instagram\.com/i.test(l)) throw new Error('Instagram memblokir pengambilan otomatis. Kosongkan thumbnail (situs memakai sampul bergaya Instagram), atau upload screenshot postingannya.');
  let img = '';
  try {
    const r = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(l)}`); const j = await r.json();
    img = j?.data?.image?.url || j?.data?.logo?.url || '';
  } catch {}
  if (!img) throw new Error('Link ini tidak menyediakan gambar pratinjau. Upload thumbnail manual.');
  const blob = await fetchBlob(img);
  return uploadBlob(blob, 'thumb.jpg');
}

// Thumbnail YouTube terbaik: versi vertikal (Shorts) → resolusi penuh → standar
const imgOk = url => new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth > 120); i.onerror = () => res(false); i.src = url; });
async function bestYtThumb(id) {
  for (const f of ['oar2', 'maxresdefault', 'sddefault']) { const u = `https://i.ytimg.com/vi/${id}/${f}.jpg`; if (await imgOk(u)) return u; }
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}
// Thumbnail diambil otomatis dari kontennya saat disimpan (tanpa kolom thumbnail)
async function thumbFromContent(type, media) {
  const m = (media || '').trim(); if (!m) return '';
  if (type === 'image') return m;
  if (type === 'youtube') return bestYtThumb(ytId(m));
  if (type === 'drive') return `https://drive.google.com/thumbnail?id=${encodeURIComponent(m)}&sz=w1600`;
  if (type === 'video') return uploadBlob(await captureFrame(m), 'thumb.jpg');
  if (type === 'link' || type === 'website') {
    const yt = m.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); if (yt) return bestYtThumb(yt[1]);
    if (/instagram\.com/i.test(m)) return ''; // situs memakai sampul bergaya Instagram
    return autoThumb(m);
  }
  return '';
}

function captureFrame(src) {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.crossOrigin = 'anonymous'; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = src;
    const fail = () => reject(new Error('Tidak bisa mengambil gambar dari video ini.'));
    v.onerror = fail;
    v.onloadedmetadata = () => { v.currentTime = Math.min(1.5, Math.max(0.1, (v.duration || 3) / 8)); };
    v.onseeked = () => {
      try {
        const w = Math.min(1280, v.videoWidth || 1280), h = Math.round(w * (v.videoHeight || 720) / (v.videoWidth || 1280));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(v, 0, 0, w, h);
        c.toBlob(b => b ? resolve(b) : fail(), 'image/jpeg', 0.88);
      } catch { fail(); }
    };
  });
}

const MEDIA_INFO = {
  youtube: { label: 'Video YouTube', placeholder: 'Tempel link YouTube atau ID videonya', hint: 'Boleh tempel link lengkap, ID-nya diambil otomatis.' },
  link: { label: 'Link karya (Instagram, TikTok, Vimeo, Facebook, YouTube, dll)', placeholder: 'https://www.instagram.com/reel/…', hint: 'Tempel link apa saja. YouTube, TikTok (link lengkap …/video/angka), dan Vimeo langsung diputar di popup. Instagram hanya bisa diputar kalau file MP4-nya di-upload di bawah; link lain dibuka lewat tombol “Open original post”.' },
  drive: { label: 'File Google Drive', placeholder: 'ID file Google Drive', hint: 'ID ada di link Drive: …/file/d/ID/view' },
  website: { label: 'Alamat website', placeholder: 'https://…', hint: '' },
};

function MediaField({ form, set, typeKey = 'type', mediaKey = 'media', required = true }) {
  const t = form[typeKey];
    if (t === 'video') return <UploadField label="Upload video (MP4 / WebM / MOV)" value={form[mediaKey]} onChange={v => set(mediaKey, v)} accept="video/*" placeholder="Pilih file video dari komputer" wide required={required}/>;
  if (t === 'image') return <UploadField label="Upload gambar" value={form[mediaKey]} onChange={v => set(mediaKey, v)} accept="image/*" placeholder="Pilih gambar dari komputer" wide required={required}/>;
  const info = MEDIA_INFO[t] || MEDIA_INFO.youtube;
  return <label className={`${label} sm:col-span-2`}>{info.label}
    <input className={input} value={form[mediaKey] || ''} required={required} placeholder={info.placeholder} onChange={e => { const v = t === 'youtube' ? ytId(e.target.value) : e.target.value; set(mediaKey, v); }}/>
    {info.hint && <span className="text-xs font-normal text-slate-400">{info.hint}</span>}
  </label>;
}

// Pratinjau thumbnail otomatis (diambil dari kontennya saat disimpan)
const isIg = f => (f.type === 'link' || f.type === 'website') && /instagram\.com/i.test(f.media || '');
function ThumbPreview({ form, set }) {
  const [src, setSrc] = useState(form.image || '');
  useEffect(() => {
    let live = true; const t = form.type, m = (form.media || '').trim();
    if (t === 'youtube' && m.length === 11) bestYtThumb(m).then(u => live && setSrc(u));
    else if (t === 'image' || t === 'drive') thumbFromContent(t, m).then(u => live && setSrc(u)).catch(() => {});
    else setSrc(form.image || '');
    return () => { live = false; };
  }, [form.type, form.media]);
  if (isIg(form)) return <div className="sm:col-span-2">
    <UploadField label="Sampul Instagram (opsional)" value={form.image} onChange={v => set('image', v)} accept="image/*" placeholder="Upload screenshot / cover reel-nya" wide/>
    <span className="mt-1 block text-xs text-slate-400">Instagram tidak mengizinkan sampulnya diambil otomatis. Upload screenshot atau cover reel-nya di sini. Kalau dikosongkan, situs memakai sampul bergaya Instagram.</span>
  </div>;
  return <div className="sm:col-span-2 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3">
    <span className="flex h-16 w-28 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-200">{src ? <img src={src} alt="" className="h-full w-full object-contain"/> : <Film size={18} className="text-slate-400"/>}</span>
    <span className="text-xs text-slate-500"><b className="block text-slate-700">Thumbnail otomatis</b>Diambil langsung dari konten saat Anda menekan Simpan{form.type === 'video' ? ' (dari salah satu frame video)' : ''}. </span>
  </div>;
}

function ItemForm({ table, fields, initial, emptyItem, onDone, extra }) {
  // Pilihan (mis. kategori) yang nilainya tidak ada di daftar → pakai pilihan pertama, supaya yang tersimpan sama dengan yang terlihat
  const [form, setForm] = useState(() => { const f = { ...(initial || emptyItem) }; fields.forEach(fd => { if (fd.type === 'select' && fd.required && fd.options?.length) { const vals = fd.options.map(o => Array.isArray(o) ? o[0] : o); if (!vals.includes(f[fd.key])) f[fd.key] = vals[0]; } }); return f; });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const submit = async e => {
    e.preventDefault();
    setSaving(true); setError('');
    const payload = {}; fields.forEach(f => { payload[f.key] = form[f.key]; }); if (!form.id && extra) Object.assign(payload, extra);
    const thumbF = fields.find(f => f.type === 'thumb');
    if (thumbF && isIg(form) && !form.image && form.play_file) { try { payload[thumbF.key] = await uploadBlob(await captureFrame(form.play_file), 'thumb.jpg'); } catch {} }
    if (thumbF && !isIg(form)) {
      const changed = !initial || initial.type !== form.type || initial.media !== form.media || !form.image;
      if (changed) { try { payload[thumbF.key] = await thumbFromContent(form.type, form.media); } catch { payload[thumbF.key] = form.type === 'image' ? form.media : ''; } }
    }
    const res = form.id ? await supabase.from(table).update(payload).eq('id', form.id) : await supabase.from(table).insert(payload);
    setSaving(false);
    if (res.error) { setError(res.error.message); notify('error', 'Gagal menyimpan', errText(res.error)); }
    else { notify('success', form.id ? 'Berhasil diperbarui' : 'Berhasil ditambahkan', `${TABLE_LABEL[table] || 'Data'} ${form.id ? 'sudah diperbarui.' : 'sudah ditambahkan.'} Perubahan langsung tampil di situs.`); onDone(); }
  };
  return <form onSubmit={submit} className={`${card} mb-5`}>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
      {fields.filter(f => !f.showIf || f.showIf(form)).map(f => f.type === 'media' ? <MediaField key={f.key} form={form} set={set} typeKey={f.typeKey} mediaKey={f.mediaKey} required={f.required !== false}/> : f.type === 'thumb' ? <ThumbPreview key={f.key} form={form} set={set}/> : f.type === 'richtext' ? <RichEditor key={f.key} label={f.label} value={form[f.key]} onChange={v => set(f.key, v)} hint={f.hint} wide={f.wide} placeholder={f.placeholder}/> : f.type === 'model' ? <ModelField key={f.key} label={f.label} value={form[f.key]} onChange={v => set(f.key, v)} hint={f.hint}/> : f.type === 'color' ? <label key={f.key} className={label}>{f.label}<div className="flex items-center gap-3"><input type="color" value={form[f.key] || f.def || '#000000'} onChange={e => set(f.key, e.target.value)} className="h-10 w-16 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"/><code className="text-xs text-slate-500">{form[f.key] || f.def}</code></div>{f.hint && <span className="text-xs font-normal text-slate-400">{f.hint}</span>}</label> : f.type === 'images' ? <MultiImageField key={f.key} label={f.label} value={form[f.key]} onChange={v => set(f.key, v)} hint={f.hint}/> : f.type === 'upload' ? (f.hint ? <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}><UploadField label={f.label} value={form[f.key]} onChange={v => set(f.key, v)} accept={f.accept} wide={f.wide} required={f.required}/><span className="mt-1 block text-xs text-slate-400">{f.hint}</span></div> : <UploadField key={f.key} label={f.label} value={form[f.key]} onChange={v => set(f.key, v)} accept={f.accept} wide={f.wide} required={f.required}/>) : <label key={f.key} className={`${label} ${f.wide ? 'sm:col-span-2' : ''}`}>{f.label}
        {f.type === 'textarea' ? <textarea className={input} rows={f.rows || 2} value={form[f.key] || ''} onChange={e => set(f.key, e.target.value)}/>
        : f.type === 'select' ? <select className={input} value={form[f.key] || ''} onChange={e => set(f.key, e.target.value)} required={f.required}>{f.options.map(o => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>)}</select>
        : <input type={f.type === 'date' ? 'date' : undefined} className={input} value={form[f.key] || ''} onChange={e => set(f.key, e.target.value)} required={f.required}/>}
        {f.hint && <span className="text-xs font-normal text-slate-400">{f.hint}</span>}
      </label>)}
    </div>
    {error && <p className="mb-3 text-sm text-rose-600">{error}</p>}
    <div className="flex gap-3">
      <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 size={15} className="animate-spin"/>}{saving ? 'Menyimpan…' : 'Simpan'}</button>
      <button type="button" className={btnGhost} onClick={onDone}>Batal</button>
    </div>
  </form>;
}

function PengalamanPage() {
  return <div>
    <PageHeader title="Pengalaman Kerja" subtitle="Dipakai di dua tempat: ringkasan di tampilan depan dan modal “View details”."/>
    <div className={`${card} mb-6`}>
      <p className="mb-3 text-sm font-semibold text-slate-800">Kolom mana mengisi bagian mana</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Tampil di depan (section Journey)</p>
          <p className="text-[11px] text-sky-600 font-semibold">Periode</p>
          <p className="text-sm font-bold text-slate-900">Posisi</p>
          <p className="text-xs text-slate-600">Perusahaan / tempat</p>
          <p className="mt-1 text-xs text-slate-500">Ringkasan singkat (paragraf pertama di Deskripsi)</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Modal “View details”</p>
          <p className="text-[11px] text-sky-600 font-semibold">Periode</p>
          <p className="text-sm font-bold text-slate-900">Posisi</p>
          <p className="text-xs text-sky-700 font-semibold">Perusahaan / tempat</p>
          <ul className="mt-1 list-disc pl-4 text-xs text-slate-500"><li>Poin pekerjaan (daftar di Deskripsi)</li><li>Bisa juga daftar angka 1. 2. 3.</li></ul>
        </div>
      </div>
      <p className="mt-4 text-xs text-slate-500">Urutan tampil mengikuti kolom urutan di database (sort_order). Di depan hanya tampil beberapa pengalaman teratas (jumlahnya diatur di menu “Teks Situs”); semuanya ada di “View details”. Perubahan langsung terlihat setelah halaman situs di-refresh.</p>
    </div>
    <ListCRUD table="experience" title="Pengalaman"
      fields={[
        { key: 'date_label', label: 'Periode (depan + modal)', required: true, hint: 'Contoh: 2023 – 2025   atau   2026 · PRESENT' },
        { key: 'title', label: 'Posisi / jabatan (depan + modal)', required: true, hint: 'Contoh: VFX Artist' },
        { key: 'place', label: 'Perusahaan / tempat (depan + modal)', hint: 'Contoh: Dalang Digital Studio' },
        { key: 'description', label: 'Deskripsi (ringkasan di depan + isi lengkap di modal)', type: 'richtext', wide: true, hint: 'Paragraf pertama (atau poin pertama) menjadi ringkasan di depan. Semua isi, termasuk daftar poin dan angka, tampil di modal View details.' },
      ]}
      emptyItem={{ date_label: '', title: '', place: '', description: '<p>Ringkasan singkat satu kalimat.</p><ul><li>Poin pekerjaan pertama</li><li>Poin pekerjaan kedua</li></ul>' }}
      renderSummary={e => `${e.title} — ${e.place || ''}`}
      renderMeta={e => e.date_label}/>
  </div>;
}

const TOOLKIT_SQL = `-- Jalankan sekali di Supabase → SQL Editor. Membuat tabel Toolkit & Process agar bisa diedit dari admin.
create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon_url text not null,
  sort_order int not null default 0,
  created_at timestamptz default now()
);
create table if not exists public.process_steps (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  tags text,
  sort_order int not null default 0,
  created_at timestamptz default now()
);

alter table public.tools enable row level security;
alter table public.process_steps enable row level security;

drop policy if exists "public read tools" on public.tools;
drop policy if exists "admin write tools" on public.tools;
create policy "public read tools" on public.tools for select using (true);
create policy "admin write tools" on public.tools for all to authenticated using (true) with check (true);

drop policy if exists "public read process_steps" on public.process_steps;
drop policy if exists "admin write process_steps" on public.process_steps;
create policy "public read process_steps" on public.process_steps for select using (true);
create policy "admin write process_steps" on public.process_steps for all to authenticated using (true) with check (true);
`;

const DEVICES_SQL = `-- Jalankan sekali di Supabase → SQL Editor. Tabel perangkat (foto, nama, spesifikasi) untuk section Toolkit.
create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text not null default '',
  specs text not null default '',
  sort_order int not null default 0,
  created_at timestamptz default now()
);

alter table public.devices enable row level security;

drop policy if exists "public read devices" on public.devices;
drop policy if exists "admin write devices" on public.devices;
create policy "public read devices" on public.devices for select using (true);
create policy "admin write devices" on public.devices for all to authenticated using (true) with check (true);
`;

function ToolkitPage() {
  return <div>
    <PageHeader title="Toolkit" subtitle="Section “The tools behind the work”: ikon aplikasi, lalu daftar perangkat (foto, nama, dan spesifikasi) di bawahnya."/>
    <ListCRUD table="tools" title="Aplikasi / tools" reorder seed={DEFAULT_TOOLS} setupSql={TOOLKIT_SQL}
      fields={[
        { key: 'name', label: 'Nama tool', required: true, hint: 'Muncul saat ikon di-hover. Contoh: DaVinci Resolve' },
        { key: 'icon_url', label: 'Ikon (PNG/SVG, rasio kotak)', type: 'upload', required: true, wide: true },
      ]}
      emptyItem={{ name: '', icon_url: '' }}
      renderThumb={t => <img src={t.icon_url} alt="" className="h-11 w-11 flex-shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-contain p-1"/>}
      renderSummary={t => t.name}
      renderMeta={() => 'Gunakan tombol ↑ ↓ untuk mengatur urutan'}/>
    <div className="mt-10"/>
    <ListCRUD table="devices" title="Perangkat / device" reorder setupSql={DEVICES_SQL}
      fields={[
        { key: 'name', label: 'Nama perangkat', required: true, hint: 'Contoh: PC Editing, MacBook Pro 14", iPhone 15 Pro' },
        { key: 'view3d', label: 'Cara tampil di situs', type: 'select', options: [['', 'Foto (miring saat disentuh)'], ['laptop', 'Laptop 3D asli (bisa diputar & dibuka-tutup)'], ['macbook', 'MacBook Pro 3D'], ['iphone', 'iPhone 3D']], wide: true, hint: 'Pilih “Laptop 3D asli” untuk model 3D laptop sungguhan: pengunjung bisa memutar ke segala sisi dan membuka atau menutup layarnya. Cocok untuk laptop. Untuk perangkat lain (PC, HP, kamera), pakai foto atau upload model .glb.' },
        { key: 'screen_url', label: 'Gambar di layar laptop 3D', type: 'upload', wide: true, showIf: f => ['laptop', 'macbook', 'iphone'].includes(f.view3d), hint: 'Gambar yang tampil di layar laptop 3D (wallpaper, tampilan Premiere, dan sebagainya). Rasio 16:9 paling pas. Kosong = layar biru bawaan dengan nama perangkat.' },
        { key: 'body_color', label: 'Warna bodi perangkat', type: 'color', def: '#2b2f38', showIf: f => ['laptop', 'macbook', 'iphone'].includes(f.view3d), hint: 'Sesuaikan dengan warna perangkat Anda. MacBook: Space Gray #7d7e83, Silver #d9dadc. iPhone 16 Pro: Natural #bdb5a9, Desert #c4a88a, White #e6e4df, Black #3c3c3e.' },
        { key: 'glow_color', label: 'Warna lampu keyboard & logo', type: 'color', def: '#19e3ff', showIf: f => f.view3d === 'laptop', hint: 'Warna cahaya di bawah tuts dan logo di punggung layar.' },
        { key: 'image_url', label: 'Foto perangkat', type: 'upload', wide: true, hint: 'Foto landscape atau kotak, latar bersih lebih bagus.' },
        { key: 'extra_images', label: 'Foto sudut lain (opsional) — untuk diputar 3D', type: 'images', hint: 'Tambahkan foto dari sudut berbeda: depan, samping kiri, samping kanan, belakang, laptop terbuka dan tertutup, dan seterusnya. Urutkan dari kiri ke kanan mengikuti arah putar. Di situs, pengunjung menyeret perangkat untuk memutarnya melewati foto-foto ini, sehingga laptop terlihat dari semua sisi. Foto utama di atas tampil pertama.' },
        { key: 'model_url', label: 'Model 3D (opsional, file .glb)', type: 'model', hint: 'Kalau diisi, pengunjung bisa memutar, memiringkan, dan zoom perangkat ini secara 3D. Foto di atas dipakai sebagai gambar sementara saat model dimuat. Cari model di Sketchfab (unduh format GLB) atau buat dari foto; ukuran sebaiknya di bawah 20 MB.' },
        { key: 'specs', label: 'Spesifikasi', type: 'richtext', wide: true, placeholder: 'Klik tombol • Poin lalu tulis satu spesifikasi per poin…', hint: 'Gunakan tombol • Poin untuk daftar, B untuk menebalkan label (mis. CPU:). Contoh isi sudah disiapkan, tinggal ganti tulisannya.' },
      ]}
      emptyItem={{ name: '', image_url: '', model_url: '', extra_images: '', view3d: '', screen_url: '', body_color: '#2b2f38', glow_color: '#19e3ff', specs: '<ul><li><b>CPU:</b> Ryzen 7 5800X</li><li><b>RAM:</b> 32 GB</li><li><b>GPU:</b> RTX 3060 12 GB</li><li><b>Layar:</b> 27 inci 4K</li></ul>' }}
      renderThumb={d => (d.model_url || d.view3d || d.extra_images) ? <span className="flex h-12 w-16 flex-shrink-0 items-center justify-center rounded-lg bg-brand/10 text-[10px] font-extrabold tracking-wide text-brand">3D</span> : d.image_url ? <img src={d.image_url} alt="" className="h-12 w-16 flex-shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover"/> : <span className="h-12 w-16 flex-shrink-0 rounded-lg border border-dashed border-slate-300 bg-slate-50"/>}
      renderSummary={d => d.name}
      renderMeta={d => { const t = (d.specs || '').replace(/<\/(li|p|div)>/gi, ' · ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/( · )+$/, '').trim(); return t ? t.slice(0, 110) : 'Belum ada spesifikasi'; }}/>
    <p className="mt-4 text-xs text-slate-500">Skill tags (Video Editing, Color Grading, dan seterusnya) tidak lagi tampil di section ini. Skill tags masih dipakai di hero dan kartu Journey, dan diedit di menu “Pendidikan & Skill”.</p>
  </div>;
}

const CLIENTS_SQL = `-- Jalankan sekali di Supabase → SQL Editor. Membuat tabel logo brand/klien agar bisa diedit dari admin.
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text not null,
  dark_chip text not null default '',
  sort_order int not null default 0,
  created_at timestamptz default now()
);

alter table public.clients enable row level security;

drop policy if exists "public read clients" on public.clients;
drop policy if exists "admin write clients" on public.clients;
create policy "public read clients" on public.clients for select using (true);
create policy "admin write clients" on public.clients for all to authenticated using (true) with check (true);
`;

function BrandPage() {
  return <div>
    <PageHeader title="Brands / Klien" subtitle="Section “Brands I’ve worked with”. Jumlah di label (mis. “5 brands”) dihitung otomatis dari daftar ini."/>
    <ListCRUD table="clients" title="Brand" reorder seed={DEFAULT_CLIENTS} setupSql={CLIENTS_SQL}
      fields={[
        { key: 'name', label: 'Nama brand', required: true, hint: 'Dipakai sebagai teks alternatif dan tooltip logo.' },
        { key: 'dark_chip', label: 'Logo transparan (tanpa kotak warna)?', type: 'select', options: [['', 'Tidak, logo punya kotak/latar sendiri'], ['light', 'Ya, beri latar terang di mode gelap']], hint: 'Pilih “Ya” untuk logo PNG transparan berwarna gelap agar tetap terbaca di mode gelap.' },
        { key: 'link_url', label: 'Link tujuan saat logo diklik (opsional)', wide: true, hint: 'Boleh link apa saja: Instagram, YouTube, Google Drive, website, atau email (mailto:). Kosongkan kalau logo tidak perlu bisa diklik.' },
        { key: 'logo_url', label: 'Logo (PNG/SVG, tinggi seragam lebih bagus)', type: 'upload', required: true, wide: true },
      ]}
      emptyItem={{ name: '', logo_url: '', dark_chip: '', link_url: '' }}
      renderThumb={b => <img src={b.logo_url} alt="" className="h-11 w-20 flex-shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-contain p-1"/>}
      renderSummary={b => b.name}
      renderMeta={b => b.link_url ? `Link: ${b.link_url}` : 'Tanpa link · gunakan tombol ↑ ↓ untuk mengatur urutan'}/>
  </div>;
}

const IMPACTS_SQL = `-- Jalankan sekali di Supabase → SQL Editor (aman dijalankan ulang). Tabel untuk section Impact.
create table if not exists public.impacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  handle text not null default '',
  logo_url text not null default '',
  link_url text not null default '',
  role text not null default '',
  period text not null default '',
  metrics text not null default '',
  description text not null default '',
  sort_order int not null default 0,
  created_at timestamptz default now()
);
alter table public.impacts add column if not exists platform text not null default 'instagram';
alter table public.impacts add column if not exists viral_links text not null default '';

alter table public.impacts enable row level security;
drop policy if exists "public read impacts" on public.impacts;
drop policy if exists "admin write impacts" on public.impacts;
create policy "public read impacts" on public.impacts for select using (true);
create policy "admin write impacts" on public.impacts for all to authenticated using (true) with check (true);

-- Privat: token akses dan data mentah. Sengaja TANPA policy, jadi hanya server situs yang bisa membacanya.
create table if not exists public.impact_private (
  impact_id uuid primary key references public.impacts(id) on delete cascade,
  account text not null default '',
  token text,
  expires_at timestamptz,
  synced_at timestamptz not null default 'epoch',
  status text not null default 'disconnected',
  data jsonb not null default '{}'
);
create table if not exists public.impact_daily (
  impact_id uuid not null references public.impacts(id) on delete cascade,
  day date not null,
  followers bigint,
  total_views bigint,
  views bigint,
  interactions bigint,
  primary key (impact_id, day)
);
alter table public.impact_private enable row level security;
alter table public.impact_daily enable row level security;
revoke all on public.impact_private, public.impact_daily from anon, authenticated;
grant all on public.impact_private, public.impact_daily to service_role;
`;

const IMPACT_STATUS = {
  ok: ['Terhubung', 'text-emerald-600'], disconnected: ['Belum terhubung', 'text-slate-500'], expired: ['Token habis, tempel yang baru', 'text-rose-600'],
  setup: ['Kunci server belum lengkap di Vercel', 'text-amber-600'], error: ['Gagal mengambil data', 'text-rose-600'],
  paused: ['Dijeda 24 jam demi keamanan akun (Meta memberi tanda batas). Data lama tetap tampil.', 'text-amber-600'],
};
function ImpactStatus({ account, stamp }) {
  const [st, setSt] = useState(null);
  useEffect(() => { if (account.platform !== 'tiktok') fetch(`/api/impact?id=${account.id}`).then(r => r.json()).then(j => setSt(j.status || 'error')).catch(() => setSt('error')); }, [account.id, account.platform, account.handle, stamp]);
  const [text, color] = account.platform === 'tiktok' ? ['Data otomatis TikTok belum tersedia. Profil dan konten viralnya tetap tampil.', 'text-slate-500'] : st ? IMPACT_STATUS[st] || IMPACT_STATUS.error : ['Mengecek…', 'text-slate-400'];
  return <div className="flex flex-wrap items-center justify-between gap-2 py-2"><p className="text-sm font-semibold text-slate-900">{account.name}</p><p className={`text-xs font-semibold ${color}`}>{text}</p></div>;
}
// Satu token untuk semua akun Instagram. Token hanya dikirim ke server dan tidak pernah bisa dibaca lagi dari sini.
function ImpactToken({ accounts, onDone }) {
  const [info, setInfo] = useState(null);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const call = async (url, opt = {}) => {
    const { data } = await supabase.auth.getSession();
    const r = await fetch(url, { ...opt, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token || ''}` } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || IMPACT_STATUS[j.status]?.[0] || 'Coba lagi.');
    return j;
  };
  useEffect(() => { call('/api/impact?token=1').then(setInfo).catch(e => setInfo({ error: e.message })); }, []);
  const connect = async e => {
    e.preventDefault(); setBusy(true);
    try {
      const j = await call('/api/impact', { method: 'POST', body: JSON.stringify({ id: accounts[0].id, token }) });
      if (j.status !== 'ok') throw new Error(IMPACT_STATUS[j.status]?.[0] || 'Coba lagi.');
      setToken(''); setInfo({ connected: true, expires_at: j.expires_at }); onDone(); notify('success', 'Instagram terhubung', 'Data sudah mulai direkap dan tampil di situs.');
    } catch (err) { notify('error', 'Gagal menghubungkan', err.message); }
    setBusy(false);
  };
  const left = info?.expires_at ? Math.floor((new Date(info.expires_at) - Date.now()) / 864e5) : null;
  const [text, color] = !info ? ['Mengecek…', 'text-slate-400'] : info.error ? [info.error, 'text-rose-600'] : !info.connected ? ['Belum ada token', 'text-slate-500']
    : left == null ? ['Aktif', 'text-emerald-600'] : left < 0 ? ['Token habis, tempel yang baru', 'text-rose-600'] : [`Aktif sampai ${new Date(info.expires_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}${left <= 10 ? ' · segera ganti' : ''}`, left <= 10 ? 'text-amber-600' : 'text-emerald-600'];
  return <div className={card}>
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-slate-900">Token Instagram</p><p className={`text-xs font-semibold ${color}`}>{text}</p></div>
    <p className="mt-1 text-xs text-slate-500">Cukup satu token untuk semua akun Instagram. Ambil di Graph API Explorer, klik “Extend Access Token”, lalu tempel di sini.</p>
    <form onSubmit={connect} className="mt-3 flex flex-col gap-3 sm:flex-row">
      <input type="password" autoComplete="off" className={input} value={token} onChange={e => setToken(e.target.value)} placeholder={info?.connected ? 'Tempel token baru untuk mengganti' : 'Tempel token'} aria-label="Token Instagram" required/>
      <button type="submit" disabled={busy} className={btnPrimary}>{busy && <Loader2 size={15} className="animate-spin"/>}{busy ? 'Menghubungkan…' : 'Hubungkan'}</button>
    </form>
  </div>;
}
function ImpactPage() {
  const [ready, setReady] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [stamp, setStamp] = useState(0);
  const load = () => supabase.from('impacts').select('id,name,handle,platform').order('sort_order', { ascending: true }).then(({ data, error }) => { setReady(!error); setAccounts(data || []); });
  useEffect(() => { load(); }, []);
  return <div>
    <PageHeader title="Impact" subtitle="Section di bawah Clients. Views, followers, engagement rate, dan foto profil diambil otomatis dari akunnya."/>
    {ready === false && <div className={`${card} mb-5 border-amber-300 bg-amber-50`}>
      <p className="mb-2 text-sm font-semibold text-amber-900">Database perlu diperbarui sekali</p>
      <p className="mb-3 text-xs text-amber-800">Buka Supabase → SQL Editor, tempel kode ini, lalu klik Run. Data akun yang sudah ada tidak hilang.</p>
      <pre className="max-h-56 overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-100 whitespace-pre-wrap">{IMPACTS_SQL}</pre>
      <div className="mt-3 flex gap-2"><button className={btnPrimary} onClick={() => { try { navigator.clipboard.writeText(IMPACTS_SQL); } catch {} }}>Salin SQL</button><button className={btnGhost} onClick={load}>Saya sudah menjalankannya, muat ulang</button></div>
    </div>}
    {ready && <>
      <ListCRUD table="impacts" title="Akun" reorder setupSql={IMPACTS_SQL} onChanged={load}
        fields={[
          { key: 'name', label: 'Nama akun', required: true, hint: 'Contoh: RUBIQA' },
          { key: 'handle', label: 'Username', required: true, hint: 'Contoh: @namaakun' },
          { key: 'platform', label: 'Aplikasi', type: 'select', required: true, options: [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube']] },
          { key: 'role', label: 'Peran kamu', hint: 'Contoh: Content Creator' },
          { key: 'metrics', label: 'Followers saat mulai', hint: 'Angka saja, contoh: 2137. Dipakai untuk menghitung pertumbuhan di 2Y dan All.' },
          { key: 'period', label: 'Tanggal mulai', type: 'date', hint: 'Tanggal saat jumlah followers itu tercatat.' },
          { key: 'link_url', label: 'Link akun', wide: true },
          { key: 'viral_links', label: 'Link konten paling viral (satu per baris)', type: 'textarea', rows: 4, wide: true, hint: 'Tampil di slide “Top content”, maksimal 12 link. Urutannya mengikuti urutan di sini.' },
        ]}
        emptyItem={{ name: '', handle: '', platform: 'instagram', role: '', metrics: '', period: '', link_url: '', viral_links: '' }}
        renderSummary={a => a.name}
        renderMeta={a => [a.handle, { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' }[a.platform], a.role].filter(Boolean).join(' · ')}/>
      {accounts.length > 0 && <>
        <h3 className="mb-3 mt-8 text-xs font-bold uppercase tracking-wide text-slate-400">Sambungan data otomatis</h3>
        <div className="flex flex-col gap-3">
          {accounts.some(a => a.platform === 'instagram') && <ImpactToken accounts={accounts.filter(a => a.platform === 'instagram')} onDone={() => setStamp(n => n + 1)}/>}
          <div className={`${card} divide-y divide-slate-100`}>{accounts.map(a => <ImpactStatus key={a.id} account={a} stamp={stamp}/>)}</div>
        </div>
      </>}
    </>}
  </div>;
}

function ProsesPage() {
  return <div>
    <PageHeader title="Process" subtitle="Section “From idea to final frame”. Nomor langkah otomatis mengikuti urutan."/>
    <ListCRUD table="process_steps" title="Langkah proses" reorder seed={DEFAULT_STEPS} setupSql={TOOLKIT_SQL}
      fields={[
        { key: 'title', label: 'Judul langkah', required: true, hint: 'Contoh: Idea, Plan, Craft' },
        { key: 'tags', label: 'Label kecil (pisah pakai koma)', hint: 'Contoh: Brief, References' },
        { key: 'description', label: 'Penjelasan', type: 'textarea', rows: 3, required: true, wide: true },
      ]}
      emptyItem={{ title: '', tags: '', description: '' }}
      renderSummary={(st) => st.title}
      renderMeta={st => `${st.tags || 'tanpa label'} · ${(st.description || '').slice(0, 70)}${(st.description || '').length > 70 ? '…' : ''}`}/>
    <p className="mt-4 text-xs text-slate-500">Ikon dan warna tiap langkah diatur otomatis sesuai urutan. Disarankan 3–6 langkah supaya tab tetap rapi.</p>
  </div>;
}

const DEFAULT_ACHIEVEMENTS = [
  { year: '2025', title: '1st Place', event: 'Indramayu Film Festival' },
  { year: '2024', title: 'Best Competency Exam', event: 'Animation Program' },
  { year: '2023', title: 'Best Short Film', event: 'Golkar Party' },
  { year: '2022', title: '1st Place, Short Film', event: 'Hero Theme' },
  { year: '2021', title: '1st Place, Short Film', event: 'Hero Theme' },
  { year: '2020', title: 'Best Creative Video', event: 'Creative Video Competition' },
];
function AchievementsPage() {
  return <div>
    <PageHeader title="Achievements" subtitle="Bagian bawah kartu “Education & achievements” di section Journey. Geser baris untuk mengurutkan; semua item tampil di “View details”."/>
    <ListCRUD table="awards" title="Achievement" reorder seed={DEFAULT_ACHIEVEMENTS}
      fields={[{ key: 'title', label: 'Judul (mis. 1st Place)', required: true }, { key: 'year', label: 'Tahun' }, { key: 'event', label: 'Event / kompetisi', wide: true }]}
      emptyItem={{ year: '', title: '', event: '' }}
      renderSummary={a => a.title}
      renderMeta={a => [a.event, a.year].filter(Boolean).join(' · ')}/>
  </div>;
}

function AwardsPage() {
  return <div>
    <PageHeader title="Awards & Sertifikat"/>
    <ListCRUD table="awards" title="Awards"
      fields={[{ key: 'year', label: 'Tahun', required: true }, { key: 'title', label: 'Judul Award', required: true }, { key: 'event', label: 'Nama Event/Kompetisi' }]}
      emptyItem={{ year: '', title: '', event: '' }}
      renderSummary={a => `${a.title} — ${a.event || ''}`}
      renderMeta={a => a.year}/>
    <hr className="my-8 border-slate-200"/>
    <ListCRUD table="certificates" title="Sertifikat"
      fields={[{ key: 'title', label: 'Judul Sertifikat', required: true }, { key: 'year', label: 'Tahun' }, { key: 'image', label: 'Gambar Sertifikat', type: 'upload', required: true, wide: true }]}
      emptyItem={{ title: '', year: '', image: '' }}
      renderSummary={c => c.title}
      renderMeta={c => c.year}/>
  </div>;
}

const FEATURED_SQL = `-- Karya unggulan: karya bertanda bintang di admin tampil pertama di "Selected work".
alter table public.projects add column if not exists featured boolean not null default false;
`;
const PLAY_SQL = `-- File video sendiri untuk karya dari link (mis. Instagram), agar bisa diputar langsung di situs.
alter table public.projects add column if not exists play_file text not null default '';`;
const PROCESS_SQL = `-- Video proses (behind the scenes) per karya, tampil di tab "Process".
alter table public.projects add column if not exists process_type text not null default '';
alter table public.projects add column if not exists process_media text not null default '';
alter table public.projects add column if not exists process_note text not null default '';
`;

const TEXTS_SQL = `-- Kolom teks situs (judul section, label tombol, kartu statistik) yang diedit lewat admin → menu "Teks Situs".
alter table public.site_settings add column if not exists texts jsonb not null default '{}'::jsonb;
`;

function TeksPage() {
  const { settings, loading, save } = useSiteSettings();
  const [f, setF] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (settings) setF({ ...DEFAULT_TEXTS, ...Object.fromEntries(Object.entries(settings.texts || {}).filter(([, v]) => typeof v === 'string' && v.trim())) }); }, [settings]);
  if (loading) return <p className="text-slate-500">Memuat…</p>;
  const missingColumn = settings && !('texts' in settings);
  const set = (k, v) => { setF(c => ({ ...c, [k]: v })); setSaved(false); };
  const onSave = async () => {
    setSaving(true); setError(''); setSaved(false);
    const { error } = await save({ texts: f });
    setSaving(false);
    if (error) setError(error.message); else setSaved(true);
  };
  const reset = () => { setF({ ...DEFAULT_TEXTS }); setSaved(false); };
  return <div>
    <PageHeader title="Teks Situs" subtitle="Judul tiap section, label tombol, dan 4 kartu statistik. Urutan grup sama dengan urutan di situs."/>
    {missingColumn && <div className={`${card} mb-5 border-amber-300 bg-amber-50`}>
      <p className="mb-1 text-sm font-semibold text-amber-900">Kolom “texts” belum ada di database</p>
      <p className="mb-3 text-xs text-amber-800">Jalankan <code>npm run db:migrate</code> di terminal, atau tempel SQL ini di Supabase → SQL Editor lalu Run. Setelah itu muat ulang halaman ini.</p>
      <pre className="overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-100 whitespace-pre-wrap">{TEXTS_SQL}</pre>
    </div>}
    {TEXT_GROUPS.map(g => <div key={g.title} className="mb-5">
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">{g.title}</h3>
      {g.note && <p className="mb-2 text-xs text-slate-500">{g.note}</p>}
      <div className={`${card} grid grid-cols-1 gap-4 sm:grid-cols-2`}>
        {g.keys.map(([k, lbl]) => <label key={k} className={label}>{lbl}<input className={input} value={f[k] ?? ''} onChange={e => set(k, e.target.value)} placeholder={DEFAULT_TEXTS[k]}/></label>)}
      </div>
    </div>)}
    <div className="flex flex-wrap items-center gap-3"><SaveBar saving={saving} saved={saved} error={error} onSave={onSave}/><button type="button" className={btnGhost} onClick={reset}>Kembalikan semua ke teks bawaan</button></div>
  </div>;
}

function KontakPage() {
  const { settings, loading, save } = useSiteSettings();
  const [f, setF] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  // Nilai lama di database (yang sudah tidak dipakai situs) diganti nilai terbaru agar form = tampilan situs. Tinggal klik Simpan.
  const CONTACT_NOW = { contact_instagram_handle: '@ceritazizi', contact_instagram_url: 'https://www.instagram.com/ceritazizi/', contact_whatsapp: '6285726073213', contact_phone_display: '+62 857-2607-3213', contact_location: 'Yogyakarta, Indonesia' };
  const CONTACT_OLD = { contact_instagram_handle: '@dododididaw', contact_instagram_url: 'https://www.instagram.com/dododididaw/', contact_whatsapp: '6287786923444', contact_phone_display: '+62 877-8692-3444' };
  const [stale, setStale] = useState(false);
  useEffect(() => {
    if (!settings) return;
    const o = { ...settings }; let changed = false;
    Object.keys(CONTACT_NOW).forEach(k => {
      const old = !o[k] || o[k] === CONTACT_OLD[k] || (k === 'contact_location' && /^indramayu/i.test(o[k]));
      if (old) { o[k] = CONTACT_NOW[k]; changed = true; }
    });
    setF(o); setStale(changed);
  }, [settings]);
  const set = (k, v) => { setF(c => ({ ...c, [k]: v })); setSaved(false); };
  const KEYS = ['contact_email', 'contact_instagram_handle', 'contact_instagram_url', 'contact_whatsapp', 'contact_phone_display', 'contact_location'];
  const onSave = async () => {
    setSaving(true); setError(''); setSaved(false);
    const payload = {}; KEYS.forEach(k => { payload[k] = (f[k] || '').trim(); });
    payload.contact_whatsapp = payload.contact_whatsapp.replace(/[^0-9]/g, '');
    const { error } = await save(payload);
    setSaving(false);
    if (error) setError(error.message); else setSaved(true);
  };
  const wa = (f?.contact_whatsapp || '').replace(/[^0-9]/g, '');
  return <div>
    <PageHeader title="Kontak" subtitle="Dipakai di kartu “Let’s work together” dan tombol kontak di situs."/>
    {stale && !saved && <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"><b>Data di database masih versi lama.</b> Situs sudah menampilkan data terbaru (kolom di bawah sudah diisi sama dengan situs). Klik <b>Simpan Perubahan</b> sekali agar database ikut diperbarui.</div>}
    {loading || !f ? <p className="text-slate-500">Memuat…</p> : <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className={`${card} lg:col-span-3 grid grid-cols-1 gap-5 sm:grid-cols-2 content-start`}>
          <label className={`${label} sm:col-span-2`}>Email<input type="email" className={input} value={f.contact_email || ''} onChange={e => set('contact_email', e.target.value)} placeholder="nama@email.com"/><span className="text-xs font-normal text-slate-400">Tujuan tombol “Send an email” dan baris Email.</span></label>
          <label className={label}>Instagram (tampilan)<input className={input} value={f.contact_instagram_handle || ''} onChange={e => set('contact_instagram_handle', e.target.value)} placeholder="@username"/></label>
          <label className={label}>Instagram (link)<input className={input} value={f.contact_instagram_url || ''} onChange={e => set('contact_instagram_url', e.target.value)} placeholder="https://www.instagram.com/username/"/></label>
          <label className={label}>Nomor WhatsApp<input className={input} value={f.contact_whatsapp || ''} onChange={e => set('contact_whatsapp', e.target.value)} placeholder="6281234567890"/><span className="text-xs font-normal text-slate-400">Hanya angka, diawali kode negara (62). Tujuan tombol “Start a conversation”.</span></label>
          <label className={label}>Nomor telepon (tampilan)<input className={input} value={f.contact_phone_display || ''} onChange={e => set('contact_phone_display', e.target.value)} placeholder="+62 812-3456-7890"/></label>
          <label className={`${label} sm:col-span-2`}>Lokasi<input className={input} value={f.contact_location || ''} onChange={e => set('contact_location', e.target.value)} placeholder="Yogyakarta, Indonesia"/></label>
        </div>
        <div className={`${card} lg:col-span-2 self-start`}>
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Tampil di situs</p>
          <div className="rounded-xl bg-slate-50 p-4 text-sm">
            <p className="font-semibold text-slate-800">Let’s work together.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={wa ? `https://wa.me/${wa}` : undefined} target="_blank" rel="noopener noreferrer" className="rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white">Start a conversation</a>
              <a href={f.contact_email ? `mailto:${f.contact_email}` : undefined} className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700">Send an email</a>
            </div>
            <ul className="mt-4 space-y-1 text-xs text-slate-600">
              <li>Email: {f.contact_email || '—'}</li><li>Instagram: {f.contact_instagram_handle || '—'}</li>
              <li>Phone / WhatsApp: {f.contact_phone_display || '—'}</li><li>Based in: {f.contact_location || '—'}</li>
            </ul>
          </div>
          <p className="mt-3 text-xs text-slate-400">Klik dua tombol di atas untuk menguji tujuannya.</p>
        </div>
      </div>
      <SaveBar saving={saving} saved={saved} error={error} onSave={onSave}/>
    </>}
  </div>;
}

function StatCard({ icon: Icon, label: statLabel, value, tone }) {
  const tones = {
    blue: 'bg-blue-600 text-white',
    green: 'bg-emerald-500 text-white',
    white: 'bg-white text-slate-800 border border-slate-200',
  };
  const subtle = tone === 'white' ? 'text-slate-400' : 'text-white/70';
  return <div className={`rounded-2xl p-5 shadow-sm ${tones[tone]}`}>
    <div className="flex items-center justify-between mb-6">
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone === 'white' ? 'bg-slate-100' : 'bg-white/15'}`}><Icon size={17}/></span>
    </div>
    <p className={`text-xs font-medium ${subtle}`}>{statLabel}</p>
    <p className="mt-1 text-2xl font-bold">{value}</p>
  </div>;
}

function CategoryManager({ onChange }) {
  const [confirmNode, ask] = useConfirm();
  const [categories, setCategories] = useState([]);
  const [counts, setCounts] = useState({});
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const load = async () => {
    const { data } = await supabase.from('categories').select('*').order('sort_order', { ascending: true });
    const list = data || [];
    setCategories(list);
    onChange && onChange(list.map(c => c.name));
    const { data: projects } = await supabase.from('projects').select('category');
    const c = {};
    (projects || []).forEach(p => { c[p.category] = (c[p.category] || 0) + 1; });
    setCounts(c);
  };
  useEffect(() => { load(); }, []);
  const add = async e => {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true); setError('');
    const { error } = await supabase.from('categories').insert({ name: name.trim(), sort_order: categories.length });
    setAdding(false);
    if (error) { setError(error.message); notify('error', 'Gagal menambah kategori', errText(error)); } else { setName(''); notify('success', 'Kategori ditambahkan', `“${name.trim()}” sekarang bisa dipilih di Karya.`); load(); }
  };
  const remove = async cat => {
    const yes = await ask({ title: `Hapus kategori “${cat.name}”?`, message: 'Karya yang sudah memakai kategori ini TIDAK ikut terhapus. Hanya kategorinya yang dihapus dari daftar pilihan.' });
    if (!yes) return;
    const { data, error } = await supabase.from('categories').delete().eq('id', cat.id).select('id');
    if (error || !data || !data.length) { notify('error', 'Tidak bisa dihapus', error ? errText(error) : 'Database menolak penghapusan (izin hapus belum ada). Jalankan “npm run db:migrate”, lalu coba lagi.'); return; }
    notify('success', 'Kategori dihapus', `“${cat.name}” sudah dihapus dari daftar pilihan.`);
    load();
  };
  return <div className={`${card} mb-6`}>
    {confirmNode}
    <h3 className="mb-3 text-sm font-bold text-slate-800">Kelola Kategori</h3>
    <div className="mb-4 flex flex-wrap gap-2">
      {categories.map(c => <span key={c.id} className="inline-flex items-center gap-2 rounded-full bg-slate-100 pl-3 pr-1.5 py-1 text-xs font-medium text-slate-600">
        {c.name}<span className="text-slate-400">({counts[c.name] || 0})</span>
        <button onClick={() => remove(c)} className="flex h-4 w-4 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-rose-600"><X size={11}/></button>
      </span>)}
      {categories.length === 0 && <p className="text-xs text-slate-400">Belum ada kategori.</p>}
    </div>
    <form onSubmit={add} className="flex gap-2">
      <input className={input} value={name} onChange={e => setName(e.target.value)} placeholder="Nama kategori baru, mis. Wedding"/>
      <button type="submit" disabled={adding} className={btnPrimary}>{adding ? <Loader2 size={14} className="animate-spin"/> : <Plus size={14}/>}Tambah</button>
    </form>
    {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
  </div>;
}

function KaryaPage() {
  const [total, setTotal] = useState(null);
  const [categoryNames, setCategoryNames] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [hasProcess, setHasProcess] = useState(null);
  const [hasPlay, setHasPlay] = useState(null);
  useEffect(() => { supabase.from('projects').select('play_file').limit(1).then(({ error }) => setHasPlay(!error)); }, []);
  useEffect(() => {
    supabase.from('projects').select('id', { count: 'exact', head: true }).then(({ count }) => setTotal(count));
  }, [refreshKey]);
  const [hasFeatured, setHasFeatured] = useState(null);
  useEffect(() => { supabase.from('projects').select('process_media').limit(1).then(({ error }) => setHasProcess(!error)); }, []);
  useEffect(() => { supabase.from('projects').select('featured').limit(1).then(({ error }) => setHasFeatured(!error)); }, []);
  return <div>
    <PageHeader title="Karya" subtitle="Semua karya di section Work. Beri ★ pada karya yang ingin tampil pertama di “Selected work”."/>
    {total !== null && <div className="mb-6"><StatCard icon={Film} label="Total Karya" value={total} tone="blue"/></div>}
    <CategoryManager onChange={setCategoryNames}/>
    {hasPlay === false && <div className={`${card} mb-5 border-amber-300 bg-amber-50`}>
      <p className="mb-1 text-sm font-semibold text-amber-900">Kolom “Video untuk diputar di situs” belum ada di database</p>
      <p className="mb-3 text-xs text-amber-800">Agar karya dari link Instagram bisa diputar langsung di situs (dengan file video Anda sendiri), buka Supabase → SQL Editor, tempel SQL di bawah, klik Run, lalu muat ulang halaman ini. Cukup sekali.</p>
      <pre className="overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-100 whitespace-pre-wrap">{PLAY_SQL}</pre>
      <div className="mt-3 flex gap-2"><button className={btnPrimary} onClick={() => { try { navigator.clipboard.writeText(PLAY_SQL); } catch {} }}>Salin SQL</button><button className={btnGhost} onClick={() => location.reload()}>Saya sudah menjalankannya, muat ulang</button></div>
    </div>}
    {hasProcess === false && <div className={`${card} mb-5 border-amber-300 bg-amber-50`}>
      <p className="mb-1 text-sm font-semibold text-amber-900">Kolom “Proses” belum ada di database</p>
      <p className="mb-3 text-xs text-amber-800">Agar tiap karya bisa punya video proses (tab “Process” di situs), buka Supabase → SQL Editor, tempel SQL di bawah, klik Run, lalu muat ulang halaman ini. Cukup sekali.</p>
      <pre className="overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-100 whitespace-pre-wrap">{PROCESS_SQL}</pre>
      <div className="mt-3 flex gap-2"><button className={btnPrimary} onClick={() => { try { navigator.clipboard.writeText(PROCESS_SQL); } catch {} }}>Salin SQL</button><button className={btnGhost} onClick={() => location.reload()}>Saya sudah menjalankannya, muat ulang</button></div>
    </div>}
    {hasFeatured === false && <div className={`${card} mb-5 border-amber-300 bg-amber-50`}>
      <p className="mb-1 text-sm font-semibold text-amber-900">Kolom “Karya unggulan” belum ada di database</p>
      <p className="mb-3 text-xs text-amber-800">Agar Anda bisa memilih karya yang tampil pertama di “Selected work” (tombol bintang), buka Supabase → SQL Editor, tempel SQL di bawah, klik Run, lalu muat ulang halaman ini. Cukup sekali.</p>
      <pre className="overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-100 whitespace-pre-wrap">{FEATURED_SQL}</pre>
      <div className="mt-3 flex gap-2"><button className={btnPrimary} onClick={() => { try { navigator.clipboard.writeText(FEATURED_SQL); } catch {} }}>Salin SQL</button><button className={btnGhost} onClick={() => location.reload()}>Saya sudah menjalankannya, muat ulang</button></div>
    </div>}
    <ListCRUD key={`${hasProcess ? 'p' : 'n'}${hasFeatured ? 'f' : ''}${hasPlay ? 'v' : ''}`} star={hasFeatured ? 'featured' : null} starHint="Klik ★ untuk memilih karya yang tampil pertama di “Selected work” (di ponsel bisa digeser). Kalau tidak ada yang diberi bintang, situs memakai pilihan bawaan." table="projects" title="Karya" orderBy="created_at"
      fields={[
        { key: 'title', label: 'Judul', required: true },
        { key: 'category', label: 'Kategori', type: 'select', options: categoryNames.length ? categoryNames : ['Film', 'Commercial'], required: true },
        { key: 'type', label: 'Sumber karya', type: 'select', options: [['youtube', 'YouTube'], ['link', 'Link lain (Instagram, TikTok, Vimeo, dll)'], ['video', 'Upload video (file sendiri)'], ['drive', 'Google Drive'], ['image', 'Gambar'], ['website', 'Website']], required: true },
        { key: 'year', label: 'Tahun' },
        { key: 'role', label: 'Peran' },
        { key: 'media', label: 'Karya', type: 'media', required: true, wide: true },
        { key: 'description', label: 'Deskripsi', type: 'textarea', wide: true },
        ...(hasPlay ? [{ key: 'play_file', label: 'File video (wajib untuk Instagram agar bisa diputar di situs)', type: 'upload', accept: 'video/*', wide: true, showIf: f => f.type === 'link' || f.type === 'website', hint: 'Instagram tidak mengizinkan reel diputar di situs lain. Upload file MP4 aslinya di sini, maka videonya diputar langsung di popup situs, dan tombol ke Instagram tetap ada. Maksimal ±50 MB.' }] : []),
        { key: 'image', label: 'Thumbnail', type: 'thumb', wide: true },
        ...(hasProcess ? [
          { key: 'process_type', label: 'Video proses (opsional): sumber', type: 'select', options: [['', 'Tidak ada'], ['youtube', 'YouTube'], ['link', 'Link lain (Instagram, TikTok, Vimeo, dll)'], ['video', 'Upload video (file sendiri)'], ['drive', 'Google Drive'], ['image', 'Gambar']], wide: true, hint: 'Isi kalau ingin pengunjung bisa melihat proses pengerjaannya (behind the scenes, timeline editing, before/after). Di situs muncul tombol “Result” dan “Process”.' },
          { key: 'process_media', label: 'Video proses', type: 'media', typeKey: 'process_type', mediaKey: 'process_media', required: false, showIf: f => !!f.process_type },
          { key: 'process_note', label: 'Penjelasan proses', type: 'textarea', wide: true, showIf: f => !!f.process_type, placeholder: 'Mis. Cutting 3 jam footage jadi 60 detik, color grading, sound design…' },
        ] : []),
      ]}
      emptyItem={emptyProject}
      renderSummary={p => p.title}
      renderMeta={p => `${p.category}${p.year ? ' · ' + p.year : ''}`}
      bulkField={{ key: 'category', label: 'Pindahkan ke kategori', options: categoryNames.length ? categoryNames : ['Film', 'Commercial'] }}
      onChanged={() => setRefreshKey(k => k + 1)}/>
  </div>;
}

// Urutan menu = urutan section di situs (atas → bawah)
const NAV = [
  { group: '1 · Hero (paling atas)', items: [
    ['profil', 'Profil & Hero', User, ProfilPage],
  ] },
  { group: '2 · Clients & Impact', items: [
    ['brands', 'Brands / Klien', Building2, BrandPage],
    ['impact', 'Impact', TrendingUp, ImpactPage],
  ] },
  { group: '3 · Toolkit, Devices & Process', items: [
    ['toolkit', 'Toolkit & Devices', Wrench, ToolkitPage],
    ['proses', 'Process (langkah kerja)', ListOrdered, ProsesPage],
  ] },
  { group: '4 · Work', items: [
    ['karya', 'Karya / Portofolio', Film, KaryaPage],
  ] },
  { group: '5 · Journey', items: [
    ['pengalaman', 'Pengalaman (Experience)', Briefcase, PengalamanPage],
    ['tentang', 'Pendidikan & Skill', BookOpen, TentangPage],
    ['achievements', 'Achievements', Trophy, AchievementsPage],
  ] },
  { group: '6 · Contact', items: [
    ['kontak', 'Kontak', Phone, KontakPage],
  ] },
  { group: 'Semua section', items: [
    ['teks', 'Teks Situs (semua teks)', FileText, TeksPage],
  ] },
];
const NAV_FLAT = NAV.flatMap(g => g.items);

function Dashboard({ session }) {
  const validTabs = NAV_FLAT.map(x => x[0]);
  const [tab, setTabState] = useState(() => { try { const h = decodeURIComponent(location.hash.replace('#', '')); if (validTabs.includes(h)) return h; const l = localStorage.getItem('admin-tab'); if (validTabs.includes(l)) return l; } catch {} return 'profil'; });
  const mainRef = useRef(null);
  useEffect(() => {
    let y = 0; try { y = Number(sessionStorage.getItem(`admin-scroll-${tab}`)) || 0; } catch {}
    if (!y) { if (mainRef.current) mainRef.current.scrollTop = 0; return; }
    const ids = [120, 450, 1000].map(ms => setTimeout(() => { if (mainRef.current) mainRef.current.scrollTop = y; }, ms));
    return () => ids.forEach(clearTimeout);
  }, [tab]);
  const setTab = id => { setTabState(id); try { history.replaceState(null, '', `#${id}`); localStorage.setItem('admin-tab', id); } catch {} };
  useEffect(() => { const on = () => { const h = location.hash.replace('#', ''); if (validTabs.includes(h)) setTabState(h); }; window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on); }, []);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const active = NAV_FLAT.find(([id]) => id === tab);
  const Page = active[3];
  const activeLabel = active[1];
  return <div className="admin-bg flex h-screen overflow-hidden">
    <aside className={`admin-side flex flex-shrink-0 flex-col overflow-hidden py-5 transition-all duration-300 ${sidebarOpen ? 'w-64 px-4' : 'w-[68px] px-2'}`}>
      <div className={`flex flex-col flex-1 min-h-0 ${sidebarOpen ? 'w-56' : 'w-[52px]'}`}>
        <button className={`mb-6 flex items-center gap-2.5 rounded-xl py-1.5 hover:bg-slate-50 transition whitespace-nowrap ${sidebarOpen ? 'px-2' : 'justify-center px-0'}`}>
          <ZMark size={36} className="flex-shrink-0"/>
          {sidebarOpen && <><div className="text-left"><p className="text-sm font-bold text-slate-900 leading-tight">AZIZI<span className="text-brand">.</span></p><p className="text-[11px] text-slate-400 leading-tight">Portfolio Admin</p></div>
          <ChevronDown size={14} className="ml-auto text-slate-400"/></>}
        </button>
        <nav className="flex flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden">
          {NAV.map((group, gi) => <div key={group.group} className={gi > 0 && !sidebarOpen ? 'mt-1 border-t border-slate-100 pt-2' : ''}>
            {sidebarOpen && <p className="mb-1.5 mt-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">{group.group}</p>}
            <div className="flex flex-col gap-0.5">
              {group.items.map(([id, nlabel, Icon]) => <button key={id} onClick={() => setTab(id)} title={sidebarOpen ? undefined : nlabel} className={`flex items-center gap-3 whitespace-nowrap rounded-full py-2.5 text-sm font-medium transition ${sidebarOpen ? 'px-3' : 'justify-center px-0'} ${tab === id ? 'nav-on text-white' : 'text-slate-500 hover:bg-white/80 hover:text-slate-800'}`}>
                <Icon size={17} className="flex-shrink-0"/>{sidebarOpen && nlabel}
              </button>)}
            </div>
          </div>)}
        </nav>
        <div className="mt-4 border-t border-slate-100 pt-4">
          {sidebarOpen && <p className="mb-3 truncate px-1 text-xs text-slate-400">{session.user.email}</p>}
          <button onClick={() => supabase.auth.signOut()} title={sidebarOpen ? undefined : 'Keluar'} className={`flex w-full items-center gap-2 whitespace-nowrap rounded-lg py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition ${sidebarOpen ? 'px-3' : 'justify-center px-0'}`}><LogOut size={15} className="flex-shrink-0"/>{sidebarOpen && 'Keluar'}</button>
        </div>
      </div>
    </aside>
    <div className="flex flex-1 flex-col min-w-0">
      <header className="admin-top flex items-center gap-4 px-5 sm:px-8 py-3.5">
        <button onClick={() => setSidebarOpen(v => !v)} aria-label={sidebarOpen ? 'Tutup sidebar' : 'Buka sidebar'} className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"><Menu size={19}/></button>
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
          <input className="w-full rounded-full border border-white/70 bg-white/70 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none transition" placeholder={`Cari di ${activeLabel}…`}/>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden sm:inline text-xs text-slate-400">{session.user.email}</span>
          <div className="btn-grad flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white">{session.user.email?.[0]?.toUpperCase()}</div>
        </div>
      </header>
      <main ref={mainRef} onScroll={e => { try { sessionStorage.setItem(`admin-scroll-${tab}`, String(e.currentTarget.scrollTop)); } catch {} }} className="flex-1 overflow-y-auto px-8 py-8">
        <div className="mx-auto max-w-4xl"><Page/></div>
      </main>
    </div>
  </div>;
}

function AdminApp() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => listener.subscription.unsubscribe();
  }, []);
  if (session === undefined) return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400"><Loader2 className="animate-spin mr-2" size={18}/>Memuat…</div>;
  if (!session) return <><LoginForm/><ToastHost/></>;
  return <><Dashboard session={session}/><ToastHost/></>;
}

createRoot(document.getElementById('root')).render(<AdminApp/>);
