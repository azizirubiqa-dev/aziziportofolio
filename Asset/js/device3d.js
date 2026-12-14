// Perangkat 3D interaktif (three.js) dibangun dari geometri: MacBook Pro 16″ dan iPhone 16 Pro.
// Ukuran mengikuti dimensi asli (1 unit ≈ 10 cm). Dimuat on-demand; three.js dari CDN lewat import map di index.html.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", sans-serif';
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

// Siluet logo apel dalam kotak 24×24 (y ke atas). Dipakai bersama oleh THREE.Shape dan canvas 2D.
function traceAppleBody(p) {
  p.moveTo(12, 17.2);
  p.bezierCurveTo(10.5, 18.4, 7.5, 18.8, 5.6, 17.6);
  p.bezierCurveTo(2.6, 15.8, 1.6, 12.2, 2.4, 8.8);
  p.bezierCurveTo(3.2, 5.2, 5.4, 1.4, 7.8, 1.0);
  p.bezierCurveTo(9.4, 0.8, 10.4, 1.7, 12, 1.7);
  p.bezierCurveTo(13.6, 1.7, 14.6, 0.8, 16.2, 1.0);
  p.bezierCurveTo(18.2, 1.3, 19.8, 3.6, 21.0, 6.2);
  p.bezierCurveTo(18.4, 7.4, 17.3, 9.6, 17.5, 11.4);
  p.bezierCurveTo(17.7, 13.2, 18.8, 14.4, 20.2, 15.0);
  p.bezierCurveTo(18.8, 17.6, 16.6, 18.6, 14.6, 18.2);
  p.bezierCurveTo(13.6, 18.0, 12.8, 17.6, 12, 17.2);
}
function traceAppleLeaf(p) {
  p.moveTo(12.2, 19.4);
  p.bezierCurveTo(12.1, 21.4, 13.8, 23.4, 16.2, 23.8);
  p.bezierCurveTo(16.4, 21.6, 14.6, 19.6, 12.2, 19.4);
}
function drawAppleLogo(g, x, y, size, color) {
  g.save(); g.translate(x, y + size); g.scale(size / 24, -size / 24); g.fillStyle = color;
  g.beginPath(); traceAppleBody(g); traceAppleLeaf(g); g.fill(); g.restore();
}
function appleLogoGeo(height) {
  const a = new THREE.Shape(); traceAppleBody(a);
  const b = new THREE.Shape(); traceAppleLeaf(b);
  const geo = new THREE.ShapeGeometry([a, b], 18);
  const s = height / 22.8; geo.translate(-11.7, -12.4, 0); geo.scale(s, s, 1);
  return geo;
}

