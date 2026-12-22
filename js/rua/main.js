import * as THREE from "three";
import { createCat, defaultPose } from "./cat.js";
import { buildWorld, applyTimeOfDay, setAniso, L } from "./world.js";
import { buildProjects } from "./projects.js";
import { T, SKILLS, REPOS, PROJECTS, PROJ_TXT, CONTACT, getLang, setLang } from "../content.js";

const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
const clamp = THREE.MathUtils.clamp;
const smooth = THREE.MathUtils.smoothstep;

/* ============================================================
   ROTEIRO: cada trecho consome "peso" de rolagem
   ============================================================ */
const FLOOR = L.floorTop, SK = L.sidewalk, CZ = L.catZ;
const BED = L.floorTop + 0.62;
const segs = [];
function S(id, w, mode, from, to, o = {}) {
  if (w == null) w = Math.max(0.5, Math.abs(to[0] - from[0]) / 14);
  segs.push(Object.assign({ id, w, mode, from, to: to || from }, o));
}
const at = (x, y = SK, z = CZ) => [x, y, z];
const bed = [-8.4, BED, -0.5];

S("sleep", 1.1, "sleep", bed, bed, { bubble: "zZz", cam: { z: 7.5, ax: 1.2 } });
S("stretch", 0.7, "stretch", bed, bed, { cam: { z: 7.5, ax: 1.2 } });
S("sit", 0.5, "sit", bed, bed, { bubble: "miau?", cam: { z: 7.5, ax: 1.4 } });
S("hop", 0.3, "jump", bed, [-6.8, FLOOR, -0.4], { h: 0.45, cam: { z: 10, ax: 2 } });
S("towin", 0.6, "walk", [-6.8, FLOOR, -0.4], [-3.4, FLOOR, -0.4], { cam: { z: 11, ax: 2.5 } });
S("jwin", 0.4, "jump", [-3.4, FLOOR, -0.4], [-1.5, 4.14, -0.2], { h: 1.0, cam: { z: 11, ax: 2.5 } });
S("jawn", 0.4, "jump", [-1.5, 4.14, -0.2], [1.2, 2.64, CZ], { h: 0.9, cam: { z: 11.5, ax: 3 } });
S("jbin", 0.3, "jump", [1.2, 2.64, CZ], [3.0, 1.7, CZ], { h: 0.6 });
S("jgnd", 0.3, "jump", [3.0, 1.7, CZ], at(5.6), { h: 0.6 });
S("w1", null, "walk", at(5.6), at(18.5));
S("about", 1.8, "sit", at(18.5), at(18.5), { card: "about" });
S("w2", null, "walk", at(18.5), at(41.4));
// esquina com trânsito
S("cr1", 1.1, "sit", at(41.4), at(41.4), { look: "car", caption: "cross", cam: { z: 14, y: 4.6, ax: 4.2 } });
S("cr2", 0.9, "walk", at(41.4), at(L.median, 0.05), { caption: "cross", cam: { z: 14, y: 4.6, ax: 3.2 } });
S("cr3", 1.0, "sit", at(L.median, 0.05), at(L.median, 0.05), { look: "car", caption: "cross", cam: { z: 14, y: 4.6, ax: 0.5 } });
S("cr4", 0.45, "walk", at(L.median, 0.05), at(49.6, 0.05), { caption: "cross", cam: { z: 14, y: 4.6, ax: 0.5 } });
S("cr5", 0.5, "run", at(49.6, 0.05), at(53.6, SK), { caption: "cross", cam: { z: 14, y: 4.6, ax: 1.5 } });
S("cr6", 0.5, "walk", at(53.6), at(58), { cam: { z: 14, y: 4.6, ax: 3 } });
S("w3", null, "walk", at(58), at(66));
S("stack", 1.8, "sit", at(66), at(66), { card: "stack" });
S("w4", null, "walk", at(66), at(98.5));
S("job0", 1.5, "sit", at(98.5), at(98.5), { card: "job0" });
S("w5", null, "walk", at(98.5), at(111.5));
S("job1", 1.5, "sit", at(111.5), at(111.5), { card: "job1" });
S("w6", null, "walk", at(111.5), at(124.5));
S("job2", 1.5, "sit", at(124.5), at(124.5), { card: "job2" });
S("w7", null, "walk", at(124.5), at(L.projX0 - 4.5));
PROJECTS.forEach((p, k) => {
  const cx = L.projX0 + k * L.projStep;
  if (k) S("pw" + k, null, "walk", at(cx - L.projStep + 3.6), at(cx - 3.6));
  S("p" + k, 1.25, "walk", at(cx - 3.6), at(cx + 3.6), { card: "p" + k, slow: true });
});
S("w8", null, "walk", at(L.projX0 + (PROJECTS.length - 1) * L.projStep + 3.6), at(240));
S("repos", 2.2, "sit", at(240), at(240), { card: "repos" });
S("w9", null, "walk", at(240), at(269));
S("edu", 1.6, "sit", at(269), at(269), { card: "edu" });
S("w10", null, "walk", at(269), at(306.5));
S("jbench", 0.5, "jump", at(306.5), [309.9, L.benchY, 0.5], { h: 1.3, cam: { z: 11, y: 4.2, ax: 3 } });
S("end", 3, "end", [309.9, L.benchY, 0.5], [309.9, L.benchY, 0.5], { card: "contact", bubble: "♥", cam: { z: 10.5, y: 4.4, ax: 3.4 } });

