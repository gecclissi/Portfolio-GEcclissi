import { T, getLang, setLang } from "./content.js";
import { buildSections } from "./sections.js";

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let lang = getLang();
const COLORS = ["#ff2bd6", "#2bf0ff", "#ffe14a", "#5dff7a", "#ff8c42", "#c77dff", "#ff5470"];

/* ============================================================
   TEXTOS DO JOGO
   ============================================================ */
const UI = {
  pt: {
    sub: "clique ou aperte ENTER", skip: "pular intro",
    ready: "APERTE ESPAÇO OU TOQUE PARA COMEÇAR", how: "pule os carros · colete moedas · cada bandeira é um checkpoint", howTitle: "COMO JOGAR", s1: "PULE os carros: ESPAÇO, ↑ ou toque na tela", s2: "PEGUE as moedas no caminho", s3: "Em cada BANDEIRA o jogo pausa e mostra uma parte do meu currículo", play: "▶ JOGAR", autoBtn: "⚡ AUTOMÁTICO", autoTip: "o gato pula sozinho, você só lê",
    cp: "CHECKPOINT", go: "CONTINUAR ▶", over: "GAME OVER", cont: "CONTINUAR DO CHECKPOINT", menu: "MENU",
    clear: "GAME CLEAR", again: "JOGAR DE NOVO", read: "LER", close: "FECHAR", score: "PONTOS", street: "VER RUA 3D",
    hint: "ESPAÇO / ↑ / TOQUE = PULAR"
  },
  en: {
    sub: "click or press ENTER", skip: "skip intro",
    ready: "PRESS SPACE OR TAP TO START", how: "jump the cars · collect coins · each flag is a checkpoint", howTitle: "HOW TO PLAY", s1: "JUMP the cars: SPACE, ↑ or tap the screen", s2: "GRAB the coins on the way", s3: "At each FLAG the game pauses and shows a part of my resume", play: "▶ PLAY", autoBtn: "⚡ AUTOMATIC", autoTip: "the cat jumps by itself, you just read",
    cp: "CHECKPOINT", go: "CONTINUE ▶", over: "GAME OVER", cont: "CONTINUE FROM CHECKPOINT", menu: "MENU",
    clear: "GAME CLEAR", again: "PLAY AGAIN", read: "READ", close: "CLOSE", score: "SCORE", street: "SEE 3D STREET",
    hint: "SPACE / ↑ / TAP = JUMP"
  }
};
const ui = () => UI[lang];

/* ============================================================
   ESTADO
   ============================================================ */
let sections = buildSections(T[lang]);
let N = sections.length;
let state = "ready"; // ready | run | cp | over | clear
let score = 0, cpScore = 0, lives = 3, hi = Number(localStorage.getItem("arcadeHi") || 0);
let d = 0;                 // distância percorrida (px lógicos)
let cpIndex = 0;           // próximo checkpoint a alcançar
let lastCp = -1;           // último checkpoint concluído
const cpD = (i) => 760 + i * 900;
const pad = (n) => String(Math.floor(n)).padStart(6, "0");

let soundOn = false, ac = null;
function beep(f = 880, len = 0.08, type = "square", vol = 0.05) {
  if (!soundOn) return;
  try {
    ac = ac || new AudioContext();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f; g.gain.value = vol;
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + len);
  } catch (e) { /* sem áudio */ }
}

function hud() {
  $("#score").textContent = pad(score);
  if (score > hi) { hi = Math.floor(score); localStorage.setItem("arcadeHi", String(hi)); }
  $("#hi").textContent = pad(hi);
  $("#cpn").textContent = `${Math.max(0, lastCp + 1)}/${N}`;
  $("#lives").textContent = "♥".repeat(Math.max(0, lives)) + "·".repeat(Math.max(0, 3 - lives));
  $("#bar").style.width = clamp((d / cpD(N - 1)) * 100, 0, 100) + "%";
}

/* ============================================================
   TELAS (overlay HTML)
   ============================================================ */
const overlay = $("#overlay");
function showOverlay(html, cls = "") { overlay.className = "overlay show " + cls; overlay.innerHTML = html; overlay.scrollTop = 0; }
function hideOverlay() { overlay.className = "overlay"; overlay.innerHTML = ""; }

