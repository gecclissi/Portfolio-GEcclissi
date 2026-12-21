/* Resumo para recrutadores: bloco "Em 30 segundos".
   - renderSummary(el, lang) desenha o bloco dentro de um elemento (usado no menu).
   - Em qualquer outra página, importar este módulo cria o botão "Resumo" e abre o painel
     uma vez por sessão para garantir que o essencial seja lido. */
import { SUMMARY, CONTACT } from "./content.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function summaryHTML(lang) {
  const S = SUMMARY[lang] || SUMMARY.pt;
  return `
    <p class="sum-lead">${esc(S.lead)}</p>
    <dl class="sum-facts">${S.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    <h3>${esc(S.stackTitle)}</h3>
    <ul class="sum-stack">${S.stack.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    <h3>${esc(S.hiTitle)}</h3>
    <ol class="sum-hi">${S.highlights.map(([h, p]) => `<li><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join("")}</ol>
    <p class="sum-edu">${esc(S.edu)}</p>
    <div class="sum-links">
      <a class="primary" href="mailto:${CONTACT.email}">${esc(S.mail)} · ${CONTACT.email}</a>
      <a href="${CONTACT.linkedin}" target="_blank" rel="noopener">linkedin</a>
      <a href="${CONTACT.github}" target="_blank" rel="noopener">github</a>
    </div>`;
}

export function renderSummary(el, lang) {
  el.innerHTML = summaryHTML(lang);
}

const currentLang = () => ((document.documentElement.lang || "pt").toLowerCase().startsWith("pt") ? "pt" : "en");

function init() {
  if (document.body.dataset.noSummary != null) return;
  const L = () => SUMMARY[currentLang()];

  // botão
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sum-btn";
  const host = document.querySelector(".versions") || document.querySelector(".nav-actions");
  if (host) host.appendChild(btn); else { btn.classList.add("float"); document.body.appendChild(btn); }

  // painel
  const modal = document.createElement("div");
  modal.className = "sum-modal";
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  document.body.appendChild(modal);

  function paint() {
    const S = L();
    btn.textContent = "📄 " + S.open;
    modal.innerHTML = `<div class="sum-box"><button type="button" class="sum-x" aria-label="fechar">✕</button>
      <p class="sum-kicker">Gabriel Ecclissi</p><h2>${esc(S.title)}</h2>${summaryHTML(currentLang())}
      <button type="button" class="sum-cta">${esc(S.cta)}</button></div>`;
    modal.querySelector(".sum-x").addEventListener("click", close);
    modal.querySelector(".sum-cta").addEventListener("click", close);
  }
  function open() {
    paint();
    modal.hidden = false;
    document.documentElement.classList.add("sum-open");
    modal.querySelector(".sum-cta").focus({ preventScroll: true });
  }
  function close() {
    modal.hidden = true;
    document.documentElement.classList.remove("sum-open");
    btn.focus({ preventScroll: true });
  }
  btn.addEventListener("click", open);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
  new MutationObserver(() => { paint(); if (modal.hidden) return; }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  paint();

  // abre sozinho na primeira visita da sessão (depois da tela de entrada, se houver)
  if (!sessionStorage.getItem("sumSeen") && !new URLSearchParams(location.search).has("nosummary")) {
    sessionStorage.setItem("sumSeen", "1");
    const t0 = performance.now();
    const wait = () => {
      const attract = document.getElementById("attract");
      const gate = attract && !attract.classList.contains("gone");
      if (gate && performance.now() - t0 < 60000) { setTimeout(wait, 400); return; }
      setTimeout(open, 900);
    };
    wait();
  }
}

if (document.body) init(); else addEventListener("DOMContentLoaded", init);