// Layar MacBook: workspace ala After Effects (layout umum panel Project, Composition, Properties, Timeline).
// Isi komposisinya foto pemilik portofolio + judul sendiri. Foto dimuat async lalu tekstur diperbarui.
function aeScreen(title, photoUrl) {
  const W = 2048, H = 1324;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const txt = (s, x, y, size = 15, col = 'rgba(255,255,255,.78)', weight = 500, align = 'left') => { g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); g.textAlign = 'left'; };
  const box = (x, y, w, h, col, r = 0) => { g.fillStyle = col; if (r) { rr(g, x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h); };
  const BLUE = '#2d8ceb', PANEL = '#232323', HEAD = '#1b1b1b', LINE = 'rgba(255,255,255,.07)';
  // area komposisi (16:9)
  const VX = 636, VY = 222, VW = 796, VH = 616;
  const drawComp = (img) => {
    g.save(); g.beginPath(); g.rect(VX, VY, VW, VH); g.clip();
    const sky = g.createLinearGradient(VX, VY, VX + VW, VY + VH); sky.addColorStop(0, '#1f6fd1'); sky.addColorStop(.5, '#46a6e8'); sky.addColorStop(1, '#0d3b8c');
    g.fillStyle = sky; g.fillRect(VX, VY, VW, VH);
    [[VX + VW * .82, VY + VH * .3, 260, 'rgba(255,60,170,.55)'], [VX + VW * .15, VY + VH * .9, 300, 'rgba(255,220,60,.35)']].forEach(([x, y, r, col]) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(VX, VY, VW, VH); });
    if (img) { const ih = VH * 1.08, iw = ih * img.width / img.height; g.drawImage(img, VX + VW * .64 - iw / 2, VY + VH * .04, iw, ih); }
    txt('AN ORIGINAL EDIT', VX + 34, VY + 44, 19, '#ffd60a', 600);
    txt('STARRING', VX + 96, VY + VH * .62, 24, '#ffd60a', 600);
    g.font = `900 188px "Futura", "Avenir Next Condensed", "Arial Black", ${FONT}`; g.textBaseline = 'alphabetic';
    g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#ffe600'; g.strokeText('AZIZI', VX + 30, VY + VH - 36);
    g.fillStyle = '#ff2fa8'; g.fillText('AZIZI', VX + 30, VY + VH - 36);
    txt('VIDEO EDITOR · CONTENT CREATOR', VX + 36, VY + 78, 17, 'rgba(255,255,255,.95)', 700);
    g.restore();
  };
  // latar
  box(0, 0, W, H, '#0e0e0e');
  // menu bar macOS
  const mb = g.createLinearGradient(0, 0, W, 0); mb.addColorStop(0, '#1d2340'); mb.addColorStop(1, '#2b2350'); box(0, 0, W, 44, mb);
  drawAppleLogo(g, 30, 10, 23, '#fff');
  let mx = 78; const notchL = W / 2 - 110, notchR = W / 2 + 110;
  ['After Effects', 'File', 'Edit', 'Composition', 'Layer', 'Effect', 'Animation', 'View', 'Window', 'Help'].forEach((t, i) => {
    g.font = `${i ? 500 : 700} 20px ${FONT}`; const w = g.measureText(t).width;
    if (mx + w > notchL && mx < notchR) mx = notchR;
    txt(t, mx, 23, 20, '#fff', i ? 500 : 700); mx += w + 24;
  });
  txt('Sat 14 Dec  9:41', W - 28, 23, 20, '#fff', 500, 'right');
  g.strokeStyle = '#fff'; g.lineWidth = 2; rr(g, W - 330, 14, 34, 17, 4); g.stroke(); box(W - 327, 17, 25, 11, '#fff', 2);
  g.beginPath(); g.arc(W - 262, 23, 8, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(W - 256, 29); g.lineTo(W - 250, 35); g.stroke();
  // title bar + toolbar
  box(0, 44, W, 34, '#2a2a2a');
  ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(20 + i * 22, 61, 7, 0, Math.PI * 2); g.fill(); });
  txt('Azizi_Showreel_2026.aep', W / 2, 61, 15, 'rgba(255,255,255,.6)', 500, 'center');
  box(0, 78, W, 50, HEAD);
  for (let i = 0; i < 18; i++) {
    const x = 30 + i * 30 + (i > 2 ? 14 : 0) + (i > 8 ? 14 : 0);
    g.strokeStyle = i === 5 ? '#fff' : 'rgba(255,255,255,.72)'; g.lineWidth = 2;
    if (i === 5) box(x - 12, 90, 26, 26, BLUE, 5);
    g.beginPath(); if (i % 3 === 0) g.rect(x - 7, 96, 14, 14); else if (i % 3 === 1) { g.moveTo(x - 6, 95); g.lineTo(x + 6, 103); g.lineTo(x - 6, 111); g.closePath(); } else g.arc(x, 103, 7, 0, Math.PI * 2); g.stroke();
  }
  txt('Set', 660, 103, 15); box(690, 91, 120, 24, '#2c2c2c', 5); txt('Orientation  ⌄', 700, 103, 14, 'rgba(255,255,255,.8)'); txt('for 3D layers', 822, 103, 14);
  [['Default', 1], ['Review'], ['Learn'], ['Small Screen'], ['Standard'], ['Libraries']].forEach(([t, on], i) => { const x = 1220 + i * 118; txt(t, x, 103, 15, on ? '#fff' : 'rgba(255,255,255,.62)', on ? 600 : 500); if (on) box(x, 118, 56, 2, BLUE); });
  // panel helper
  const panel = (x, y, w, h, tabs) => {
    box(x, y, w, h, PANEL, 6); box(x, y, w, 34, HEAD, 6); box(x, y + 28, w, 6, HEAD);
    let tx = x + 14; tabs.forEach((t, i) => { txt(t, tx, y + 17, 15, i ? 'rgba(255,255,255,.55)' : '#fff', i ? 500 : 600); g.font = `600 15px ${FONT}`; const tw = g.measureText(t).width; if (!i) box(tx, y + 31, tw, 2, BLUE); tx += tw + 30; });
  };
  // Project
  panel(6, 132, 616, 748, ['Project', 'Effect Controls Title']);
  const th = g.createLinearGradient(16, 176, 136, 256); th.addColorStop(0, '#ff2fa8'); th.addColorStop(1, '#2d8ceb'); box(18, 178, 120, 78, th, 4);
  txt('Client_UGC_Hook.mov ▾', 152, 186, 15, '#fff', 600);
  ['1080 x 1920 (1.00)', 'Δ 0:00:00:15, 30.00 fps', 'Millions of Colors', '48.000 kHz / 32 bit U / Stereo'].forEach((s, i) => txt(s, 152, 210 + i * 18, 13, 'rgba(255,255,255,.6)'));
  box(18, 290, 592, 28, '#1a1a1a', 6); txt('⌕', 30, 304, 15, 'rgba(255,255,255,.5)');
  txt('Name', 40, 340, 13, 'rgba(255,255,255,.5)'); txt('Type', 300, 340, 13, 'rgba(255,255,255,.5)'); txt('Size', 440, 340, 13, 'rgba(255,255,255,.5)'); txt('Frame', 540, 340, 13, 'rgba(255,255,255,.5)');
  const LAB = ['#e8c547', '#4fb3a9', '#b46bd6', '#e85e9a', '#5b8def', '#9ad16b'];
  const rows = [['▾', 'Footage', 'Folder', '', '', 0], ['', 'Client_UGC_01.mp4', 'QuickTime', '145 MB', '30', 1], ['', 'Hook_Take3.mov', 'QuickTime', '96 MB', '30', 1], ['', 'BRoll_Cafe.mov', 'QuickTime', '214 MB', '60', 1], ['', 'Product_Closeup.mov', 'QuickTime', '88 MB', '60', 1, true], ['', 'Unboxing_Wide.mov', 'QuickTime', '173 MB', '30', 1], ['', 'Voiceover_Final.wav', 'WAV', '24 MB', '', 4], ['▾', 'Stills', 'Folder', '', '', 0], ['', 'Brand_Logo.png', 'PNG file', '3.5 MB', '', 2], ['', 'Title_Card_V3.png', 'PNG file', '12 MB', '', 2], ['▾', 'Typography', 'Folder', '', '', 0], ['', 'Lower_Third.png', 'PNG file', '4.6 MB', '', 2], ['', 'Main Titles', 'Composition', '', '30', 3], ['', 'Reel_9x16', 'Composition', '', '30', 3]];
  rows.forEach(([ar, n, t, s, f, lab, sel], i) => {
    const y = 364 + i * 33; if (sel) box(10, y - 15, 608, 30, 'rgba(255,255,255,.1)');
    const ind = ar ? 18 : 44; txt(ar || '▫', ind, y, 13, 'rgba(255,255,255,.6)'); txt(n, ind + 22, y, 15, sel ? '#fff' : 'rgba(255,255,255,.82)');
    box(282, y - 6, 12, 12, LAB[lab]); txt(t, 302, y, 14, 'rgba(255,255,255,.7)'); txt(s, 440, y, 14, 'rgba(255,255,255,.7)'); txt(f, 552, y, 14, 'rgba(255,255,255,.7)');
  });
  box(6, 846, 616, 34, HEAD); txt('8 bpc', 340, 863, 14, 'rgba(255,255,255,.7)');
  // Composition
  panel(628, 132, 812, 748, ['Composition Main Titles']);
  box(642, 176, 106, 30, '#3a3a3a', 6); txt('Main Titles', 654, 191, 14, '#fff', 500);
  box(628, 214, 812, 632, '#151515');
  drawComp(null);
  box(628, 846, 812, 34, HEAD);
  txt('89.3 %   ⌄', 660, 863, 15, BLUE, 600); box(760, 851, 100, 24, '#2c2c2c', 5); txt('(Full)   ⌄', 772, 863, 14, '#fff');
  ['#d94b4b', '#4bd98a', '#4b8bd9'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(1010 + i * 8, 863, 6, 0, Math.PI * 2); g.fill(); });
  txt('0;00;06;01', 1300, 863, 15, '#fff', 500);
  // Properties
  panel(1446, 132, 596, 1192, ['Properties: Title']);
  txt('Layer Transform', 1462, 190, 15, '#fff', 600); txt('Reset', 1650, 190, 14, BLUE, 500);
  [['Anchor Point', '0', '0'], ['Position', '-275.7', '420.8'], ['Scale', '100%', '100%'], ['Rotation', '0x+0°', ''], ['Opacity', '100%', '']].forEach(([n, a, b], i) => {
    const y = 222 + i * 32; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.beginPath(); g.arc(1482, y, 7, 0, Math.PI * 2); g.stroke();
    txt(n, 1504, y, 15, 'rgba(255,255,255,.82)'); txt(a, 1660, y, 15, BLUE, 500); box(1660, y + 11, 64, 1, 'rgba(45,140,235,.6)'); if (b) { txt(b, 1750, y, 15, BLUE, 500); box(1750, y + 11, 64, 1, 'rgba(45,140,235,.6)'); }
  });
  box(1458, 392, 572, 1, LINE);
  txt('Text', 1462, 418, 15, '#fff', 600);
  box(1462, 440, 560, 32, '#1a1a1a', 6); txt('Futura', 1474, 456, 15, '#fff'); txt('⌄', 2006, 456, 15, '#fff', 500, 'right');
  box(1462, 482, 560, 32, '#1a1a1a', 6); txt('Extra Bold', 1474, 498, 15, '#fff'); txt('⌄', 2006, 498, 15, '#fff', 500, 'right');
  txt('T  150 px  ⌄', 1474, 540, 15, BLUE, 500); txt('Auto  ⌄', 1760, 540, 15, BLUE, 500);
  box(1474, 566, 18, 18, '#ff2fa8', 3); txt('Fill', 1502, 575, 15); box(1474, 596, 18, 18, '#ffe600', 3); txt('Stroke  10 px', 1502, 605, 15);
  box(1458, 636, 572, 1, LINE);
  txt('Paragraph', 1462, 662, 15, '#fff', 600);
  for (let i = 0; i < 7; i++) { const x = 1474 + i * 40; if (!i) box(x - 6, 678, 32, 28, '#3a3a3a', 5); for (let k = 0; k < 4; k++) box(x + (i === 1 && k % 2 ? 4 : 0), 684 + k * 5, k % 2 ? 14 : 20, 2, 'rgba(255,255,255,.75)'); }
  [['0 px', 1500, 740], ['0 px', 1700, 740], ['0 px', 1500, 776], ['0 px', 1700, 776]].forEach(([t, x, y]) => { txt(t, x, y, 15, BLUE, 500); box(x, y + 11, 60, 1, 'rgba(45,140,235,.6)'); });
  box(1458, 812, 572, 1, LINE);
  txt('Text Animation', 1462, 838, 15, '#fff', 600); box(1474, 858, 150, 32, '#2c2c2c', 6); txt('+  Add Animator', 1488, 874, 14, '#fff');
  box(1458, 912, 572, 1, LINE);
  txt('Align', 1462, 938, 15, '#fff', 600); txt('Align Layers to:', 1474, 972, 14); box(1600, 958, 130, 28, '#2c2c2c', 5); txt('Composition  ⌄', 1610, 972, 14, '#fff');
  for (let i = 0; i < 6; i++) { const x = 1480 + i * 44; box(x, 1006, 3, 24, 'rgba(255,255,255,.75)'); box(x + 6, 1010, 14, 6, 'rgba(255,255,255,.75)'); box(x + 6, 1020, 22, 6, 'rgba(255,255,255,.75)'); }
  txt('Distribute Layers:', 1474, 1066, 14);
  for (let i = 0; i < 6; i++) { const x = 1480 + i * 44; box(x, 1088, 24, 3, 'rgba(255,255,255,.75)'); box(x + 6, 1096, 12, 10, 'rgba(255,255,255,.6)'); }
  box(1446, 1270, 596, 54, HEAD); txt('Preview  ≡', 1462, 1290, 15, '#fff', 600);
  // Timeline
  panel(6, 886, 1434, 438, ['Main Titles', 'Reel_9x16']);
  g.strokeStyle = BLUE; g.lineWidth = 2; rr(g, 6, 886, 1434, 438, 6); g.stroke();
  txt('0;00;06;01', 18, 942, 24, BLUE, 600); txt('00181 (29.97 fps)', 18, 964, 12, 'rgba(45,140,235,.7)');
  box(190, 930, 260, 26, '#1a1a1a', 6);
  txt('#', 120, 990, 12, 'rgba(255,255,255,.5)'); txt('Layer Name', 150, 990, 13, 'rgba(255,255,255,.5)'); txt('Parent & Link', 470, 990, 13, 'rgba(255,255,255,.5)');
  const TL = 600, TR = 1426, ticks = 6;
  for (let i = 0; i < ticks; i++) { const x = TL + 10 + i * ((TR - TL - 20) / (ticks - 1)); txt(`${i * 5}s`, x, 948, 13, 'rgba(255,255,255,.6)', 500, 'center'); box(x, 958, 1, 8, 'rgba(255,255,255,.35)'); }
  box(TL, 924, TR - TL, 6, '#3a3a3a', 3); box(TL, 924, TR - TL - 20, 6, BLUE, 3);
  box(TL, 976, TR - TL, 4, '#26c281');
  const layers = [['T', 'AN ORIGINAL EDIT', LAB[5], [0, .2], '#2f6b3a', true], ['T', 'STARRING', LAB[5], [.08, .26], '#3d8a4a', true], ['▫', 'Azizi_Portrait.png', LAB[1], [0, .48], '#2f6f76'], ['▫', 'Client_UGC_01.mp4', LAB[3], [.47, .6], '#8a3f78'], ['▫', 'BRoll_Cafe.mov', LAB[0], [.7, .82], '#8a7a2f'], ['▫', 'Product_Closeup.mov', LAB[4], [.6, .67], '#3c4f8f'], ['▫', 'Unboxing_Wide.mov', LAB[5], [.82, 1], '#3d7a3d'], ['▫', 'Voiceover_Final.wav', LAB[2], [0, 1], '#5d3f7a']];
  let ly = 1008;
  layers.forEach(([ic, n, lab, [a, b], col, kf], i) => {
    if (i === 1) box(6, ly - 14, 1434, 28, 'rgba(255,255,255,.08)');
    txt('◉', 20, ly, 13, 'rgba(255,255,255,.6)'); txt(i > 2 ? '◀)' : '', 42, ly, 12, 'rgba(255,255,255,.5)');
    txt('›', 90, ly, 15, 'rgba(255,255,255,.6)'); txt(String(i + 1), 120, ly, 14, 'rgba(255,255,255,.75)'); box(104, ly - 6, 10, 12, lab);
    txt(ic, 146, ly, 14, '#fff', 700); txt(n, 168, ly, 15, i === 1 ? '#fff' : 'rgba(255,255,255,.85)');
    box(470, ly - 12, 110, 24, '#1a1a1a', 4); txt('None  ⌄', 482, ly, 13, 'rgba(255,255,255,.7)');
    box(TL + (TR - TL) * a, ly - 11, (TR - TL) * (b - a), 22, col, 2);
    ly += 30;
    if (kf) { txt('Position', 190, ly, 14, 'rgba(255,255,255,.7)'); txt('-275.7,420.8', 300, ly, 14, BLUE, 500); [a + .01, b * .55, b - .01].forEach(k => { g.save(); g.translate(TL + (TR - TL) * k, ly); g.rotate(Math.PI / 4); box(-5, -5, 10, 10, '#d8d8d8'); g.restore(); }); ly += 30; }
  });
  const px = TL + (TR - TL) * .2; box(px, 930, 2, 394, BLUE); g.fillStyle = BLUE; g.beginPath(); g.moveTo(px - 8, 932); g.lineTo(px + 10, 932); g.lineTo(px + 1, 946); g.fill();
  box(6, 1296, 1434, 28, HEAD); txt('Frame Render Time: 0ms', 120, 1310, 13, 'rgba(255,255,255,.6)'); txt('Toggle Switches / Modes', 560, 1310, 13, 'rgba(255,255,255,.6)');
  // foto dimuat menyusul
  if (photoUrl) { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => { drawComp(img); tex.needsUpdate = true; }; img.src = photoUrl; }
  return tex;
}