function readyScreen() {
  state = "ready";
  showOverlay(`<div class="msg"><h2>${ui().howTitle}</h2>
    <ol class="steps"><li>${ui().s1}</li><li>${ui().s2}</li><li>${ui().s3}</li></ol>
    <div class="btns"><button class="go" id="playBtn">${ui().play}</button>
    <button class="go alt" id="autoPlay">${ui().autoBtn}<small>${ui().autoTip}</small></button></div>
    <p class="small dim">${ui().hint}</p></div>`);
  $("#playBtn").addEventListener("click", () => { setAuto(false); startRun(); });
  $("#autoPlay").addEventListener("click", () => { setAuto(true); startRun(); });
  $("#playBtn").focus({ preventScroll: true });
}
let auto = false;
function setAuto(on) {
  auto = on;
  const b = $("#autoBtn");
  b.setAttribute("aria-pressed", String(on));
  b.textContent = on ? "AUTO ON" : "AUTO";
}
function cpScreen(i) {
  const s = sections[i];
  showOverlay(`<section class="stage cp" style="--c:${COLORS[i % COLORS.length]}">
      <span class="tag">${ui().cp} ${i + 1}/${N}</span><h2>${s.title}</h2>${s.html}
      <button class="go" id="goBtn">${ui().go}</button></section>`, "cpbox");
  $("#goBtn").addEventListener("click", resume);
  $("#goBtn").focus({ preventScroll: true });
}
function overScreen() {
  showOverlay(`<div class="msg"><h2 class="red">${ui().over}</h2><p class="small">${ui().score} ${pad(score)}</p>
    <button class="go" id="contBtn">${ui().cont} ${Math.max(0, lastCp + 1)}</button>
    <p class="small"><a href="index.html">${ui().menu}</a></p></div>`);
  $("#contBtn").addEventListener("click", continueGame);
  $("#contBtn").focus({ preventScroll: true });
}
function clearScreen() {
  showOverlay(`<div class="msg"><h2 class="green">★ ${ui().clear} ★</h2><p>${T[lang].contactLead}</p><p class="small">${ui().score} ${pad(score)}</p>
    <button class="go" id="againBtn">${ui().again}</button>
    <p class="small"><a href="rua.html">${ui().street}</a> · <a href="index.html">${ui().menu}</a></p></div>`);
  $("#againBtn").addEventListener("click", restart);
  $("#againBtn").focus({ preventScroll: true });
}

/* ============================================================
   FLUXO
   ============================================================ */
function startRun() {
  if (state !== "ready") return;
  state = "run"; hideOverlay(); beep(520, 0.1); setTimeout(() => beep(780, 0.15), 110);
}
function resume() {
  if (state !== "cp") return;
  hideOverlay();
  if (lastCp >= N - 1) { state = "clear"; if (score > hi) hi = Math.floor(score); hud(); clearScreen(); return; }
  d += 30; cpIndex = lastCp + 1; obstacles.length = 0; syncSpawn();
  state = "run";
}
function continueGame() {
  hideOverlay();
  lives = 3; score = cpScore; d = lastCp >= 0 ? cpD(lastCp) + 30 : 0; cpIndex = lastCp + 1;
  obstacles.length = 0; invuln = 1.2; syncSpawn(); hud(); state = "run";
}
function restart() {
  hideOverlay();
  score = 0; cpScore = 0; lives = 3; d = 0; cpIndex = 0; lastCp = -1; obstacles.length = 0; syncSpawn(); hud(); readyScreen();
}
function reachCheckpoint() {
  lastCp = cpIndex; cpScore = (score += 500);
  state = "cp"; obstacles.length = 0;
  [660, 880, 1100, 1320].forEach((f, k) => setTimeout(() => beep(f, 0.12), k * 90));
  hud(); cpScreen(cpIndex);
}

/* ============================================================
   MUNDO
   ============================================================ */
