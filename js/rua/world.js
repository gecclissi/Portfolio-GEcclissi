// Cenário da rua: quarto, cidade, esquina, lojas e praça final. Tudo procedural.
import * as THREE from "three";
import { SKILLS, REPOS } from "../content.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

/* filtragem anisotrópica (definida pelo main conforme a placa de vídeo) */
let ANISO = 4;
export function setAniso(n) { ANISO = Math.max(1, n | 0); }

/* ---------- constantes de layout (eixo X = caminho do gato) ---------- */
export const L = {
  floorTop: 2.55,        // piso do quarto
  sidewalk: 0.2,         // altura da calçada
  roadX0: 43.6, roadX1: 52.4, laneA: 45.9, laneB: 50.1, median: 48.0,
  catZ: 0.6,
  parkX: 288,
  benchX: 312, benchY: 1.0,
  projX0: 145, projStep: 9   // trecho dos projetos (o gato atravessa cada estação)
};

/* ---------- utilitários ---------- */
const matCache = new Map();
export function std(color, extra) {
  const key = color + JSON.stringify(extra || {});
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.85, metalness: 0 }, extra)));
  }
  return matCache.get(key);
}
function box(parent, w, h, d, color, x, y, z, extra) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === "string" ? std(color, extra) : color);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function cyl(parent, rt, rb, h, color, x, y, z, seg = 12, extra) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), std(color, extra));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function labelCanvas(lines, { w = 512, h = 128, bg = "#111", fg = "#fff", sub = "#aaa", font = "bold" } = {}) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.textAlign = "center"; g.textBaseline = "middle";
  const arr = Array.isArray(lines) ? lines : [lines];
  const base = arr.length > 1 ? h * 0.42 : h * 0.55;
  g.fillStyle = fg;
  g.font = `${font} ${Math.floor(base)}px "Segoe UI", Arial, sans-serif`;
  let size = base;
  while (g.measureText(arr[0]).width > w * 0.92 && size > 12) { size -= 2; g.font = `${font} ${size}px "Segoe UI", Arial, sans-serif`; }
  g.fillText(arr[0], w / 2, arr.length > 1 ? h * 0.38 : h / 2);
  if (arr[1]) {
    g.fillStyle = sub;
    g.font = `${Math.floor(h * 0.22)}px "Segoe UI", Arial, sans-serif`;
    g.fillText(arr[1], w / 2, h * 0.76);
  }
  return c;
}
export function signMesh(lines, w, h, opts) {
  const c = labelCanvas(lines, Object.assign({ w: 512, h: Math.round(512 * (h / w)) }, opts));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }));
}

