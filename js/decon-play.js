/* Desconstruído, parte 2: peças faltando + bandeja, travessuras do gato (pata) e peixinhos escondidos.
   Depende do window.Decon criado em decon-cat.js. */
(() => {
  "use strict";
  const D = window.Decon;
  if (!D) return;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const params = new URLSearchParams(location.search);
  const isPt = () => (document.documentElement.lang || "pt").toLowerCase().startsWith("pt");

  const TXT = {
    pt: {
      tray: "PEÇAS QUE FALTAM", auto: "montar pra mim", wrong: "essa não encaixa aí", pick: "hmm, onde isso vai?",
      done: "SITE 100% MONTADO!", doneP: "Você montou o site inteiro. Que tal montar algo juntos?", close: "fechar",
      fish: "peixinhos", nhac: ["nhac!", "delícia", "mais um!", "prrr"], allFish: "achou todos! agora você é amigo do gato",
      kinds: { skill: "🛠", job: "💼", promo: "🎁", proj: "📁", edu: "🎓", contact: "📬" }, missing: "FALTA PEÇA", filled: "encaixou!",
      allSet: "tudo no lugar ♥", auto2: "montei pra você"
    },
    en: {
      tray: "MISSING PIECES", auto: "assemble for me", wrong: "that doesn't fit there", pick: "hmm, where does this go?",
      done: "SITE 100% ASSEMBLED!", doneP: "You put the whole site together. How about building something together?", close: "close",
      fish: "fish", nhac: ["nom!", "yum", "another!", "purr"], allFish: "found them all! now you're the cat's friend",
      kinds: { skill: "🛠", job: "💼", promo: "🎁", proj: "📁", edu: "🎓", contact: "📬" }, missing: "MISSING", filled: "snapped!",
      allSet: "all in place ♥", auto2: "assembled for you"
    }
  };
  const t = () => (isPt() ? TXT.pt : TXT.en);

  /* ============================================================
     1. PEÇAS FALTANDO
     ============================================================ */
  const KINDS = [
    ["skill", ".skill", 2], ["job", ".job", 1], ["promo", ".promo-card", 1],
    ["proj", ".proj:not(.proj-all)", 1], ["edu", ".edu", 1], ["contact", ".c-link", 1]
  ];
  const solvedBefore = localStorage.getItem("deconSolved") === "1" || params.has("assembled");
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  let slots = [];
  let tray = null, counter = null;
  let completed = false;

  function labelOf(el) {
    return (el.querySelector(".skill-name, .job-title, .promo-name, .proj-name, .edu h3, .c-k")?.textContent || "").trim().slice(0, 18);
  }

  function setupPuzzle() {
    if (solvedBefore) return;
    for (const [kind, sel, n] of KINDS) {
      for (const el of shuffle($$(sel)).slice(0, n)) slots.push({ el, kind, label: labelOf(el) });
    }
    if (!slots.length) return;
    tray = document.createElement("aside");
    tray.className = "tray";
    tray.setAttribute("aria-label", "bandeja de peças");
    tray.innerHTML = `<div class="tray-head"><b class="tray-title"></b><span class="tray-count"></span><button type="button" class="tray-auto"></button></div><div class="tray-list"></div>`;
    document.body.appendChild(tray);
    document.body.classList.add("has-tray");

    slots.forEach((s, i) => {
      const { el } = s;
      const w = el.offsetWidth, h = el.offsetHeight;
      const clone = el.cloneNode(true);
      clone.classList.remove("reveal", "loose", "slot-empty");
      clone.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      clone.removeAttribute("id");
      clone.style.cssText = `width:${w}px;height:${h}px;margin:0;position:static;opacity:1;pointer-events:none;translate:none;rotate:none;transform:none;`;
      const sc = Math.min(1, 140 / w, 70 / h);
      const item = document.createElement("div");
      item.className = "tray-item";
      item.dataset.kind = s.kind;
      item.dataset.i = String(i);
      item.style.touchAction = "none";
      item.innerHTML = `<div class="tray-thumb" style="width:${Math.max(40, w * sc)}px;height:${Math.max(30, h * sc)}px"></div><span class="tray-cap">${t().kinds[s.kind]} ${s.label}</span>`;
      clone.style.transform = `scale(${sc})`;
      clone.style.transformOrigin = "top left";
      $(".tray-thumb", item).appendChild(clone);
      $(".tray-list", tray).appendChild(item);
      s.item = item; s.w = w; s.h = h; s.sc = sc; s.filled = false;

      el.classList.add("slot-empty", "in");
      el.classList.remove("reveal");
      el.dataset.kind = s.kind;
      el.dataset.hint = `${t().kinds[s.kind]} ${t().missing}`;
    });
    $(".tray-auto", tray).addEventListener("click", assembleAll);
    renderTrayText();
  }

  function renderTrayText() {
    if (!tray) return;
    const left = slots.filter((s) => !s.filled).length;
    $(".tray-title", tray).textContent = "🧩 " + t().tray;
    $(".tray-count", tray).textContent = `${left}/${slots.length}`;
    $(".tray-auto", tray).textContent = t().auto;
    slots.forEach((s) => { if (s.item) { $(".tray-cap", s.item).textContent = `${t().kinds[s.kind]} ${s.label}`; s.el.dataset.hint = `${t().kinds[s.kind]} ${t().missing}`; } });
  }

  /* arrastar da bandeja */
  let ghost = null, dragSlot = null, hover = null, scrollV = 0, scrolling = false, startPt = null;
  function startDrag(item, e) {
    const s = slots[Number(item.dataset.i)];
    if (!s || s.filled) return;
    dragSlot = s;
    startPt = [e.clientX, e.clientY];
    ghost = $(".tray-thumb", item).firstElementChild.cloneNode(true);
    ghost.classList.add("ghost");
    const gs = Math.min(1, 280 / s.w, 180 / s.h);
    ghost.dataset.gs = String(gs);
    ghost.style.cssText = `position:fixed;left:0;top:0;width:${s.w}px;height:${s.h}px;margin:0;pointer-events:none;z-index:9400;transform-origin:center;`;
    document.body.appendChild(ghost);
    moveGhost(e.clientX, e.clientY);
    item.classList.add("dragging");
    try { item.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    D.say(t().pick, 1500);
    if (!scrolling) { scrolling = true; requestAnimationFrame(autoScroll); }
  }
  function moveGhost(x, y) {
    const gs = Number(ghost.dataset.gs);
    ghost.style.transform = `translate(${x - dragSlot.w / 2}px, ${y - dragSlot.h / 2}px) scale(${gs}) rotate(-3deg)`;
    const els = document.elementsFromPoint(x, y);
    const target = els.find((n) => n.classList?.contains("slot-empty"));
    if (hover && hover !== target) hover.classList.remove("hover-ok", "hover-bad");
    hover = target || null;
    if (hover) {
      const ok = hover.dataset.kind === dragSlot.kind;
      hover.classList.toggle("hover-ok", ok);
      hover.classList.toggle("hover-bad", !ok);
    }
    scrollV = y < 90 ? -16 : y > innerHeight - 150 ? 16 : 0;
  }
  function autoScroll() {
    if (!dragSlot) { scrolling = false; return; }
    if (scrollV) scrollBy(0, scrollV);
    requestAnimationFrame(autoScroll);
  }
  function endDrag(e) {
    if (!dragSlot) return;
    const s = dragSlot, item = s.item;
    item.classList.remove("dragging");
    const moved = Math.hypot(e.clientX - startPt[0], e.clientY - startPt[1]) > 6;
    const target = hover;
    if (target) target.classList.remove("hover-ok", "hover-bad");
    let placed = null;
    if (target && target.dataset.kind === s.kind) placed = slots.find((x) => x.el === target && !x.filled);
    if (placed) {
      ghost.remove();
      fillSlot(placed, true);
    } else {
      if (!moved) {
        // toque simples: leva até um buraco desse tipo
        const dest = slots.find((x) => !x.filled && x.kind === s.kind);
        if (dest) { dest.el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); dest.el.classList.add("pulse"); setTimeout(() => dest.el.classList.remove("pulse"), 1600); }
      } else if (target) D.say(t().wrong, 1400);
      const r = item.getBoundingClientRect();
      if (reduce) ghost.remove();
      else {
        ghost.style.transition = "transform .3s cubic-bezier(.3,1.4,.5,1), opacity .3s";
        ghost.style.transform = `translate(${r.left + r.width / 2 - s.w / 2}px, ${r.top + r.height / 2 - s.h / 2}px) scale(${Math.min(r.width / s.w, 1)})`;
        ghost.style.opacity = "0.2";
        const g0 = ghost; setTimeout(() => g0.remove(), 320);
      }
    }
    ghost = null; dragSlot = null; hover = null; scrollV = 0;
  }
  function fillSlot(s, byUser) {
    if (s.filled) return;
    s.filled = true;
    s.el.classList.remove("slot-empty", "hover-ok", "hover-bad");
    s.el.classList.add("in", "slot-pop");
    delete s.el.dataset.hint;
    setTimeout(() => s.el.classList.remove("slot-pop"), 700);
    s.item.classList.add("gone");
    setTimeout(() => s.item.remove(), 350);
    D.bump(1);
    if (byUser) D.say(t().filled, 1200);
    renderTrayText();
    if (slots.every((x) => x.filled)) finish(byUser);
  }
  function assembleAll() {
    const left = slots.filter((s) => !s.filled);
    left.forEach((s, i) => setTimeout(() => fillSlot(s, false), i * 160));
    D.say(t().auto2, 1800);
  }
  function finish(byUser) {
    if (completed) return;
    completed = true;
    localStorage.setItem("deconSolved", "1");
    document.body.classList.remove("has-tray");
    setTimeout(() => tray?.classList.add("out"), 600);
    setTimeout(() => tray?.remove(), 1400);
    if (byUser) { D.say(t().allSet, 2500); confetti(); setTimeout(winPanel, 700); }
  }

  document.addEventListener("pointerdown", (e) => {
    const item = e.target.closest?.(".tray-item");
    if (!item) return;
    e.preventDefault();
    startDrag(item, e);
  });
  document.addEventListener("pointermove", (e) => { if (ghost) moveGhost(e.clientX, e.clientY); });
  document.addEventListener("pointerup", endDrag);
  document.addEventListener("pointercancel", endDrag);

  /* confete e painel de vitória */
  function confetti() {
    if (reduce) return;
    const cols = ["#ff2e3a", "#ffe14d", "#1fa2ff", "#2fd35b", "#ff6fb1", "#ff9a1f"];
    for (let i = 0; i < 90; i++) {
      const c = document.createElement("i");
      c.className = "confetti";
      c.style.cssText = `left:${rand(0, 100)}vw;background:${cols[i % cols.length]};--dx:${rand(-120, 120)}px;--r:${rand(300, 900)}deg;animation-delay:${rand(0, 0.6)}s;animation-duration:${rand(1.6, 3)}s;width:${rand(6, 12)}px;height:${rand(8, 16)}px`;
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4200);
    }
  }
  function winPanel() {
    const w = document.createElement("div");
    w.className = "win";
    w.setAttribute("role", "dialog");
    w.innerHTML = `<div class="win-box"><h2>${t().done}</h2><p>${t().doneP}</p>
      <div class="win-links"><a href="mailto:gabriel.m.ecclissi@gmail.com">e-mail</a>
      <a href="https://www.linkedin.com/in/gabriel-ecclissi/" target="_blank" rel="noopener">linkedin</a>
      <a href="https://github.com/gecclissi" target="_blank" rel="noopener">github</a></div>
      <button type="button" class="win-x">${t().close}</button></div>`;
    document.body.appendChild(w);
    $(".win-x", w).addEventListener("click", () => w.remove());
    w.addEventListener("click", (e) => { if (e.target === w) w.remove(); });
  }

  /* ============================================================
     2. TRAVESSURAS: a pata do gato
     ============================================================ */
  const PAW_SVG = `<svg viewBox="0 0 360 80" width="360" height="80" aria-hidden="true">
    <rect x="3" y="14" width="270" height="52" rx="26" fill="#ff9d4a" stroke="#1b1030" stroke-width="4"/>
    <path d="M60 18 v44 M110 18 v44 M160 18 v44 M210 18 v44" stroke="#c9702a" stroke-width="9" stroke-linecap="round"/>
    <circle cx="300" cy="40" r="40" fill="#ff9d4a" stroke="#1b1030" stroke-width="4"/>
    <ellipse cx="312" cy="46" rx="15" ry="12" fill="#ff8fb1" stroke="#1b1030" stroke-width="2.5"/>
    <circle cx="298" cy="22" r="6.5" fill="#ff8fb1" stroke="#1b1030" stroke-width="2.5"/><circle cx="318" cy="20" r="6.5" fill="#ff8fb1" stroke="#1b1030" stroke-width="2.5"/>
    <circle cx="334" cy="32" r="6" fill="#ff8fb1" stroke="#1b1030" stroke-width="2.5"/><circle cx="283" cy="34" r="6" fill="#ff8fb1" stroke="#1b1030" stroke-width="2.5"/>
  </svg>`;
  let busy = false;

  function swipe(targetRect, onHit) {
    if (reduce) { onHit(); return; }
    busy = true;
    const fromLeft = targetRect.left + targetRect.width / 2 < innerWidth / 2;
    const box = document.createElement("div");
    box.className = "swat";
    box.innerHTML = PAW_SVG;
    const y = clampY(targetRect.top + targetRect.height / 2 - 40);
    box.style.top = y + "px";
    if (fromLeft) { box.style.left = "0"; } else { box.style.right = "0"; box.firstElementChild.style.transform = "scaleX(-1)"; }
    document.body.appendChild(box);
    const tipX = fromLeft ? targetRect.left - 360 + 40 : innerWidth - (targetRect.right + 40) ;
    const s = fromLeft ? 1 : -1;
    const hide = fromLeft ? -380 : 380;
    const reach = fromLeft ? Math.max(0, tipX) : -Math.max(0, tipX);
    const a = box.animate([
      { transform: `translateX(${hide}px)` },
      { transform: `translateX(${reach}px)`, offset: 0.4 },
      { transform: `translateX(${reach + s * 36}px)`, offset: 0.5 },
      { transform: `translateX(${reach}px)`, offset: 0.58 },
      { transform: `translateX(${hide}px)` }
    ], { duration: 1500, easing: "ease-in-out" });
    setTimeout(onHit, 700);
    a.onfinish = () => { box.remove(); busy = false; };
  }
  const clampY = (y) => Math.max(80, Math.min(innerHeight - 140, y));

  function visibleEls(sel) {
    return $$(sel).filter((el) => {
      if (el.classList.contains("loose") || el.classList.contains("slot-empty")) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.top > 90 && r.bottom < innerHeight - 90;
    });
  }
  function swat() {
    const vis = visibleEls(D.PIECES);
    if (!vis.length) return false;
    const el = vis[(Math.random() * vis.length) | 0];
    swipe(el.getBoundingClientRect(), () => D.knock(el));
    return true;
  }
  function scratch() {
    const vis = visibleEls(".sec-title");
    if (!vis.length) return false;
    const el = vis[(Math.random() * vis.length) | 0];
    const r = el.getBoundingClientRect();
    swipe(r, () => {
      const cr = $("#cracks");
      if (cr) {
        cr.style.height = document.documentElement.scrollHeight + "px";
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "claw");
        svg.setAttribute("viewBox", "0 0 120 90");
        svg.setAttribute("width", Math.max(120, r.width * 0.6));
        svg.setAttribute("height", "90");
        svg.style.left = r.left + scrollX + r.width * 0.2 + "px";
        svg.style.top = r.top + scrollY - 20 + "px";
        svg.innerHTML = `<path d="M15 5 L45 85"/><path d="M45 3 L75 83"/><path d="M75 5 L105 85"/>`;
        cr.appendChild(svg);
        setTimeout(() => svg.remove(), 12000);
      }
      el.dispatchEvent(new MouseEvent("mouseenter"));
      D.say(t().nhac[0] === "nhac!" ? "miau." : "meow.", 1400);
    });
    return true;
  }
  function schedule(first) {
    setTimeout(() => {
      if (!document.hidden && !busy && !ghost && !$(".win")) {
        (Math.random() < 0.6 ? swat() || scratch() : scratch() || swat());
      }
      schedule(false);
    }, first ? 11000 : rand(20000, 36000));
  }
  if (!reduce) schedule(true);
  if (params.has("antic")) setTimeout(() => (params.get("antic") === "scratch" ? scratch() : swat()), 1500);

  /* ============================================================
     3. PEIXINHOS ESCONDIDOS
     ============================================================ */
  const SPOTS = [".hero-meta", ".skill-grid", ".promo-note", ".edu:nth-child(3)", ".footer-meta"];
  let found = JSON.parse(localStorage.getItem("deconFish") || "[]");
  const fishBox = document.createElement("div");
  fishBox.className = "fish-count";
  $(".integrity")?.appendChild(fishBox);
  function renderFish() { fishBox.innerHTML = `🐟 <b>${found.length}</b>/${SPOTS.length}`; fishBox.title = t().fish; }
  renderFish();

  SPOTS.forEach((sel, i) => {
    if (found.includes(i)) return;
    const host = $(sel);
    if (!host) return;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    const f = document.createElement("button");
    f.type = "button";
    f.className = "fish";
    f.textContent = "🐟";
    f.setAttribute("aria-label", "peixe escondido");
    f.style.left = rand(8, 88) + "%";
    f.style.top = rand(8, 78) + "%";
    f.style.setProperty("--rot", rand(-40, 40) + "deg");
    f.addEventListener("click", (e) => { e.stopPropagation(); catchFish(f, i); });
    host.appendChild(f);
  });

  function catchFish(f, i) {
    if (found.includes(i)) return;
    found.push(i);
    localStorage.setItem("deconFish", JSON.stringify(found));
    const from = f.getBoundingClientRect(), to = fishBox.getBoundingClientRect();
    if (reduce) { f.remove(); } else {
      const fly = f.cloneNode(true);
      fly.className = "fish flying";
      fly.style.cssText = `position:fixed;left:${from.left}px;top:${from.top}px;margin:0;z-index:9600;transition:all .7s cubic-bezier(.5,-0.3,.4,1.2);`;
      document.body.appendChild(fly);
      f.remove();
      requestAnimationFrame(() => { fly.style.left = to.left + "px"; fly.style.top = to.top + "px"; fly.style.transform = "scale(.5) rotate(540deg)"; });
      setTimeout(() => fly.remove(), 800);
    }
    renderFish();
    D.walker.classList.add("happy"); setTimeout(() => D.walker.classList.remove("happy"), 700);
    if (found.length === SPOTS.length) { D.say(t().allFish, 4500); catRain(); }
    else D.say(`${t().nhac[(Math.random() * t().nhac.length) | 0]} ${found.length}/${SPOTS.length}`, 1500);
  }
  function catRain() {
    if (reduce) return;
    const em = ["🐱", "🐟", "🐾", "😸"];
    for (let i = 0; i < 36; i++) {
      const s = document.createElement("span");
      s.className = "rain";
      s.textContent = em[i % em.length];
      s.style.cssText = `left:${rand(0, 98)}vw;font-size:${rand(22, 44)}px;animation-delay:${rand(0, 1.6)}s;animation-duration:${rand(2.4, 4)}s`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 6000);
    }
  }

  /* idioma: atualiza textos da bandeja */
  $("#langSelect")?.addEventListener("change", () => setTimeout(renderTrayText, 80));

  /* ---------- início ---------- */
  setupPuzzle();
  if (params.has("fish")) { found = []; localStorage.removeItem("deconFish"); }
  window.DeconPlay = { slots: () => slots, assembleAll, swat, scratch, fish: () => found.length };
})();