const cv = $("#game"), g = cv.getContext("2d");
let W = 340, H = 160, ground = 130, scale = 3;
function fit() {
  const hudH = $("#hud").offsetHeight;
  $("#screen").style.top = hudH + "px";
  const aw = innerWidth, ah = innerHeight - hudH;
  scale = Math.max(1, Math.min(ah / 160, aw / 220));
  W = Math.floor(aw / scale); H = Math.min(260, Math.floor(ah / scale));
  cv.width = W; cv.height = H;
  cv.style.width = aw + "px"; cv.style.height = ah + "px";
  ground = H > 200 ? Math.floor(H * 0.78) : H - 30;
  g.imageSmoothingEnabled = false;
}
addEventListener("resize", fit);

const rnd = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const catX = () => Math.round(W * 0.2);

/* cronograma de obstáculos (determinístico) */
let spawns = [];
function buildSpawns() {
  const r = rnd(21); spawns = [];
  for (let i = 0; i < N; i++) {
    const from = i === 0 ? 300 : cpD(i - 1) + 160;
    const to = cpD(i) - 320;
    let x = from;
    while (x < to) {
      const k = r();
      spawns.push({ d: x, type: k < 0.5 ? "car" : k < 0.75 ? "truck" : "cone", c: ["#ff5470", "#4ea8de", "#ffe14a", "#5dff7a", "#c77dff", "#ff8c42"][Math.floor(r() * 6)] });
      x += 190 + r() * 150 - Math.min(40, i * 6);
    }
  }
}
let nextSpawn = 0;
function syncSpawn() { nextSpawn = spawns.findIndex((s) => s.d > d + 80); if (nextSpawn < 0) nextSpawn = spawns.length; }
const obstacles = [];
const coins = [];
const SIZE = { car: [30, 13], truck: [46, 19], cone: [7, 9] };

/* gato */
let jumpY = 0, vy = 0, jumpBuf = 0, invuln = 0, shake = 0, popups = [], animT = 0;
const GRAV = 620, JUMP_V = 212;
function jump() {
  if (state !== "run") return;
  if (jumpY <= 0.01) { vy = JUMP_V; jumpY = 0.02; beep(520, 0.07); } else jumpBuf = 0.12;
}

/* ============================================================
   ATUALIZAÇÃO
   ============================================================ */
function speed() { return 108 + Math.max(0, cpIndex) * 7; }
function update(dt) {
  animT += dt;
  if (state === "run") {
    const v = speed();
    d += v * dt;
    // pulo
    if (jumpY > 0) {
      vy -= GRAV * dt; jumpY += vy * dt;
      if (jumpY <= 0) { jumpY = 0; vy = 0; if (jumpBuf > 0) { jump(); } }
    }
    jumpBuf = Math.max(0, jumpBuf - dt);
    invuln = Math.max(0, invuln - dt);
    // spawn
    while (nextSpawn < spawns.length && spawns[nextSpawn].d - d <= W - catX() + 14) {
      const s = spawns[nextSpawn++];
      const [w, h] = SIZE[s.type];
      const o = { x: catX() + (s.d - d), w, h, type: s.type, c: s.c, extra: s.type === "cone" ? 0 : 26 };
      obstacles.push(o);
      for (let k = -1; k <= 1; k++) coins.push({ o, ox: w / 2 + k * 15 - 3, y: h + 9 + (1 - Math.abs(k)) * 9, got: false });
    }
    for (const o of obstacles) o.x -= (v + o.extra) * dt;
    for (let i = obstacles.length - 1; i >= 0; i--) if (obstacles[i].x < -70) obstacles.splice(i, 1);
    for (let i = coins.length - 1; i >= 0; i--) if (!obstacles.includes(coins[i].o) || coins[i].got) coins.splice(i, 1);
    // modo automático: o gato pula sozinho
    if (auto && jumpY <= 0.01) {
      const near = obstacles.find((o) => { const gap = o.x - (catX() + 14); return gap > 12 && gap < 34; });
      if (near) jump();
    }
    // colisão
    const cx = catX() + 2, cw = 12;
    for (const o of obstacles) {
      if (cx + cw > o.x + 1 && cx < o.x + o.w - 1 && jumpY < o.h - 2 && invuln <= 0 && !auto) {
        lives--; invuln = 1.4; shake = 0.28; beep(110, 0.22, "sawtooth", 0.08); hud();
        popups.push({ x: cx, y: ground - 24, t: 0, s: "-♥" });
        if (lives <= 0) { state = "over"; overScreen(); }
        break;
      }
    }
    // moedas
    for (const c of coins) {
      const px = c.o.x + c.ox, py = c.y;
      if (!c.got && px > catX() - 2 && px < catX() + 18 && Math.abs(py - (jumpY + 8)) < 12) {
        c.got = true; score += 10; beep(1400, 0.05); popups.push({ x: px, y: ground - py - 4, t: 0, s: "+10" }); hud();
      }
    }
    // checkpoint
    if (cpIndex < N && d >= cpD(cpIndex) - 20) reachCheckpoint();
    $("#bar").style.width = clamp((d / cpD(N - 1)) * 100, 0, 100) + "%";
  }
  shake = Math.max(0, shake - dt);
  for (const p of popups) p.t += dt;
  popups = popups.filter((p) => p.t < 0.7);
}