// Layar iPhone: lock screen iOS dengan jam saat ini
function phoneScreen() {
  return canvasTex(642, 1392, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w * .4, h); bg.addColorStop(0, '#0b1a4a'); bg.addColorStop(.5, '#3446c9'); bg.addColorStop(1, '#0d0f2b'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    [[w * .85, h * .62, 460, 'rgba(255,120,190,.6)'], [w * .1, h * .82, 420, 'rgba(70,220,255,.45)'], [w * .3, h * .35, 330, 'rgba(140,110,255,.55)']].forEach(([x, y, r, c]) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); });
    const now = new Date();
    g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = `600 30px ${FONT}`; g.textAlign = 'left'; g.fillText('Telkomsel', 46, 52);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.5; rr(g, w - 92, 40, 46, 23, 7); g.stroke(); g.fillStyle = '#fff'; rr(g, w - 88, 44, 32, 15, 4); g.fill(); rr(g, w - 44, 47, 4, 9, 2); g.fill();
    g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.88)'; g.font = `600 36px ${FONT}`;
    g.fillText(now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), w / 2, 250);
    g.fillStyle = 'rgba(255,255,255,.97)'; g.font = `700 210px ${FONT}`; g.fillText(`${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`, w / 2, 386);
    [[104, h - 160], [w - 104, h - 160]].forEach(([x, y]) => { g.fillStyle = 'rgba(30,30,40,.45)'; g.beginPath(); g.arc(x, y, 54, 0, Math.PI * 2); g.fill(); });
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; rr(g, 92, h - 182, 24, 44, 6); g.stroke();
    rr(g, w - 128, h - 176, 48, 34, 8); g.stroke(); g.beginPath(); g.arc(w - 104, h - 159, 9, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.9)'; rr(g, w / 2 - 100, h - 32, 200, 10, 5); g.fill();
  });
}
function lensTex() {
  return canvasTex(512, 512, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#030306'; g.fillRect(0, 0, w, w);
    const rg = g.createRadialGradient(c, c, 4, c, c, c * .86); rg.addColorStop(0, '#000'); rg.addColorStop(.3, '#070a1c'); rg.addColorStop(.62, '#14204e'); rg.addColorStop(.8, '#2b2160'); rg.addColorStop(.92, '#08091a'); rg.addColorStop(1, '#030306');
    g.fillStyle = rg; g.beginPath(); g.arc(c, c, c * .86, 0, Math.PI * 2); g.fill();
    [[.84, 'rgba(160,170,200,.35)', 3], [.66, 'rgba(110,130,255,.35)', 4], [.46, 'rgba(180,120,255,.3)', 3], [.28, 'rgba(90,200,255,.28)', 3]].forEach(([r, col, lw]) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(c, c, c * r, 0, Math.PI * 2); g.stroke(); });
    const hl = g.createRadialGradient(c * .72, c * .66, 2, c * .72, c * .66, 70); hl.addColorStop(0, 'rgba(210,225,255,.85)'); hl.addColorStop(1, 'rgba(210,225,255,0)'); g.fillStyle = hl; g.fillRect(0, 0, w, w);
    const hl2 = g.createRadialGradient(c * 1.3, c * 1.32, 1, c * 1.3, c * 1.32, 30); hl2.addColorStop(0, 'rgba(255,170,230,.55)'); hl2.addColorStop(1, 'rgba(255,170,230,0)'); g.fillStyle = hl2; g.fillRect(0, 0, w, w);
  });
}
function dotsTex(cols, rows) {
  return canvasTex(cols * 12, rows * 12, (g) => { g.fillStyle = 'rgba(0,0,0,.8)'; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { g.beginPath(); g.arc(x * 12 + 6, y * 12 + 6, 2.4, 0, Math.PI * 2); g.fill(); } });
}
function glassTex() {
  return canvasTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(.35, 'rgba(255,255,255,.03)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(.62, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
}
function contactTex() {
  return canvasTex(256, 256, (g) => { const rg = g.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, 'rgba(0,0,0,.5)'); rg.addColorStop(.55, 'rgba(0,0,0,.22)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); });
}

// persegi panjang membulat; `top` = hanya sudut atas yang membulat
function rrShape(w, h, r, topOnly = false) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2, rb = topOnly ? 0.0001 : r;
  s.moveTo(x + rb, y); s.lineTo(x + w - rb, y); s.absarc(x + w - rb, y + rb, rb, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + rb); s.absarc(x + rb, y + rb, rb, Math.PI, Math.PI * 1.5);
  return s;
}
function flat(w, h, r, topOnly = false) {
  const geo = new THREE.ShapeGeometry(rrShape(w, h, r, topOnly), 24);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
  return geo;
}
// lempeng aluminium: denah persegi membulat (w × d), tebal t ke arah +y, tepi dibevel b
function slab(w, d, t, r, b) {
  const geo = new THREE.ExtrudeGeometry(rrShape(w - 2 * b, d - 2 * b, r - b), { depth: t - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 28 });
  geo.translate(0, 0, b); geo.rotateX(-Math.PI / 2);
  return geo;
}

// ---------- MacBook Pro 16″ (2021): 35,57 × 24,81 × 1,68 cm ----------
function buildMacbook(o, mk) {
  const W = 3.6, D = 2.51, T = 0.112, LID_D = 2.47, LID_T = 0.058, R = 0.11;
  const alu = new THREE.MeshPhysicalMaterial({ color: o.bodyColor, metalness: 0.55, roughness: 0.42, clearcoat: 0.2, clearcoatRoughness: 0.5, envMapIntensity: 1.35 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, metalness: 0.2, roughness: 0.6 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, metalness: 0.1, roughness: 0.55 });
  const logoMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.bodyColor).lerp(new THREE.Color('#ffffff'), 0.55), metalness: 0.8, roughness: 0.12, envMapIntensity: 1.6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  const g = new THREE.Group();
  // alas
  g.add(mk(slab(W, D, T, R, 0.024), alu, 0, 0, 0));
  // cekungan ibu jari di depan
  const scoop = mk(new RoundedBoxGeometry(0.5, 0.03, 0.03, 3, 0.012), new THREE.MeshStandardMaterial({ color: new THREE.Color(o.bodyColor).multiplyScalar(0.55), metalness: 0.8, roughness: 0.4 }), 0, T - 0.012, D / 2 - 0.006, false); g.add(scoop);
  [[-1.45, -0.98], [1.45, -0.98], [-1.45, 0.98], [1.45, 0.98]].forEach(([x, z]) => g.add(mk(new THREE.CylinderGeometry(0.1, 0.1, 0.018, 28), black, x, -0.006, z, false)));
  // keyboard (Touch ID di kanan atas)
  const pitch = 0.182, gap = 0.03, kd = pitch - gap, kz = -0.48, rows = 6, span = 14.5;
  const layout = [
    [['esc', 1.5], ...Array.from({ length: 12 }, (_, i) => [`F${i + 1}`, 1]), ['', 1, 'id']],
    [['`', 1], ...'1234567890-='.split('').map(c => [c, 1]), ['delete', 1.5]],
    [['tab', 1.5], ...'QWERTYUIOP[]'.split('').map(c => [c, 1]), ['\\', 1]],
    [['caps lock', 1.75], ...'ASDFGHJKL;\''.split('').map(c => [c, 1]), ['return', 1.75]],
    [['shift', 2.25], ...'ZXCVBNM,./'.split('').map(c => [c, 1]), ['shift', 2.25]],
    [['fn', 1], ['control', 1], ['option', 1], ['command', 1.25], ['', 5], ['command', 1.25], ['option', 1], ['◀', 1, 'h'], ['▲▼', 1, 'v'], ['▶', 1, 'h']],
  ];
  const kbW = span * pitch, kbD = rows * pitch, x0 = -kbW / 2, z0 = kz - kbD / 2;
  const well = mk(flat(kbW + 0.05, kbD + 0.05, 0.03), black, 0, T + 0.0008, kz, false); well.rotation.x = -Math.PI / 2; g.add(well);
  const geoCache = {}; const keyGeo = (w, d) => geoCache[`${w}|${d}`] || (geoCache[`${w}|${d}`] = new RoundedBoxGeometry(w, 0.02, d, 2, 0.014));
  const ky = T + 0.011, keyTop = ky + 0.01;
  const labels = [];
  layout.forEach((row, r) => {
    let acc = 0; const zc = z0 + (r + 0.5) * pitch;
    row.forEach(([lab, s, kind]) => {
      const cx = x0 + (acc + s / 2) * pitch, w = s * pitch - gap; acc += s;
      if (kind === 'h') { g.add(mk(keyGeo(w, kd / 2 - 0.006), keyMat, cx, ky, zc + kd / 4, false)); labels.push([lab, cx, zc + kd / 4]); return; }
      if (kind === 'v') { g.add(mk(keyGeo(w, kd / 2 - 0.006), keyMat, cx, ky, zc - kd / 4, false)); g.add(mk(keyGeo(w, kd / 2 - 0.006), keyMat, cx, ky, zc + kd / 4, false)); labels.push(['▲', cx, zc - kd / 4], ['▼', cx, zc + kd / 4]); return; }
      g.add(mk(keyGeo(w, kd), keyMat, cx, ky, zc, false));
      if (kind === 'id') { const ring = mk(new THREE.TorusGeometry(kd * 0.36, 0.004, 8, 40), new THREE.MeshStandardMaterial({ color: 0x55565c, metalness: 1, roughness: 0.25 }), cx, keyTop + 0.001, zc, false); ring.rotation.x = Math.PI / 2; g.add(ring); }
      if (lab) labels.push([lab, cx, zc]);
    });
  });
  const PX = 320;
  const legTex = canvasTex(Math.round(kbW * PX), Math.round(kbD * PX), (c) => {
    c.fillStyle = 'rgba(236,238,244,.9)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    labels.forEach(([t, x, z]) => { c.font = `${t.length > 3 ? 500 : 400} ${t.length > 3 ? 11 : t.length > 1 ? 13 : 19}px ${FONT}`; c.fillText(t, (x - x0) * PX, (z - z0) * PX); });
  });
  const leg = mk(new THREE.PlaneGeometry(kbW, kbD), new THREE.MeshBasicMaterial({ map: legTex, transparent: true, depthWrite: false, toneMapped: false }), 0, keyTop + 0.0008, kz, false);
  leg.rotation.x = -Math.PI / 2; g.add(leg);
  // speaker lebar di kiri-kanan keyboard
  const grillMat = new THREE.MeshBasicMaterial({ map: dotsTex(18, 90), transparent: true, depthWrite: false });
  [-1, 1].forEach(s => { const sp = mk(new THREE.PlaneGeometry(0.2, kbD + 0.02), grillMat, s * (kbW / 2 + 0.19), T + 0.001, kz, false); sp.rotation.x = -Math.PI / 2; g.add(sp); });
  // trackpad Force Touch (16 × 9,8 cm)
  const tpMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(o.bodyColor).lerp(new THREE.Color('#ffffff'), 0.05), metalness: 0.35, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.35 });
  g.add(mk(new RoundedBoxGeometry(1.62, 0.004, 0.99, 2, 0.002), tpMat, 0, T + 0.0005, 0.645, false));
  const tpEdge = mk(flat(1.635, 1.005, 0.045), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.bodyColor).multiplyScalar(0.62) }), 0, T + 0.0003, 0.645, false); tpEdge.rotation.x = -Math.PI / 2; g.add(tpEdge);
  const tpTop = mk(flat(1.62, 0.99, 0.04), tpMat, 0, T + 0.0028, 0.645, false); tpTop.rotation.x = -Math.PI / 2; g.add(tpTop);
  // port: kiri MagSafe, 2× Thunderbolt, jack audio; kanan HDMI, Thunderbolt, SDXC
  const portMat = new THREE.MeshBasicMaterial({ color: 0x060607 });
  const port = (x, z, len, h = 0.026, r = 0.01) => g.add(mk(new RoundedBoxGeometry(0.012, h, len, 2, r), portMat, x, T * 0.5, z, false));
  port(-W / 2, -0.88, 0.18, 0.024); port(-W / 2, -0.55, 0.09); port(-W / 2, -0.38, 0.09); port(-W / 2, 0.55, 0.035, 0.035, 0.017);
  port(W / 2, -0.62, 0.15, 0.034, 0.006); port(W / 2, -0.38, 0.09); port(W / 2, 0.55, 0.24, 0.012, 0.004);
  // engsel hitam
  const hinge = mk(new THREE.CylinderGeometry(0.052, 0.052, W - 0.6, 32), black, 0, T + 0.004, -D / 2 + 0.05); hinge.rotation.z = Math.PI / 2; g.add(hinge);
  // layar
  const lid = new THREE.Group(); lid.position.set(0, T + 0.004, -D / 2 + 0.05); g.add(lid);
  const lidSlab = mk(slab(W, LID_D, LID_T, R, 0.014), alu, 0, 0, LID_D / 2); lid.add(lidSlab);
  // logo apel mengkilap di punggung layar
  const logoGeo = appleLogoGeo(0.52); logoGeo.rotateX(-Math.PI / 2); logoGeo.rotateY(Math.PI);
  lid.add(mk(logoGeo, logoMat, 0, LID_T + 0.0012, LID_D / 2 + 0.04, false));
  // bezel kaca hitam memenuhi sisi dalam
  const bezel = mk(flat(W - 0.036, LID_D - 0.036, R - 0.02), new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 }), 0, -0.001, LID_D / 2, false); bezel.rotation.x = Math.PI / 2; lid.add(bezel);
  const SW = 3.49, SH = 2.255, SZ0 = LID_D - 0.04 - SH;
  const screenMat = new THREE.MeshBasicMaterial({ map: aeScreen(o.title, o.photoUrl), toneMapped: false });
  const screen = mk(flat(SW, SH, 0.055, true), screenMat, 0, -0.0022, SZ0 + SH / 2, false); screen.rotation.x = Math.PI / 2; lid.add(screen);
  if (o.screenUrl) new THREE.TextureLoader().setCrossOrigin('anonymous').load(o.screenUrl, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; screenMat.map?.dispose(); screenMat.map = t; screenMat.needsUpdate = true; }, undefined, () => {});
  const notch = mk(flat(0.31, 0.11, 0.032), new THREE.MeshBasicMaterial({ color: 0x050506 }), 0, -0.0032, SZ0 + SH - 0.02, false); notch.rotation.x = Math.PI / 2; lid.add(notch);
  const glass = mk(flat(SW, SH, 0.055, true), new THREE.MeshBasicMaterial({ map: glassTex(), transparent: true, depthWrite: false, toneMapped: false }), 0, -0.004, SZ0 + SH / 2, false); glass.rotation.x = Math.PI / 2; lid.add(glass);
  const OPEN = 1.92; lid.rotation.x = -OPEN;
  g.position.y = 0.012; g.rotation.y = -0.45;
  return {
    group: g, target: new THREE.Vector3(0, 0.92, -0.3), dist: 8.4, start: new THREE.Vector3(0.62, 0.3, 0.73), fit: 1.55, contact: [W * 1.25, D * 1.35],
    views: { Front: [0, 0.3, 1], Side: [1, 0.22, 0.06], Back: [0, 0.4, -1], Top: [0, 1, 0.32] },
  };
}