/* ---------- texturas procedurais (sem arquivos de imagem) ---------- */
function canvas2d(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
function sprinkle(g, w, h, n, seed, a = 0.12) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const v = r() < 0.5 ? 0 : 255;
    g.fillStyle = `rgba(${v},${v},${v},${(a * r()).toFixed(3)})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
}
function makeTex(c, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO;
  t.repeat.set(rx, ry);
  return t;
}
function asphaltCanvas() {
  const [c, g] = canvas2d(256, 256);
  g.fillStyle = "#2b2d36"; g.fillRect(0, 0, 256, 256);
  sprinkle(g, 256, 256, 5200, 11, 0.16);
  const r = rng(5);
  g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1;
  for (let i = 0; i < 5; i++) { g.beginPath(); let x = r() * 256, y = r() * 256; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - .5) * 40; y += (r() - .5) * 40; g.lineTo(x, y); } g.stroke(); }
  return c;
}
function paverCanvas() {
  const [c, g] = canvas2d(128, 128);
  const tones = ["#8c8d96", "#868792", "#93949d", "#8a8b94"];
  for (let i = 0; i < 4; i++) { g.fillStyle = tones[i]; g.fillRect((i % 2) * 64, ((i / 2) | 0) * 64, 64, 64); }
  sprinkle(g, 128, 128, 1400, 21, 0.14);
  g.strokeStyle = "rgba(40,40,52,.55)"; g.lineWidth = 2;
  g.strokeRect(0, 0, 128, 128); g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(0, 64); g.lineTo(128, 64); g.stroke();
  return c;
}
function grassCanvas() {
  const [c, g] = canvas2d(128, 128);
  g.fillStyle = "#4f8a45"; g.fillRect(0, 0, 128, 128);
  const r = rng(31);
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = r() < 0.5 ? "rgba(30,90,40,.45)" : "rgba(140,200,90,.35)";
    const x = r() * 128, y = r() * 128;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 3, y - 2 - r() * 4); g.stroke();
  }
  return c;
}
function woodCanvas() {
  const [c, g] = canvas2d(256, 256);
  const r = rng(41);
  for (let i = 0; i < 8; i++) {
    const l = 150 + Math.floor(r() * 30);
    g.fillStyle = `rgb(${l + 35},${l - 10},${l - 60})`; g.fillRect(0, i * 32, 256, 32);
    g.strokeStyle = "rgba(60,30,10,.25)"; g.lineWidth = 1;
    for (let k = 0; k < 6; k++) { g.beginPath(); const y = i * 32 + 4 + r() * 24; g.moveTo(0, y); g.bezierCurveTo(80, y + (r() - .5) * 5, 170, y + (r() - .5) * 5, 256, y); g.stroke(); }
    g.fillStyle = "rgba(30,15,5,.55)"; g.fillRect(0, i * 32, 256, 2);
    g.fillRect(r() * 256, i * 32, 2, 32);
  }
  return c;
}
function leafCanvas() {
  const [c, g] = canvas2d(128, 128);
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 128);
  const r = rng(51);
  for (let i = 0; i < 260; i++) {
    const v = 150 + Math.floor(r() * 105);
    g.fillStyle = `rgba(${v},${v},${v},.55)`;
    g.beginPath(); g.arc(r() * 128, r() * 128, 3 + r() * 9, 0, 7); g.fill();
  }
  return c;
}
function dotCanvas() {
  const [c, g] = canvas2d(64, 64);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return c;
}

/* ---------- fachadas com janelas que acendem à noite ---------- */
const facadeStyles = [
  ["#b49ac8", "#3c3550"], ["#d6a982", "#4a3a30"], ["#8fb4c4", "#2f4450"],
  ["#d2a592", "#4a343a"], ["#9cc0a0", "#34493a"], ["#b0a0cc", "#3a3450"]
];
function facadeTexture(style, seed) {
  const [wall, glass] = facadeStyles[style % facadeStyles.length];
  const r = rng(seed);
  const W = 512, H = 1024, cols = 4, rows = 8;
  const day = document.createElement("canvas");
  const nite = document.createElement("canvas");
  day.width = nite.width = W; day.height = nite.height = H;
  const d = day.getContext("2d"), n = nite.getContext("2d");
  d.fillStyle = wall; d.fillRect(0, 0, W, H);
  sprinkle(d, W, H, 9000, seed + 3, 0.1);
  n.fillStyle = "#000"; n.fillRect(0, 0, W, H);
  const cw = W / cols, rh = H / rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = x * cw + cw * 0.2, py = y * rh + rh * 0.2, pw = cw * 0.6, ph = rh * 0.6;
      d.fillStyle = "rgba(0,0,0,.35)"; d.fillRect(px - 4, py - 4, pw + 8, ph + 8);          // moldura
      d.fillStyle = glass; d.fillRect(px, py, pw, ph);
      d.fillStyle = "rgba(255,255,255,.14)"; d.fillRect(px, py, pw, ph * 0.3);
      d.fillStyle = "rgba(0,0,0,.28)"; d.fillRect(px + pw / 2 - 1.5, py, 3, ph); d.fillRect(px, py + ph / 2 - 1.5, pw, 3); // caixilho
      d.fillStyle = "rgba(255,255,255,.3)"; d.fillRect(px - 6, py + ph + 4, pw + 12, 5);  // peitoril
      if (r() > 0.55) {
        n.fillStyle = r() > 0.5 ? "#ffd27a" : "#ffe9b8";
        n.fillRect(px, py, pw, ph);
        d.fillStyle = "rgba(255,210,122,.25)"; d.fillRect(px, py, pw, ph);
      }
    }
  }
  const mk = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = ANISO;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return { map: mk(day, true), emap: mk(nite, true) };
}

/* ---------- carro ---------- */
export function createCar(color = "#d94a4a") {
  const g = new THREE.Group();
  const paint = std(color, { roughness: 0.35, metalness: 0.35 });
  const rb = (w, h, d, r, mat, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat); m.position.set(x, y, z); g.add(m); return m; };
  rb(6, 1.3, 2.6, 0.38, paint, 0, 1.15, 0);
  rb(3.3, 1.1, 2.3, 0.45, paint, -0.4, 2.2, 0);
  rb(2.8, 0.78, 2.36, 0.3, std("#1b2a3a", { roughness: 0.15, metalness: 0.6, emissive: "#0a1522", emissiveIntensity: 0.4 }), -0.4, 2.27, 0);
  for (const x of [-1.9, 1.9]) for (const z of [-1.3, 1.3]) {
    const w = cyl(g, 0.62, 0.62, 0.4, "#15151a", x, 0.62, z, 28);
    w.rotation.x = Math.PI / 2;
    const hub = cyl(g, 0.3, 0.3, 0.44, "#b9bac2", x, 0.62, z, 20, { metalness: 0.6, roughness: 0.3 });
    hub.rotation.x = Math.PI / 2;
  }
  const head = std("#fff3b0", { emissive: "#fff3b0", emissiveIntensity: 1.4 });
  const tail = std("#ff3a3a", { emissive: "#ff2a2a", emissiveIntensity: 1.0 });
  for (const z of [-0.85, 0.85]) {
    box(g, 0.12, 0.38, 0.5, head, 3.02, 1.3, z);
    box(g, 0.12, 0.34, 0.5, tail, -3.02, 1.3, z);
  }
  return g;
}

/* ---------- mundo ---------- */
export function buildWorld(scene) {
  const W = { cars: [], ambient: [], lamps: [], facadeMats: [], windowMats: [], hearts: [] };
  const R = rng(7);

  /* céu */
  const skyU = { top: { value: new THREE.Color("#5b6fb5") }, bottom: { value: new THREE.Color("#ffb27a") } };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 24, 16),
    new THREE.ShaderMaterial({
      uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: "varying float vY; void main(){ vY = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform vec3 top; uniform vec3 bottom; varying float vY; void main(){ float t = smoothstep(-0.05,0.6,vY); gl_FragColor = vec4(mix(bottom,top,t),1.0); }"
    })
  );
  sky.renderOrder = -10;
  scene.add(sky);
  W.sky = sky; W.skyU = skyU;

  const starPos = [];
  for (let i = 0; i < 420; i++) {
    const th = R() * Math.PI * 2, ph = Math.acos(0.15 + R() * 0.85);
    starPos.push(Math.sin(ph) * Math.cos(th) * 800, Math.cos(ph) * 800, Math.sin(ph) * Math.sin(th) * 800 - 100);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 6, map: new THREE.CanvasTexture(dotCanvas()), alphaTest: 0.01, transparent: true, opacity: 0, fog: false, sizeAttenuation: false, depthWrite: false }));
  scene.add(W.stars);

  W.sunMesh = new THREE.Mesh(new THREE.SphereGeometry(18, 20, 14), new THREE.MeshBasicMaterial({ color: "#fff1b5", fog: false }));
  W.moonMesh = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), new THREE.MeshBasicMaterial({ color: "#f4f1e0", fog: false }));
  scene.add(W.sunMesh, W.moonMesh);

  W.hemi = new THREE.HemisphereLight("#cfe3ff", "#6a5a4a", 1);
  W.sun = new THREE.DirectionalLight("#fff0d0", 1);
  W.sun.position.set(40, 60, 50);
  scene.add(W.hemi, W.sun, W.sun.target);
  scene.fog = new THREE.Fog("#ffb27a", 70, 340);

  /* texturas de fachada */
  const facades = [];
  for (let i = 0; i < 6; i++) facades.push(facadeTexture(i, 100 + i * 17));
  function facadeMat(style, w, h) {
    const f = facades[style % facades.length];
    const map = f.map.clone(), emap = f.emap.clone();
    map.needsUpdate = emap.needsUpdate = true;
    map.anisotropy = emap.anisotropy = ANISO;
    map.repeat.set(Math.max(1, Math.round(w / 8)), Math.max(1, Math.round(h / 16)));
    emap.repeat.copy(map.repeat);
    const m = new THREE.MeshStandardMaterial({ map, emissiveMap: emap, emissive: "#ffffff", emissiveIntensity: 0, roughness: 0.9 });
    W.windowMats.push(m);
    return m;
  }
  function building(x, z, w, h, d, style) {
    const mats = facadeMat(style, w, h);
    const roof = std("#3a3a44");
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mats, mats, roof, roof, mats, mats]);
    m.position.set(x, h / 2, z);
    scene.add(m);
    return m;
  }

  /* chão: asfalto + calçadas + grama */
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(640, 60), new THREE.MeshStandardMaterial({ map: makeTex(asphaltCanvas(), 80, 7.5), roughness: 0.95 }));
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.position.set(170, 0, -14);
  scene.add(asphalt);
  const swGrp = new THREE.Group(); scene.add(swGrp);
  const sw = (x0, x1, color) => {
    const grass = color === "#4f8a45";
    const mat = new THREE.MeshStandardMaterial({ map: grass ? makeTex(grassCanvas(), (x1 - x0) / 5, 18 / 5) : makeTex(paverCanvas(), (x1 - x0) / 3, 18 / 3), roughness: 0.95 });
    const b = box(swGrp, x1 - x0, L.sidewalk, 18, mat, (x0 + x1) / 2, L.sidewalk / 2, 5.5);
    return b;
  };
  sw(-14, L.roadX0);
  sw(L.roadX1, L.parkX);
  sw(L.parkX, 420, "#4f8a45");
  // zebra
  const zebra = new THREE.Group(); scene.add(zebra);
  box(zebra, L.roadX1 - L.roadX0, 0.05, 20, "#2b2d36", (L.roadX0 + L.roadX1) / 2, 0.02, 5);
  for (let i = 0; i < 9; i++) {
    box(zebra, 0.55, 0.06, 4.2, "#f3f3f3", L.roadX0 + 0.5 + i * 0.95, 0.06, L.catZ);
  }
  // faixa tracejada da avenida (instanciada)
  const dashGeo = new THREE.BoxGeometry(3, 0.04, 0.22);
  const dashes = new THREE.InstancedMesh(dashGeo, std("#e8d85a"), 90);
  const mtx = new THREE.Matrix4();
  for (let i = 0; i < 90; i++) { mtx.makeTranslation(i * 5 - 10, 0.03, -9); dashes.setMatrixAt(i, mtx); }
  scene.add(dashes);
  // meio-fio entre calçada e asfalto
  box(scene, 640, 0.28, 0.4, "#b9bac2", 170, 0.14, -3.7);

  /* prédios (fundo) */
  const skipGap = (x) => x > L.roadX0 - 7 && x < L.roadX1 + 7;
  let x = -25, i = 0;
  while (x < 420) {
    const w = 10 + R() * 8;
    const cx = x + w / 2;
    const park = cx > L.parkX + 6;
    if (!skipGap(cx) && !(park && R() > 0.25)) {
      const h = 16 + R() * 20;
      building(cx, -20, w, h, 10, i++ + Math.floor(R() * 3));
    }
    x += w + 0.6;
  }
  // segunda fileira
  x = -40; i = 0;
  while (x < 430) {
    const w = 14 + R() * 12;
    const h = 28 + R() * 34;
    building(x + w / 2, -48, w, h, 14, i++ + 2);
    x += w + 2;
  }

  /* ---------- quarto ---------- */
  const room = new THREE.Group(); scene.add(room);
  const RX0 = -13, RX1 = -1, RZ0 = -6, RZ1 = 3.2;
  const rcx = (RX0 + RX1) / 2, rw = RX1 - RX0, rz = (RZ0 + RZ1) / 2, rd = RZ1 - RZ0;
  // base e andares acima
  const lower = new THREE.Mesh(new THREE.BoxGeometry(rw + 1, L.floorTop - 0.4, rd + 0.4), facadeMat(1, rw, L.floorTop * 3));
  lower.position.set(rcx, (L.floorTop - 0.4) / 2, rz);
  scene.add(lower);
  const upperH = 26;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(rw + 1, upperH, rd + 0.4), facadeMat(0, rw, upperH));
  upper.position.set(rcx, 10.5 + upperH / 2, rz);
  scene.add(upper);
  const leftB = building(RX0 - 12, rz - 1, 24, 30, rd + 4, 3);
  leftB.position.y = 15;
  // piso, fundo e paredes
  box(room, rw, 0.3, rd, new THREE.MeshStandardMaterial({ map: makeTex(woodCanvas(), rw / 8, rd / 8), roughness: 0.7 }), rcx, L.floorTop - 0.15, rz);
  box(room, rw, 7.9, 0.3, "#f0d9bc", rcx, L.floorTop + 3.95, RZ0 + 0.15);
  box(room, rw, 1.8, 0.34, "#c6956a", rcx, L.floorTop + 0.9, RZ0 + 0.17);   // rodapé de madeira
  box(room, 0.4, 7.9, rd, "#e8cfae", RX0 + 0.2, L.floorTop + 3.95, rz);
  box(room, 0.5, 1.45, rd, "#e8cfae", RX1 - 0.25, L.floorTop + 0.725, rz);          // parede abaixo da janela
  box(room, 0.5, 3.4, rd, "#e8cfae", RX1 - 0.25, L.floorTop + 6.2, rz);              // parede acima da janela
  box(room, 1.2, 0.18, rd, "#f6ead8", RX1 - 0.55, L.floorTop + 1.5, rz);             // peitoril (y ≈ 4.05)
  // janela do fundo mostrando o céu (emissiva)
  const winSky = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.6), new THREE.MeshBasicMaterial({ color: "#ffb27a", fog: false }));
  winSky.position.set(-8.4, L.floorTop + 5.2, RZ0 + 0.34);
  room.add(winSky);
  W.winSky = winSky;
  for (const [w, h, px, py] of [[4.6, 0.25, -8.4, 7], [4.6, 0.25, -8.4, 3.4], [0.25, 3.8, -10.7, 5.2], [0.25, 3.8, -6.1, 5.2], [0.14, 3.6, -8.4, 5.2], [4.4, 0.12, -8.4, 5.2]]) {
    box(room, w, h, 0.18, "#f6ead8", px, L.floorTop + py - 1.8, RZ0 + 0.4);
  }
  // tapete e cama
  const rug = cyl(room, 3.6, 3.6, 0.06, "#c75d6a", -7.2, L.floorTop + 0.03, -0.6, 36);
  rug.scale.z = 0.62;
  cyl(room, 2.6, 2.6, 0.04, "#e59aa5", -7.2, L.floorTop + 0.07, -0.6, 36).scale.z = 0.62;
  const bed = new THREE.Group(); bed.position.set(-8.4, L.floorTop, -0.5); room.add(bed);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.38, 12, 32), std("#7e5a3a"));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.38; rim.scale.set(1, 1, 0.78);
  bed.add(rim);
  const cush = cyl(bed, 1.7, 1.7, 0.5, "#b99ae0", 0, 0.25, 0, 32); cush.scale.z = 0.78;
  const cush2 = cyl(bed, 1.2, 1.2, 0.18, "#d9c6f2", 0.1, 0.55, 0.0, 28); cush2.scale.z = 0.8;
  box(bed, 1.2, 0.5, 0.9, "#ffe3a8", -1.0, 0.7, -0.5).rotation.z = -0.15; // almofada
  W.bedTop = L.floorTop + 0.62;
  // móveis e decoração
  box(room, 2.6, 0.2, 1.4, "#9a6c43", -11.4, L.floorTop + 1.2, -4.9);                     // prateleira
  for (let k = 0; k < 6; k++) box(room, 0.35, 0.6 + (k % 3) * 0.2, 0.9, ["#d9534f", "#5bc0de", "#f0ad4e", "#5cb85c", "#9b6bd6", "#e8e8e8"][k], -12.2 + k * 0.42, L.floorTop + 1.6 + (k % 3) * 0.1, -4.9);
  box(room, 1.6, 2.0, 0.12, "#6b4a2f", -12.2, L.floorTop + 4.7, RZ0 + 0.35);               // quadro
  box(room, 1.35, 1.7, 0.1, "#ffd27a", -12.2, L.floorTop + 4.7, RZ0 + 0.42);
  box(room, 1.1, 1.4, 0.12, "#6b4a2f", -4.6, L.floorTop + 4.9, RZ0 + 0.35);
  box(room, 0.9, 1.2, 0.1, "#7ad2c0", -4.6, L.floorTop + 4.9, RZ0 + 0.42);
  cyl(room, 0.5, 0.38, 0.7, "#c77c5a", -3.4, L.floorTop + 0.35, -4.7, 12);                   // vaso
  for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), std("#4fa05a")); l.scale.set(0.5, 1.4, 0.5); l.position.set(-3.4 + Math.sin(k) * 0.35, L.floorTop + 1.2, -4.7 + Math.cos(k) * 0.35); l.rotation.z = Math.sin(k) * 0.5; room.add(l); }
  cyl(room, 0.09, 0.09, 4.4, "#444", -12.2, L.floorTop + 2.2, -3.4, 8);                       // abajur de pé
  const shade = cyl(room, 0.5, 0.8, 0.7, "#ffd9a0", -12.2, L.floorTop + 4.5, -3.4, 16, { emissive: "#ffb454", emissiveIntensity: 0.9 });
  W.roomLight = new THREE.PointLight("#ffb866", 28, 26, 1.6);
  W.roomLight.position.set(-11.5, L.floorTop + 4.4, 1.6);
  room.add(W.roomLight);
  W.shade = shade;
  // vaso na janela, caixa de flores e toldo para o primeiro pulo
  const awn = new THREE.Group(); scene.add(awn);
  box(awn, 3.2, 0.18, 3.4, "#d9534f", 1.2, 2.55, 0.6);
  for (let k = 0; k < 4; k++) box(awn, 0.8, 0.19, 3.4, "#f6f1e6", 0.0 + k * 1.6 - 0.4, 2.56, 0.6).visible = k % 2 === 0;
  box(awn, 0.12, 2.4, 0.12, "#555", 2.6, 1.3, 2.1);
  // lixeira e caixa
  const bin = cyl(scene, 0.72, 0.62, 1.4, "#4a6a52", 3.0, L.sidewalk + 0.7 - 0.1, 0.6, 14);
  cyl(scene, 0.78, 0.78, 0.14, "#3a5442", 3.0, L.sidewalk + 1.42, 0.6, 14);
  box(scene, 1.6, 0.9, 1.2, "#b88a54", 1.4, L.sidewalk + 0.45, 2.4);

  /* ---------- postes e árvores ---------- */
  const lampMat = std("#fff2c0", { emissive: "#ffd27a", emissiveIntensity: 0 });
  W.lampMat = lampMat;
  function lampPost(px, pz = -2.4) {
    cyl(scene, 0.12, 0.16, 7, "#33343c", px, 3.5 + L.sidewalk, pz, 16);
    box(scene, 1.6, 0.12, 0.12, "#33343c", px + 0.7, 7.1 + L.sidewalk, pz);
    box(scene, 0.8, 0.28, 0.5, lampMat, px + 1.3, 6.95 + L.sidewalk, pz);
  }
  const leafTexShared = makeTex(leafCanvas(), 2, 2);
  /* copa: esfera subdividida, vértices deslocados e normais suavizadas (sem facetas) */
  function leafGeo(radius, seed) {
    let geo = mergeVertices(new THREE.IcosahedronGeometry(radius, 3));
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 1 + 0.07 * Math.sin(v.x * 2.7 + seed) + 0.06 * Math.sin(v.y * 3.3 + v.z * 1.9) + 0.05 * Math.sin(v.z * 4.1 - seed);
      v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }
  function tree(px, pz, s = 1, color = "#3f9a58") {
    cyl(scene, 0.22 * s, 0.3 * s, 2.6 * s, "#6b4a2f", px, 1.3 * s + L.sidewalk, pz, 14);
    const leafMat = new THREE.MeshStandardMaterial({ color, map: leafTexShared, roughness: 0.92 });
    for (const [dx, dy, r] of [[0, 3.6, 1.8], [-0.9, 3.1, 1.3], [0.9, 3.2, 1.4], [0.1, 4.7, 1.2]]) {
      const b = new THREE.Mesh(leafGeo(r * s, px + dx), leafMat);
      b.position.set(px + dx * s, dy * s + L.sidewalk, pz);
      scene.add(b);
    }
  }
  const busy = (px) => [[58, 84], [90, 138], [138, 214], [220, 262], [262, 288]].some(([a, b]) => px > a - 3 && px < b + 3);
  for (let px = 14; px < 286; px += 26) if (!skipGap(px) && !busy(px)) lampPost(px);
  for (let px = 8; px < 286; px += 22) if (!skipGap(px) && !busy(px)) tree(px, -2.2, 1);

  /* ---------- paradas da história ---------- */
  // 1. outdoor "quem é ele?"
  {
    const px = 24;
    cyl(scene, 0.18, 0.18, 6, "#444", px - 3.4, 3 + L.sidewalk, -2, 8);
    cyl(scene, 0.18, 0.18, 6, "#444", px + 3.4, 3 + L.sidewalk, -2, 8);
    box(scene, 8.6, 4.2, 0.3, "#20202a", px, 7.2, -2);
    const s = signMesh(["GABRIEL ECCLISSI", "full stack · jogos · iot · 3d"], 8.0, 3.6, { bg: "#ff6a3d", fg: "#fff7e8", sub: "#ffe0cf" });
    s.position.set(px, 7.2, -1.82);
    scene.add(s);
    for (const dx of [-3, 0, 3]) box(scene, 0.5, 0.2, 0.4, "#fff2c0", px + dx, 9.5, -1.7, { emissive: "#fff2c0", emissiveIntensity: 1 });
  }

  // 2. banca de arsenal (cada caixote = uma tecnologia, tamanho = experiência)
  {
    const px = 72, pz = -2.2;
    box(scene, 15, 0.4, 3.4, "#7b5538", px, L.sidewalk + 0.2, pz);
    box(scene, 14, 0.25, 0.3, "#5b3d28", px, 8, pz - 1.6);
    box(scene, 15, 8.4, 0.4, "#4a3b2f", px, 4.2 + L.sidewalk, pz - 1.9);
    const stripes = new THREE.Group(); stripes.position.set(px, 9.6, pz + 0.2); scene.add(stripes);
    for (let k = 0; k < 10; k++) box(stripes, 1.6, 0.18, 4.4, k % 2 ? "#f3efe4" : "#d9534f", -7.2 + k * 1.6, 0, 0).rotation.x = 0.18;
    const cols = ["#e8c547", "#4ea8de", "#c77dff", "#06d6a0", "#ff70a6", "#ff8c42"];
    SKILLS.forEach(([name, lvl], idx) => {
      const row = Math.floor(idx / 6), col = idx % 6;
      const sz = 0.7 + lvl * 0.13;
      const cx = px - 6.2 + col * 2.5, cy = L.sidewalk + 0.4 + 0.5 + row * 2.4 + sz / 2;
      const c = box(scene, 1.8 * (sz / 1.0), sz, 1.2, cols[(idx + row) % cols.length], cx, cy, pz - 0.5);
      const t = signMesh(name, 1.8 * (sz / 1.0) * 0.92, 0.5, { bg: "rgba(0,0,0,0)", fg: "#1d1d24", font: "bold" });
      t.position.set(cx, cy, pz + 0.12);
      scene.add(t);
    });
    const sign = signMesh("ARSENAL", 7, 1.6, { bg: "#20202a", fg: "#ffd27a" });
    sign.position.set(px, 11.6, pz + 0.3);
    scene.add(sign);
  }

  // 3. três lojas = três empregos (ordem cronológica)
  const shops = [
    { x: 100, name: "LUMMINY", sub: "2022 — 2025", c: "#3d6fd0" },
    { x: 113, name: "TECHFILTER", sub: "2025 — 2026", c: "#1fa886" },
    { x: 126, name: "EBRAVO", sub: "2026 — atual", c: "#e0612d" }
  ];
  for (const s of shops) {
    const px = s.x, pz = -3.4;
    box(scene, 10, 9, 3.6, "#2a2a35", px, 4.5 + L.sidewalk, pz);
    box(scene, 9.2, 5.2, 0.1, "#ffe9b8", px, 3.2 + L.sidewalk, pz + 1.85, { emissive: "#ffd27a", emissiveIntensity: 0.15 }); // vitrine
    box(scene, 2.2, 4.4, 0.14, "#5b3d28", px + 2.8, 2.4 + L.sidewalk, pz + 1.9);   // porta
    box(scene, 10.4, 0.5, 2.4, s.c, px, 6.1 + L.sidewalk, pz + 2.1);                 // toldo
    const t = signMesh([s.name, s.sub], 8, 2, { bg: s.c, fg: "#ffffff", sub: "#ffffffcc" });
    t.position.set(px, 8.0 + L.sidewalk, pz + 1.87);
    scene.add(t);
  }

  // 5. placas dos repositórios
  REPOS.forEach((r, k) => {
    const px = 226 + k * 6.4, pz = -1.2;
    cyl(scene, 0.12, 0.12, 5.6, "#3a3b46", px, 2.8 + L.sidewalk, pz, 8);
    const s = signMesh([r.name, r.tags], 5.4, 1.9, { bg: ["#ff5470", "#4ea8de", "#06d6a0", "#e8c547", "#c77dff", "#ff8c42"][k], fg: "#14141a", sub: "#14141acc" });
    s.position.set(px, 5.4 + L.sidewalk, pz + 0.15);
    scene.add(s);
    box(scene, 5.5, 2.0, 0.1, "#14141a", px, 5.4 + L.sidewalk, pz - 0.02);
  });

  // 6. escola
  {
    const px = 274, pz = -4;
    box(scene, 22, 11, 4.4, "#caa57a", px, 5.5 + L.sidewalk, pz);
    box(scene, 22.6, 0.6, 5, "#8a6a4a", px, 11.3 + L.sidewalk, pz);
    const pedi = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.2, 4), std("#8a6a4a"));
    pedi.rotation.y = Math.PI / 4; pedi.scale.set(1.8, 1, 0.5);
    pedi.position.set(px, 13.2 + L.sidewalk, pz + 0.6);
    scene.add(pedi);
    for (let k = 0; k < 6; k++) cyl(scene, 0.4, 0.4, 7, "#f2e6d0", px - 8.5 + k * 3.4, 3.5 + L.sidewalk, pz + 2.6, 10);
    box(scene, 20, 0.5, 1.6, "#f2e6d0", px, 7.2 + L.sidewalk, pz + 2.6);
    const clock = cyl(scene, 1.0, 1.0, 0.2, "#fff8e8", px, 13 + L.sidewalk, pz + 2.3, 24);
    clock.rotation.x = Math.PI / 2;
    box(scene, 0.1, 0.8, 0.1, "#222", px, 13.3 + L.sidewalk, pz + 2.45);
    box(scene, 0.6, 0.1, 0.1, "#222", px + 0.25, 13 + L.sidewalk, pz + 2.45);
    const t = signMesh(["FIEC · CRUZEIRO DO SUL · ANHANGUERA", "onde a mentalidade de quebrar e iterar começou"], 14, 2, { bg: "#6b4a2f", fg: "#fff2d6", sub: "#f0d9b0" });
    t.position.set(px, 9.2 + L.sidewalk, pz + 2.05);
    scene.add(t);
    box(scene, 3, 5, 0.12, "#5b3d28", px, 2.5 + L.sidewalk, pz + 2.3);
  }

  /* ---------- praça final ---------- */
  {
    for (let k = 0; k < 11; k++) tree(L.parkX + 8 + k * 7 + (k % 2) * 2, -3.5 - (k % 3) * 1.2, 1.1 + (k % 3) * 0.15, k % 2 ? "#2f8a50" : "#3f9a58");
    // banco
    const bx = L.benchX;
    box(scene, 7, 0.3, 1.6, "#7b5538", bx, L.benchY - 0.15, 0.4);
    box(scene, 7, 1.4, 0.2, "#7b5538", bx, L.benchY + 0.7, -0.4);
    for (const dx of [-3.2, 3.2]) box(scene, 0.3, 1.0, 1.4, "#33343c", bx + dx, L.benchY - 0.55 + 0.05, 0.4);
    lampPost(bx - 6.5, -0.8);
    lampPost(bx + 8.5, -0.8);
    W.finalLight = new THREE.PointLight("#ffcf7a", 0, 30, 1.4);
    W.finalLight.position.set(bx - 3.5, 8, 1.5);
    scene.add(W.finalLight);
    // vaga-lumes
    const ff = [];
    for (let k = 0; k < 40; k++) ff.push(L.parkX + 6 + R() * 50, 1 + R() * 7, -3 + R() * 7);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute("position", new THREE.Float32BufferAttribute(ff, 3));
    W.fireflies = new THREE.Points(fg, new THREE.PointsMaterial({ color: "#d8ff7a", size: 12, map: new THREE.CanvasTexture(dotCanvas()), alphaTest: 0.01, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(W.fireflies);
  }

  /* ---------- carros ---------- */
  const carColors = ["#d94a4a", "#3d6fd0", "#e8c547", "#2fa37a", "#9b6bd6", "#f08a3c", "#e9e9ee"];
  // scriptados (esquina)
  for (let k = 0; k < 5; k++) {
    const c = createCar(carColors[k]);
    c.visible = false;
    scene.add(c);
    W.cars.push(c);
  }
  // ambiente: tráfego da avenida ao fundo
  for (let k = 0; k < 6; k++) {
    const c = createCar(carColors[(k * 3 + 1) % carColors.length]);
    const dir = k % 2 ? -1 : 1;
    c.rotation.y = dir > 0 ? 0 : Math.PI;
    c.position.set(0, 0, dir > 0 ? -6.4 : -11.8);
    c.userData = { dir, speed: 7 + R() * 5, off: R() * 100 };
    scene.add(c);
    W.ambient.push(c);
  }

  /* ---------- gatinha e seu cenário são montados no main ---------- */
  W.lampPostMat = lampMat;
  return W;
}

/* ---------- hora do dia ---------- */
const SKY = [
  [0.0, "#4a5fa8", "#ffb27a", 0.75, "#ffd7a8", 0.9],
  [0.2, "#5aa9e6", "#cfe9ff", 1.0, "#fff3d6", 1.15],
  [0.5, "#3f93e0", "#bfe3ff", 1.1, "#ffffff", 1.25],
  [0.7, "#5a4a9a", "#ff8a5c", 0.8, "#ffb07a", 1.0],
  [0.85, "#1c2250", "#7a4a7c", 0.55, "#9aa8e8", 0.5],
  [1.0, "#070b22", "#1b2650", 0.4, "#9fb4ff", 0.35]
];
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
export function applyTimeOfDay(W, scene, camera, t) {
  t = Math.max(0, Math.min(1, t));
  let i = 0;
  while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1];
  const k = (t - a[0]) / (b[0] - a[0]);
  W.skyU.top.value.set(a[1]).lerp(_c1.set(b[1]), k);
  W.skyU.bottom.value.set(a[2]).lerp(_c1.set(b[2]), k);
  scene.fog.color.copy(W.skyU.bottom.value);
  W.hemi.intensity = (a[3] + (b[3] - a[3]) * k) * 1.5;
  W.hemi.color.copy(W.skyU.top.value).lerp(_c2.set("#ffffff"), 0.5);
  W.hemi.groundColor.set("#6a5a4a").multiplyScalar(0.55 + 0.45 * (1 - t));
  W.sun.color.set(a[4]).lerp(_c1.set(b[4]), k);
  W.sun.intensity = a[5] + (b[5] - a[5]) * k;

  const night = THREE.MathUtils.smoothstep(t, 0.62, 0.9);
  const dusk = THREE.MathUtils.smoothstep(t, 0.0, 0.1) * (1 - THREE.MathUtils.smoothstep(t, 0.15, 0.3));
  for (const m of W.windowMats) m.emissiveIntensity = Math.max(night * 1.1, (1 - THREE.MathUtils.smoothstep(t, 0.0, 0.12)) * 0.35);
  W.lampMat.emissiveIntensity = night * 2.2;
  W.stars.material.opacity = THREE.MathUtils.smoothstep(t, 0.78, 0.96);
  W.stars.position.copy(camera.position);
  W.sky.position.copy(camera.position);
  W.fireflies.material.opacity = THREE.MathUtils.smoothstep(t, 0.85, 1.0);
  W.finalLight.intensity = night * 55;
  W.winSky.material.color.copy(W.skyU.bottom.value).lerp(W.skyU.top.value, 0.35);

  // sol: nasce à esquerda, cruza o céu, se põe à direita
  const sp = THREE.MathUtils.clamp(t / 0.8, 0, 1);
  const sx = camera.position.x + THREE.MathUtils.lerp(-260, 260, sp);
  const sy = Math.sin(sp * Math.PI) * 190 - 10;
  W.sunMesh.position.set(sx, sy, camera.position.z - 520);
  W.sunMesh.material.color.set(sp < 0.12 || sp > 0.85 ? "#ffb06a" : "#fff1b5");
  W.sunMesh.visible = sy > -14;
  const mp = THREE.MathUtils.smoothstep(t, 0.78, 1.0);
  W.moonMesh.position.set(camera.position.x + 120, 40 + mp * 120, camera.position.z - 520);
  W.moonMesh.visible = mp > 0.01;
  W.sun.position.set(camera.position.x + (sx - camera.position.x) * 0.3, Math.max(30, sy), camera.position.z + 90);
  W.sun.target.position.set(camera.position.x, 0, 0);
  void dusk;
}