/* ============================================================
   DESENHO
   ============================================================ */
const skyA = [[0, "#3b2a6b", "#ff9a6a"], [0.25, "#4aa3e8", "#bfe6ff"], [0.55, "#3d8fe0", "#cfeaff"], [0.75, "#5a3a8a", "#ff7a50"], [0.9, "#0a1030", "#3a2a6a"], [1, "#04061a", "#14204a"]];
const hexRGB = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mixRGB = (a, b, k) => a.map((v, i) => Math.round(v * (1 - k) + b[i] * k));
const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
function skyAt(p) {
  let i = 0;
  while (i < skyA.length - 2 && p > skyA[i + 1][0]) i++;
  const k = clamp((p - skyA[i][0]) / (skyA[i + 1][0] - skyA[i][0]), 0, 1);
  return [mixRGB(hexRGB(skyA[i][1]), hexRGB(skyA[i + 1][1]), k), mixRGB(hexRGB(skyA[i][2]), hexRGB(skyA[i + 1][2]), k)];
}
const buildings = (seed, n, hMin, hMax, wMin, wMax) => {
  const r = rnd(seed); let x = 0; const out = [];
  for (let i = 0; i < n; i++) { const w = wMin + r() * (wMax - wMin); out.push({ x, w, h: hMin + r() * (hMax - hMin), lit: r() }); x += w + 2 + r() * 4; }
  return { list: out, total: x };
};
const far = buildings(5, 60, 20, 52, 16, 30), near = buildings(9, 60, 16, 36, 14, 26);

function px(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }

