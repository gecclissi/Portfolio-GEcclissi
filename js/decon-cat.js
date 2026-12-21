/* Desconstruído: gatinho + "quebrar com cliques" + arrastar os pedaços de volta.
   Roda por cima do script.js sem alterá-lo. Usa as propriedades CSS `translate` e `rotate`,
   que não conflitam com os `transform` já usados pelo site. */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const sign = () => (Math.random() < 0.5 ? -1 : 1);

  const TXT = {
    pt: {
      integrity: "INTEGRIDADE", hint: "faltam peças! arraste da bandeja · clique para quebrar · Ctrl+Z desfaz", nothing: "nada para desfazer", undone: "desfeito ↶",
      meow: ["miau.", "miau?", "prrr", "mrow!"], knock: "opa, caiu.", fixed: "encaixou!", all: "tudo no lugar ♥",
      scared: ["miau!!", "AAAA", "socorro"], broke: "o site rachou!"
    },
    en: {
      integrity: "INTEGRITY", hint: "pieces are missing! drag from the tray · click to break · Ctrl+Z undoes", nothing: "nothing to undo", undone: "undone ↶",
      meow: ["meow.", "meow?", "purr", "mrow!"], knock: "oops, it fell.", fixed: "snapped!", all: "all back in place ♥",
      scared: ["meow!!", "AAAA", "help"], broke: "the site cracked!"
    }
  };
  const tx = () => (document.documentElement.lang || "pt").toLowerCase().startsWith("pt") ? TXT.pt : TXT.en;

  /* ---------- DOM ---------- */
  const cracks = document.createElement("div");
  cracks.id = "cracks";
  document.body.appendChild(cracks);

  const walker = document.createElement("div");
  walker.className = "walker";
  walker.dataset.mood = "calm";
  walker.innerHTML = `<div class="w-bubble"></div>
  <svg viewBox="0 0 120 64" width="110" height="59" role="img" aria-label="gato">
    <g id="w-tail" style="transform-origin:20px 30px"><path d="M20 30 C4 28 2 14 10 8" fill="none" stroke="#ff9d4a" stroke-width="6" stroke-linecap="round"/></g>
    <g class="leg bl" style="transform-origin:30px 38px"><rect x="27" y="36" width="7" height="22" rx="3.5" fill="#c9702a"/></g>
    <g class="leg fl" style="transform-origin:80px 38px"><rect x="77" y="36" width="7" height="22" rx="3.5" fill="#c9702a"/></g>
    <ellipse cx="55" cy="34" rx="36" ry="16" fill="#ff9d4a"/>
    <path d="M30 24 q4 -4 8 0 M46 22 q4 -4 8 0 M62 22 q4 -4 8 0" stroke="#c9702a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g class="leg br" style="transform-origin:36px 38px"><rect x="33" y="36" width="7" height="22" rx="3.5" fill="#ff9d4a"/></g>
    <g class="leg fr" style="transform-origin:86px 38px"><rect x="83" y="36" width="7" height="22" rx="3.5" fill="#ff9d4a"/></g>
    <circle cx="92" cy="24" r="14" fill="#ff9d4a"/>
    <path d="M81 14 L83 2 L91 11 Z M97 11 L105 2 L105 16 Z" fill="#ff9d4a"/><path d="M84 12 L85 6 L89 11 Z M99 11 L103 6 L103 14 Z" fill="#ffb3c1"/>
    <g class="eyes"><circle cx="98" cy="22" r="2.2" fill="#14141a"/><circle cx="90" cy="22" r="2.2" fill="#14141a"/></g>
    <ellipse cx="102" cy="28" rx="6" ry="4" fill="#fff0d8"/><circle cx="105" cy="27" r="1.4" fill="#ff7f9a"/>
  </svg>`;
  document.body.appendChild(walker);
  const bubble = $(".w-bubble", walker);

  const hud = document.createElement("div");
  hud.className = "integrity";
  hud.innerHTML = `<span class="i-label"></span> <b class="i-pct">100%</b><div class="i-bar"><i></i></div>`;
  document.body.appendChild(hud);

  const menu = $(".nav-actions");
  if (menu && !$(".menu-link")) {
    const a = document.createElement("a");
    a.className = "menu-link";
    a.href = "index.html";
    a.textContent = "☰ menu";
    menu.prepend(a);
  }

  /* ---------- estado ---------- */
  let hits = 0, repaired = 0, penalty = 0;
  const loose = new Set();
  const undoStack = [];
  const PIECES = ".skill, .job, .edu, .promo-card, .proj";
  const IGNORE = "a, button, select, input, textarea, canvas, .pong-wrap, .promo-card, .lang-select, .nav, .walker, .integrity, .loose, .cursor, .cursor-dot, .tray, .win, .fish, .swat, .undo-btn";
  let integrity = 100;

  function calc() { return clamp(Math.round(100 - hits * 5 - penalty + repaired * 3), 0, 100); }
  function say(text, ms = 1800) {
    bubble.textContent = text;
    bubble.classList.add("show");
    clearTimeout(say.t);
    say.t = setTimeout(() => bubble.classList.remove("show"), ms);
  }
  function update() {
    integrity = calc();
    $(".i-label", hud).textContent = tx().integrity;
    $(".i-pct", hud).textContent = integrity + "%";
    $(".i-bar i", hud).style.width = integrity + "%";
    hud.dataset.level = integrity > 66 ? "ok" : integrity > 33 ? "warn" : "bad";
    walker.dataset.mood = integrity > 66 ? "calm" : integrity > 33 ? "nervous" : "panic";
    if (integrity <= 0 && !document.body.classList.contains("destroyed")) {
      say(tx().broke, 2500);
      $("#destroyBtn")?.click();
    }
  }

  /* ---------- rachaduras ---------- */
  function addCrack(x, y) {
    cracks.style.height = document.documentElement.scrollHeight + "px";
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "crack");
    svg.setAttribute("viewBox", "-70 -70 140 140");
    svg.setAttribute("width", "140"); svg.setAttribute("height", "140");
    svg.style.left = x - 70 + "px"; svg.style.top = y - 70 + "px";
    const n = 6 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      let a = (i / n) * Math.PI * 2 + rand(-0.3, 0.3), px = 0, py = 0, d = "M0 0";
      const segs = 3 + Math.floor(Math.random() * 3);
      for (let k = 0; k < segs; k++) {
        const len = rand(10, 22);
        a += rand(-0.5, 0.5);
        px += Math.cos(a) * len; py += Math.sin(a) * len;
        d += ` L${px.toFixed(1)} ${py.toFixed(1)}`;
      }
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    }
    cracks.appendChild(svg);
    if (cracks.children.length > 70) cracks.firstElementChild.remove();
    return svg;
  }

  /* ---------- pedaços soltos ---------- */
  function applyOff(el) {
    const o = el._off;
    el.style.translate = `${o.x}px ${o.y}px`;
    el.style.rotate = `${o.r}deg`;
  }
  function looseify(el, dx, dy, rot, fall = false) {
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    el.classList.add("loose");
    el.classList.remove("reveal");
    el.style.opacity = "1";
    el._off = { x: dx, y: dy, r: rot };
    if (fall) {
      el.style.transition = "translate .65s cubic-bezier(.5,0,1,.55), rotate .65s ease-in";
      setTimeout(() => (el.style.transition = ""), 700);
    } else if (!reduce) {
      el.style.transition = "translate .35s cubic-bezier(.2,1.4,.4,1), rotate .35s";
      setTimeout(() => (el.style.transition = ""), 400);
    }
    applyOff(el);
    loose.add(el);
  }
  function release(el) {
    el.classList.remove("loose");
    el.style.translate = ""; el.style.rotate = ""; el.style.transition = ""; el.style.zIndex = "";
    el._off = null;
    loose.delete(el);
  }

  /* quebrar ao clicar */
  let lastDrag = 0;
  document.addEventListener("click", (e) => {
    if (performance.now() - lastDrag < 250) return;
    if (e.target.closest(IGNORE)) return;
    const px = e.pageX, py = e.pageY;
    hits++;
    const crack = addCrack(px, py);
    const near = $$(PIECES)
      .filter((el) => !loose.has(el) && !el.classList.contains("slot-empty"))
      .map((el) => { const r = el.getBoundingClientRect(); return { el, d: Math.hypot(r.left + r.width / 2 + scrollX - px, r.top + r.height / 2 + scrollY - py) }; })
      .filter((o) => o.d < 340)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    for (const { el } of near) looseify(el, sign() * rand(40, 130), sign() * rand(30, 90), sign() * rand(3, 10));
    undoStack.push({ type: "break", els: near.map((o) => o.el), crack });
    if (undoStack.length > 60) undoStack.shift();
    if (hits % 4 === 1) walker.classList.add("startled"), setTimeout(() => walker.classList.remove("startled"), 500);
    update();
    document.body.classList.add("shake-once");
    setTimeout(() => document.body.classList.remove("shake-once"), 160);
  });

  /* arrastar para encaixar */
  let drag = null;
  document.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".loose");
    if (!el) return;
    e.preventDefault();
    drag = { el, sx: e.clientX, sy: e.clientY, ox: el._off.x, oy: el._off.y, moved: false, id: e.pointerId };
    el.classList.add("dragging");
    el.style.zIndex = "9200";
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    drag.el._off.x = drag.ox + dx; drag.el._off.y = drag.oy + dy;
    drag.el._off.r *= 0.96;
    applyOff(drag.el);
    const d = Math.hypot(drag.el._off.x, drag.el._off.y);
    drag.el.classList.toggle("near", d < 70);
  });
  function drop() {
    if (!drag) return;
    const { el } = drag;
    el.classList.remove("dragging", "near");
    if (drag.moved) lastDrag = performance.now();
    const d = Math.hypot(el._off.x, el._off.y);
    if (d < 70) {
      el.style.transition = "translate .25s cubic-bezier(.2,1.5,.4,1), rotate .25s";
      el._off = { x: 0, y: 0, r: 0 };
      applyOff(el);
      setTimeout(() => release(el), 280);
      repaired++;
      update();
      say(loose.size <= 1 && repaired > 0 ? tx().all : tx().fixed, 1400);
      walker.classList.add("happy"); setTimeout(() => walker.classList.remove("happy"), 700);
    } else {
      el.style.zIndex = "";
    }
    drag = null;
  }
  document.addEventListener("pointerup", drop);
  document.addEventListener("pointercancel", drop);
  // links/cartas soltos não devem navegar nem raspar
  document.addEventListener("click", (e) => { if (e.target.closest(".loose")) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  /* reiniciar tudo */
  function fullReset() {
    hits = 0; repaired = 0; penalty = 0;
    [...loose].forEach(release);
    cracks.innerHTML = "";
    undoStack.length = 0;
    update();
  }
  $("#resetDeform")?.addEventListener("click", fullReset);
  let wasDestroyed = false;
  new MutationObserver(() => {
    const now = document.body.classList.contains("destroyed");
    if (wasDestroyed && !now) fullReset();
    wasDestroyed = now;
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  /* ---------- gato: anda com a rolagem, deixa pegadas, derruba coisas ---------- */
  let lastY = scrollY, walkTimer = 0, dir = 1, wx = 10, lastPaw = 0, pawSide = 1;
  function onScroll() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = clamp(scrollY / max, 0, 1);
    const d = scrollY - lastY; lastY = scrollY;
    if (d !== 0) {
      dir = d > 0 ? 1 : -1;
      walker.classList.add("walk");
      clearTimeout(walkTimer);
      walkTimer = setTimeout(() => walker.classList.remove("walk"), 200);
    }
    wx = 14 + p * Math.max(0, innerWidth - 300);
    walker.style.transform = `translateX(${wx}px)`;
    bubble.classList.toggle("rgt", wx > innerWidth * 0.5);
    $("svg", walker).style.transform = `scaleX(${dir})`;
    if (!reduce && d !== 0 && Math.abs(wx - lastPaw) > 70) {
      lastPaw = wx;
      pawSide *= -1;
      const paw = document.createElement("span");
      paw.className = "paw";
      paw.textContent = "🐾";
      paw.style.left = wx + 40 + "px";
      paw.style.top = scrollY + innerHeight - 40 + pawSide * 6 + "px";
      paw.style.rotate = dir > 0 ? "90deg" : "-90deg";
      cracks.style.height = document.documentElement.scrollHeight + "px";
      cracks.appendChild(paw);
      setTimeout(() => paw.remove(), 5000);
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);

  $("svg", walker).addEventListener("click", (e) => {
    e.stopPropagation();
    const vis = $$(PIECES).filter((el) => {
      if (loose.has(el) || el.classList.contains("slot-empty")) return false;
      const r = el.getBoundingClientRect();
      return r.top > 70 && r.bottom < innerHeight - 10 && r.width > 0;
    });
    if (!vis.length) { say(tx().meow[(Math.random() * tx().meow.length) | 0]); return; }
    knock(vis[(Math.random() * vis.length) | 0]);
  });

  /* o gato derruba uma peça (clique nele ou travessura automática) */
  function knock(el) {
    if (!el || loose.has(el)) return;
    say(tx().knock, 1600);
    penalty += 3;
    looseify(el, sign() * rand(10, 60), rand(120, 220), sign() * rand(12, 28), true);
    undoStack.push({ type: "knock", el });
    update();
  }

  /* Ctrl+Z de verdade: desfaz a última quebra ou derrubada */
  function snapHome(el) {
    el.style.transition = "translate .3s cubic-bezier(.2,1.3,.4,1), rotate .3s";
    el._off = { x: 0, y: 0, r: 0 };
    applyOff(el);
    setTimeout(() => release(el), 320);
  }
  function undo() {
    const a = undoStack.pop();
    if (!a) { say(tx().nothing, 1200); return; }
    if (a.type === "break") {
      hits = Math.max(0, hits - 1);
      a.els.forEach((el) => { if (loose.has(el)) snapHome(el); });
      a.crack?.remove();
    } else {
      penalty = Math.max(0, penalty - 3);
      if (loose.has(a.el)) snapHome(a.el);
    }
    update();
    say(tx().undone, 1200);
  }
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !e.target.closest?.("input, textarea, select")) {
      e.preventDefault();
      undo();
    }
  });
  const undoBtn = document.createElement("button");
  undoBtn.className = "undo-btn";
  undoBtn.type = "button";
  undoBtn.title = "Ctrl+Z";
  undoBtn.textContent = "↶";
  undoBtn.addEventListener("click", (e) => { e.stopPropagation(); undo(); });
  hud.appendChild(undoBtn);

  window.Decon = { say, tx, looseify, release, knock, undo, loose, update, PIECES, snapHome, walker, bump: (n = 1) => { repaired += n; update(); } };

  setInterval(() => {
    if (walker.dataset.mood === "panic") say(tx().scared[(Math.random() * 3) | 0], 1200);
    else if (walker.dataset.mood === "nervous" && Math.random() < 0.4) say("!", 900);
  }, 4200);

  update();
  onScroll();
  if (!sessionStorage.getItem("deconHint")) {
    sessionStorage.setItem("deconHint", "1");
    setTimeout(() => say(tx().hint, 6000), 1400);
  }
})();