let TOTAL = 0;
for (const s of segs) { s.s = TOTAL; TOTAL += s.w; s.e = TOTAL; }
const byId = Object.fromEntries(segs.map((s) => [s.id, s]));

function segAt(w) {
  w = clamp(w, 0, TOTAL - 1e-6);
  let lo = 0, hi = segs.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (segs[m].s <= w) lo = m; else hi = m - 1; }
  const s = segs[lo];
  return [s, (w - s.s) / s.w];
}

/* hora do dia por posição */
const TOD = [[-9, 0.0], [5, 0.08], [40, 0.28], [100, 0.5], [140, 0.54], [214, 0.6], [220, 0.64], [255, 0.74], [282, 0.88], [302, 0.97], [320, 1]];
function todAt(x) {
  if (x <= TOD[0][0]) return TOD[0][1];
  for (let i = 1; i < TOD.length; i++) {
    if (x <= TOD[i][0]) { const [x0, t0] = TOD[i - 1], [x1, t1] = TOD[i]; return t0 + ((x - x0) / (x1 - x0)) * (t1 - t0); }
  }
  return 1;
}

/* poses base (ângulos em radianos) */
const P = {
  walk: Object.assign(defaultPose(), {}),
  sit: Object.assign(defaultPose(), { by: -0.3, br: 0.95, hr: -0.95, fu: -0.95, bu: 0.95, bl: -1.9, tb: 1.0, tc: -0.18, tw: 0.3 }),
  sleep: Object.assign(defaultPose(), { by: -0.42, br: 0, hr: -0.6, hx: -0.2, hd: -0.26, legs: 0, tb: 0.9, tc: 0.35, tw: 0.04, eye: 0, ear: 0.6 }),
  stretch: Object.assign(defaultPose(), { by: 0.0, br: -0.38, hr: 0.55, hd: -0.12, fu: 1.7, bu: 0.4, tb: -1.2, tc: -0.12, tw: 0.08, eye: 0.45 })
};

/* ============================================================
   CENA
   ============================================================ */
const canvas = $("#scene");
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
} catch (e) {
  $("#loading").hidden = true;
  $("#nogl").hidden = false;
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 1500);

setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
const W = buildWorld(scene);
const STATIONS = buildProjects(scene, PROJECTS);
const cat = createCat();
scene.add(cat.root);
const girl = createCat({ fur: "#f2f2f6", dark: "#aeb0c4", belly: "#ffffff", iris: "#6ec8ff", inner: "#ffb6c8", bow: true });
girl.root.position.set(L.benchX + 1.9, L.benchY, 0.5);
girl.root.rotation.y = Math.PI + 0.3;
scene.add(girl.root);
Object.assign(girl.pose, P.sit, { hy: 0.2, tw: 0.35 });

// sombra simples
const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false });
const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.8, 20), shadowMat);
shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1.3, 1, 0.8);
scene.add(shadow);

// corações
const heartTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"); g.font = "52px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ff4d8d"; g.fillText("♥", 32, 36);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const hearts = [];
for (let i = 0; i < 9; i++) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, fog: false }));
  sp.scale.set(0.8, 0.8, 1); sp.visible = false; sp.userData.off = i / 9;
  scene.add(sp); hearts.push(sp);
}