function drawCat(x, y, run, t, air) {
  const o = "#e8903a", dk = "#b45f1f", w = "#fff0d8";
  const f = run ? Math.floor(t * 11) % 4 : 0;
  const sw = air ? 0 : run ? [0, 2, 0, -2][f] : 0;
  const p = (cx, cy, cw, ch, c) => px(x + cx, y + cy, cw, ch, c);
  const tw = Math.round(Math.sin(t * 5) * (run ? 1 : 2));
  p(-3, -11 + tw - (air ? 2 : 0), 2, 2, dk); p(-4, -13 + tw - (air ? 3 : 0), 2, 2, o); p(-3, -9, 3, 2, o);
  if (air) { p(-1, -3, 4, 2, dk); p(10, -5, 5, 2, o); p(12, -3, 3, 1, w); p(1, -2, 3, 1, w); }
  else {
    p(1 + sw, -4, 2, 4, dk); p(8 - sw, -4, 2, 4, dk); p(4 - sw, -4, 2, 4, o); p(11 + sw, -4, 2, 4, o);
    p(1 + sw, -1, 3, 1, w); p(8 - sw, -1, 3, 1, w); p(4 - sw, -1, 3, 1, w); p(11 + sw, -1, 3, 1, w);
  }
  p(0, -10, 14, 7, o); p(2, -10, 2, 2, dk); p(6, -10, 2, 2, dk); p(10, -10, 2, 2, dk); p(1, -5, 12, 2, w);
  p(11, -14, 7, 7, o); p(11, -17, 2, 3, o); p(16, -17, 2, 3, o); p(12, -16, 1, 1, "#ff9fb0"); p(16, -16, 1, 1, "#ff9fb0");
  p(14, -12, 1, 2, "#14141a"); p(17, -12, 1, 2, "#14141a"); p(17, -9, 2, 1, "#ff7f9a"); p(15, -9, 3, 2, w);
}
function drawGirl(x, y, t) {
  const o = "#f2f2f6", dk = "#aeb0c4";
  const p = (cx, cy, cw, ch, c) => px(x + cx, y + cy, cw, ch, c);
  const tw = Math.round(Math.sin(t * 3) * 2);
  p(15, -11 + tw, 2, 2, dk); p(17, -13 + tw, 2, 2, o); p(14, -9, 3, 2, o);
  p(2, -4, 2, 4, dk); p(9, -4, 2, 4, dk); p(5, -4, 2, 4, o); p(12, -4, 2, 4, o);
  p(1, -10, 14, 7, o); p(3, -10, 2, 2, dk); p(7, -10, 2, 2, dk);
  p(-4, -14, 7, 7, o); p(-4, -17, 2, 3, o); p(1, -17, 2, 3, o); p(-3, -16, 1, 1, "#ffb6c8"); p(1, -16, 1, 1, "#ffb6c8");
  p(-3, -12, 1, 2, "#14141a"); p(0, -12, 1, 2, "#14141a"); p(-5, -9, 2, 1, "#ff7f9a");
  p(1, -19, 3, 2, "#ff4d8d"); p(-2, -19, 3, 2, "#ff4d8d"); p(0, -18, 1, 1, "#ffe14a");
}
function drawObstacle(o) {
  const x = Math.round(o.x), y = ground;
  if (o.type === "cone") { px(x, y - 9, 7, 9, "#ff8c42"); px(x + 2, y - 7, 3, 2, "#fff"); px(x - 1, y - 1, 9, 1, "#14141a"); return; }
  if (o.type === "car") {
    px(x, y - 8, 30, 8, o.c); px(x + 6, y - 13, 16, 6, o.c);
    px(x + 8, y - 12, 5, 4, "#0a0a1f"); px(x + 15, y - 12, 5, 4, "#0a0a1f");
    px(x + 3, y - 2, 6, 3, "#0a0a1f"); px(x + 21, y - 2, 6, 3, "#0a0a1f");
    px(x - 1, y - 6, 1, 2, "#fff3b0"); px(x + 29, y - 6, 1, 2, "#ff3a3a");
    return;
  }
  px(x, y - 15, 32, 14, o.c); px(x + 32, y - 11, 14, 10, "#e9e9ee"); px(x + 36, y - 10, 7, 4, "#0a0a1f");
  px(x + 4, y - 3, 7, 4, "#0a0a1f"); px(x + 24, y - 3, 7, 4, "#0a0a1f"); px(x + 38, y - 3, 7, 4, "#0a0a1f");
  px(x + 3, y - 12, 26, 2, "rgba(255,255,255,.35)"); px(x - 1, y - 8, 1, 3, "#ff3a3a");
}
function drawFlag(x, i, last) {
  px(x, ground - 34, 2, 34, "#e9e9ee");
  const c = COLORS[i % COLORS.length];
  px(x + 2, ground - 34, 18, 11, c);
  g.fillStyle = "#0a0a1f"; g.font = "8px monospace"; g.fillText(String(i + 1), x + 9, ground - 25);
  for (let k = 0; k < 4; k++) px(x + 2 + k * 5, ground - 23, 3, 1, k % 2 ? c : "#fff");
  if (last) drawGirl(x + 26, ground, animT);
}

