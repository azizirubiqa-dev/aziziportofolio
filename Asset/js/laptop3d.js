// Laptop 3D interaktif (WebGL / three.js) — dibangun dari geometri, bukan foto.
// Dimuat on-demand oleh situs. three.js datang dari CDN lewat import map di index.html.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 3.6, D = 2.5, T = 0.16;          // badan: lebar, kedalaman, tebal
const LID_D = 2.2, LID_T = 0.09;           // layar
const OPEN = 1.95;                         // sudut buka (rad) ≈ 112°

function screenTexture(title) {
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 1280, 720);
  bg.addColorStop(0, '#0a2a66'); bg.addColorStop(.55, '#2a3fd0'); bg.addColorStop(1, '#8a3ffc');
  g.fillStyle = bg; g.fillRect(0, 0, 1280, 720);
  const r = g.createRadialGradient(900, 160, 10, 900, 160, 520); r.addColorStop(0, 'rgba(120,220,255,.55)'); r.addColorStop(1, 'rgba(120,220,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 1280, 720);
  g.fillStyle = 'rgba(255,255,255,.95)'; g.font = '700 120px -apple-system, "Segoe UI", sans-serif'; g.textBaseline = 'middle';
  g.fillText(title || 'My Setup', 90, 330);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '500 40px -apple-system, "Segoe UI", sans-serif'; g.fillText('Editing station', 94, 430);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function backlightTexture(hex) {
  const base = new THREE.Color(hex); const hsl = {}; base.getHSL(hsl);
  const b = new THREE.Color().setHSL((hsl.h + 0.33) % 1, Math.max(.7, hsl.s), .55);
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 512, 0);
  gr.addColorStop(0, '#' + base.getHexString()); gr.addColorStop(.5, '#' + b.getHexString()); gr.addColorStop(1, '#' + base.getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// huruf pada tuts (satu bidang transparan di atas permukaan tuts, selaras dengan grid tuts)
function legendTexture(rows, cols, pitch, skipFn) {
  const PX = 200, cw = Math.round(cols * pitch * PX), ch = Math.round(rows * pitch * PX);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'); g.fillStyle = 'rgba(235,240,255,.9)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const layout = ['esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ins del ⏻', '` 1 2 3 4 5 6 7 8 9 0 - = ⌫ home end', 'tab Q W E R T Y U I O P [ ] \\ pgup pgdn', 'caps A S D F G H J K L ; \' ⏎ ⏎ ⏎ ⌂', '⇧ Z X C V B N M , . / ⇧ ⇧ ↑ ⇧ ⇧', 'fn ctrl ⌘ alt _ _ _ _ _ _ _ alt ctrl ◀ ▼ ▶'].map(r => r.split(' '));
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const i = r * cols + k; if (skipFn(i)) continue;
    const t = layout[r][k]; if (!t || t === '_') continue;
    g.font = `${t.length > 2 ? 11 : t.length === 2 ? 13 : 17}px -apple-system, "Segoe UI", sans-serif`;
    g.fillText(t, (k + 0.5) * pitch * PX, (r + 0.5) * pitch * PX + 2);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
function glassTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(.38, 'rgba(255,255,255,.05)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(.62, 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function mountLaptop(el, opts = {}) {
  const o = { bodyColor: '#2b2f38', glowColor: '#19e3ff', screenUrl: '', title: '', autoRotate: true, ...opts };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;outline:none';
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const HOME = new THREE.Vector3(5.0, 3.2, 6.0); camera.position.copy(HOME);

  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(3, 6, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); sun.shadow.bias = -0.0005;
  scene.add(sun, new THREE.HemisphereLight(0xcfe4ff, 0x1a1c28, 0.5));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.28 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);

  const body = new THREE.MeshStandardMaterial({ color: o.bodyColor, metalness: 0.75, roughness: 0.38 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0d0e12, metalness: 0.2, roughness: 0.7 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x17181d, metalness: 0.1, roughness: 0.55 });
  const glow = new THREE.Color(o.glowColor);
  const geos = [], mats = [body, dark, keyMat], texs = [];
  const mk = (geo, mat, x, y, z, shadow = true) => { geos.push(geo); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; return m; };

  const laptop = new THREE.Group(); scene.add(laptop);
  laptop.add(mk(new RoundedBoxGeometry(W, T, D, 4, 0.06), body, 0, T / 2, 0));
  laptop.add(mk(new RoundedBoxGeometry(W - 0.12, 0.05, D - 0.12, 3, 0.03), dark, 0, 0.02, 0, false));
  // sumur keyboard + backlight
  const well = mk(new THREE.PlaneGeometry(3.28, 1.3), dark, 0, T + 0.002, -0.42, false); well.rotation.x = -Math.PI / 2; laptop.add(well);
  const blTex = backlightTexture(o.glowColor); texs.push(blTex);
  const bl = mk(new THREE.PlaneGeometry(3.2, 1.22), new THREE.MeshBasicMaterial({ map: blTex, toneMapped: false }), 0, T + 0.004, -0.42, false); bl.rotation.x = -Math.PI / 2; mats.push(bl.material); laptop.add(bl);
  // tuts
  const rows = 6, cols = 16, pitch = 0.195, ks = 0.168;
  const keyGeo = new RoundedBoxGeometry(ks, 0.05, ks, 2, 0.018); geos.push(keyGeo);
  const skip = i => Math.floor(i / cols) === rows - 1 && (i % cols) >= 4 && (i % cols) <= 10;
  const idx = [...Array(rows * cols).keys()].filter(i => !skip(i));
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, idx.length); keys.castShadow = true;
  const mtx = new THREE.Matrix4();
  idx.forEach((i, n) => { const r = Math.floor(i / cols), c = i % cols; mtx.setPosition(-((cols - 1) * pitch) / 2 + c * pitch, T + 0.026, -0.42 - ((rows - 1) * pitch) / 2 + r * pitch); keys.setMatrixAt(n, mtx); });
  laptop.add(keys);
  const sw = 7 * pitch - 0.027; const space = mk(new RoundedBoxGeometry(sw, 0.05, ks, 2, 0.018), keyMat, -((cols - 1) * pitch) / 2 + 4 * pitch + (sw - ks) / 2, T + 0.026, -0.42 - ((rows - 1) * pitch) / 2 + (rows - 1) * pitch); laptop.add(space);
  const legTex = legendTexture(rows, cols, pitch, skip); texs.push(legTex);
  const leg = mk(new THREE.PlaneGeometry(cols * pitch, rows * pitch), new THREE.MeshBasicMaterial({ map: legTex, transparent: true, depthWrite: false, toneMapped: false }), 0, T + 0.0525, -0.42, false);
  leg.rotation.x = -Math.PI / 2; mats.push(leg.material); laptop.add(leg);
  // trackpad
  laptop.add(mk(new RoundedBoxGeometry(1.25, 0.012, 0.7, 2, 0.02), new THREE.MeshStandardMaterial({ color: 0x20232a, metalness: 0.6, roughness: 0.3 }), 0, T + 0.004, 0.86, false));
  // port samping, kaki karet, ventilasi belakang
  [[-1, [-0.75, -0.4, 0.05]], [1, [-0.6, -0.25]]].forEach(([s, zs]) => zs.forEach(z => laptop.add(mk(new THREE.BoxGeometry(0.03, 0.05, 0.22), dark, s * (W / 2 + 0.002), T / 2, z, false))));
  [[-1.5, -1], [1.5, -1], [-1.5, 1], [1.5, 1]].forEach(([x, z]) => laptop.add(mk(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 20), dark, x, -0.005, z * 1.0, false)));
  for (let i = 0; i < 9; i++) laptop.add(mk(new THREE.BoxGeometry(0.22, 0.02, 0.02), dark, -1.1 + i * 0.275, T + 0.01, -D / 2 + 0.012, false));
  // engsel
  const hinge = mk(new THREE.CylinderGeometry(0.06, 0.06, 3.1, 24), dark, 0, T + 0.02, -D / 2 + 0.03); hinge.rotation.z = Math.PI / 2; laptop.add(hinge);

  // layar
  const lid = new THREE.Group(); lid.position.set(0, T + 0.02, -D / 2 + 0.03); laptop.add(lid);
  lid.add(mk(new RoundedBoxGeometry(W, LID_T, LID_D, 4, 0.04), body, 0, LID_T / 2, LID_D / 2));
  const bezel = mk(new THREE.PlaneGeometry(W - 0.14, LID_D - 0.1), new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.25, metalness: 0.2 }), 0, -0.001, LID_D / 2, false);
  bezel.rotation.x = Math.PI / 2; lid.add(bezel);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture(o.title), toneMapped: false }); mats.push(screenMat); texs.push(screenMat.map);
  const screen = mk(new THREE.PlaneGeometry(3.42, 1.92), screenMat, 0, -0.003, 0.16 + 0.96, false); screen.rotation.x = Math.PI / 2; lid.add(screen);
  if (o.screenUrl) new THREE.TextureLoader().setCrossOrigin('anonymous').load(o.screenUrl, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texs.push(t); screenMat.map = t; screenMat.needsUpdate = true; }, undefined, () => {});
  const glassMat = new THREE.MeshBasicMaterial({ map: glassTexture(), transparent: true, depthWrite: false, toneMapped: false }); mats.push(glassMat); texs.push(glassMat.map);
  const glass = mk(new THREE.PlaneGeometry(3.42, 1.92), glassMat, 0, -0.0045, 0.16 + 0.96, false); glass.rotation.x = Math.PI / 2; lid.add(glass);
  const cam = mk(new THREE.CircleGeometry(0.025, 16), new THREE.MeshBasicMaterial({ color: 0x1b2230 }), 0, -0.004, LID_D - 0.06, false); cam.rotation.x = Math.PI / 2; lid.add(cam);
  // logo menyala di punggung layar
  const logo = mk(new THREE.RingGeometry(0.12, 0.17, 40), new THREE.MeshBasicMaterial({ color: glow, toneMapped: false, side: THREE.DoubleSide }), 0, LID_T + 0.003, LID_D / 2, false); logo.rotation.x = -Math.PI / 2; mats.push(logo.material); lid.add(logo);
  const logo2 = mk(new THREE.CircleGeometry(0.06, 24), logo.material, 0, LID_T + 0.003, LID_D / 2, false); logo2.rotation.x = -Math.PI / 2; lid.add(logo2);

  laptop.position.y = 0; laptop.rotation.y = -0.45;
  const target = new THREE.Vector3(0, 0.95, -0.35);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = 0.25; controls.maxPolarAngle = Math.PI / 2 - 0.02; controls.autoRotate = !!o.autoRotate; controls.autoRotateSpeed = 1.4;
  renderer.domElement.style.touchAction = 'pan-y';
  let resumeT; controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(resumeT); });
  controls.addEventListener('end', () => { clearTimeout(resumeT); if (o.autoRotate) resumeT = setTimeout(() => { controls.autoRotate = true; }, 4000); });

  let angle = OPEN, want = OPEN, visible = true, alive = true, raf = 0, yawGoal = 0, yaw = 0;
  const onScroll = () => { const r = el.getBoundingClientRect(); const p = (r.top + r.height / 2) / (window.innerHeight || 800); yawGoal = Math.max(-1, Math.min(1, (0.5 - p) * 2)) * 0.7; };
  if (o.scrollRotate !== false) { window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); yaw = yawGoal; }
  const size = () => { const w = el.clientWidth || 300, h = el.clientHeight || 300; renderer.setSize(w, h, false); camera.aspect = w / h; camera.zoom = Math.min(1, (w / h) / 1.55); camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(el); size();
  const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; }); io.observe(el);
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!visible || document.hidden) return;
    angle += (want - angle) * 0.1; lid.rotation.x = -angle;
    yaw += (yawGoal - yaw) * 0.07; laptop.rotation.y = -0.45 + yaw;
    controls.update(); renderer.render(scene, camera);
  };
  tick();

  return {
    toggleLid() { want = want > 0.5 ? 0 : OPEN; return want > 0.5; },
    resetView() { camera.position.copy(HOME); controls.target.copy(target); controls.update(); },
    dispose() {
      alive = false; window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); clearTimeout(resumeT); ro.disconnect(); io.disconnect(); controls.dispose();
      geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); texs.forEach(t => t.dispose()); keys.dispose(); pmrem.dispose(); renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
