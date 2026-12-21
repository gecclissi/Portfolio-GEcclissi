import { T, getLang, setLang } from "./content.js";
import { buildSections } from "./sections.js";

const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lang = getLang();
let panels = [];

function render() {
  const t = t0();
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  const secs = buildSections(t);
  $("#main").innerHTML =
    `<section class="hero"><span class="tag">// ${t.role.toUpperCase()}</span><h1>${t.name.split(" ").join("<br>")}</h1><p>${t.tagline}</p><span class="hint">↓ ${t.scroll}</span></section>` +
    secs.map((s, i) => `<section class="panel" id="${s.id}" data-lock="${s.title}"><span class="pin">${String(i + 1).padStart(2, "0")} · ${s.id}</span><h2>${s.title}</h2>${s.html}</section>`).join("");
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  document.querySelectorAll("[data-nav]").forEach((a) => (a.textContent = t.nav[a.dataset.nav]));
  panels = [...document.querySelectorAll(".panel")];
  panels.forEach((p) => p.style.setProperty("--h", p.offsetHeight + "px"));
  observe();
}
function t0() { return T[lang]; }
document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; setLang(lang); render(); }));

let io;
function observe() {
  io?.disconnect();
  io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); }), { threshold: 0.12 });
  panels.forEach((p) => io.observe(p));
}

/* pontos de rastreio decorativos com parallax */
const pts = $("#points");
const P = [];
for (let i = 0; i < 38; i++) {
  const el = document.createElement("i");
  const x = (i * 53) % 100, y = (i * 37 + 11) % 100, z = 0.2 + ((i * 7) % 10) / 10;
  el.style.left = x + "vw"; el.style.top = y + "vh";
  pts.appendChild(el); P.push({ el, z });
}

/* mira */
const ret = $("#reticle"), txt = $("#reticleTxt");
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
addEventListener("pointermove", (e) => {
  mx = e.clientX; my = e.clientY;
  const hit = e.target.closest("a, button, .panel, .repo, .job, .skill");
  const lock = !!e.target.closest("a, button, .repo");
  ret.classList.toggle("lock", lock);
  txt.textContent = lock ? "TARGET LOCKED" : hit && hit.dataset?.lock ? "SCAN · " + hit.dataset.lock.toUpperCase() : "SCAN";
});
addEventListener("pointerdown", (e) => {
  if (e.target.closest("a, button, svg")) return;
  const r = document.createElement("div");
  Object.assign(r.style, { position: "fixed", left: e.clientX + "px", top: e.clientY + "px", width: "10px", height: "10px", margin: "-5px 0 0 -5px", border: "2px solid #b6ff5c", borderRadius: "50%", pointerEvents: "none", zIndex: 99, transition: "all .7s ease-out", opacity: 1 });
  document.body.appendChild(r);
  requestAnimationFrame(() => Object.assign(r.style, { width: "120px", height: "120px", margin: "-60px 0 0 -60px", opacity: 0 }));
  setTimeout(() => r.remove(), 750);
});

/* gato: posição acompanha a rolagem */
const walker = $("#walker"), bar = $("#bar"), coords = $("#coords"), bubble = $("#bubble");
let lastY = scrollY, walkTimer = 0, dir = 1, wx = 0;
function onScroll() {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const p = Math.min(1, scrollY / max);
  const d = scrollY - lastY; lastY = scrollY;
  if (d !== 0) { dir = d > 0 ? 1 : -1; walker.classList.add("walk"); clearTimeout(walkTimer); walkTimer = setTimeout(() => walker.classList.remove("walk"), 180); }
  wx = p * (innerWidth - 140) + 10;
  walker.style.transform = `translateX(${wx}px)`;
  walker.firstElementChild.style.transform = `scaleX(${dir})`;
  bar.style.width = p * 100 + "%";
  coords.textContent = `X ${(p * 12).toFixed(2)} · Y ${(scrollY / 100).toFixed(2)} · D ${(2.4 + p * 3).toFixed(1)}m`;
  if (!reduce) for (const q of P) q.el.style.transform = `translateY(${-scrollY * 0.1 * q.z}px)`;
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
$("#cat").addEventListener("click", () => { bubble.classList.add("show"); setTimeout(() => bubble.classList.remove("show"), 1200); });

function tick() {
  rx += (mx - rx) * 0.22; ry += (my - ry) * 0.22;
  ret.style.transform = `translate(${rx}px, ${ry}px)`;
  if (!reduce) {
    const cx = (mx / innerWidth - 0.5), cy = (my / innerHeight - 0.5);
    pts.style.transform = `translate(${cx * -24}px, ${cy * -24}px)`;
  }
  requestAnimationFrame(tick);
}
render();
onScroll();
requestAnimationFrame(tick);

// atalho para abrir direto em uma seção (?go=work), útil para compartilhar e testar
const goTo = new URLSearchParams(location.search).get("go");
if (goTo) document.getElementById(goTo)?.scrollIntoView({ behavior: "instant", block: "start" });