// ---------- iPhone 16 Pro: 149,6 × 71,5 × 8,25 mm ----------
function buildIphone(o, mk) {
  const H = 2.992, Wd = 1.43, Th = 0.165, R = 0.235;
  const ti = new THREE.Color(o.bodyColor);
  const frame = new THREE.MeshPhysicalMaterial({ color: ti, metalness: 0.6, roughness: 0.32, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 1.3 });
  const backCol = ti.clone().lerp(new THREE.Color('#ffffff'), 0.22);
  const back = new THREE.MeshPhysicalMaterial({ color: backCol, metalness: 0.1, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.6 });
  const plateau = new THREE.MeshPhysicalMaterial({ color: backCol, metalness: 0.15, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x040405, metalness: 0.2, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 });
  const g = new THREE.Group();
  const bS = 0.03, bT = 0.035;
  const bodyGeo = new THREE.ExtrudeGeometry(rrShape(Wd - 2 * bS, H - 2 * bS, R - bS), { depth: Th - 2 * bT, bevelEnabled: true, bevelThickness: bT, bevelSize: bS, bevelSegments: 8, curveSegments: 48 });
  bodyGeo.translate(0, 0, -(Th - 2 * bT) / 2);
  g.add(mk(bodyGeo, frame, 0, 0, 0));
  // garis antena di bingkai
  const band = new THREE.MeshStandardMaterial({ color: ti.clone().multiplyScalar(0.7), metalness: 0.3, roughness: 0.6 });
  [[-1, 1.02], [1, 1.02], [-1, -1.12], [1, -1.12]].forEach(([s, y]) => g.add(mk(new THREE.BoxGeometry(0.004, 0.022, Th * 0.62), band, s * (Wd / 2 + 0.0005), y, 0, false)));
  // depan: kaca hitam dengan bezel tipis
  const GW = Wd - 0.024, GH = H - 0.024;
  g.add(mk(flat(GW, GH, R - 0.012), black, 0, 0, Th / 2 + 0.001, false));
  const SW = GW - 0.05, SH = GH - 0.05;
  const scrMat = new THREE.MeshBasicMaterial({ map: phoneScreen(), toneMapped: false });
  g.add(mk(flat(SW, SH, R - 0.037), scrMat, 0, 0, Th / 2 + 0.0018, false));
  if (o.screenUrl) new THREE.TextureLoader().setCrossOrigin('anonymous').load(o.screenUrl, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; scrMat.map?.dispose(); scrMat.map = t; scrMat.needsUpdate = true; }, undefined, () => {});
  g.add(mk(flat(0.425, 0.125, 0.0625), new THREE.MeshBasicMaterial({ color: 0x000000 }), 0, SH / 2 - 0.038 - 0.0625, Th / 2 + 0.0026, false));
  g.add(mk(flat(SW, SH, R - 0.037), new THREE.MeshBasicMaterial({ map: glassTex(), transparent: true, depthWrite: false, toneMapped: false }), 0, 0, Th / 2 + 0.003, false));
  // belakang: kaca matte + logo apel
  const bk = mk(flat(GW, GH, R - 0.012), back, 0, 0, -Th / 2 - 0.001, false); bk.rotation.y = Math.PI; g.add(bk);
  const logoGeo = appleLogoGeo(0.33); logoGeo.rotateY(Math.PI);
  g.add(mk(logoGeo, new THREE.MeshStandardMaterial({ color: ti.clone().lerp(new THREE.Color('#ffffff'), 0.4), metalness: 0.55, roughness: 0.14, envMapIntensity: 1.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.02, -Th / 2 - 0.0022, false));
  // modul kamera persegi
  const PS = 0.74, PR = 0.19, cx = Wd / 2 - 0.075 - PS / 2, cy = H / 2 - 0.075 - PS / 2;
  const plGeo = new THREE.ExtrudeGeometry(rrShape(PS - 0.02, PS - 0.02, PR - 0.01), { depth: 0.01, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 5, curveSegments: 32 });
  const pl = mk(plGeo, plateau, cx, cy, -Th / 2 + 0.002); pl.rotation.y = Math.PI; g.add(pl);
  const pz = -Th / 2 - 0.022;
  const ring = new THREE.MeshPhysicalMaterial({ color: ti, metalness: 0.95, roughness: 0.2, clearcoat: 0.5 });
  const lensFace = new THREE.MeshBasicMaterial({ map: lensTex(), toneMapped: false });
  // dari belakang: dua lensa di kolom kiri, satu di kanan tengah
  [[0.172, 0.172], [0.172, -0.172], [-0.16, 0]].forEach(([x, y]) => {
    const rgm = mk(new THREE.CylinderGeometry(0.148, 0.152, 0.044, 64), ring, cx + x, cy + y, pz - 0.022); rgm.rotation.x = Math.PI / 2; g.add(rgm);
    const gl = mk(new THREE.CylinderGeometry(0.128, 0.128, 0.046, 64), black, cx + x, cy + y, pz - 0.023, false); gl.rotation.x = Math.PI / 2; g.add(gl);
    const lf = mk(new THREE.CircleGeometry(0.126, 64), lensFace, cx + x, cy + y, pz - 0.0462, false); lf.rotation.y = Math.PI; g.add(lf);
  });
  const flash = mk(new THREE.CircleGeometry(0.044, 32), new THREE.MeshStandardMaterial({ color: 0xf1e6c8, roughness: 0.3, metalness: 0.1 }), cx - 0.215, cy + 0.255, pz, false); flash.rotation.y = Math.PI; g.add(flash);
  const lidar = mk(new THREE.CircleGeometry(0.046, 32), black, cx - 0.215, cy - 0.255, pz, false); lidar.rotation.y = Math.PI; g.add(lidar);
  const mic = mk(new THREE.CircleGeometry(0.012, 16), new THREE.MeshBasicMaterial({ color: 0x111111 }), cx - 0.02, cy + 0.3, pz, false); mic.rotation.y = Math.PI; g.add(mic);
  // tombol: kiri Action + volume; kanan tombol samping + Camera Control (safir)
  const btn = (x, y, len) => g.add(mk(new RoundedBoxGeometry(0.024, len, 0.07, 3, 0.011), frame, x, y, 0, false));
  btn(-Wd / 2 - 0.006, 0.96, 0.17); btn(-Wd / 2 - 0.006, 0.6, 0.27); btn(-Wd / 2 - 0.006, 0.26, 0.27);
  btn(Wd / 2 + 0.006, 0.58, 0.4);
  g.add(mk(new RoundedBoxGeometry(0.01, 0.26, 0.064, 2, 0.005), new THREE.MeshPhysicalMaterial({ color: 0x1a1b20, metalness: 0.4, roughness: 0.05, clearcoat: 1 }), Wd / 2 + 0.002, -0.46, 0, false));
  // bawah: USB-C dan lubang speaker
  const hole = new THREE.MeshBasicMaterial({ color: 0x050506 });
  g.add(mk(new RoundedBoxGeometry(0.18, 0.02, 0.064, 2, 0.028), hole, 0, -H / 2 + 0.006, 0, false));
  [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) g.add(mk(new THREE.CylinderGeometry(0.0105, 0.0105, 0.02, 10), hole, s * (0.19 + i * 0.04), -H / 2 + 0.006, 0, false)); });
  g.position.y = H / 2 + 0.01;
  return {
    group: g, target: new THREE.Vector3(0, H / 2 + 0.05, 0), dist: 6.4, start: new THREE.Vector3(0.6, 0.16, 1), fit: 0.9, contact: [1.9, 0.55],
    views: { Front: [0, 0.1, 1], Side: [1, 0.08, 0], Back: [0, 0.1, -1] },
  };
}