function render(now) {
  const p = clamp(d / cpD(N - 1), 0, 1);
  const [top, bot] = skyAt(p);
  g.save();
  if (shake > 0) g.translate(Math.round((Math.random() - 0.5) * 4), Math.round((Math.random() - 0.5) * 3));
  for (let i = 0; i < 8; i++) { g.fillStyle = css(mixRGB(top, bot, i / 7)); g.fillRect(0, Math.floor((i * ground) / 8), W, Math.ceil(ground / 8) + 1); }
  const night = clamp((p - 0.78) / 0.2, 0, 1);
  if (night > 0) { g.fillStyle = "#fff"; for (let i = 0; i < 50; i++) { const sx = (i * 97) % W, sy = (i * 53) % Math.floor(ground * 0.6); if ((i + Math.floor(now / 500)) % 7) g.fillRect(sx, sy, 1, 1); } }
  const sp = clamp(p / 0.8, 0, 1);
  g.fillStyle = p > 0.8 ? "#f4f1e0" : "#fff1b5";
  g.beginPath(); g.arc(W * (0.1 + 0.8 * sp), 22 - Math.sin(sp * Math.PI) * 10, 6, 0, 7); g.fill();
  const layer = (L, speed, color, base, lights) => {
    const o2 = (d * speed) % L.total;
    for (let rep = -1; rep < 2; rep++) for (const b of L.list) {
      const bx = Math.round(b.x - o2 + rep * L.total);
      if (bx > W || bx + b.w < 0) continue;
      g.fillStyle = color; g.fillRect(bx, base - b.h, b.w, b.h);
      if (lights) for (let wy = base - b.h + 3; wy < base - 4; wy += 6) for (let wx = bx + 3; wx < bx + b.w - 3; wx += 5) {
        const on = ((wx * 7 + wy * 13) % 11) / 11 < 0.25 + b.lit * 0.5;
        g.fillStyle = on && night > 0.2 ? "#ffd27a" : "rgba(0,0,0,.25)"; g.fillRect(wx, wy, 2, 3);
      }
    }
  };
  const dim = Math.max(night, 0.2);
  layer(far, 0.25, css(mixRGB(hexRGB("#2a2250"), hexRGB("#0a0e24"), dim)), ground - 6, false);
  layer(near, 0.55, css(mixRGB(hexRGB("#3b2f6b"), hexRGB("#101636"), dim)), ground, true);
  // estrada
  g.fillStyle = "#262a3f"; g.fillRect(0, ground, W, H - ground);
  g.fillStyle = "#4a4f6d"; g.fillRect(0, ground, W, 2);
  g.fillStyle = "#ffe14a";
  for (let x = -(d % 24); x < W; x += 24) g.fillRect(Math.round(x), ground + 10, 10, 1);
  // bandeiras
  for (let i = 0; i < N; i++) {
    const fx = Math.round(catX() + (cpD(i) - d) + 8);
    if (fx > -40 && fx < W + 10) drawFlag(fx, i, i === N - 1);
  }
  // moedas e obstáculos
  for (const c of coins) {
    if (c.got) continue;
    const cx = Math.round(c.o.x + c.ox), cy = ground - c.y - 5;
    px(cx, cy, 5, 5, "#ffe14a"); px(cx + 2, cy + 1, 1, 3, "#b8860b");
  }
  for (const o of obstacles) drawObstacle(o);
  // gato
  const blink = invuln > 0 && Math.floor(invuln * 12) % 2 === 0;
  if (!blink) drawCat(catX(), ground - Math.round(jumpY), state === "run" && jumpY <= 0, animT, jumpY > 0);
  // popups
  g.font = "8px monospace";
  for (const q of popups) { g.fillStyle = q.s === "-♥" ? "#ff5470" : "#ffe14a"; g.fillText(q.s, q.x, q.y - q.t * 24); }
  if (night > 0) { g.fillStyle = `rgba(5,5,20,${night * 0.15})`; g.fillRect(0, 0, W, H); }
  g.restore();
}

/* ============================================================
   LOOP E ENTRADAS
   ============================================================ */
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  update(dt);
  render(now);
  requestAnimationFrame(loop);
}

function action() {
  if (!$("#attract").classList.contains("gone")) return;
  if (!$("#reader").hidden) return;
  if (state === "ready") startRun();
  else if (state === "run") jump();
}
addEventListener("keydown", (e) => {
  const attract = $("#attract");
  if (!attract.classList.contains("gone")) { if (e.key === "Enter") startAttract(); return; }
  if (!$("#reader").hidden) { if (e.key === "Escape") toggleReader(false); return; }
  if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
    if (e.target.closest?.("a, button")) { if (e.code === "Space") return; }
    e.preventDefault(); action();
  } else if (e.key === "Enter") {
    if (state === "cp") resume(); else if (state === "over") continueGame(); else if (state === "clear") restart();
  }
});
$("#game").addEventListener("pointerdown", (e) => { e.preventDefault(); action(); });
overlay.addEventListener("pointerdown", (e) => { if (state === "ready" && !e.target.closest("a, button, .msg")) { e.preventDefault(); action(); } });

