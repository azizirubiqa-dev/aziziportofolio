import React, { useState, useEffect, useRef, useContext, useMemo, createContext } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform, useSpring, useReducedMotion, useMotionValueEvent, useAnimationFrame, useInView, animate, useMotionValue } from 'framer-motion';
import { MessageCircle, Heart, Send, Check, Link2, Briefcase, Lightbulb, ClipboardList, Scissors, Palette, Flag, ArrowUpRight, ArrowDown, ArrowRight, Play, X, Menu, Mail, Phone, MapPin, Instagram, Download, Pause, Search, Plus, Minus, ChevronLeft, ChevronRight, ChevronDown, ExternalLink, Sun, Moon, Laptop, Smartphone } from 'lucide-react';
import brands from './data/brands.json';
import { supabase } from './supabaseClient';
import { toHtml, summaryOf } from './experience.js';
import { DEFAULT_TOOLS, DEFAULT_STEPS, DEFAULT_CLIENTS, splitTags } from './toolkit.js';
import { DEFAULT_TEXTS } from './siteTexts.js';
import { heroForDisplay } from './heroText.js';
import './styles.css';
import './ios.css';

const MotionContext = createContext(true);
const EASE = [0.22, 1, 0.36, 1];
const DEFAULT_CATEGORIES = ['All', 'Film', 'Commercial'];
const FEATURED_KEYS = ['-xeDt_6XxJg', 'rfRnIAlNcvg'];
const DEFAULT_EXPERIENCES = [
  { date_label: '2026 · SEKARANG', title: 'Freelance Creative', place: 'Film & branded content', description: 'Mengembangkan konsep dan naskah film pendek, serta memproduksi konten sinematik untuk brand café, fashion, dan hijab. Dari storytelling sampai penyelesaian visual.' },
  { date_label: '2023 – 2025', title: 'VFX Artist', place: 'Film & commercial production', description: 'Compositing, CGI, matchmove, rotoscoping, dan breakdown editing. Terlibat dalam supervisi pengambilan gambar untuk kebutuhan post-production.' },
  { date_label: '2023 · 6 BULAN', title: 'VFX Internship', place: 'Dalang Digital Studio', description: 'Terlibat dalam produksi film dan iklan, mempelajari pipeline studio, serta berkolaborasi dalam workflow visual effects dan animasi.' },
  { date_label: '2022 – 2023', title: 'Freelance Editor', place: 'Video, photography & film', description: 'Menyunting video review hotel untuk YouTube, memotret pernikahan, dan berkolaborasi dalam film pendek sebagai editor dan aktor.' },
  { date_label: '2018 · SEKARANG', title: 'Content Creator', place: 'DuingZ Studio', description: 'Membuat konten gaming, coding, film pendek, dan eksperimen VFX. Tempat saya mencoba ide dan terus mengembangkan cara bercerita.' },
];
const DEFAULT_CERTIFICATES = [
  { title: 'Juara 1 Movie Event', year: '2025', image: './Asset/img/SERTIFIKAT/shortmovie.jpeg' },
  { title: 'Lulusan Terbaik 2', year: '2024', image: './Asset/img/SERTIFIKAT/juara2.jpg' },
  { title: 'Dalang Digital Studio', year: '2023', image: './Asset/img/SERTIFIKAT/dalang.jpg' },
  { title: 'Videolabs E-Course', year: '2024', image: './Asset/img/SERTIFIKAT/videolabs.jpg' },
];
const DEFAULT_AWARDS = [
  {year:'2025',title:'1st Place',event:'Indramayu Film Festival'},
  {year:'2024',title:'Best Competency Exam',event:'Animation Program'},
  {year:'2023',title:'Best Short Film',event:'Golkar Party'},
  {year:'2022',title:'1st Place, Short Film',event:'Hero Theme'},
  {year:'2021',title:'1st Place, Short Film',event:'Hero Theme'},
  {year:'2020',title:'Best Creative Video',event:'Creative Video Competition'},
];
const DEFAULT_SETTINGS = {
  hero_topline: 'VIDEO EDITOR', hero_subtitle: 'FILM STORYTELLER',
  hero_role_line1: 'VIDEO', hero_role_line2: 'EDITOR',
  hero_description: 'Crafting stories. Creating reality. I turn ideas into visuals you can feel, from the first frame to the last.',
  hero_location: 'INDRAMAYU, INDONESIA',
  stat_years: '3', stat_years_label: 'YEARS IN THE CREATIVE INDUSTRY',
  stat_projects: '20', stat_projects_label: 'FILM & STORY PROJECTS',
  stat_awards: '10',
  cv_url: '',
  portrait_url: '',
  intro_text: 'Halo, saya Azizi, video editor dari Indramayu. Saya percaya setiap footage punya cerita yang layak dirangkai dengan rapi, dari potongan pertama sampai warna terakhir.',
  about_bio: 'Saya Azizi, video editor dari Indramayu. Saya bekerja di antara film, iklan, dan post-production, menggabungkan sisi kreatif dan teknis untuk membangun cerita yang punya rasa.',
  skills: ['Video Editing', 'Color Grading', 'Storytelling'],
  education: [
    { title: 'SMKN 1 Indramayu', meta: 'Animasi', text: 'Animation, visual effects, CGI & digital media.' },
    { title: 'Dalang Digital Studio', meta: '2023', text: '6-month VFX & post-production internship.' },
    { title: 'Courses & Workshops', meta: '', text: 'Videolabs · RifqiArt · Mindplace' },
  ],
  contact_email: 'hello.azizi@gmail.com',
  contact_instagram_handle: '@ceritazizi',
  contact_instagram_url: 'https://www.instagram.com/ceritazizi/',
  contact_whatsapp: '6285726073213',
  contact_phone_display: '+62 857-2607-3213',
  contact_location: 'Yogyakarta, Indonesia',
};

// Foto lama beresolusi kecil (374x667) diganti versi 4K lokal. Hapus pemetaan ini setelah foto 4K diunggah lewat admin.
const PORTRAIT_LOCAL = './Asset/img/azizi-portrait-hero.avif';
const PORTRAIT_FALLBACK = './Asset/img/azizi-portrait-hero.png';
const fixPortrait = u => (u && (u.includes('1793960928054-Add_a_subheading-removebg-preview') || u.includes('azizi-portrait-full') || u.includes('azizi-portrait-final'))) ? PORTRAIT_LOCAL : u;
// Foto lokal adalah seluruh badan; lingkaran kecil memakai potongan kepala-bahu.
const avatarFor = u => u === PORTRAIT_LOCAL ? './Asset/img/azizi-avatar.png' : u;
// Browser tanpa dukungan AVIF memakai versi PNG.
const portraitFallback = e => { const img = e.currentTarget; if (img.src.endsWith('.avif')) img.src = PORTRAIT_FALLBACK; };

// Nilai kontak lama di database dipakai-ulang hanya jika belum diubah lewat admin (menu Kontak).
const LEGACY_CONTACT = { contact_instagram_handle: '@dododididaw', contact_instagram_url: 'https://www.instagram.com/dododididaw/', contact_whatsapp: '6287786923444', contact_phone_display: '+62 877-8692-3444' };
const freshContact = d => { const o = { ...d }; Object.keys(LEGACY_CONTACT).forEach(k => { if (!o[k] || o[k] === LEGACY_CONTACT[k]) o[k] = DEFAULT_SETTINGS[k]; }); return o; };

const TextsContext = createContext(DEFAULT_TEXTS);
const useT = () => useContext(TextsContext);

function Reveal({ children, className = '', delay = 0, as = 'div' }) {
  const enabled = useContext(MotionContext);
  const Component = motion[as];
  return <Component className={className} initial={enabled ? { opacity: 0, y: 32 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.12 }} transition={{ duration: enabled ? 0.75 : 0, delay, ease: EASE }}>{children}</Component>;
}

function WipeReveal({ children, className = '', as = 'h2', delay = 0 }) {
  const enabled = useContext(MotionContext);
  const Component = motion[as];
  return <Component className={className} initial={enabled ? { opacity: 0, y: 26 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: enabled ? 0.8 : 0, delay, ease: EASE }}>{children}</Component>;
}

function MediaImage({ src, alt, className = '', priority = false, ...props }) {
  const [state, setState] = useState('loading');
  const imgRef = useRef(null);
  useEffect(() => {
    const img = imgRef.current;
    // Cached images can finish before React attaches onLoad.
    setState(img?.complete ? (img.naturalWidth ? 'loaded' : 'error') : 'loading');
  }, [src]);
  return <span className={`media-image ${state} ${className}`}>
    {state === 'error' && <span className="image-fallback"><span className="display">R.</span><span>Pratinjau tidak tersedia</span></span>}
    <img ref={imgRef} src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} width="960" height="600" onLoad={() => setState('loaded')} onError={e => {
      if (e.currentTarget.src.includes('maxresdefault.jpg')) e.currentTarget.src = e.currentTarget.src.replace('maxresdefault.jpg', 'hqdefault.jpg');
      else setState('error');
    }} {...props} />
  </span>;
}

function Magnetic({ children, className = '', ...props }) {
  const enabled = useContext(MotionContext);
  const x = useSpring(0, { stiffness: 220, damping: 20 });
  const y = useSpring(0, { stiffness: 220, damping: 20 });
  return <motion.a className={className} style={{ x, y }} onPointerMove={e => {
    if (!enabled || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.12); y.set((e.clientY - r.top - r.height / 2) * 0.2);
  }} onPointerLeave={() => { x.set(0); y.set(0); }} {...props}>{children}</motion.a>;
}

function CursorGlow() {
  const enabled = useContext(MotionContext);
  const x = useSpring(0, { stiffness: 500, damping: 42 });
  const y = useSpring(0, { stiffness: 500, damping: 42 });
  const scale = useSpring(1, { stiffness: 300, damping: 24 });
  useEffect(() => {
    if (!enabled) return;
    const move = e => { if (e.pointerType !== 'mouse') return; x.set(e.clientX); y.set(e.clientY); };
    const over = e => { if (e.pointerType !== 'mouse') return; if (e.target.closest('a,button,input,select,textarea,summary,.comparison-stage')) scale.set(2.4); };
    const out = e => { if (e.pointerType !== 'mouse') return; if (e.target.closest('a,button,input,select,textarea,summary,.comparison-stage')) scale.set(1); };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerover', over); document.removeEventListener('pointerout', out); };
  }, [enabled]);
  if (!enabled) return null;
  return <motion.div className="cursor-glow" style={{ translateX: x, translateY: y, scale }} aria-hidden="true" />;
}

// Menu mengikuti urutan section di halaman. Impact hanya ada kalau sudah ada akunnya.
const NAV = ['clients', 'impact', 'toolkit', 'process', 'work', 'journey', 'contact'];
const NAV_ID = { toolkit: 'about', work: 'portfolio', journey: 'experience' };
function Header({ enabled, onToggle, theme, onToggleTheme, hasImpact }) {
  const T = useT();
  const links = NAV.filter(k => k !== 'impact' || hasImpact).map(k => [NAV_ID[k] || k, T[`nav_${k}`]]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  // Section aktif = yang terakhir melewati sepertiga atas layar
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0; let cur = 'home';
      for (const k of NAV) { const id = NAV_ID[k] || k, el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= innerHeight * 0.35) cur = id; }
      if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4) cur = 'contact';
      setActive(cur);
    };
    const on = () => { raf ||= requestAnimationFrame(read); };
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, []);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
    <a className="wordmark" href="#home" aria-label="Azizi, beranda">Azizi<i className="live-dot" aria-hidden="true"/></a>
    <nav className="desktop-nav" aria-label="Main navigation">{links.map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} aria-current={active === id ? 'true' : undefined}>{label}</a>)}</nav>
    <div className="header-actions"><button className="motion-toggle" onClick={onToggle} aria-label={enabled ? 'Pause animations' : 'Enable animations'} aria-pressed={!enabled}>{enabled ? <Pause size={13} /> : <Play size={13} />}<span>Motion {enabled ? 'on' : 'off'}</span></button><button className="theme-toggle" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={theme === 'dark'}><span className="theme-icon"><Sun className="i-sun" size={16}/><Moon className="i-moon" size={16}/></span></button><Magnetic href="#contact" className="header-contact"><span className="header-contact-label">Let’s talk</span><ArrowUpRight size={16} /></Magnetic><button className="menu-toggle icon-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X /> : <Menu />}</button></div>
    <AnimatePresence>{open && <motion.nav id="mobile-menu" className="mobile-menu" aria-label="Mobile navigation" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>{[['home', T.nav_home], ...links].map(([id, label], i) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}><span>0{i + 1}</span>{label}<ArrowUpRight size={18} /></a>)}</motion.nav>}</AnimatePresence>
  </header>;
}

function SplitText({ text, as = 'span', className = '', delay = 0, stagger = 0.03, rise = 26, rotate = 10, blur = 6, duration = 0.7, shine = false }) {
  const enabled = useContext(MotionContext);
  const Component = motion[as];
  if (!enabled) return <Component className={className}>{text}</Component>;
  return <Component className={className} aria-label={text}>{[...text].map((ch, i) => <motion.span key={i} className={shine ? 'split-char shine-char' : 'split-char'} style={shine ? { animationDelay: `${-5.74 + i * 0.09}s` } : undefined} initial={{ opacity: 0, y: rise, rotateZ: i % 2 === 0 ? -rotate : rotate, filter: `blur(${blur}px)` }} animate={{ opacity: 1, y: 0, rotateZ: 0, filter: 'blur(0px)' }} transition={{ duration, delay: delay + i * stagger, ease: [0.22, 1, 0.36, 1] }} aria-hidden="true">{ch === ' ' ? ' ' : ch}</motion.span>)}</Component>;
}

