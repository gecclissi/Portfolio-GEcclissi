import { T, getLang, setLang } from "./content.js";
import { buildSections } from "./sections.js";

const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lang = getLang();
const COLORS = ["#ff2bd6", "#2bf0ff", "#ffe14a", "#5dff7a", "#ff8c42", "#c77dff", "#ff5470"];

/* ---------- conteúdo ---------- */
let sections = [];
function render() {
  const t = T[lang];
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  sections = buildSections(t);
  $("#main").innerHTML =
    `<section class="title-screen"><p class="role">${t.role}</p><h2>${t.name}</h2><p>${t.tagline}</p><p class="press">▼ ${t.scroll.toUpperCase()} ▼</p></section>` +
    sections.map((s, i) => `<section class="stage" id="${s.id}" style="--c:${COLORS[i % COLORS.length]}" data-i="${i}">
      <span class="tag">STAGE ${i + 1}</span><span class="done">CLEAR!</span><h2>${s.title}</h2>${s.html}</section>`).join("") +
    `<section class="end"><p>★ GAME CLEAR ★</p><p>${t.contactLead}</p><button id="again">${lang === "pt" ? "JOGAR DE NOVO" : "PLAY AGAIN"}</button></section>`;
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  const nav = t.nav;
  document.querySelectorAll("[data-nav]").forEach((a) => (a.textContent = nav[a.dataset.nav]));
  $("#again")?.addEventListener("click", () => { score = 0; collected.clear(); cleared.clear(); updateHud(); render(); scrollTo({ top: 0 }); });
  observe();
}

/* ---------- placar ---------- */
let score = 0;
let hi = Number(localStorage.getItem("arcadeHi") || 0);
const collected = new Set();
const cleared = new Set();
const pad = (n) => String(n).padStart(6, "0");
function updateHud() {
  $("#score").textContent = pad(score);
  if (score > hi) { hi = score; localStorage.setItem("arcadeHi", String(hi)); }
  $("#hi").textContent = pad(hi);
}
let soundOn = false, ac = null;
function beep(freq = 880, len = 0.08) {
  if (!soundOn) return;
  try {
    ac = ac || new AudioContext();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "square"; o.frequency.value = freq; g.gain.value = 0.05;
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + len);
  } catch (e) { /* sem áudio */ }
}
$("#snd").addEventListener("click", (e) => {
  soundOn = !soundOn;
  e.currentTarget.setAttribute("aria-pressed", String(soundOn));
  e.currentTarget.textContent = soundOn ? "SND ON" : "SND OFF";
  beep(660);
});
document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; setLang(lang); render(); }));

let io;
function observe() {
  io?.disconnect();
  io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const el = en.target, i = Number(el.dataset.i);
      if (en.isIntersecting) { $("#stageLabel").textContent = `STAGE ${i + 1}: ${sections[i].title.toUpperCase()}`; }
      if (!en.isIntersecting && en.boundingClientRect.bottom < 0 && !cleared.has(i)) {
        cleared.add(i); el.classList.add("cleared"); score += 100; beep(1200, 0.18); updateHud();
      }
    }
  }, { threshold: [0, 0.1] });
  document.querySelectorAll(".stage").forEach((el) => io.observe(el));
}

/* ---------- tela de entrada ---------- */
const attract = $("#attract");
function start() { attract.classList.add("gone"); sessionStorage.setItem("arcadeStarted", "1"); beep(520, 0.1); setTimeout(() => beep(780, 0.15), 110); }
$("#coin").addEventListener("click", start);
$("#skip").addEventListener("click", (e) => { e.preventDefault(); start(); });
addEventListener("keydown", (e) => { if (e.key === "Enter" && !attract.classList.contains("gone")) start(); });
if (sessionStorage.getItem("arcadeStarted") || new URLSearchParams(location.search).has("skip")) attract.classList.add("gone");

/* ---------- jogo (canvas de baixa resolução) ---------- */
const cv = $("#game"), g = cv.getContext("2d");
const SC = 3; // 1 pixel lógico = 3 px de tela
function fit() {
  cv.width = Math.max(120, Math.floor(cv.clientWidth / SC));
  cv.height = Math.max(40, Math.floor(cv.clientHeight / SC));
  g.imageSmoothingEnabled = false;
}
addEventListener("resize", fit);
fit();