export function mountDevice(el, opts = {}) {
  const o = { kind: 'macbook', bodyColor: '#7d7e83', screenUrl: '', title: '', photoUrl: '', autoRotate: true, onInteract: null, ...opts };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;outline:none';
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture; scene.environment = envTex;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  // cahaya studio lembut dari atas: bayangan pendek seperti foto produk
  const sun = new THREE.DirectionalLight(0xffffff, 1.25); sun.position.set(1.2, 9, 2.4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); sun.shadow.bias = -0.0004; sun.shadow.radius = 6;
  const fill = new THREE.DirectionalLight(0xffffff, 0.9); fill.position.set(-4, 4, -5);
  const rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(5, 3, -2);
  const backLow = new THREE.DirectionalLight(0xffffff, 1.3); backLow.position.set(-1.5, 0.6, -6);
  scene.add(sun, fill, rim, backLow, new THREE.HemisphereLight(0xeef4ff, 0x30323c, 0.65));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);

  const mk = (geo, mat, x, y, z, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; return m; };
  const dev = o.kind === 'iphone' ? buildIphone(o, mk) : buildMacbook(o, mk);
  scene.add(dev.group);
  // bayangan kontak lembut di bawah perangkat
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(dev.contact[0], dev.contact[1]), new THREE.MeshBasicMaterial({ map: contactTex(), transparent: true, depthWrite: false, opacity: 0.7 }));
  contact.rotation.x = -Math.PI / 2; contact.rotation.z = -dev.group.rotation.y; contact.position.y = -0.015; scene.add(contact);
  const yawQ = dev.group.rotation.y;
  const goalPos = dir => new THREE.Vector3(...dir).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), yawQ).multiplyScalar(dev.dist).add(dev.target);
  camera.position.copy(goalPos(dev.start.toArray()));

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(dev.target); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = 0.25; controls.maxPolarAngle = Math.PI / 2 - 0.02; controls.autoRotate = !!o.autoRotate; controls.autoRotateSpeed = o.kind === 'iphone' ? 2.2 : 1.4;
  renderer.domElement.style.touchAction = 'pan-y';
  let anim = null;
  controls.addEventListener('start', () => { controls.autoRotate = false; anim = null; o.onInteract && o.onInteract(); });

  let visible = true, raf = 0;
  const size = () => { const w = el.clientWidth || 300, h = el.clientHeight || 300; renderer.setSize(w, h, false); camera.aspect = w / h; camera.zoom = Math.min(1, (w / h) / dev.fit); camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(el); size();
  const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; }); io.observe(el);
  const sA = new THREE.Spherical(), sB = new THREE.Spherical(), sC = new THREE.Spherical(), tmp = new THREE.Vector3();
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!visible || document.hidden) return;
    if (anim) {
      const t = Math.min(1, (performance.now() - anim.t0) / 750), e = 1 - Math.pow(1 - t, 3);
      sC.radius = anim.a.radius + (anim.b.radius - anim.a.radius) * e;
      sC.phi = anim.a.phi + (anim.b.phi - anim.a.phi) * e;
      sC.theta = anim.a.theta + anim.dt * e;
      camera.position.setFromSpherical(sC).add(controls.target);
      if (t >= 1) anim = null;
    }
    controls.update(); renderer.render(scene, camera);
  };
  tick();

  return {
    views: Object.keys(dev.views),
    setView(name) {
      if (name === '360') { anim = null; controls.autoRotate = true; return; }
      const dir = dev.views[name]; if (!dir) return;
      controls.autoRotate = false;
      sA.setFromVector3(tmp.copy(camera.position).sub(controls.target));
      sB.setFromVector3(goalPos(dir).sub(controls.target));
      sB.phi = Math.min(Math.max(sB.phi, controls.minPolarAngle), controls.maxPolarAngle);
      let dt = sB.theta - sA.theta; dt = Math.atan2(Math.sin(dt), Math.cos(dt));
      anim = { a: sA.clone(), b: sB.clone(), dt, t0: performance.now() };
    },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); controls.dispose();
      scene.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) [].concat(m.material).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); });
      envTex.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
    },
  };
}