function CountUp({ to, duration = 1.4, delay = 0.3 }) {
  const enabled = useContext(MotionContext);
  const [value, setValue] = useState(enabled ? 0 : to);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  useEffect(() => {
    if (!enabled || !inView) return;
    const controls = animate(0, to, { duration, delay, ease: [0.22, 1, 0.36, 1], onUpdate: v => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [enabled, inView, to, duration, delay]);
  return <span ref={ref}>{value}</span>;
}

const KW_A = /^(short-form videos?|ugc|high-converting|footage|cerita|film|iklan)$/i;
const KW_RE = /(\*\*.+?\*\*|short-form videos?|UGC|high-converting|move fast|viewer retention|visual pacing|clean execution|potongan pertama|warna terakhir|setiap footage)/gi;
function RichText({ text }) {
  if (!text) return null;
  return text.split(KW_RE).map((t, i) => {
    if (!t) return null;
    if (i % 2 === 0) return <React.Fragment key={i}>{t}</React.Fragment>;
    const manual = t.startsWith('**'), word = manual ? t.slice(2, -2) : t;
    return <mark key={i} className={manual || KW_A.test(word) ? 'hl-a' : 'hl-b'}>{word}</mark>;
  });
}

function Hero({ onProject, featured, settings }) {
  const T = useT();
  const ref = useRef(null);
  const enabled = useContext(MotionContext);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 85]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const portraitEntryY = useMotionValue(enabled ? 220 : 0);
  const portraitCombinedY = useTransform([portraitEntryY, portraitY], ([e, p]) => e + p);
  useEffect(() => {
    if (!enabled) return;
    const c1 = animate(portraitEntryY, 0, { duration: 1.1, delay: 0.2, ease: EASE });
    return () => { c1.stop(); };
  }, [enabled]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -55]);
  return <section id="home" className="hero" ref={ref}>
    <div className="hero-top"><span>{settings.hero_topline}<br/><span className="muted">{settings.hero_subtitle}</span></span></div>
    <motion.div className="hero-title display" aria-hidden="true" style={enabled ? { y: titleY } : {}}><SplitText text={T.hero_title_word} delay={0.1} stagger={0.05} rise={50} rotate={6} blur={10} duration={0.9} shine/></motion.div>
    <motion.div className="hero-portrait" style={enabled ? { y: portraitCombinedY, scale: portraitScale } : {}}>{settings.portrait_url && <img src={settings.portrait_url} alt="Portrait of Azizi" width="2250" height="3054" fetchPriority="high" onError={portraitFallback} />}</motion.div>
    <motion.div className="hero-intro" style={enabled ? { y: copyY } : {}} initial={enabled ? { opacity: 0, x: -35 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.35, ease: EASE }}>
      <SplitText as="p" className="handwriting" text={T.hero_greeting} delay={0.4} stagger={0.035}/><div className="hero-name-row"><h1 className="display"><SplitText as="span" text={T.hero_name} delay={0.65} stagger={0.045}/><motion.span className="name-dot" initial={enabled ? { opacity: 0, y: 26, rotateZ: 10, filter: 'blur(6px)' } : false} animate={{ opacity: 1, y: 0, rotateZ: 0, filter: 'blur(0px)' }} transition={{ duration: 0.7, delay: 0.65 + 5 * 0.045, ease: [0.22, 1, 0.36, 1] }}>.</motion.span></h1><p className="hero-role"><span>{settings.hero_role_line1}</span><span>{settings.hero_role_line2}</span></p></div><p className="hero-description" dangerouslySetInnerHTML={{ __html: heroForDisplay(settings.hero_description) }}/><div className="hero-skills">{(settings.skills || []).map(t => <span key={t}>{t}</span>)}</div>
      <div className="hero-actions"><Magnetic href="#portfolio" className="primary-link">{T.hero_cta} <ArrowDown size={16}/></Magnetic>{settings.cv_url && <a className="secondary-link" href={settings.cv_url} target="_blank" rel="noopener noreferrer">{T.resume_label}</a>}</div>
      <span className="hero-location"><MapPin size={12} /> {settings.hero_location}</span>
    </motion.div>
    <motion.div className="hero-side" initial={enabled ? { opacity: 0, x: 30 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1, delay: 0.55, ease: EASE }}>
      
      <div className="hero-stats">{[1, 2, 3, 4].map(i => { const v = String(T[`stat${i}_value`] ?? '').trim(); const num = /^\d+$/.test(v); return <div key={i}><span className={`display${num ? '' : ' stat-global'}`}>{num ? <><CountUp to={Number(v)} delay={0.2 + i * 0.15}/><span>+</span></> : v}</span><p>{T[`stat${i}_label`]}</p></div>; })}</div>
    </motion.div>
    <div className="hero-bottom"><button type="button" className="hero-scroll" onClick={() => { const next = ref.current?.nextElementSibling; if (next) window.scrollTo({ top: next.getBoundingClientRect().top + window.scrollY - 76, behavior: enabled ? 'smooth' : 'auto' }); }}>{T.hero_scroll} <ArrowDown size={13}/></button></div>
  </section>;
}

function ProjectCard({ project, index, onOpen }) {
  const [coverBad, setCoverBad] = useState(false);   // sampul gagal: pakai embed Instagram
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  const rotateX = useSpring(0, { stiffness: 220, damping: 22 });
  const rotateY = useSpring(0, { stiffness: 220, damping: 22 });
  const tilt = e => {
    if (!enabled || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 10);
    rotateX.set(((e.clientY - r.top) / r.height - 0.5) * -10);
  };
  const untilt = () => { rotateX.set(0); rotateY.set(0); };
  const video = ['youtube', 'drive', 'video', 'link'].includes(project.type);
  return <motion.article ref={ref} className="project-card" layout initial={enabled ? { opacity: 0, y: 32, scale: 0.96 } : false} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: false, amount: 0.08 }} transition={{ duration: enabled ? 0.6 : 0, delay: (index % 3) * 0.06, ease: EASE }} exit={{ opacity: 0, scale: 0.96 }}>
    <motion.button className="project-open" style={enabled ? { rotateX, rotateY, transformPerspective: 800 } : {}} onPointerMove={tilt} onPointerLeave={untilt} onClick={() => onOpen(project)} aria-label={`View ${project.title}`}>{project.auto_image && !coverBad ? <div className="project-picture fit ig auto"><MediaImage src={project.auto_image} alt={project.title} loading="eager" fetchPriority="low" onError={() => setCoverBad(true)}/><span className="ig-play" aria-hidden="true"><Play size={22} fill="currentColor"/></span></div> : project.type === 'link' && !project.image && /instagram\.com\/(p|reel|reels|tv)\//i.test(project.media || '') ? <div className="project-picture fit ig"><IgThumb url={project.media} title={project.title}/></div> : project.type === 'link' && !project.image ? <motion.div className="project-picture" style={enabled ? { y } : {}}><LinkCover url={project.media} title={project.title}/></motion.div> : <div className="project-picture fit" style={project.image ? { '--thumb': `url("${String(project.image).replace(/"/g, '%22')}")` } : undefined}><MediaImage src={project.image} alt={project.title}/></div>}<span className="project-type">{project.category || (project.type === 'render' ? '3D BREAKDOWN' : video ? 'FILM / VIDEO' : project.type === 'website' ? 'WEBSITE' : 'STILL / IMAGE')}</span><span className="project-hover">{video ? <Play fill="currentColor" size={18}/> : <ArrowUpRight size={22}/>}</span><span className="project-frame" aria-hidden="true" /></motion.button>
    <button className="project-caption" onClick={() => onOpen(project)}><span className="project-number display">{String(index + 1).padStart(2, '0')}</span><span><h3>{project.title}</h3><span className="project-category">{[project.role, project.year].filter(Boolean).join(' / ')}</span></span><ArrowUpRight size={20}/></button>
  </motion.article>;
}

function LinkCover({ url, title }) {
  const host = (() => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } })();
  const name = /instagram/.test(host) ? 'Instagram' : /tiktok/.test(host) ? 'TikTok' : /vimeo/.test(host) ? 'Vimeo' : /facebook|fb\.watch/.test(host) ? 'Facebook' : /youtu/.test(host) ? 'YouTube' : host || 'Link';
  const bg = /instagram/.test(host) ? 'linear-gradient(135deg,#feda75,#fa7e1e 28%,#d62976 55%,#962fbf 78%,#4f5bd5)' : /tiktok/.test(host) ? 'linear-gradient(135deg,#0b0b0f,#25f4ee 140%)' : 'linear-gradient(135deg,#0a84ff,#6a5cf0)';
  return <div className="link-cover" style={{ background: bg }} role="img" aria-label={title}><span className="link-cover-icon">{/instagram/.test(host) ? <Instagram size={34}/> : <Play size={34} fill="currentColor"/>}</span><b>{name}</b><small>{title}</small></div>;
}

// Thumbnail otomatis untuk Instagram: embed resmi Instagram, diperbesar memenuhi kartu (hanya bagian gambar).
// Embed dirender lebar agar ikon "Watch on Instagram" (ukurannya tetap) jadi kecil, lalu ditutup tombol play kaca milik situs.
const IG_W = 1000, IG_HEAD = 54, IG_MEDIA = IG_W * 1.25, IG_MARK = 170;
function IgThumb({ url, title }) {
  const m = (url || '').match(/instagram\.com\/(p|reel|reels|tv)\/([\w-]+)/i);
  const box = useRef(null);
  const [size, setSize] = useState(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (!m) return <LinkCover url={url} title={title}/>;
  const src = `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/embed`;
  const s = size ? size.w / IG_W : 0;
  const top = size ? IG_HEAD + IG_MEDIA / 2 - (size.h / s) / 2 : 0;
  return <div className="ig-thumb">
    <LinkCover url={url} title={title}/>
    <div className={`ig-thumb-box${loaded ? ' on' : ''}`} ref={box}>
      {s > 0 && <iframe src={src} title="" aria-hidden="true" tabIndex={-1} loading="lazy" scrolling="no" onLoad={() => setTimeout(() => setLoaded(true), 600)} style={{ width: IG_W, height: IG_HEAD + IG_MEDIA + 80, transform: `translateY(${-top * s}px) scale(${s})` }}/>}
      {s > 0 && <span className="ig-play" style={{ width: Math.max(48, IG_MARK * s), height: Math.max(48, IG_MARK * s) }} aria-hidden="true"><Play size={Math.max(18, IG_MARK * s * 0.34)} fill="currentColor"/></span>}
    </div>
  </div>;
}

function linkEmbed(url) {
  const u = (url || '').trim(); let m;
  if ((m = u.match(/instagram\.com\/(p|reel|reels|tv)\/([\w-]+)/i))) return { src: `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/embed`, tall: true, name: 'Instagram', kind: m[1] === 'p' ? 'Post' : 'Reel' };
  if ((m = u.match(/tiktok\.com\/.*?video\/(\d+)/i))) return { src: `https://www.tiktok.com/player/v1/${m[1]}?autoplay=1&description=0&music_info=0&rel=0&native_context_menu=0&closed_caption=0`, tall: true, name: 'TikTok', kind: 'Video' };
  if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i))) return { src: `https://player.vimeo.com/video/${m[1]}?autoplay=1`, name: 'Vimeo', kind: 'Video' };
  if (/facebook\.com|fb\.watch/i.test(u)) return { src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false`, name: 'Facebook', kind: 'Video' };
  if ((m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/))) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0`, name: 'YouTube', kind: 'Video' };
  return null;
}

function BrandStrip() {
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const loopWidth = useRef(0);
  const inView = useInView(ref);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    if (!ref.current || showAll) return;
    const update = () => { loopWidth.current = ref.current?.querySelector('.brand-set')?.getBoundingClientRect().width || 0; };
    const observer = new ResizeObserver(update);
    observer.observe(ref.current); update();
    return () => observer.disconnect();
  }, [showAll]);
  useAnimationFrame((time, delta) => {
    if (!enabled || paused || interacting || !inView || showAll || !ref.current || !loopWidth.current) return;
    const el = ref.current;
    el.scrollLeft += Math.min(delta, 40) * 0.038;
    if (el.scrollLeft >= loopWidth.current) el.scrollLeft -= loopWidth.current;
  });
  const move = direction => { setPaused(true); ref.current?.scrollBy({ left: direction * ref.current.clientWidth * .7, behavior: enabled ? 'smooth' : 'instant' }); };
  return <Reveal className="brand-section"><div className="brand-heading"><p>BEEN PART OF<br/><strong>THE BIGGER PICTURE.</strong></p><div><button className="brand-all" onClick={() => setShowAll(v => !v)} aria-expanded={showAll} aria-controls="brand-collection">{showAll ? 'TAMPILKAN DERET' : `LIHAT SEMUA (${brands.length})`}{showAll ? <Minus size={14}/> : <Plus size={14}/>}</button>{!showAll && <><button className="icon-button brand-pause" aria-label={paused ? 'Putar animasi logo' : 'Jeda animasi logo'} aria-pressed={paused} onClick={() => setPaused(v => !v)}>{paused ? <Play size={13}/> : <Pause size={13}/>}</button><button className="icon-button" onClick={() => move(-1)} aria-label="Logo sebelumnya"><ChevronLeft size={17}/></button><button className="icon-button" onClick={() => move(1)} aria-label="Logo selanjutnya"><ChevronRight size={17}/></button></>}</div></div><div id="brand-collection" className={showAll ? 'brand-full-grid' : 'brand-viewport'} ref={ref} onPointerEnter={e => { if(e.pointerType==='mouse') setInteracting(true); }} onPointerLeave={() => setInteracting(false)} onPointerDown={() => setPaused(true)} onFocusCapture={() => setInteracting(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setInteracting(false); }} tabIndex={showAll ? undefined : 0} role={showAll ? 'list' : 'region'} aria-label="Logo brand dan institusi, geser untuk melihat semuanya">
      {showAll ? brands.map(b => <div className="brand-logo" key={b.file} role="listitem"><img src={`./Asset/svg/brand/${b.file}`} alt={b.name} title={b.name} width="150" height="60" loading="lazy"/><span>{b.name}</span></div>) : <div className="brand-rail">{[0,1].map(copy => <div className="brand-set" key={copy} aria-hidden={copy === 1 ? true : undefined}>{brands.map(b => <div className="brand-logo" key={b.file}><img src={`./Asset/svg/brand/${b.file}`} alt={copy ? '' : b.name} title={b.name} width="150" height="60" loading="lazy" draggable="false"/></div>)}</div>)}</div>}
    </div></Reveal>;
}