const rnd = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const R = rnd(11);
const cars = [], coins = [];
for (let i = 0; i < 80; i++) cars.push({ x: 700 + i * 820 + R() * 300, c: ["#ff5470", "#4ea8de", "#ffe14a", "#5dff7a", "#c77dff"][i % 5] });
for (let i = 0; i < 400; i++) coins.push({ x: 300 + i * 190 + R() * 60, h: 14 + R() * 16 });
const skyA = [[0, "#3b2a6b", "#ff9a6a"], [0.25, "#4aa3e8", "#bfe6ff"], [0.55, "#3d8fe0", "#cfeaff"], [0.75, "#5a3a8a", "#ff7a50"], [0.9, "#0a1030", "#3a2a6a"], [1, "#04061a", "#14204a"]];
const mix = (a, b, k) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (s) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `rgb(${c(16)},${c(8)},${c(0)})`;
};
function skyAt(p) {
  let i = 0;
  while (i < skyA.length - 2 && p > skyA[i + 1][0]) i++;
  const [p0, t0, b0] = skyA[i], [p1, t1, b1] = skyA[i + 1];
  const k = Math.min(1, Math.max(0, (p - p0) / (p1 - p0)));
  return [mix(t0, t1, k), mix(b0, b1, k)];
}
const buildings = (seed, n, hMin, hMax, wMin, wMax) => {
  const r = rnd(seed); let x = 0; const out = [];
  for (let i = 0; i < n; i++) { const w = wMin + r() * (wMax - wMin); out.push({ x, w, h: hMin + r() * (hMax - hMin), lit: r() }); x += w + 2 + r() * 4; }
  return { list: out, total: x };
};
const far = buildings(5, 60, 18, 44, 16, 30), near = buildings(9, 60, 14, 30, 14, 26);

let scrollPrev = scrollY, lastMove = 0, frameT = 0, popups = [];
addEventListener("scroll", () => { lastMove = performance.now(); }, { passive: true });

function drawCat(x, y, run, t) {
  const o = "#e8903a", d = "#b45f1f", w = "#fff0d8";
  const f = run ? Math.floor(t / 90) % 4 : 0;
  const sw = run ? [0, 2, 0, -2][f] : 0;
  const px = (cx, cy, cw, ch, c) => { g.fillStyle = c; g.fillRect(Math.round(x + cx), Math.round(y + cy), cw, ch); };
  // rabo
  const tw = Math.round(Math.sin(t / 220) * (run ? 1 : 2));
  px(-3, -11 + tw, 2, 2, d); px(-4, -13 + tw, 2, 2, o); px(-3, -9, 3, 2, o);
  // pernas
  px(1 + sw, -4, 2, 4, d); px(8 - sw, -4, 2, 4, d);
  px(4 - sw, -4, 2, 4, o); px(11 + sw, -4, 2, 4, o);
  px(1 + sw, -1, 3, 1, w); px(8 - sw, -1, 3, 1, w); px(4 - sw, -1, 3, 1, w); px(11 + sw, -1, 3, 1, w);
  // corpo e cabeça
  px(0, -10, 14, 7, o); px(2, -10, 2, 2, d); px(6, -10, 2, 2, d); px(10, -10, 2, 2, d); px(1, -5, 12, 2, w);
  px(11, -14, 7, 7, o); px(11, -17, 2, 3, o); px(16, -17, 2, 3, o); px(12, -16, 1, 1, "#ff9fb0"); px(16, -16, 1, 1, "#ff9fb0");
  px(14, -12, 1, 2, "#14141a"); px(17, -12, 1, 2, "#14141a"); px(17, -9, 2, 1, "#ff7f9a"); px(15, -9, 3, 2, w);
}