/* ---------- intro, idioma, leitura ---------- */
function startAttract() {
  $("#attract").classList.add("gone"); sessionStorage.setItem("arcadeStarted", "1"); beep(520, 0.1);
}
$("#coin").addEventListener("click", startAttract);
$("#skip").addEventListener("click", (e) => { e.preventDefault(); startAttract(); });
if (sessionStorage.getItem("arcadeStarted") || new URLSearchParams(location.search).has("skip")) $("#attract").classList.add("gone");

$("#autoBtn").addEventListener("click", (e) => { setAuto(!auto); e.currentTarget.blur(); });
$("#snd").addEventListener("click", (e) => {
  soundOn = !soundOn;
  e.currentTarget.setAttribute("aria-pressed", String(soundOn));
  e.currentTarget.textContent = soundOn ? "SND ON" : "SND OFF";
  e.currentTarget.blur(); beep(660);
});

function renderReader() {
  const t = T[lang];
  $("#main").innerHTML =
    `<section class="title-screen"><p class="role">${t.role}</p><h2>${t.name}</h2><p>${t.tagline}</p></section>` +
    sections.map((s, i) => `<section class="stage" id="${s.id}" style="--c:${COLORS[i % COLORS.length]}"><span class="tag">${i + 1}/${N}</span><h2>${s.title}</h2>${s.html}</section>`).join("");
}
function toggleReader(on) {
  $("#reader").hidden = !on;
  document.body.classList.toggle("reading", on);
  if (on) { renderReader(); $("#reader").scrollTop = 0; $("#closeReader").focus({ preventScroll: true }); }
}
$("#readBtn").addEventListener("click", (e) => { e.currentTarget.blur(); toggleReader($("#reader").hidden); });
$("#closeReader").addEventListener("click", () => toggleReader(false));

function applyLang() {
  const t = T[lang];
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  sections = buildSections(t);
  $("#aSub").textContent = ui().sub; $("#skip").textContent = ui().skip;
  $("#readBtn").textContent = ui().read; $("#closeReader").textContent = "✕ " + ui().close;
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  document.querySelectorAll("[data-nav]").forEach((a) => (a.textContent = t.nav[a.dataset.nav]));
  if (!$("#reader").hidden) renderReader();
  if (state === "ready") readyScreen();
  else if (state === "cp") cpScreen(lastCp);
  else if (state === "over") overScreen();
  else if (state === "clear") clearScreen();
}
document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", (e) => { lang = b.dataset.lang; setLang(lang); applyLang(); e.currentTarget.blur(); }));

/* ---------- início ---------- */
buildSpawns();
fit();
syncSpawn();
applyLang();
hud();
const dbg = new URLSearchParams(location.search);
if (dbg.has("cp")) { // atalho para testar: ?skip=1&cp=3 abre direto o checkpoint 3
  cpIndex = Math.max(0, Number(dbg.get("cp")) - 1); lastCp = cpIndex - 1; d = cpD(cpIndex) - 25; state = "run"; update(0.016);
}
if (dbg.has("lives")) { lives = Number(dbg.get("lives")); hud(); }
if (dbg.has("run")) { state = "run"; hideOverlay(); d = Number(dbg.get("run")) || 0; cpIndex = Math.max(0, Array.from({ length: N }, (_, i) => i).findIndex((i) => cpD(i) - 20 > d)); lastCp = cpIndex - 1; syncSpawn(); }
requestAnimationFrame(loop);
if (dbg.has("debug")) window.__arcade = () => ({ state, d: Math.round(d), lives, score, cp: lastCp, jumpY, catX: catX(), obs: obstacles.map((o) => [Math.round(o.x), o.w, o.h]) });