// link brand: hanya http(s) / mailto; tanpa skema otomatis diberi https://
const safeLink = v => { const u = (v || '').trim(); if (!u) return ''; if (/^(https?:\/\/|mailto:)/i.test(u)) return u; if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ''; return `https://${u}`; };
// Angka impact dari admin, satu per baris: "Followers: 1.200 → 15.000" atau "Views: 2 juta"
const parseMetrics = t => (t || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
  const i = l.indexOf(':');
  const label = i > 0 ? l.slice(0, i).trim() : '';
  const parts = (i > 0 ? l.slice(i + 1) : l).split(/\s*(?:→|->|=>)\s*/).map(x => x.trim()).filter(Boolean);
  return { label, before: parts.length > 1 ? parts[0] : '', value: parts[parts.length - 1] || '' };
}).filter(m => m.value);
const PLATFORM = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
const userOf = h => { const v = (h || '').trim(); const m = v.match(/(?:instagram\.com|tiktok\.com|youtube\.com)\/@?([\w.-]+)/i); return m ? m[1] : v.split(/[\s·]/)[0].replace(/^@/, ''); };
const fmtN = n => n == null ? '–' : Math.round(n).toLocaleString('en-US');
const fmtShort = n => n == null ? '–' : Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const fmtMonth = d => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const fmtDay = d => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const signed = (n, f) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${f(Math.abs(n))}`;
const imgApi = (id, w) => `/api/impact?id=${id}&img=${encodeURIComponent(w)}`;

function ImpactLogo({ item, live }) {
  const [bad, setBad] = useState(false);
  const src = live ? imgApi(item.id, 'avatar') : item.logo_url;
  useEffect(() => setBad(false), [src]);
  return <span className={`impact-logo${live ? ' photo' : ''}`}>{src && !bad ? <img src={src} alt="" loading="lazy" onError={() => setBad(true)}/> : <b>{(item.name || '?').trim().charAt(0).toUpperCase()}</b>}</span>;
}
function Delta({ value, children }) {
  return <small className={`impact-delta ${value > 0 ? 'up' : value < 0 ? 'down' : ''}`}>{children}</small>;
}
// Grafik views menurut tanggal unggah (per hari / minggu / bulan): arahkan kursor, sentuh, atau pakai tombol panah
function ViewsChart({ series, unit }) {
  const [at, setAt] = useState(null);
  if (!series || series.length < 2) return null;
  const lab = d => unit === 'month' ? fmtMonth(d) : unit === 'week' ? `Week of ${fmtDay(d)}` : fmtDay(d), ax = unit === 'month' ? fmtMonth : fmtDay;
  const title = `Views by upload ${unit || 'day'}`;
  const W = 600, H = 150, max = Math.max(...series.map(p => p.v), 1);
  const x = i => i / (series.length - 1) * W, y = v => H - 4 - Math.max(0, v) / max * (H - 12);
  const line = series.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join('');
  const move = e => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(series.length - 1, Math.round((e.clientX - r.left) / r.width * (series.length - 1))))); };
  const key = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); setAt(v => Math.max(0, Math.min(series.length - 1, (v ?? series.length - 1) + d))); };
  const p = at == null ? null : series[Math.min(at, series.length - 1)], i = Math.min(at ?? 0, series.length - 1);
  return <div className="impact-chart">
    <div className="impact-plot" tabIndex={0} role="img" aria-label={`${title}, ${ax(series[0].d)} to ${ax(series[series.length - 1].d)}. Highest ${fmtN(max)}.`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} onKeyDown={key}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true"><path className="base" d={`M0 ${H - 4}H${W}`}/><path className="area" d={`${line}L${W} ${H - 4}L0 ${H - 4}Z`}/><path className="line" d={line}/></svg>
      {p && <><i className="cross" style={{ left: `${x(i) / W * 100}%` }}/><i className="dot" style={{ left: `${x(i) / W * 100}%`, top: `${y(p.v) / H * 100}%` }}/><span className="tip" style={{ left: `clamp(58px, ${x(i) / W * 100}%, calc(100% - 58px))` }}><b>{fmtN(p.v)}</b>{lab(p.d)}</span></>}
    </div>
    <div className="impact-axis"><span>{ax(series[0].d)}</span><span>{ax(series[series.length - 1].d)}</span></div>
    <table className="sr-table"><caption>{title}</caption><thead><tr><th>Date</th><th>Views</th></tr></thead><tbody>{series.map(q => <tr key={q.d}><td>{lab(q.d)}</td><td>{fmtN(q.v)}</td></tr>)}</tbody></table>
  </div>;
}
// Konten paling viral: diputar langsung bila platform memberi videonya, selain itu pakai embed resmi
function TopPost({ item, acc, avatar, onOpen }) {
  const T = useT();
  const emb = linkEmbed(item.url);
  const stats = [['Views', item.views], ['Likes', item.likes], ['Comments', item.comments]].filter(([, v]) => v != null);
  const name = emb?.name || 'Link';
  const thumb = item.thumb ? imgApi(acc.id, item.url) : '';
  const open = () => onOpen({ type: 'link', media: item.url, title: acc.name, role: acc.role, category: T.impact_top, year: '', description: '', image: thumb, auto_video: item.video || '',
    post: { handle: userOf(acc.handle), avatar, stats, caption: item.caption || '', date: item.date, comments: item.comments } });
  return <article className="top-post">
    <div className="top-media">
      {thumb ? <img src={thumb} alt="" loading="lazy"/> : emb?.name === 'Instagram' ? <IgThumb url={item.url} title={name}/> : <span className="top-blank">{name}</span>}
      {emb ? <button type="button" className="top-play" aria-label="Open video" aria-haspopup="dialog" onClick={open}><span><Play size={20} fill="currentColor"/></span></button> : <a className="top-play" href={item.url} target="_blank" rel="noreferrer" aria-label={`Open on ${name}`}><span><ArrowUpRight size={20}/></span></a>}
    </div>
    {stats.length > 0 && <dl>{stats.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{fmtShort(v)}</dd></div>)}</dl>}
    <a className="top-link" href={item.url} target="_blank" rel="noreferrer">{T.impact_open} {name}<ArrowUpRight size={13}/></a>
  </article>;
}
// Data Impact: salinan terakhir di browser tampil seketika, lalu diganti data terbaru
const IMPACT_KEY = 'azizi-impact';
const readImpact = () => { try { const v = JSON.parse(localStorage.getItem(IMPACT_KEY)); return Array.isArray(v?.rows) && v.stats ? v : null; } catch { return null; } };
const WORK_KEY = 'azizi-projects';
const readWork = () => { try { const v = JSON.parse(localStorage.getItem(WORK_KEY)); return Array.isArray(v) && v.length ? v : null; } catch { return null; } };
const igCodeOf = u => (String(u).match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/i) || [])[1];
const saveImpact = v => { try { localStorage.setItem(IMPACT_KEY, JSON.stringify(v)); } catch {} };
function ImpactPanel({ item, data, days, setDays, onOpen }) {
  const T = useT();
  const [slide, setSlide] = useState(0);
  const rail = useRef(null);
  const live = data && data.periods;
  const pick = live ? (data.periods[days] ? days : data.first) : '';
  const d = live ? { ...data, ...data.periods[pick] } : data;
  const top = d?.top || (item.viral_links || '').split(/\s+/).filter(u => /^https?:\/\//i.test(u)).slice(0, 12).map(url => ({ url }));
  const manual = parseMetrics(item.metrics).filter(m => m.label);
  const go = n => { const el = rail.current; if (el) el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' }); setSlide(n); };
  const link = safeLink(item.link_url);
  const span = d && (d.days === 'all' ? 'all time' : d.days === '365' ? 'last year' : d.days === '730' ? 'last 2 years' : `last ${d.days} ${T.impact_days}`);
  return <>
    <div className="impact-top">
      <div><h3>{item.name}</h3>{item.role && <p>{item.role}</p>}</div>
      {live && <div className="impact-period" role="group" aria-label="Period">{[['7', '7D', '7 days'], ['30', '30D', '30 days'], ['90', '90D', '90 days'], ['365', '1Y', '1 year'], ['730', '2Y', '2 years'], ['all', 'All', 'All time']].map(([k, l, a]) => <button type="button" key={k} aria-label={a} aria-pressed={pick === k} onClick={() => setDays(k)}>{l}</button>)}</div>}
    </div>
    <div className="impact-rail" ref={rail} onScroll={e => { const el = e.currentTarget; setSlide(Math.round(el.scrollLeft / el.clientWidth)); }}>
      <div className="impact-slide" aria-label={T.impact_summary} inert={slide !== 0 && top.length > 0 ? true : undefined}>
        {!d || (!live && !d.done) ? <div className="impact-dash wait" role="status" aria-label="Loading"><i/><i/><i/></div>
          : live ? <div className="impact-dash">
            <div className="impact-tile big">
              <span>{T.impact_views}</span>
              <strong>{fmtN(d.views)}</strong>
              <Delta>{!d.posts ? `No posts in the ${span}` : d.viewed < d.posts ? `${fmtN(d.viewed)} video${d.viewed === 1 ? '' : 's'} of ${fmtN(d.posts)} posts, ${span}` : `${fmtN(d.posts)} post${d.posts === 1 ? '' : 's'}, ${span}`}</Delta>
              <ViewsChart series={d.series} unit={d.unit} key={`${item.id}-${d.days}`}/>
            </div>
            <div className="impact-tile"><span>{T.impact_followers}</span><strong>{fmtN(d.followers)}</strong>{d.followersNet != null && <Delta value={d.followersNet}>{signed(d.followersNet, fmtN)}{d.followersChange != null && ` (${signed(d.followersChange, n => n.toFixed(1))}%)`} {d.since ? `since ${fmtDay(d.since)}${d.since.slice(0, 4) === new Date().toISOString().slice(0, 4) ? '' : ` ${d.since.slice(0, 4)}`}` : span}</Delta>}</div>
            <div className="impact-tile"><span>{T.impact_er}</span><strong>{d.er == null ? '–' : `${d.er.toFixed(1)}%`}</strong><Delta>likes + comments ÷ video views</Delta></div>
          </div>
          : manual.length > 0 && <div className="impact-metrics">{manual.map((m, i) => <div className="impact-metric" key={i}><strong>{m.value}</strong>{m.label && <span>{m.label}</span>}{m.before && <small>{T.impact_from} {m.before}</small>}</div>)}</div>}
      </div>
      {top.length > 0 && <div className="impact-slide" aria-label={T.impact_top} inert={slide !== 1 ? true : undefined}><div className="top-row">{top.map(t => <TopPost key={t.url} item={t} acc={item} avatar={live && data.avatar ? imgApi(item.id, 'avatar') : item.logo_url} onOpen={onOpen}/>)}</div></div>}
    </div>
    <div className="impact-foot">
      {top.length > 0 && <div className="impact-dots" role="group" aria-label="Slides">{[T.impact_summary, T.impact_top].map((l, i) => <button type="button" key={i} aria-pressed={slide === i} onClick={() => go(i)}>{l}</button>)}</div>}
      {live && d.updatedAt && <small className="impact-time">Updated {new Date(d.updatedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small>}
      {link && <a className="exp-more impact-link" href={link} target="_blank" rel="noreferrer">{T.impact_link}<ArrowUpRight size={15}/></a>}
    </div>
  </>;
}
// Section Impact: kiri = akun yang dikembangkan, kanan = dashboard akun yang dipilih. Tidak tampil kalau belum ada isinya.
function ImpactSection({ impacts, stats, loadOne, onOpen }) {
  const T = useT();
  const [sel, setSel] = useState(0);
  const [days, setDays] = useState('');   // kosong = tampilan awal dari server (2 tahun)
  const curId = impacts?.[Math.min(sel, impacts.length - 1)]?.id;
  // Akun yang belum ada di paket data (baru ditambahkan) dibaca sendiri
  useEffect(() => { if (curId && stats && !stats[curId]?.periods) loadOne(curId); }, [curId, !stats, !!stats?.[curId]?.periods]);
  if (!impacts || !impacts.length) return null;
  const idx = Math.min(sel, impacts.length - 1);
  const cur = impacts[idx];
  const onKey = e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault();
    const n = (idx + d + impacts.length) % impacts.length;
    setSel(n); e.currentTarget.querySelectorAll('[role="tab"]')[n]?.focus();
  };
  return <section id="impact" className="impact-section section-wrap" aria-label="Impact">
    <Reveal className="section-heading"><div><span className="eyebrow">{T.impact_eyebrow}</span><WipeReveal as="h2">{T.impact_title}<span className="accent">.</span></WipeReveal></div></Reveal>
    <div className="impact-grid">
      <Reveal className="impact-card impact-accounts">
        <p className="eyebrow accent">{T.impact_left}</p>
        <div className="impact-tabs" role="tablist" aria-label={T.impact_left} onKeyDown={onKey}>
          {impacts.map((a, i) => <button type="button" role="tab" id={`impact-tab-${i}`} aria-controls="impact-panel" aria-selected={i === idx} tabIndex={i === idx ? 0 : -1} className={`impact-tab${i === idx ? ' on' : ''}`} key={a.id || i} onClick={() => setSel(i)}>
            <ImpactLogo item={a} live={stats?.[a.id]?.avatar}/>
            <span className="impact-who"><strong>{a.name}</strong><small>{[a.handle && `@${userOf(a.handle)}`, PLATFORM[a.platform]].filter(Boolean).join(' · ')}</small></span>
            <ChevronRight size={16} aria-hidden="true"/>
          </button>)}
        </div>
      </Reveal>
      <Reveal className="impact-card impact-result">
        <p className="eyebrow accent">{T.impact_right}</p>
        <div id="impact-panel" role="tabpanel" aria-labelledby={`impact-tab-${idx}`}><ImpactPanel key={cur.id || idx} item={cur} data={stats?.[cur.id]} days={days} setDays={setDays} onOpen={onOpen}/></div>
      </Reveal>
    </div>
  </section>;
}

function ClientsStrip({ clients }) {
  const T = useT();
  const enabled = useContext(MotionContext);
  const CLIENTS = (clients && clients.length ? clients : DEFAULT_CLIENTS).map((c, i) => [c.id || `c${i}`, c.name, c.logo_url, c.dark_chip === 'light', safeLink(c.link_url)]);
  const view = useRef(null);
  const track = useRef(null);
  const st = useRef({ pos: 0, hover: false, touch: false, resumeAt: 0, tween: null });
  // gulir otomatis ke kiri; tetap bisa digeser manual (jari / trackpad) dan lewat tombol panah; berputar tanpa ujung
  useEffect(() => {
    const el = view.current, tr = track.current; if (!el || !tr) return;
    const s = st.current; let raf, last = performance.now();
    const half = () => tr.scrollWidth / 2;
    const wrap = () => { const h = half(); if (h <= 0) return; while (s.pos >= h) s.pos -= h; while (s.pos < 0) s.pos += h; };
    const tick = now => {
      const dt = Math.min(64, now - last); last = now;
      if (Math.abs(el.scrollLeft - Math.round(s.pos)) > 1) s.pos = el.scrollLeft; // digeser manual
      if (s.tween) {
        const t = Math.min(1, (now - s.tween.t0) / s.tween.dur), e = 1 - Math.pow(1 - t, 3);
        s.pos += s.tween.dist * (e - s.tween.done); s.tween.done = e;
        if (t >= 1) s.tween = null;
      } else if (enabled && !s.hover && !s.touch && now > s.resumeAt) s.pos += dt * 0.045;
      wrap();
      if (Math.round(s.pos) !== el.scrollLeft) el.scrollLeft = Math.round(s.pos);
      raf = requestAnimationFrame(tick);
    };
    s.pos = el.scrollLeft;
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, CLIENTS.length]);
  const nudge = dir => { const s = st.current; const w = view.current ? view.current.clientWidth * 0.6 : 300; s.tween = { dist: dir * w, t0: performance.now(), dur: 550, done: 0 }; };
  const touchStart = () => { st.current.touch = true; };
  const touchEnd = () => { st.current.touch = false; st.current.resumeAt = performance.now() + 2500; };
  return <section id="clients" className="clients-section section-wrap" aria-label="Clients">
    <Reveal className="section-heading"><div><span className="eyebrow">{T.clients_eyebrow}</span><WipeReveal as="h2">{T.clients_title}<span className="accent">.</span></WipeReveal></div><span className="clients-count">{CLIENTS.length} {CLIENTS.length === 1 ? 'brand' : 'brands'}</span></Reveal>
    <div className="clients-row clients-marquee" onMouseEnter={() => { st.current.hover = true; }} onMouseLeave={() => { st.current.hover = false; }}>
      <button type="button" className="clients-arrow prev" onClick={() => nudge(-1)} aria-label="Scroll brands left"><ChevronLeft size={20}/></button>
      <div className="clients-viewport" ref={view} onTouchStart={touchStart} onTouchEnd={touchEnd} onTouchCancel={touchEnd} onWheel={() => { st.current.resumeAt = performance.now() + 2500; }}>
        <ul className="clients-track" ref={track}>{[0, 1].map(copy => CLIENTS.map(([f, n, src, tl, href]) => <li key={`${copy}-${f}`} className={tl ? 'tl' : undefined} aria-hidden={copy ? true : undefined}>
          {href ? <a className="client-logo" href={href} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined} aria-label={`${n} (opens in a new tab)`}><img src={src} alt={copy ? '' : n} loading="lazy" height="44" draggable="false"/></a> : <span className="client-logo"><img src={src} alt={copy ? '' : n} loading="lazy" height="44" draggable="false"/></span>}
          {n && <span className="client-tip" aria-hidden="true">{n}</span>}
        </li>))}</ul>
      </div>
      <button type="button" className="clients-arrow next" onClick={() => nudge(1)} aria-label="Scroll brands right"><ChevronRight size={20}/></button>
    </div>
  </section>;
}

function Portfolio({ onProject, archive, featured, loading, categories }) {
  const T = useT();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [limit, setLimit] = useState(9);
  const results = archive.filter(p => (category === 'All' || p.category === category) && `${p.title} ${p.category} ${p.role}`.toLowerCase().includes(query.toLowerCase()));
  const projects = expanded || category !== 'All' || query ? results.slice(0, limit) : featured;
  // Ponsel: karya tampil satu per satu (geser kiri/kanan); titik di bawah menunjukkan posisi.
  const gridRef = useRef(null);
  const [slide, setSlide] = useState(0);
  const onGridScroll = () => { const g = gridRef.current; if (!g || !g.firstElementChild) return; const w = g.firstElementChild.getBoundingClientRect().width + 12; setSlide(Math.round(g.scrollLeft / w)); };
  const goSlide = i => { const g = gridRef.current; const c = g?.children[i]; if (c) g.scrollTo({ left: c.offsetLeft - g.firstElementChild.offsetLeft, behavior: 'smooth' }); };
  useEffect(() => { gridRef.current?.scrollTo({ left: 0 }); setSlide(0); }, [category, query, expanded]);
  return <section id="portfolio" className="portfolio section-wrap">
    <Reveal className="section-heading"><div><span className="eyebrow">{T.work_eyebrow}</span><WipeReveal as="h2">{T.work_title}<span className="accent">.</span></WipeReveal></div><button className="text-link" onClick={() => { if (expanded) { setExpanded(false); setCategory('All'); setQuery(''); } else { setExpanded(true); setLimit(9); } }}>{expanded ? T.work_eyebrow : T.work_all}<ArrowRight size={21}/></button></Reveal>
    <Reveal className="portfolio-toolbar">
      <div className="filters" role="group" aria-label="Work categories">
        {categories.map(c => <button key={c} className={category === c ? 'selected' : ''} aria-pressed={category === c} onClick={() => { setCategory(c); setExpanded(true); setLimit(9); }}>{c}{c === category && <motion.span className="filter-line" layoutId="filter-line"/>}</button>)}
      </div>
      <label className="search-box"><Search size={15}/><span>Search</span><input aria-label="Search work" type="search" placeholder="Title or category…" value={query} onChange={e => { setQuery(e.target.value); setExpanded(true); setLimit(9); }}/></label>
    </Reveal>
    <motion.div className="project-grid" layout ref={gridRef} onScroll={onGridScroll}><AnimatePresence mode="popLayout">{projects.map((p, i) => <ProjectCard key={p.category + p.title + p.media} project={p} index={i} onOpen={onProject}/>)}</AnimatePresence></motion.div>
    {projects.length > 1 && <div className="pg-dots" role="tablist" aria-label="Work slides">{projects.map((p, i) => <button key={i} type="button" role="tab" aria-selected={i === slide} aria-label={`Show ${p.title}`} className={i === slide ? 'on' : ''} onClick={() => goSlide(i)}/>)}</div>}
    {loading && <div className="empty-state"><p>Loading work…</p></div>}
    {!loading && projects.length === 0 && <div className="empty-state"><p>No work found for “{query}”.</p><button className="text-link" onClick={() => { setQuery(''); setCategory('All'); }}>Reset search <X size={15}/></button></div>}
    {expanded && results.length > limit && <div className="load-more"><button className="outline-button" onClick={() => setLimit(v => v + 9)}>{T.work_more} <Plus size={16}/></button><span>{projects.length} of {results.length} projects</span></div>}
  </section>;
}

const PROCESS_ICONS = [Lightbulb, ClipboardList, Scissors, Palette, Flag, Search];
const PROCESS_COLORS = [['#0a84ff', '#2f6bff'], ['#2f6bff', '#5e5ce6'], ['#5e5ce6', '#af52de'], ['#af52de', '#ff2d55'], ['#ff2d55', '#ff9500']];
function ProcessPanel({ steps }) {
  const T = useT();
  const processSteps = useMemo(() => (steps && steps.length ? steps : DEFAULT_STEPS).map((st, i) => [String(i + 1).padStart(2, '0'), st.title, st.description, splitTags(st.tags)]), [steps]);
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const N = processSteps.length, DUR = 5200;
  const playing = enabled && inView && !hover;
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setActive(a => (a + 1) % N), DUR);
    return () => clearTimeout(t);
  }, [active, playing, N]);
  const safe = Math.min(active, N - 1);
  const [num, title, text, tags] = processSteps[safe];
  const [c1, c2] = PROCESS_COLORS[safe % PROCESS_COLORS.length];
  const go = d => setActive(a => (a + d + N) % N);
  return <div className="process-panel pp"><Reveal><p className="eyebrow">{T.process_eyebrow}</p><h3 className="panel-heading">{T.process_title}</h3></Reveal>
    <div className="pp-wrap" ref={ref} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="pp-tabs" role="tablist" aria-label="Process steps">
        {processSteps.map(([n, t], i) => { const Icon = PROCESS_ICONS[i % PROCESS_ICONS.length]; const on = i === active; return <button key={n} role="tab" aria-selected={on} aria-label={`Step ${n}: ${t}`} className={`pp-tab${on ? ' on' : ''}`} onClick={() => setActive(i)}>
          {on && <motion.span layoutId="pp-pill" className="pp-pill" style={{ background: `linear-gradient(135deg, ${PROCESS_COLORS[i % PROCESS_COLORS.length][0]}, ${PROCESS_COLORS[i % PROCESS_COLORS.length][1]})` }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}/>}
          <Icon size={16}/><span className="pp-tab-n">{n}</span>
        </button>; })}
      </div>
      <div className="pp-card" style={{ '--c1': c1, '--c2': c2 }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={active} className="pp-slide" role="tabpanel" initial={enabled ? { opacity: 0, x: 28 } : false} animate={{ opacity: 1, x: 0 }} exit={enabled ? { opacity: 0, x: -28 } : { opacity: 0 }} transition={{ duration: 0.32, ease: EASE }}>
            <p className="pp-step">Step {num} of {String(N).padStart(2, '0')}</p>
            <h4>{title}</h4>
            <p className="pp-desc">{text}</p>
            <div className="step-tags">{tags.map(t => <span key={t}>{t}</span>)}</div>
          </motion.div>
        </AnimatePresence>
        <ol className="pp-map" aria-hidden="true">{processSteps.map(([n, t], i) => { const Icon = PROCESS_ICONS[i % PROCESS_ICONS.length]; const st = i === safe ? 'on' : i < safe ? 'done' : ''; return <li key={n} className={st}>
          <button tabIndex={-1} onClick={() => setActive(i)}><span className="pp-map-ic">{i < safe ? <Check size={14} strokeWidth={3}/> : <Icon size={15}/>}</span><span className="pp-map-t">{t}</span><span className="pp-map-n">{n}</span></button>
        </li>; })}</ol>
        <div className="pp-foot">
          <div className="pp-dots">{processSteps.map((_, i) => <i key={i} className={i === active ? 'on' : ''}/>)}</div>
          <div className="pp-nav"><button onClick={() => go(-1)} aria-label="Previous step"><ChevronLeft size={18}/></button><button onClick={() => go(1)} aria-label="Next step"><ChevronRight size={18}/></button></div>
        </div>
        <div className="pp-bar" aria-hidden="true"><motion.i key={`${active}-${playing}`} initial={{ scaleX: 0 }} animate={{ scaleX: playing ? 1 : 0 }} transition={{ duration: playing ? DUR / 1000 : 0, ease: 'linear' }}/></div>
      </div>
    </div>
  </div>;
}
function Awards({onProject, awards, certificates}) {
  const [expanded,setExpanded] = useState(false);
  const laurelPath = 'M48 94C8 68 9 30 35 5M22 61C8 60 3 49 3 44c12 0 19 6 19 17zm-5-19C5 35 6 23 8 19c11 5 13 14 9 23zm7-20C15 12 20 3 24 0c7 8 6 16 0 22zM31 79C17 79 8 70 7 64c13-2 22 4 24 15zm-3-18c-5-10-2-19 7-25 5 11 1 20-7 25zm10 24c-6-11-4-20 5-27 6 9 5 20-5 27z';
  return <section id="awards" className={`recognition section-wrap ${expanded ? 'awards-expanded' : ''}`}>
    <Reveal className="recognition-intro">
      <span className="eyebrow">RECOGNITION & AWARDS</span>
      <WipeReveal as="h2" className="display">THE WORK.<br/><span className="accent">THE RECOGNITION.</span></WipeReveal>
      <div className="award-total">
        <svg viewBox="0 0 60 100" aria-hidden="true"><path d={laurelPath} fill="currentColor"/></svg>
        <span className="display">{awards.length}<span>+</span></span>
        <svg viewBox="0 0 60 100" aria-hidden="true"><g transform="translate(60 0) scale(-1 1)"><path d={laurelPath} fill="currentColor"/></g></svg>
        <span className="award-total-label">AWARDS WON</span>
      </div>
      <p>Cerita yang dibuat dengan sepenuh hati.<br/>Penghargaan yang jadi alasan untuk terus berkarya.</p>
      {certificates[0] && <button className="text-link award-proof" onClick={()=>onProject({...certificates[0],type:'image',media:certificates[0].image,category:'Award',description:`${certificates[0].title}${certificates[0].year ? ', ' + certificates[0].year : ''}.`})}>LIHAT SERTIFIKAT<ArrowUpRight size={18}/></button>}
    </Reveal>
    <div className="recognition-list">
      <div className="recognition-list-head"><span>SELECTED RECOGNITION</span><span>2020 – 2025</span></div>
      <ol id="recognition-list">{awards.map((award,i)=><Reveal as="li" className={`recognition-row ${i>2?'additional-award':''}`} key={award.id || award.year + i} delay={i*.045}>
        <span className="award-index">0{i+1}</span>
        <div><h3>{award.title}</h3><p>{award.event}</p></div>
        <span className="award-year display">{award.year}</span>
      </Reveal>)}</ol>
      <button className="award-expand" aria-expanded={expanded} aria-controls="recognition-list" onClick={()=>setExpanded(v=>!v)}>{expanded?'Ringkas penghargaan':'Lihat penghargaan lainnya'}{expanded?<Minus size={16}/>:<Plus size={16}/>}</button>
    </div>
  </section>;
}
function Breakdown() {
  const scene = featured.find(p => p.type === 'render');
  const ref = useRef(null);
  const enabled = useContext(MotionContext);
  const [manual, setManual] = useState(false);
  const [cut, setCut] = useState(65);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  useMotionValueEvent(scrollYProgress, 'change', v => { if (!manual && enabled) setCut(Math.round(90 - v * 80)); });
  const titleX = useTransform(scrollYProgress, [0, 1], [30, -30]);
  if (!scene) return null;
  const resize = url => url.replace('/upload/', '/upload/c_scale,w_1200,q_auto,f_auto/');
  return <section className="breakdown section-wrap" ref={ref} aria-labelledby="breakdown-title"><Reveal className="breakdown-copy"><span className="eyebrow">A LOOK UNDER THE SURFACE</span><motion.h2 id="breakdown-title" className="display" style={enabled ? { x: titleX } : {}} initial={enabled ? { clipPath: 'inset(0 0 100% 0)' } : false} whileInView={{ clipPath: 'inset(0 0 0% 0)' }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: enabled ? 0.85 : 0, ease: EASE }}>FROM RAW.<br/><span className="accent">TO REAL.</span></motion.h2><p>Satu scene. Berlapis proses.<br/>Lihat bagaimana sebuah 3D environment berubah dari bentuk dasar menjadi dunia yang hidup.</p><span className="breakdown-credit">CYBERPUNK ENVIRONMENT / 2025<br/>3D ARTIST · LIGHTING · RENDERING</span></Reveal><Reveal className="comparison"><div className="comparison-stage" style={{'--cut': `${enabled || manual ? cut : 50}%`}}><MediaImage src={resize(scene.renders[0].solid)} alt="Cyberpunk environment sebelum material dan pencahayaan"/><div className="comparison-final"><MediaImage src={resize(scene.renders[0].final)} alt="Cyberpunk environment hasil render akhir"/></div><span className="comparison-label raw-label">SOLID VIEW</span><span className="comparison-label final-label">FINAL RENDER</span><div className="comparison-divider"><span><ChevronLeft size={14}/><ChevronRight size={14}/></span></div><input aria-label="Perbandingan sebelum dan sesudah render" aria-valuetext={`${cut}% solid, ${100-cut}% final render`} type="range" min="0" max="100" value={cut} onChange={e => { setManual(true); setCut(Number(e.target.value)); }}/></div><div className="comparison-caption"><span>GESER UNTUK MELIHAT PROSESNYA</span><span>DRAG / SCROLL</span></div></Reveal></section>;
}
function About({ settings, tools, steps, devices }) {
  const T = useT();
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 75%'] });
  const education = settings.education || [];
  const skills = settings.skills || [];
  return <section id="about" className="about section-wrap" ref={ref}>
    <div className="tp-grid tp-balanced">
      <ToolsStrip settings={settings} tools={tools}/>
      {devices && devices.length > 0 && <div className="setup-col">
        <Reveal><p className="eyebrow">{T.devices_eyebrow}</p><h3 className="panel-heading">{T.devices_title}</h3></Reveal>
        <DeviceList devices={devices}/>
      </div>}
    </div>
    <div className="pp-row" id="process"><ProcessPanel steps={steps}/></div>
  </section>;
}

const EXP_EN = {
  'Mengembangkan konsep dan naskah film pendek, serta memproduksi konten sinematik untuk brand café, fashion, dan hijab. Dari storytelling sampai penyelesaian visual.': 'Developing concepts and scripts for short films, and producing cinematic content for café, fashion, and hijab brands. From storytelling to final visuals.',
  'Compositing, CGI, matchmove, rotoscoping, dan breakdown editing. Terlibat dalam supervisi pengambilan gambar untuk kebutuhan post-production.': 'Compositing, CGI, matchmove, rotoscoping, and breakdown editing. Involved in on-set supervision for post-production needs.',
  'Terlibat dalam produksi film dan iklan, mempelajari pipeline studio, serta berkolaborasi dalam workflow visual effects dan animasi.': 'Contributed to film and commercial production, learned the studio pipeline, and collaborated on visual effects and animation workflows.',
  'Menyunting video review hotel untuk YouTube, memotret pernikahan, dan berkolaborasi dalam film pendek sebagai editor dan aktor.': 'Edited hotel review videos for YouTube, photographed weddings, and collaborated on short films as an editor and actor.',
  'Membuat konten gaming, coding, film pendek, dan eksperimen VFX. Tempat saya mencoba ide dan terus mengembangkan cara bercerita.': 'Creating gaming, coding, short film, and VFX experiment content. A place to try ideas and keep growing as a storyteller.',
  'SEKARANG': 'PRESENT', 'BULAN': 'MONTHS',
};
const CERT_EN = { 'Juara 1 Movie Event': '1st Place, Movie Event', 'Lulusan Terbaik 2': '2nd Best Graduate' };
const tEn = t => (t && EXP_EN[t]) || t;
const STAT_EN = { 'TAHUN DI INDUSTRI KREATIF': 'YEARS IN THE CREATIVE INDUSTRY', 'PROYEK FILM DAN CERITA': 'FILM & STORY PROJECTS' };
const dateEn = d => d ? d.replace('SEKARANG', 'PRESENT').replace('BULAN', 'MONTHS') : d;
const richOf = t => toHtml(tEn(t));
const shortOf = t => summaryOf(tEn(t));

function ExperienceModal({ experiences, onClose }) {
  const enabled = useContext(MotionContext);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return <motion.div className="exp-backdrop" role="dialog" aria-modal="true" aria-labelledby="exp-title" onClick={onClose} initial={enabled ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
    <motion.div className="exp-modal" onClick={e => e.stopPropagation()} initial={enabled ? { opacity: 0, y: 40, scale: 0.97 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.98 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}>
      <header className="exp-head"><div><p className="eyebrow">Experience</p><h3 id="exp-title">Work experience</h3></div><button className="exp-close" onClick={onClose} aria-label="Close"><X size={18}/></button></header>
      <div className="exp-body">
        {experiences.map(job => <article className="exp-item" key={job.id || job.title}>
          <p className="exp-date">{dateEn(job.date_label)}</p>
          <h4>{job.title}</h4>
          {job.place && <p className="exp-company">{job.place}</p>}
          <div className="exp-rich" dangerouslySetInnerHTML={{ __html: richOf(job.description) }}/>
        </article>)}
      </div>
    </motion.div>
  </motion.div>;
}

// Area yang bisa di-scroll; bawahnya memudar selama masih ada isi di bawah
function ScrollArea({ className = '', children }) {
  const ref = useRef(null);
  const [more, setMore] = useState(false);
  const check = () => { const el = ref.current; if (el) setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 8); };
  useEffect(() => {
    const el = ref.current; if (!el) return;
    check();
    const ro = new ResizeObserver(check); ro.observe(el); [...el.children].forEach(c => ro.observe(c));
    return () => ro.disconnect();
  }, [children]);
  return <div className={`scroll-wrap${more ? ' has-more' : ''}`}>
    <div ref={ref} className={`jp-scroll ${className}`} onScroll={check} tabIndex={0}>{children}</div>
  </div>;
}

// Popup "View details" untuk Education / Achievements (gaya sama dengan Experience)
function ListModal({ eyebrow, title, items, onClose }) {
  const enabled = useContext(MotionContext);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return <motion.div className="exp-backdrop" role="dialog" aria-modal="true" aria-labelledby="list-title" onClick={onClose} initial={enabled ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
    <motion.div className="exp-modal" onClick={e => e.stopPropagation()} initial={enabled ? { opacity: 0, y: 40, scale: 0.97 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.98 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}>
      <header className="exp-head"><div><p className="eyebrow">{eyebrow}</p><h3 id="list-title">{title}</h3></div><button className="exp-close" onClick={onClose} aria-label="Close"><X size={18}/></button></header>
      <div className="exp-body">
        {items.map((it, i) => <article className="exp-item" key={it.title + i}>
          {it.date && <p className="exp-date">{it.date}</p>}
          <h4>{it.title}</h4>
          {it.sub && <p className="exp-company">{it.sub}</p>}
          {it.text && <p className="exp-rich">{it.text}</p>}
        </article>)}
      </div>
    </motion.div>
  </motion.div>;
}

function Journey({ onProject, experiences, certificates, settings, awards = [] }) {
  const T = useT();
  const [details, setDetails] = useState(false);
  const [list, setList] = useState(null);
  const education = (settings.education || []).filter(e => e && e.title);
  const eduItems = education.map(e => ({ title: e.title, date: e.meta, text: e.text }));
  const achItems = awards.map(a => ({ title: a.title, date: a.year, sub: a.event }));
  return <section id="experience" className="journey section-wrap">
    <Reveal className="section-heading"><div><span className="eyebrow">{T.journey_eyebrow}</span><WipeReveal as="h2">{T.journey_title}<span className="accent">.</span></WipeReveal></div></Reveal>
    <div className="journey-grid"><Reveal className="education-panel jp-two"><h3 className="panel-heading">{T.edu_title}</h3>
      <div className="jp-block">
        <div className="jp-head"><p className="eyebrow accent">{T.edu_label}</p>{education.length > 0 && <button className="exp-more" onClick={() => setList('edu')}>{T.exp_more}<ChevronRight size={16}/></button>}</div>
        <ScrollArea>{education.map((e, i) => <div className="education-row" key={e.title + i}><strong>{e.title}</strong>{e.meta && <span>{e.meta}</span>}<p>{e.text}</p></div>)}</ScrollArea>
      </div>
      {awards.length > 0 && <div className="jp-block">
        <div className="jp-head"><p className="eyebrow accent">{T.ach_label}</p><button className="exp-more" onClick={() => setList('ach')}>{T.exp_more}<ChevronRight size={16}/></button></div>
        <ScrollArea>{awards.map((a, i) => <div className="education-row" key={(a.id || a.title) + i}><strong>{a.title}</strong>{a.year && <span>{a.year}</span>}{a.event && <p>{a.event}</p>}</div>)}</ScrollArea>
      </div>}
    </Reveal>
    <div className="experience-list">
      <div className="exp-list-head"><h3 className="panel-heading">{T.exp_title}</h3><button className="exp-more" onClick={() => setDetails(true)}>{T.exp_more}<ChevronRight size={16}/></button></div>
      <ScrollArea className="exp-scroll">{experiences.map((job, i) => <div className="experience-row exp-static" key={job.id || job.title}><span className="experience-date">{dateEn(job.date_label)}</span><div><h3>{job.title}</h3><span className="experience-place">{job.place}</span>{job.description && <p className="exp-short">{shortOf(job.description)}</p>}</div></div>)}</ScrollArea>
    </div></div>
    <AnimatePresence>{details && <ExperienceModal experiences={experiences} onClose={() => setDetails(false)}/>}</AnimatePresence>
    <AnimatePresence>{list && <ListModal key={list} eyebrow={list === 'edu' ? T.edu_label : T.ach_label} title={list === 'edu' ? T.edu_label : T.ach_label} items={list === 'edu' ? eduItems : achItems} onClose={() => setList(null)}/>}</AnimatePresence>
  </section>;
}

function Contact({ onProject, featured, settings }) {
  const T = useT();
  const [sent, setSent] = useState(false);
  const send = e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = `Hi Azizi, I’m ${data.get('name')}.\n\nProject type: ${data.get('type')}\n${data.get('message')}`;
    window.open(`https://wa.me/${settings.contact_whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    setSent(true);
  };
  return <section id="contact" className="contact section-wrap">
    <div className="contact-grid"><Reveal className="contact-intro"><span className="eyebrow">{T.contact_eyebrow}</span><WipeReveal as="h2" className="display">{T.contact_title_1}<br/>{T.contact_title_2}<span className="accent">.</span></WipeReveal><p>{T.contact_text_1}<br/>{T.contact_text_2}</p><div className="contact-actions"><Magnetic href={`https://wa.me/${settings.contact_whatsapp}`} target="_blank" rel="noopener noreferrer" className="contact-cta contact-btn"><span className="round-arrow"><ArrowUpRight size={21}/></span>{T.contact_cta}</Magnetic><a className="contact-secondary contact-btn" href={`mailto:${settings.contact_email}`}><span className="round-arrow"><Mail size={19}/></span>{T.contact_email_btn}</a>{settings.cv_url && <a className="contact-resume contact-btn" href={settings.cv_url} target="_blank" rel="noopener noreferrer"><span className="round-arrow"><Download size={19}/></span>{T.resume_label}</a>}</div></Reveal>
    <Reveal className="contact-links" delay={0.1}><a href={`mailto:${settings.contact_email}`}><GmailLogo/><span><small>{T.contact_label_email}</small>{settings.contact_email}</span><ArrowUpRight size={16}/></a><a href={settings.contact_instagram_url} target="_blank" rel="noopener noreferrer"><InstagramLogo/><span><small>{T.contact_label_instagram}</small>{settings.contact_instagram_handle}</span><ArrowUpRight size={16}/></a><a href={`https://wa.me/${settings.contact_whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsAppLogo/><span><small>{(() => { const l = T.contact_label_whatsapp || ''; const i = l.lastIndexOf('/'); return i >= 0 ? <><span className="cl-phone">{l.slice(0, i + 1)} </span>{l.slice(i + 1).trim()}</> : l; })()}</small>{settings.contact_phone_display}</span><ArrowUpRight size={16}/></a><div><MapPin/><span><small>{T.contact_label_location}</small>{(/^indramayu/i.test(settings.contact_location || '') ? (settings.hero_location || '') : (settings.contact_location || settings.hero_location || '')).replace(/[\u{1F1E6}-\u{1F1FF}]/gu, '').trim().replace(/(^|[\s,])([A-Za-z])([A-Za-z]*)/g, (m, sp, f, r) => sp + f.toUpperCase() + r.toLowerCase())}</span></div></Reveal>
</div>
    <Reveal><details className="project-brief"><summary><span className="brief-icon"><MessageCircle size={22}/></span><span className="brief-text"><b>{T.brief_title}</b><small>{T.brief_sub}</small></span><span className="brief-chips" aria-hidden="true">{String(T.brief_chips || '').split(',').map(c => c.trim()).filter(Boolean).map(c => <i key={c}>{c}</i>)}</span><Plus size={19}/></summary><form onSubmit={send}><label>Your name<input name="name" required placeholder="Name or brand" autoComplete="name" maxLength="100"/></label><label>Project type<select name="type"><option>Film & Video Editing</option><option>Commercial Content</option><option>Other collaboration</option></select></label><label className="brief-message">About the project<textarea name="message" required rows="3" placeholder="Share your idea, needs, and rough timeline…" maxLength="3000"/></label><button className="solid-button" type="submit">Continue on WhatsApp <ArrowUpRight size={18}/></button><p className="form-note" role="status">{sent ? 'Message drafted in WhatsApp. Press Send there to start the conversation.' : 'Your brief opens as a draft message in WhatsApp.'}</p></form></details></Reveal>
  </section>;
}

// Logo asli layanan kontak (ubin gaya ikon aplikasi)
const GmailLogo = () => <svg className="cl-brand" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#fff"/><g transform="translate(9 12.5) scale(.577)"><path fill="#4285f4" d="M3.5 42h8V22.5L0 13.875V38.5A3.5 3.5 0 0 0 3.5 42"/><path fill="#34a853" d="M40.5 42h8a3.5 3.5 0 0 0 3.5-3.5V13.875L40.5 22.5"/><path fill="#fbbc04" d="M40.5 7.5v15L52 13.875V9.25c0-4.326-4.937-6.792-8.4-4.2"/><path fill="#ea4335" d="M11.5 22.5v-15L26 18.375 40.5 7.5v15L26 33.375"/><path fill="#c5221f" d="M0 9.25v4.625L11.5 22.5v-15L8.4 5.05C4.937 2.458 0 4.924 0 9.25"/></g></svg>;
const InstagramLogo = () => <svg className="cl-brand" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="igg" cx="28%" cy="105%" r="130%"><stop offset="0" stopColor="#fdf497"/><stop offset=".08" stopColor="#fdf497"/><stop offset=".42" stopColor="#fd5949"/><stop offset=".62" stopColor="#d6249f"/><stop offset="1" stopColor="#285aeb"/></radialGradient></defs><rect width="48" height="48" rx="12" fill="url(#igg)"/><rect x="11" y="11" width="26" height="26" rx="8" fill="none" stroke="#fff" strokeWidth="3"/><circle cx="24" cy="24" r="6.3" fill="none" stroke="#fff" strokeWidth="3"/><circle cx="31.6" cy="16.4" r="1.9" fill="#fff"/></svg>;
const WhatsAppLogo = () => <svg className="cl-brand" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="wag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5af777"/><stop offset="1" stopColor="#1fb855"/></linearGradient></defs><rect width="48" height="48" rx="12" fill="url(#wag)"/><path d="M24 10.5a13.5 13.5 0 0 0-11.6 20.4L10.5 37.5l6.8-1.8A13.5 13.5 0 1 0 24 10.5z" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round"/><path fill="#fff" d="M19.3 17.2c-.3-.7-.6-.7-.9-.7h-.8c-.3 0-.7.1-1.1.5-.4.4-1.4 1.4-1.4 3.4s1.5 3.9 1.7 4.2c.2.3 2.8 4.5 6.9 6.1 3.4 1.3 4.1 1.1 4.8 1 .7-.1 2.4-1 2.7-1.9.3-.9.3-1.7.2-1.9-.1-.2-.4-.3-.8-.5l-2.7-1.3c-.4-.1-.6-.2-.9.2-.3.4-1 1.3-1.3 1.5-.2.3-.5.3-.9.1-.4-.2-1.7-.6-3.2-2-1.2-1.1-2-2.4-2.2-2.8-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.7.1-.3.1-.5 0-.7l-1.3-3z"/></svg>;
// Karya dengan video proses: tombol "Result" / "Process" untuk berpindah antara hasil akhir dan proses pengerjaannya.
function ProjectDialog(props) {
  const T = useT();
  const { project } = props;
  const hasProcess = !!(project.process_type && project.process_media);
  const [tab, setTab] = useState('result');
  const [switched, setSwitched] = useState(false);
  const proc = useMemo(() => hasProcess ? { ...project, type: project.process_type, media: project.process_media, renders: undefined, auto_video: '', auto_image: '', post: undefined, image: project.process_type === 'image' ? project.process_media : project.image, description: project.process_note || '', role: '' } : null, [project, hasProcess]);
  const pick = t => { setSwitched(true); setTab(t); };
  const tabs = hasProcess ? <div className="pd-tabs" role="tablist" aria-label="Result or process">
    {[['result', T.tab_result, Play], ['process', T.tab_process, Scissors]].map(([k, label, Icon]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => pick(k)}>{tab === k && <motion.span layoutId="pd-pill" className="pd-pill" transition={{ type: 'spring', stiffness: 420, damping: 32 }}/>}<Icon size={14}/>{label}</button>)}
  </div> : null;
  return <ProjectView key={tab} {...props} project={tab === 'process' && proc ? proc : project} tabs={tabs} intro={!switched}/>;
}
function ProjectView({ project, onClose, handle, avatar, tabs = null, intro = true }) {
  const T = useT();
  const ref = useRef(null);
  const [renderMode, setRenderMode] = useState('final');
  const [shot, setShot] = useState(0);
  const [mediaLoaded, setMediaLoaded] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [retried, setRetried] = useState(0);
  const enabled = useContext(MotionContext);
  const activeShot = project.type === 'render' ? project.renders[shot] : null;
  const embedType = activeShot?.video ? 'youtube' : activeShot?.drive ? 'drive' : project.type;
  const embedMedia = activeShot?.video || activeShot?.drive?.match(/\/d\/([^/]+)/)?.[1] || project.media;
  const [copied, setCopied] = useState(false);
  const [clipBad, setClipBad] = useState(false);   // video otomatis gagal: pakai embed Instagram
  const linkInfo = project.type === 'link' ? linkEmbed(project.media) : null;
  const isVideo = ['youtube', 'drive'].includes(embedType) || (!!linkInfo && !project.play_file);
  const isUpload = project.type === 'video' || (project.type === 'link' && !!project.play_file);
  const availableModes = [['layout', 'Layout'], ['solid', 'Solid'], ['material', 'Material'], ['lighting', 'Lighting'], ['final', 'Final render']].filter(([mode]) => activeShot?.[mode] && !(mode === 'solid' && activeShot.hideSolidMode));
  const effectiveMode = activeShot?.[renderMode] ? renderMode : availableModes[0]?.[0];
  const rendered = activeShot?.[effectiveMode] || activeShot?.image || project.image;
  const sourceUrl = embedType === 'youtube' ? `https://www.youtube.com/watch?v=${embedMedia}` : embedType === 'drive' ? `https://drive.google.com/file/d/${embedMedia}/view` : project.type === 'link' ? project.media : project.type === 'render' ? rendered : isUpload ? '' : project.media || project.image;
  const changeShot = next => { setMediaLoaded(false); setMediaFailed(false); setShot(next); };
  useEffect(() => {
    const previous = document.activeElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const listener = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const nodes = [...ref.current.querySelectorAll('button, a[href], input, select, textarea, iframe')].filter(n => !n.disabled && n.getClientRects().length);
        const first = nodes[0]; const last = nodes.at(-1);
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', listener);
    return () => { document.body.style.overflow = old; window.removeEventListener('keydown', listener); previous?.focus(); };
  }, [onClose]);
  useEffect(() => {
    if (!isVideo) return;
    const timer = setTimeout(() => { if (!mediaLoaded) setMediaFailed(true); }, 14000);
    return () => clearTimeout(timer);
  }, [mediaLoaded, retried, isVideo, embedMedia]);
  if (linkInfo?.name === 'Instagram') {
    const crop = linkInfo.kind === 'Reel', post = project.post;
    const clip = project.play_file || (!clipBad && project.auto_video) || '';
    return <motion.div className="dialog-backdrop ig-backdrop" initial={intro ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <button className="ig-close" onClick={onClose} aria-label="Close"><X size={22}/></button>
      <motion.div ref={ref} className={`ig-modal${clip ? ' vid' : ''}`} role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabIndex="-1" initial={enabled && intro ? { y: 40, scale: 0.97 } : false} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
        <div className="ig-media">
          {clip ? <div className="ig-frame pf-video"><video key={clip} src={clip} poster={project.image || project.auto_image || undefined} onError={() => { if (!project.play_file) setClipBad(true); }} controls autoPlay playsInline preload="metadata" controlsList="nodownload"/></div> : <div className={`ig-frame${crop ? ' crop' : ''}`}>
            {!mediaLoaded && <div className="media-loading" role="status">{mediaFailed ? <><p>Preview unavailable. Open it on Instagram.</p><button className="outline-button" onClick={() => { setMediaFailed(false); setMediaLoaded(false); setRetried(v => v + 1); }}>Coba lagi</button></> : <><span className={enabled ? 'loading-ring' : 'loading-ring paused'}/><p>Loading…</p></>}</div>}
            <iframe key={`${embedMedia}-${retried}`} src={linkInfo.src} title={project.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen onLoad={() => { setMediaLoaded(true); setMediaFailed(false); }} onError={() => setMediaFailed(true)}/>
          </div>}
        </div>
        <aside className="ig-side pf-side">
          {post ? <div className="pp-user">
            {post.avatar ? <img src={post.avatar} alt=""/> : <i>{project.title.trim().charAt(0).toUpperCase()}</i>}
            <div><h2 id="dialog-title">{project.title}</h2><small>@{post.handle}{project.role ? ` · ${project.role}` : ''}</small></div>
          </div> : <div className="pf-top">
            <span className="eyebrow">{[project.category, project.year].filter(Boolean).join(' / ')}</span>
            {tabs && <div className="pf-tabs">{tabs}</div>}
          </div>}
          {post ? <>
            <div className="pp-scroll" tabIndex="0" role="region" aria-label="Caption">
              {post.caption && <p>{post.caption}</p>}
              {post.date && <time dateTime={post.date}>{new Date(`${post.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time>}
            </div>
            {post.stats.length > 0 && <dl className="pp-stats">{post.stats.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{fmtShort(v)}</dd></div>)}</dl>}
          </> : <div className="pf-body">
            <h2 id="dialog-title">{project.title}</h2>
            {project.role && <span className="pf-role">{project.role}</span>}
            {project.description && <p>{project.description}</p>}
            <span className="pf-chip"><Instagram size={14}/>{linkInfo.kind} · Instagram</span>
          </div>}
          <div className="pf-actions">
            <a className="pf-btn primary" href={sourceUrl} target="_blank" rel="noopener noreferrer">{post ? (post.comments ? `${T.impact_comments} (${fmtShort(post.comments)})` : `${T.impact_open} Instagram`) : clip ? 'View on Instagram' : 'Watch full video'}<ArrowUpRight size={17}/></a>
            <button type="button" className="pf-btn" onClick={() => { try { navigator.clipboard.writeText(sourceUrl); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} }}>{copied ? <><Check size={16}/>Copied</> : <><Link2 size={16}/>Copy link</>}</button>
          </div>
        </aside>
      </motion.div>
    </motion.div>;
  }
  return <motion.div className="dialog-backdrop" initial={intro ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <motion.div ref={ref} className={`project-dialog${linkInfo?.tall ? " tall-layout" : ""}`} role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabIndex="-1" initial={enabled && intro ? { y: 45, scale: 0.97 } : false} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
      <div className="dialog-heading"><span className="eyebrow">{project.category} {project.year && ` / ${project.year}`}</span>{tabs}<button onClick={onClose} className="icon-button" aria-label="Close"><X/></button></div>
      <div className={`dialog-media ${!isVideo && !isUpload ? 'still' : ''}${isUpload ? ' native' : ''}${linkInfo?.tall ? ' tall' : ''}`}>
        {isVideo ? <>{!mediaLoaded && <div className="media-loading" role="status">{mediaFailed ? <><p>Preview unavailable. Open the original source to watch.</p><button className="outline-button" onClick={() => { setMediaFailed(false); setMediaLoaded(false); setRetried(v => v + 1); }}>Coba lagi</button></> : <><span className={enabled ? 'loading-ring' : 'loading-ring paused'}/><p>Loading film…</p></>}</div>}<iframe key={`${embedMedia}-${retried}`} src={linkInfo ? linkInfo.src : embedType === 'youtube' ? `https://www.youtube-nocookie.com/embed/${embedMedia}?autoplay=1&rel=0` : `https://drive.google.com/file/d/${embedMedia}/preview`} title={project.title} width="1280" height="720" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen onLoad={() => { setMediaLoaded(true); setMediaFailed(false); }} onError={() => setMediaFailed(true)}/></> : isUpload ? <video key={project.play_file || project.media} src={project.play_file || project.media} poster={project.image || undefined} controls autoPlay playsInline preload="metadata" controlsList="nodownload"/> : project.type === 'link' && !rendered ? <LinkCover url={project.media} title={project.title}/> : <MediaImage src={rendered} alt={project.title} priority/>}
      </div>
      {project.type === 'render' && (availableModes.length > 0 || project.renders.length > 1) && <div className="render-controls"><div role="group" aria-label="Tahap render">{availableModes.map(([mode, label]) => <button key={mode} className={effectiveMode === mode ? 'selected' : ''} onClick={() => setRenderMode(mode)} aria-pressed={effectiveMode === mode}>{label}</button>)}</div>{project.renders.length > 1 && <div className="shot-controls"><button className="icon-button" aria-label="Shot sebelumnya" onClick={() => changeShot((shot - 1 + project.renders.length) % project.renders.length)}><ChevronLeft/></button><span>SHOT {shot + 1} / {project.renders.length}</span><button className="icon-button" aria-label="Shot selanjutnya" onClick={() => changeShot((shot + 1) % project.renders.length)}><ChevronRight/></button></div>}</div>}
      <div className="dialog-description"><div>{linkInfo && <span className="platform-chip" data-p={linkInfo.name}>{linkInfo.name} · {linkInfo.kind}</span>}<h2 id="dialog-title">{project.title}</h2>{project.role && <span className="accent">{project.role}</span>}<p>{project.description}</p></div>{sourceUrl && <a className={`outline-button${linkInfo ? ' open-post' : ''}`} data-p={linkInfo?.name} href={sourceUrl} target="_blank" rel="noopener noreferrer">{project.type === 'website' ? 'Kunjungi website' : project.type === 'link' ? 'Open original post' : 'Open original source'}<ExternalLink size={15}/></a>}</div>
      {isVideo && <p className="embed-note">Jika video dibatasi oleh pemiliknya, gunakan “Open original source”.</p>}
    </motion.div>
  </motion.div>;
}

// <model-viewer> (Google) dimuat hanya jika ada perangkat dengan model 3D
function useModelViewer(on) {
  useEffect(() => {
    if (!on || customElements.get('model-viewer') || document.getElementById('mv-script')) return;
    const sc = document.createElement('script');
    sc.id = 'mv-script'; sc.type = 'module'; sc.async = true;
    sc.src = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
    document.head.appendChild(sc);
  }, [on]);
}
const safeModel = v => { const u = (v || '').trim(); return /^(https?:\/\/|\.\/Asset\/)\S+$/i.test(u) && !/\.\./.test(u.replace(/^https?:\/\//i, '')) ? u : ''; };

// Perangkat 3D dari foto: miring mengikuti kursor / jari, dan jika ada beberapa foto sudut, seret untuk memutar melewati sudut-sudut itu
function DeviceStage({ frames, alt, hint }) {
  const enabled = useContext(MotionContext);
  const box = useRef(null);
  const drag = useRef(null);
  const [idx, setIdx] = useState(0);
  const [active, setActive] = useState(false);
  const n = frames.length;
  const tilt = (e, extra = 0) => {
    const el = box.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${x * 36 + extra}deg`); el.style.setProperty('--rx', `${-y * 18}deg`);
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`); el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  };
  const reset = () => { const el = box.current; if (!el) return; el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--gx', '50%'); el.style.setProperty('--gy', '30%'); setActive(false); };
  const down = e => { if (e.pointerType === 'mouse' && e.button !== 0) return; drag.current = { x: e.clientX, i: idx, moved: false }; setActive(true); e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = e => {
    if (e.pointerType === 'mouse' || drag.current) tilt(e);
    const d = drag.current;
    if (d && n > 1) { const step = Math.round((e.clientX - d.x) / 70); if (step !== 0) d.moved = true; setIdx(((d.i - step) % n + n) % n); }
    if (!enabled) return;
  };
  const up = () => { drag.current = null; };
  const key = e => { if (n > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); setIdx(i => (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n); } };
  return <div className={`device-stage${active ? ' active' : ''}${enabled ? '' : ' still'}`} ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { up(); reset(); }} onPointerLeave={() => { up(); reset(); }} onKeyDown={key} tabIndex={n > 1 ? 0 : undefined} role="img" aria-label={`${alt}${n > 1 ? `, photo ${idx + 1} of ${n}. Use left and right arrow keys to rotate.` : ''}`}>
    <div className="device-sway"><div className="device-tilt">{frames.map((f, i) => <img key={f + i} src={f} alt="" draggable="false" className={i === idx ? 'on' : ''} loading={i === 0 ? 'eager' : 'lazy'}/>)}</div></div>
    <span className="device-floor" aria-hidden="true"/>
    <span className="device-glare" aria-hidden="true"/>
    {n > 1 && <div className="device-dots" aria-hidden="true">{frames.map((_, i) => <i key={i} className={i === idx ? 'on' : ''}/>)}</div>}
    <span className="device-hint" aria-hidden="true">↻ {hint}</span>
  </div>;
}

// Model 3D (.glb) dengan tombol sudut pandang, supaya semua sisi mudah dilihat
const MODEL_VIEWS = [['Front', '0deg 76deg'], ['Side', '90deg 76deg'], ['Back', '180deg 76deg'], ['Top', '-20deg 12deg']];
function ModelStage({ device, hint }) {
  const mv = useRef(null);
  const [cur, setCur] = useState('');
  const go = (name, orbit) => { const el = mv.current; if (!el) return; setCur(name); el.removeAttribute('auto-rotate'); el.cameraOrbit = `${orbit} auto`; };
  const spin = () => { const el = mv.current; if (!el) return; setCur(''); el.setAttribute('auto-rotate', ''); };
  return <div className="device-viewer">
    <model-viewer ref={mv} src={safeModel(device.model_url)} poster={device.image_url || undefined} alt={`3D model of ${device.name}`} camera-controls="" disable-zoom="" disable-pan="" camera-orbit="-28deg 74deg auto" field-of-view="26deg" min-camera-orbit="-Infinity 8deg auto" max-camera-orbit="Infinity 100deg auto" orbit-sensitivity="1.5" auto-rotate="" auto-rotate-delay="1500" rotation-per-second="20deg" shadow-intensity="1" shadow-softness="1" exposure="1.1" environment-image="neutral" interaction-prompt="none" touch-action="pan-y" reveal="auto" loading="lazy" style={{ width: '100%', height: '100%', '--poster-color': 'transparent', background: 'transparent' }}/>
    <span className="device-hint-top" aria-hidden="true">↻ {hint}</span>
    <div className="device-views" role="group" aria-label="Viewing angle">
      {MODEL_VIEWS.map(([n, o]) => <button key={n} type="button" className={cur === n ? 'on' : ''} onClick={() => go(n, o)}>{n}</button>)}
      <button type="button" className={cur === '' ? 'on' : ''} onClick={spin} aria-label="Auto rotate">360°</button>
    </div>
  </div>;
}

// Perangkat 3D asli (three.js, dimuat saat kartu terlihat). Jika WebGL tidak tersedia, jatuh ke foto.
const KIND3D = ['laptop', 'macbook', 'iphone'];
const devColor = (v, kind) => { const c = (v || '').trim(); if (kind === 'laptop') return c || '#2b2f38'; return !c || c.toLowerCase() === '#2b2f38' ? (kind === 'iphone' ? '#bdb5a9' : '#7d7e83') : c; };
function Device3D({ device, hint, fallback }) {
  const enabled = useContext(MotionContext);
  const kind = KIND3D.includes(device.view3d) ? device.view3d : 'laptop';
  const holder = useRef(null);
  const api = useRef(null);
  const [seen, setSeen] = useState(false);
  const [state, setState] = useState('idle');
  const [open, setOpen] = useState(true);
  const [view, setView] = useState(enabled ? '360' : '');
  useEffect(() => {
    const el = holder.current; if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return;
    let dead = false; setState('loading');
    const canvasOk = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
    if (!canvasOk) { setState('error'); return; }
    const url = new URL(kind === 'laptop' ? './Asset/js/laptop3d.js' : './Asset/js/device3d.js', document.baseURI).href;
    import(url).then(m => {
      if (dead) return;
      const color = devColor(device.body_color, kind);
      api.current = kind === 'laptop'
        ? m.mountLaptop(holder.current, { bodyColor: color, glowColor: device.glow_color || '#19e3ff', screenUrl: device.screen_url || '', title: device.name, autoRotate: enabled })
        : m.mountDevice(holder.current, { kind, bodyColor: color, screenUrl: device.screen_url || '', title: device.name, photoUrl: PORTRAIT_FALLBACK, autoRotate: enabled, onInteract: () => setView('') });
      setOpen(true); setView(enabled ? '360' : ''); setState('ready');
    }).catch(() => { if (!dead) setState('error'); });
    return () => { dead = true; if (api.current) { api.current.dispose(); api.current = null; } };
  }, [seen, kind, device.body_color, device.glow_color, device.screen_url, device.name, enabled]);
  if (state === 'error' && fallback) return fallback;
  if (kind !== 'laptop') {
    const pick = n => { setView(n); if (api.current) api.current.setView(n); };
    return <div className="device-viewer device-gl">
      <div className="device-3d-canvas" ref={holder} role="img" aria-label={`Interactive 3D model of ${device.name}. Drag to rotate.`}/>
      {state !== 'ready' && <span className="device-3d-loading">Loading 3D…</span>}
      <span className="device-hint-top" aria-hidden="true">↻ {hint}</span>
      {state === 'ready' && api.current && <div className="device-views" role="group" aria-label="Viewing angle">
        {api.current.views.map(n => <button key={n} type="button" className={view === n ? 'on' : ''} onClick={() => pick(n)}>{n}</button>)}
        <button type="button" className={view === '360' ? 'on' : ''} onClick={() => pick('360')} aria-label="Auto rotate">360°</button>
      </div>}
    </div>;
  }
  return <div className="device-3d">
    <div className="device-3d-canvas" ref={holder} role="img" aria-label={`Interactive 3D model of ${device.name}. Drag to rotate.`}/>
    {state !== 'ready' && <span className="device-3d-loading">Loading 3D…</span>}
    {state === 'ready' && <div className="device-3d-ui">
      <button type="button" onClick={() => setOpen(api.current.toggleLid())} aria-pressed={open}>{open ? 'Close lid' : 'Open lid'}</button>
      <button type="button" onClick={() => api.current.resetView()}>Reset view</button>
    </div>}
    <span className="device-hint" aria-hidden="true">↻ {hint}</span>
  </div>;
}

function DeviceList({ devices }) {
  const T = useT();
  const enabled = useContext(MotionContext);
  const rail = useRef(null);
  const [cur, setCur] = useState(0);
  useModelViewer(!!(devices && devices.some(d => !KIND3D.includes(d.view3d) && safeModel(d.model_url))));
  if (!devices || !devices.length) return null;
  const multi = devices.length > 1;
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // spesifikasi: HTML dari editor admin; teks biasa lama (satu baris = satu poin, "Label: isi") tetap terbaca
  const specsHtml = v => { const t = String(v || '').trim(); if (!t) return ''; if (/<\/?(p|ul|ol|li|br|strong|b|em|i|u|a|div|span)\b/i.test(t)) return toHtml(t); return `<ul>${t.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^([^:]{1,24}):\s*(.+)$/); return `<li>${m ? `<strong>${esc(m[1])}:</strong> ${esc(m[2])}` : esc(l)}</li>`; }).join('')}</ul>`; };
  const go = i => { const el = rail.current; if (!el) return; const n = devices.length, k = (i + n) % n; const li = el.children[k]; if (!li) return; el.scrollTo({ left: li.offsetLeft - el.children[0].offsetLeft, behavior: enabled ? 'smooth' : 'auto' }); setCur(k); };
  const onScroll = () => { const el = rail.current; if (!el) return; const w = el.children[0] ? el.children[0].offsetWidth + 16 : el.clientWidth; const k = Math.round(el.scrollLeft / w); if (k !== cur) setCur(Math.max(0, Math.min(devices.length - 1, k))); };
  const icon = d => d.view3d === 'iphone' ? <Smartphone size={15} aria-hidden="true"/> : <Laptop size={15} aria-hidden="true"/>;
  const stage = d => KIND3D.includes(d.view3d) ? <Device3D device={d} hint={T.device_hint} fallback={d.image_url ? <DeviceStage frames={[d.image_url]} alt={d.name} hint={T.device_hint}/> : null}/> : safeModel(d.model_url) ? <ModelStage device={d} hint={T.device_hint}/> : d.image_url ? <DeviceStage frames={[d.image_url, ...String(d.extra_images || '').split(/\r?\n/).map(u => u.trim()).filter(u => /^https?:\/\//i.test(u) || u.startsWith('./'))]} alt={d.name} hint={T.device_hint}/> : <span className="device-photo device-photo-empty" aria-hidden="true"/>;
  return <div className={`devices${multi ? ' devices-multi' : ''}`}>
    <p className="devices-title">{T.devices_title}</p>
    {multi && <div className="device-switch" role="tablist" aria-label="Choose a device">{devices.map((d, i) => <button key={d.id || d.name + i} type="button" role="tab" aria-selected={i === cur} className={i === cur ? 'on' : ''} onClick={() => go(i)}>{icon(d)}<span>{String(d.name || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim()}</span></button>)}</div>}
    <div className="device-rail">
      {multi && <button type="button" className="device-arrow prev" onClick={() => go(cur - 1)} aria-label="Previous device"><ChevronLeft size={20}/></button>}
      <ul className="device-list" ref={rail} onScroll={multi ? onScroll : undefined}>{devices.map((d, i) => <motion.li className={`device-card${KIND3D.includes(d.view3d) || safeModel(d.model_url) || d.image_url ? ' has-model' : ''}`} key={d.id || d.name + i} aria-hidden={multi && i !== cur ? true : undefined} {...(enabled ? { initial: { opacity: 0, y: 26 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.4 }, transition: { duration: 0.6, delay: 0.1, ease: EASE } } : {})}>
        {stage(d)}
        <div className="device-info"><h4>{d.name}</h4>{specsHtml(d.specs) && <div className="device-specs" dangerouslySetInnerHTML={{ __html: specsHtml(d.specs) }}/>}</div>
      </motion.li>)}</ul>
      {multi && <button type="button" className="device-arrow next" onClick={() => go(cur + 1)} aria-label="Next device"><ChevronRight size={20}/></button>}
    </div>
  </div>;
}

const DROP_TILT = [-5, 4, -8, 6, -3, 9, -6, 3];
function ToolsStrip({ settings, tools }) {
  const T = useT();
  const list = (tools && tools.length ? tools : DEFAULT_TOOLS);
  const enabled = useContext(MotionContext);
  const skills = settings.skills || [];
  const pit = useRef(null);
  const landed = useInView(pit, { once: true, amount: 0.45 });
  return <div className="tools-col" aria-label="Tools and skills">
    <Reveal><p className="eyebrow">{T.toolkit_eyebrow}</p><h3 className="panel-heading">{T.toolkit_title}</h3></Reveal>
    <div className="tk-card tk-one">
      <div className="tk-drop" ref={pit}>
        <p className="tk-drop-label">Software</p>
        <ul className="tk-pile" aria-label="Software I edit with">{list.map((t, i) => { const r = DROP_TILT[i % DROP_TILT.length]; return <motion.li key={(t.id || t.name) + i}
          style={{ zIndex: list.length - i }}
          initial={enabled ? { y: -420, rotate: r * 4, opacity: 0 } : false}
          animate={enabled ? (landed ? { y: 0, rotate: r, opacity: 1 } : { y: -420, rotate: r * 4, opacity: 0 }) : { rotate: r }}
          transition={{ y: { type: 'spring', stiffness: 170, damping: 11, mass: 1.1, delay: 0.15 + i * 0.16 }, rotate: { type: 'spring', stiffness: 120, damping: 9, delay: 0.15 + i * 0.16 }, opacity: { duration: 0.15, delay: 0.15 + i * 0.16 } }}
          drag={enabled} dragSnapToOrigin dragElastic={0.6} whileDrag={{ scale: 1.08, rotate: 0, zIndex: 20 }} whileHover={enabled ? { y: -6, rotate: 0, scale: 1.06, zIndex: 20 } : undefined}>
          {t.icon_url && <img src={t.icon_url} alt={t.name || 'Software'} width="104" height="104" draggable="false"/>}{t.name && <span className="tk-tip" aria-hidden="true">{t.name}</span>}
        </motion.li>; })}</ul>
      </div>
      {skills.length > 0 && <div className="tk-skillbox">
        <p className="tk-skill-title">{T.toolkit_label}</p>
        <ul className="tk-chips">{skills.map(s => <li key={s}>{s}</li>)}</ul>
      </div>}
    </div>
  </div>;
}

function FloatingCTA() {
  const T = useT();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let past = false, atContact = false;
    const upd = () => setShow(past && !atContact);
    const onScroll = () => { past = window.scrollY > 600; upd(); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const c = document.getElementById('contact');
    const io = c ? new IntersectionObserver(([e]) => { atContact = e.isIntersecting; upd(); }, { threshold: 0.25 }) : null;
    if (io) io.observe(c);
    return () => { window.removeEventListener('scroll', onScroll); io && io.disconnect(); };
  }, []);
  return <a className={`float-cta${show ? ' on' : ''}`} href="#contact" tabIndex={show ? 0 : -1} aria-hidden={!show}><Briefcase size={17}/>{T.float_cta}</a>;
}

function FloatingPortrait({ portraitUrl }) {
  const T = useT();
  const enabled = useContext(MotionContext);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const hero = document.getElementById('home');
    const about = document.getElementById('contact');
    if (!hero || !about) return;
    let heroPast = false, aboutReached = false;
    const update = () => setVisible(heroPast && !aboutReached);
    const heroObs = new IntersectionObserver(([e]) => { heroPast = !e.isIntersecting && e.boundingClientRect.top < 0; update(); }, { threshold: 0 });
    const aboutObs = new IntersectionObserver(([e]) => { aboutReached = e.isIntersecting; update(); }, { threshold: 0.15 });
    heroObs.observe(hero);
    aboutObs.observe(about);
    return () => { heroObs.disconnect(); aboutObs.disconnect(); };
  }, [enabled]);
  if (!enabled) return null;
  return <AnimatePresence>{visible && <motion.a className="floating-portrait" href="#contact" aria-label={T.float_cta} title={T.float_cta} initial={{ opacity: 0, scale: 0.6, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.6, y: -20 }} transition={{ duration: 0.5, ease: EASE }}>{portraitUrl && <img src={avatarFor(portraitUrl)} alt=""/>}</motion.a>}</AnimatePresence>;
}

function App() {
  const reduced = useReducedMotion();
  const [motionOn, setMotionOn] = useState(() => { try { return localStorage.getItem('azizi-motion') !== 'off'; } catch { return true; } });
  const enabled = motionOn && !reduced;
  const [theme, setTheme] = useState(() => { try { const t = localStorage.getItem('azizi-theme'); return t === 'dark' ? 'dark' : 'light'; } catch { return 'light'; } });
  const [project, setProject] = useState(null);
  const [projects, setProjects] = useState(() => readWork() || []);   // salinan terakhir tampil seketika
  const [archiveLoading, setArchiveLoading] = useState(() => !readWork());
  const [workMedia, setWorkMedia] = useState(() => readImpact()?.work || {});
  const archive = useMemo(() => projects.map(p => { const m = p.type === 'link' && workMedia[igCodeOf(p.media)]; return m ? { ...p, auto_image: p.image ? '' : imgApi(m.id, p.media), auto_video: m.video } : p; }), [projects, workMedia]);
  useEffect(() => {
    let active = true;
    supabase.from('projects').select('*').order('created_at', { ascending: true }).then(({ data, error }) => {
      if (!active) return;
      if (error) { console.error('Gagal memuat karya dari Supabase:', error.message); }
      else { setProjects(data || []); try { localStorage.setItem(WORK_KEY, JSON.stringify(data || [])); } catch {} }
      setArchiveLoading(false);
    });
    return () => { active = false; };
  }, []);
  // Karya unggulan dipilih dari admin (bintang); kalau belum ada yang dipilih, pakai daftar bawaan.
  const featured = useMemo(() => { const picked = archive.filter(p => p.featured === true); if (picked.length) return picked; const legacy = FEATURED_KEYS.map(key => archive.find(p => p.media === key || p.title === key)).filter(Boolean); return legacy.length ? legacy : archive.slice(0, 4); }, [archive]); // tanpa bintang: tampilkan karya pertama, jangan kosong
  const [settings, setSettings] = useState(() => {
    let cached = '';
    try { cached = localStorage.getItem('azizi-portrait') || ''; } catch {}
    let cv = ''; try { cv = localStorage.getItem('azizi-cv') || ''; } catch {}
    return { ...DEFAULT_SETTINGS, portrait_url: fixPortrait(cached), cv_url: cv };
  });
  const [experiences, setExperiences] = useState(DEFAULT_EXPERIENCES);
  const [awards, setAwards] = useState(DEFAULT_AWARDS);
  const [certificates, setCertificates] = useState(DEFAULT_CERTIFICATES);
  const [tools, setTools] = useState(null);
  const [clients, setClients] = useState(null);
  const [devices, setDevices] = useState(null);
  const [impacts, setImpacts] = useState(() => readImpact()?.rows || null);
  const [impactStats, setImpactStats] = useState(() => readImpact()?.stats || null);
  const loadImpact = useRef(id => fetch(`/api/impact?id=${id}`).then(r => r.json()).catch(() => ({ status: 'error' })).then(v => setImpactStats(s => v.periods || !s?.[id]?.periods ? { ...s, [id]: { ...v, done: true } } : s))).current;
  useEffect(() => {
    const load = () => fetch('/api/impact?all=1').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(v => {
      setImpactStats(s => { const n = { ...v.stats }; for (const k in s) if (n[k] && !n[k].periods && s[k].done) n[k] = s[k]; return n; });
      setImpacts(r => r && fresh.current ? r : v.rows); setWorkMedia(v.work || {}); saveImpact(v);
    }).catch(() => setImpactStats(s => s || {}));
    load();
    // Perbarui sendiri selama halaman terbuka
    const t = setInterval(() => { if (!document.hidden) load(); }, 10 * 60e3);
    return () => clearInterval(t);
  }, []);
  const fresh = useRef(false);   // daftar akun dari database sudah masuk
  const [steps, setSteps] = useState(null);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  useEffect(() => {
    let active = true;
    supabase.from('site_settings').select('*').eq('id', 1).single().then(({ data, error }) => {
      if (!active) return;
      if (!error && data) {
        setSettings(s => ({ ...s, ...freshContact(data), portrait_url: fixPortrait(data.portrait_url) }));
        try { if (data.portrait_url) localStorage.setItem('azizi-portrait', fixPortrait(data.portrait_url)); if (data.cv_url) localStorage.setItem('azizi-cv', data.cv_url); else localStorage.removeItem('azizi-cv'); } catch {}
      }
      setSettings(s => s.portrait_url ? s : { ...s, portrait_url: './Asset/img/azizi-portrait.png' });
    });
    supabase.from('experience').select('*').order('sort_order', { ascending: true }).then(({ data, error }) => {
      if (active && !error && data && data.length) setExperiences(data);
    });
    supabase.from('awards').select('*').order('sort_order', { ascending: true }).then(({ data, error }) => {
      if (active && !error && data && data.length) setAwards(data);
    });
    supabase.from('certificates').select('*').order('sort_order', { ascending: true }).then(({ data, error }) => {
      if (active && !error && data && data.length) setCertificates(data);
    });
    supabase.from('clients').select('*').order('sort_order', { ascending: true }).then(({ data, error }) => {
      if (active && !error && data && data.length) setClients(data);
    });
    supabase.from('impacts').select('*').order('sort_order', { ascending: true }).then(({ data, error }) => {
      if (active && !error && data) { fresh.current = true; setImpacts(data); }
    });
    supabase.from('devices').select('*').order('sort_order', { ascending: true }).then(({ data, error }) => {
      if (active && !error && data && data.length) setDevices(data);
    });
    supabase.from('tools').select('*').order('sort_order', { ascending: true }).then(({ data, error }) => {
      if (active && !error && data && data.length) setTools(data);
    });
    supabase.from('process_steps').select('*').order('sort_order', { ascending: true }).then(({ data, error }) => {
      if (active && !error && data && data.length) setSteps(data);
    });
    supabase.from('categories').select('*').order('sort_order', { ascending: true }).then(({ data, error }) => {
      if (active && !error && data && data.length) setCategories(['All', ...data.map(c => c.name)]);
    });
    return () => { active = false; };
  }, []);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 28, restDelta: 0.001 });
  useEffect(() => { document.documentElement.dataset.motion = enabled ? 'on' : 'off'; }, [enabled]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#1a1f2b' : '#f7f8fb');
    try { localStorage.setItem('azizi-theme', theme); } catch {}
  }, [theme]);
  const toggleTheme = e => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    if (!enabled) { setTheme(next); return; }
    const r = e && e.currentTarget ? e.currentTarget.getBoundingClientRect() : null;
    const x = r ? r.left + r.width / 2 : window.innerWidth - 60, y = r ? r.top + r.height / 2 : 40;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    if (document.startViewTransition) {
      root.dataset.vt = 'on';
      const t = document.startViewTransition(() => { flushSync(() => setTheme(next)); root.dataset.theme = next; });
      t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
      t.finished.finally(() => { delete root.dataset.vt; });
    } else {
      root.classList.add('theme-fade');
      setTheme(next);
      setTimeout(() => root.classList.remove('theme-fade'), 600);
    }
  };
  const toggle = () => { setMotionOn(!motionOn); try { localStorage.setItem('azizi-motion', motionOn ? 'off' : 'on'); } catch {} };
    const close = React.useCallback(() => setProject(null), []);
  const texts = useMemo(() => { const o = { ...DEFAULT_TEXTS }; Object.entries(settings.texts || {}).forEach(([k, v]) => { if (typeof v === 'string' && v.trim()) o[k] = v; }); return o; }, [settings.texts]);
  return <MotionContext.Provider value={enabled}><TextsContext.Provider value={texts}>
    <MotionConfig reducedMotion={enabled ? 'user' : 'always'} transition={{ ease: EASE }}>
      <a className="skip-link" href="#portfolio">Skip to work</a>
      <div className="float-dock"><FloatingPortrait portraitUrl={settings.portrait_url}/><FloatingCTA/></div>
      <motion.div className="reading-progress" style={{ scaleX: enabled ? progress : scrollYProgress }}/>
      <Header enabled={enabled} onToggle={toggle} theme={theme} onToggleTheme={toggleTheme} hasImpact={!!impacts?.length}/>
      <main>
        <Hero onProject={setProject} featured={featured} settings={settings}/>
        <ClientsStrip clients={clients}/>
        <ImpactSection impacts={impacts} stats={impactStats} loadOne={loadImpact} onOpen={setProject}/>
        <About settings={settings} tools={tools} steps={steps} devices={devices}/>
        <Portfolio onProject={setProject} archive={archive} featured={featured} loading={archiveLoading} categories={categories}/>
        <Journey onProject={setProject} experiences={experiences} certificates={certificates} settings={settings} awards={awards}/>
        <Contact onProject={setProject} featured={featured} settings={settings}/>
      </main>
      <footer className="footer">
        <a className="wordmark" href="#home">Azizi</a>
        <span>© {new Date().getFullYear()} {texts.hero_name}. {texts.footer_text}</span>
        <div>
          <a href={settings.contact_instagram_url} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${settings.contact_instagram_handle}`}><Instagram size={17}/></a>
          <a href="#home" aria-label="Kembali ke atas"><ArrowUpRight size={18}/></a>
        </div>
      </footer>
      <AnimatePresence>{project && <ProjectDialog key={project.title} project={project} onClose={close} handle={settings.contact_instagram_handle} avatar={avatarFor(settings.portrait_url)}/>}</AnimatePresence>
    </MotionConfig>
  </TextsContext.Provider></MotionContext.Provider>;
}

createRoot(document.getElementById('root')).render(<App/>);