function loop(now) {
  const W = cv.width, H = cv.height, ground = H - 14;
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const p = Math.min(1, scrollY / max);
  const off = scrollY * 0.7;
  const running = now - lastMove < 160 && !reduce;
  const [top, bot] = skyAt(p);
  // céu em faixas
  for (let i = 0; i < 8; i++) { g.fillStyle = mix(rgbHex(top), rgbHex(bot), i / 7); g.fillRect(0, Math.floor((i * ground) / 8), W, Math.ceil(ground / 8) + 1); }
  const night = Math.max(0, (p - 0.78) / 0.2);
  if (night > 0) { g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) { const sx = (i * 97) % W, sy = (i * 53) % Math.floor(ground * 0.6); if ((i + Math.floor(now / 500)) % 7) g.fillRect(sx, sy, 1, 1); } }
  // sol/lua
  const sx = W * (0.1 + 0.8 * Math.min(1, p / 0.8));
  g.fillStyle = p > 0.8 ? "#f4f1e0" : "#fff1b5";
  g.beginPath(); g.arc(sx, 14 + Math.abs(Math.sin(Math.min(1, p / 0.8) * Math.PI)) * -8 + 8, 6, 0, 7); g.fill();
  // prédios (2 camadas)
  const layer = (L, speed, color, base, lightOn) => {
    const o2 = (off * speed) % L.total;
    for (let rep = -1; rep < 2; rep++) for (const b of L.list) {
      const bx = Math.round(b.x - o2 + rep * L.total);
      if (bx > W || bx + b.w < 0) continue;
      g.fillStyle = color; g.fillRect(bx, base - b.h, b.w, b.h);
      if (lightOn) {
        for (let wy = base - b.h + 3; wy < base - 4; wy += 6) for (let wx = bx + 3; wx < bx + b.w - 3; wx += 5) {
          const on = ((wx * 7 + wy * 13) % 11) / 11 < (0.25 + b.lit * 0.5);
          g.fillStyle = on && night > 0.2 ? "#ffd27a" : "rgba(0,0,0,.25)"; g.fillRect(wx, wy, 2, 3);
        }
      }
    }
  };
  layer(far, 0.25, mix("#2a2250", "#0a0e24", Math.max(night, 0.2)), ground - 6, false);
  layer(near, 0.55, mix("#3b2f6b", "#101636", Math.max(night, 0.2)), ground, true);
  // chão
  g.fillStyle = "#262a3f"; g.fillRect(0, ground, W, H - ground);
  g.fillStyle = "#4a4f6d"; g.fillRect(0, ground, W, 2);
  g.fillStyle = "#ffe14a";
  for (let x = -((off % 24)); x < W; x += 24) g.fillRect(Math.round(x), ground + 8, 10, 1);

  const catX = Math.round(W * 0.22);
  // carros
  let jump = 0;
  for (const c of cars) {
    const cx = Math.round(c.x - off + catX * 0 + 0);
    const sxp = cx;
    if (sxp > W + 40 || sxp < -60) continue;
    g.fillStyle = c.c; g.fillRect(sxp, ground - 8, 30, 8); g.fillRect(sxp + 6, ground - 13, 16, 6);
    g.fillStyle = "#0a0a1f"; g.fillRect(sxp + 8, ground - 12, 5, 4); g.fillRect(sxp + 15, ground - 12, 5, 4);
    g.fillRect(sxp + 3, ground - 2, 6, 3); g.fillRect(sxp + 21, ground - 2, 6, 3);
    g.fillStyle = "#fff3b0"; g.fillRect(sxp + 29, ground - 6, 1, 2);
    const d = sxp + 15 - catX - 7;
    if (Math.abs(d) < 34) jump = Math.max(jump, Math.sin(Math.PI * (1 - (d + 34) / 68)) * 22);
  }
  // moedas
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    const cx = Math.round(c.x - off);
    if (cx > W + 10 || cx < -10 || collected.has(i)) continue;
    const cy = ground - c.h;
    g.fillStyle = "#ffe14a"; g.fillRect(cx, cy, 5, 5); g.fillStyle = "#b8860b"; g.fillRect(cx + 2, cy + 1, 1, 3);
    if (Math.abs(cx - (catX + 8)) < 8 && Math.abs(cy - (ground - jump - 8)) < 14) {
      collected.add(i); score += 10; beep(1400, 0.05); updateHud();
      popups.push({ x: cx, y: cy, t: now });
    }
  }
  // gato
  drawCat(catX, ground - Math.round(jump), running, now);
  // pop-ups "+10"
  popups = popups.filter((q) => now - q.t < 600);
  g.fillStyle = "#ffe14a"; g.font = "8px monospace";
  for (const q of popups) g.fillText("+10", q.x - 4, q.y - (now - q.t) / 40);
  if (night > 0) { g.fillStyle = `rgba(5,5,20,${night * 0.15})`; g.fillRect(0, 0, W, H); }
  frameT = now; scrollPrev = scrollY;
  requestAnimationFrame(loop);
}
function rgbHex(rgb) {
  const m = rgb.match(/\d+/g).map(Number);
  return "#" + m.map((v) => v.toString(16).padStart(2, "0")).join("");
}

render();
updateHud();
requestAnimationFrame(loop);

// atalho para abrir direto em uma seção (?go=work), útil para compartilhar e testar
const goTo = new URLSearchParams(location.search).get("go");
if (goTo) document.getElementById(goTo)?.scrollIntoView({ behavior: "instant", block: "start" });