/* carros roteirizados (esquina) */
const V = 43; // unidades de rua por unidade de rolagem
function carTrack(car, lane, face, tPass, colorIdx) {
  car.userData.track = { lane, face, tPass };
  car.rotation.y = face > 0 ? -Math.PI / 2 : Math.PI / 2;
  car.position.set(lane, 0.05, 0);
}
carTrack(W.cars[0], L.laneA, +1, byId.cr1.s + 0.88);
carTrack(W.cars[1], L.laneA, +1, byId.cr3.s + 0.55);
carTrack(W.cars[2], L.laneB, -1, byId.cr3.s + 0.15);
carTrack(W.cars[3], L.laneB, -1, byId.cr5.s + 0.45);
let beepZ = null;
function updateCars(w) {
  beepZ = null;
  for (const c of W.cars) {
    const k = c.userData.track;
    if (!k) { c.visible = false; continue; }
    const z = CZ + k.face * V * (w - k.tPass);
    c.position.z = z;
    c.visible = z > -42 && z < 14.5;
    if (c === W.cars[3] && z > -2 && z < 9) beepZ = z;
  }
}

/* ============================================================
   CARDS
   ============================================================ */
let lang = getLang();
const cardEl = $("#card");
function cardHTML(id, t) {
  const sec = t.sections;
  const n = (s) => `<div class="num">${s}</div>`;
  switch (id) {
    case "about":
      return `${n("00 / " + t.name)}<h2>${sec.about}</h2><p class="big">${t.aboutBig}</p><p>${t.aboutP}</p>
        <ul>${t.traits.map((x) => `<li class="chip">${x}</li>`).join("")}</ul>
        <dl>${t.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
    case "stack":
      return `${n("01")}<h2>${sec.stack}</h2><p>${t.stackLead}</p>
        <div class="skills">${SKILLS.map(([k, l]) => `<div><span>${k}</span><b>${t.yrs(l)}</b></div>`).join("")}</div>`;
    case "job0": case "job1": case "job2": {
      const j = t.jobs[2 - Number(id.slice(3))];
      return `${n("02 / " + sec.work)}<div class="when">${j.when}</div><h2>${j.title}</h2><p class="big">${j.co} · ${j.tag}</p><p>${j.desc}</p><p class="tags">${j.stack}</p>`;
    }
    case "repos":
      return `${n("04")}<h2>${sec.repos}</h2><p>${t.reposLead}</p>
        ${REPOS.map((r, i) => `<div class="repo"><a href="${r.url}" target="_blank" rel="noopener">${r.name} ↗</a><p>${t.reposDesc[i]}</p><span class="tags">${r.tags}</span></div>`).join("")}
        <div class="links"><a href="${CONTACT.github}?tab=repositories" target="_blank" rel="noopener"><span>${t.reposAll}</span><span>${CONTACT.githubLabel}</span></a></div>`;
    case "edu":
      return `${n("05")}<h2>${sec.edu}</h2>${t.edu.map(([w, h, p]) => `<div class="repo"><span class="when">${w}</span><p class="big" style="margin:.1rem 0">${h}</p><p>${p}</p></div>`).join("")}`;
    default: {
      if (/^p\d+$/.test(id)) {
        const k = Number(id.slice(1)), p = PROJECTS[k], tx = PROJ_TXT[lang];
        return `${n("03 / " + tx.title + " · " + String(k + 1).padStart(2, "0") + "/" + String(PROJECTS.length).padStart(2, "0"))}
          <div class="when" style="color:${p.color}">${p.kick[lang]}</div><h2>${p.title[lang]}</h2><p>${p.desc[lang]}</p><p class="tags">${p.tags}</p>
          ${p.url ? `<div class="links"><a href="${p.url}" target="_blank" rel="noopener"><span>${tx.visit}</span><span>${p.origin} ↗</span></a></div>` : ""}`;
      }
      break;
    }
    case "contact":
      return `${n("06")}<h2>${sec.contact}</h2><p class="big">${t.contactLead}</p>
        <div class="links">
          <a href="mailto:${CONTACT.email}"><span>${t.labels.email}</span><span>${CONTACT.email}</span></a>
          <a href="${CONTACT.linkedin}" target="_blank" rel="noopener"><span>linkedin</span><span>${CONTACT.linkedinLabel}</span></a>
          <a href="${CONTACT.github}" target="_blank" rel="noopener"><span>github</span><span>${CONTACT.githubLabel}</span></a>
          <a href="${CONTACT.links}" target="_blank" rel="noopener"><span>links</span><span>${CONTACT.linksLabel}</span></a>
        </div>`;
  }
  return "";
}
const CAPTION = {
  pt: "Atravessar a rua é como subir para produção: olhe para os dois lados antes.",
  en: "Crossing the street is like shipping to production: look both ways first."
};
let shownCard = null;
function setCard(id) {
  if (id === shownCard) return;
  shownCard = id;
  if (!id) { cardEl.classList.remove("show"); return; }
  cardEl.innerHTML = cardHTML(id, T[lang]);
  cardEl.scrollTop = 0;
  cardEl.classList.add("show");
}

/* ============================================================
   UI: idioma, paradas, hero
   ============================================================ */
const STOPS = [["sleep", "start"], ["about", "about"], ["stack", "stack"], ["job0", "work"], ["p0", "projects"], ["repos", "repos"], ["edu", "edu"], ["end", "contact"]];
function renderStatic() {
  const t = T[lang];
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  $("#heroRole").textContent = t.role;
  $("#heroName").textContent = t.name;
  $("#heroTag").textContent = t.tagline;
  $("#heroHint").textContent = "↓ " + t.scroll;
  const nav = t.nav;
  for (const a of document.querySelectorAll("[data-nav]")) a.textContent = nav[a.dataset.nav];
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  const labels = { start: lang === "pt" ? "início" : "start", about: t.sections.about, stack: t.sections.stack, work: t.sections.work, repos: "repos", edu: lang === "pt" ? "formação" : "education", contact: t.sections.contact, projects: lang === "pt" ? "projetos" : "projects" };
  $("#stops").innerHTML = STOPS.map(([id, k]) => `<button data-stop="${id}">${labels[k]}</button>`).join("");
  shownCard = null;
}
document.querySelectorAll("[data-lang]").forEach((b) =>
  b.addEventListener("click", () => { lang = b.dataset.lang; setLang(lang); renderStatic(); })
);
$("#stops").addEventListener("click", (e) => {
  const b = e.target.closest("[data-stop]");
  if (!b) return;
  const s = byId[b.dataset.stop];
  const max = document.documentElement.scrollHeight - innerHeight;
  const target = ((s.s + Math.min(0.3, s.w * 0.3)) / TOTAL) * max;
  scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" });
});
renderStatic();

/* ============================================================
   LOOP
   ============================================================ */
const spacer = $("#spacer");
const VH_PER_W = 40;
function layout() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  spacer.style.height = `${TOTAL * VH_PER_W + 100}vh`;
}
addEventListener("resize", layout);
layout();

const state = {
  wCur: 0, pose: defaultPose(), phase: 0, amp: 0, yaw: -0.2, x: segs[0].from[0], prevX: segs[0].from[0],
  cam: { x: -8, y: 5, z: 10, ty: 4, ax: 0 }, meow: 0, t: 0
};
const dbgW = params.get("w");
const dbgPose = params.get("pose");
function targetW() {
  if (dbgW != null) return clamp(parseFloat(dbgW), 0, TOTAL);
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  return clamp(scrollY / max, 0, 1) * TOTAL;
}

const v3 = new THREE.Vector3();
function toScreen(x, y, z) {
  v3.set(x, y, z).project(camera);
  return [(v3.x * 0.5 + 0.5) * innerWidth, (-v3.y * 0.5 + 0.5) * innerHeight, v3.z];
}
const bubbleEl = $("#bubble"), beepEl = $("#beep"), heroEl = $("#hero"), capEl = $("#caption");
const bar = $("#bar");
const ray = new THREE.Raycaster();
canvas.addEventListener("pointerdown", () => {}); // evita atrasos de toque em alguns navegadores
addEventListener("pointerdown", (e) => {
  if (e.target.closest(".card, .top, .stops")) return;
  const ndc = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (ray.intersectObject(cat.root, true).length) state.meow = 1.4;
});

const clock = new THREE.Clock();
let first = true;
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  state.t += dt;
  const wT = targetW();
  const prevW = state.wCur;
  state.wCur = reduce || dbgW != null ? wT : state.wCur + (wT - state.wCur) * (1 - Math.exp(-dt * 7));
  const w = state.wCur;
  const dw = Math.abs(w - prevW) / Math.max(dt, 1e-3);

  const [seg, u] = segAt(w);
  const e = seg.mode === "jump" ? u : u;
  const x = seg.from[0] + (seg.to[0] - seg.from[0]) * e;
  let y = seg.from[1] + (seg.to[1] - seg.from[1]) * e;
  const z = seg.from[2] + (seg.to[2] - seg.from[2]) * e;
  if (seg.mode === "jump") y += (seg.h || 0.6) * 4 * u * (1 - u);
  state.x = x;

  // pose alvo
  let tgt, ampT = 0;
  const mode = seg.mode;
  if (dbgPose && P[dbgPose]) tgt = Object.assign({}, P[dbgPose]);
  else if (mode === "sleep") tgt = Object.assign({}, P.sleep);
  else if (mode === "stretch") tgt = Object.assign({}, P.stretch);
  else if (mode === "sit" || mode === "end") {
    tgt = Object.assign({}, P.sit, { hy: seg.look === "car" ? -0.9 : -0.35 });
    if (seg.look === "car" && u > 0.35 && u < 0.7) tgt.ear = -0.5;
  } else if (mode === "jump") {
    const up = 1 - u;
    tgt = Object.assign({}, P.walk, { br: 0.55 * up - 0.45 * u, fu: 1.1 * up + 0.5 * u, fl: -0.3, bu: -1.0 * up - 0.4 * u, bl: -0.2, tb: 0.15, tc: 0.0, hr: -0.4 * up + 0.3 * u });
  } else if (mode === "run") {
    tgt = Object.assign({}, P.walk, { br: -0.1, tb: -0.2, hr: 0.1 });
    ampT = 1.45;
  } else {
    tgt = Object.assign({}, P.walk, { hy: 0 });
    ampT = 1;
  }
  if (!seg.look && (mode === "walk" || mode === "run")) tgt.hy = 0;
  const kPose = reduce || dbgW != null ? 1 : 1 - Math.exp(-dt * 8);
  for (const k in tgt) state.pose[k] += (tgt[k] - state.pose[k]) * kPose;

  // marcha: fase pela distância percorrida; para quando a rolagem para
  state.phase += (x - state.prevX) * 4.4;
  state.prevX = x;
  const moving = dbgW != null ? 1 : clamp(dw * 1.2, 0, 1);
  state.amp += (ampT * moving - state.amp) * (dbgW != null ? 1 : 1 - Math.exp(-dt * 10));
  if (state.meow > 0) { state.meow -= dt; state.pose.tw = 0.6; }

  // virar o corpo
  const yawT = mode === "walk" || mode === "run" || mode === "jump" ? 0 : (mode === "sleep" || mode === "stretch" ? -0.15 : -0.45);
  state.yaw += (yawT - state.yaw) * (reduce || dbgW != null ? 1 : 1 - Math.exp(-dt * 6));

  cat.root.position.set(x, y, z);
  cat.root.rotation.y = state.yaw;
  const blink = (state.t + 2) % 4.3 < 0.14 ? 0 : 1;
  cat.apply(state.pose, { phase: state.phase, amp: state.amp, t: state.t, blink });
  const gp = girl.pose;
  girl.apply(gp, { phase: 0, amp: 0, t: state.t + 1.3, blink: (state.t + 2) % 5 < 0.14 ? 0 : 1 });

  // sombra
  const groundY = mode === "jump" ? seg.from[1] + (seg.to[1] - seg.from[1]) * e : y;
  shadow.position.set(x, groundY + 0.03, z);
  shadow.scale.setScalar(1);
  shadow.scale.set(1.3 * (1 - clamp((y - groundY) * 0.15, 0, 0.5)), 1, 0.8);

  // hora do dia
  applyTimeOfDay(W, scene, camera, todAt(x));
  W.roomLight.intensity = 28 * (1 - smooth(x, -1, 14));
  W.shade.material.emissiveIntensity = 0.5 + 0.5 * (1 - smooth(x, -1, 14));

  // estações de projeto (animam conforme o gato se aproxima)
  for (const st of STATIONS) st.update(state.t, x - st.x, reduce);
  // carros
  updateCars(w);
  if (!reduce) {
    for (const c of W.ambient) {
      const d = c.userData;
      const span = 220;
      c.position.x = state.cam.x + ((((state.t * d.speed * d.dir + d.off * 3) % span) + span * 1.5) % span) - span / 2;
      c.position.y = 0;
    }
  }

  // câmera
  const portrait = camera.aspect < 0.9;
  const prop = seg.card && mode === "sit";
  const co = Object.assign({ z: prop ? 17.5 : 10.5, ax: prop ? 4.4 : 2.8, y: null }, seg.cam || {});
  let dist = co.z;
  if (portrait) dist = Math.max(dist, 8 / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect));
  const visH = 2 * dist * Math.tan((camera.fov * Math.PI) / 360);
  const camX = x + (portrait ? 0.6 : co.ax) + (seg.id === "end" ? 0 : 0);
  const baseY = co.y != null ? Math.max(co.y, y + 1.9) : y + (prop ? 3.8 : 2.0);
  let ty = y + (prop ? 4.0 : 1.1);
  if (portrait) ty -= visH * 0.2;
  const snap = reduce || dbgW != null;
  const kc = snap ? 1 : 1 - Math.exp(-dt * 3.2);
  const cm = state.cam;
  cm.x += (camX - cm.x) * (snap ? 1 : 1 - Math.exp(-dt * 5));
  cm.y += (baseY - cm.y) * kc;
  cm.z += (dist - cm.z) * kc;
  cm.ty += (ty - cm.ty) * kc;
  camera.position.set(cm.x - 2.2, cm.y, cm.z);
  camera.lookAt(cm.x, cm.ty, 0);

  // corações no final
  const endAmt = mode === "end" ? smooth(u, 0.1, 0.5) : 0;
  hearts.forEach((h, i) => {
    h.visible = endAmt > 0.01;
    if (!h.visible) return;
    const ph = (state.t * 0.35 + h.userData.off) % 1;
    h.position.set(L.benchX + 1.0 + Math.sin(ph * 8 + i) * 0.7, L.benchY + 2.2 + ph * 4.5, 1.2);
    h.material.opacity = (1 - ph) * endAmt;
    const s = 0.6 + 0.5 * (1 - ph);
    h.scale.set(s, s, 1);
  });
  if (W.fireflies && W.fireflies.material.opacity > 0) {
    W.fireflies.position.y = Math.sin(state.t) * 0.3;
  }

  // HTML: cards, legenda, balões
  setCard(seg.card && seg.card !== "hero" ? seg.card : null);
  heroEl.classList.toggle("hide", !(seg.id === "sleep" && u < 0.85));
  capEl.textContent = CAPTION[lang];
  capEl.classList.toggle("show", !!seg.caption);

  let bt = seg.bubble || null;
  if (seg.id === "sleep") bt = "zZz…";
  if (seg.id === "cr3" || seg.id === "cr1") bt = u > 0.3 && u < 0.95 ? "!" : null;
  if (seg.id === "cr5") bt = u > 0.35 && u < 0.95 ? "!!" : null;
  if (seg.id === "jbench" && u > 0.6) bt = "♥?";
  if (state.meow > 0) bt = "miau!";
  if (bt) {
    const [sx, sy] = toScreen(x + Math.cos(state.yaw) * 0.7, y + (mode === "sit" || mode === "end" ? 2.0 : 1.5), z);
    bubbleEl.textContent = bt;
    bubbleEl.style.left = sx + "px";
    bubbleEl.style.top = sy + "px";
    bubbleEl.classList.add("show");
  } else bubbleEl.classList.remove("show");

  if (beepZ != null) {
    const c = W.cars[3];
    const [sx, sy] = toScreen(c.position.x, 4.4, c.position.z);
    beepEl.style.left = sx + "px";
    beepEl.style.top = sy + "px";
    beepEl.classList.add("show");
  } else beepEl.classList.remove("show");

  bar.style.width = (w / TOTAL) * 100 + "%";
  let cur = "sleep";
  for (const [id] of STOPS) if (byId[id].s <= w + 0.05) cur = id;
  document.querySelectorAll("#stops button").forEach((b) => b.classList.toggle("on", b.dataset.stop === cur));

  renderer.render(scene, camera);
  if (first) {
    first = false;
    $("#loading").classList.add("done");
    document.documentElement.dataset.ready = "1";
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
