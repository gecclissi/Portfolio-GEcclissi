import { getLang, setLang, SUMMARY } from "./content.js";
import { renderSummary } from "./summary.js";

const TXT = {
  pt: {
    kicker: "Desenvolvedor de Software Full Stack",
    lead: "Eu pego o inimaginável e coloco em produção. O conteúdo é o mesmo nas quatro versões, só muda o jeito de ver.",
    pick: "Escolha como quer ver",
    open: "Abrir",
    cards: [
      { href: "rua.html", img: "assets/prev-rua.jpg", tag: "3D · rolagem", title: "Rua 3D", text: "Um gato acorda, pula a janela e atravessa a cidade desviando de carros, mostrando o que eu construí até encontrar uma gatinha." },
      { href: "retro.html", img: "assets/prev-retro.jpg", tag: "pixel · jogável", title: "Retrô", text: "Fliperama jogável: pule os carros com o gatinho, pegue moedas e passe pelos checkpoints que mostram minha trajetória." },
      { href: "modern.html", img: "assets/prev-modern.jpg", tag: "AR · vidro", title: "Moderno", text: "Visual de realidade aumentada, com mira de escaneamento, painéis de vidro e um gato caminhando pela tela." },
      { href: "desconstruido.html", img: "assets/prev-decon.jpg", tag: "caos · interativo", title: "Desconstruído", text: "O site abre com peças faltando: encaixe, quebre, desfaça com Ctrl+Z e ache os peixinhos escondidos, enquanto o gato apronta." }
    ]
  },
  en: {
    kicker: "Full Stack Software Developer",
    lead: "I take the unimaginable and put it in production. The content is the same in all four versions, only the way of seeing it changes.",
    pick: "Choose how you want to see it",
    open: "Open",
    cards: [
      { href: "rua.html", img: "assets/prev-rua.jpg", tag: "3D · scroll", title: "3D Street", text: "A cat wakes up, jumps out of the window and crosses the city dodging cars, showing what I built until it meets a female cat." },
      { href: "retro.html", img: "assets/prev-retro.jpg", tag: "pixel · playable", title: "Retro", text: "Playable arcade: jump the cars with the cat, grab coins and pass the checkpoints that show my background." },
      { href: "modern.html", img: "assets/prev-modern.jpg", tag: "AR · glass", title: "Modern", text: "Augmented-reality look, with a scanning reticle, glass panels and a cat walking across the screen." },
      { href: "desconstruido.html", img: "assets/prev-decon.jpg", tag: "chaos · interactive", title: "Deconstructed", text: "The site opens with missing pieces: snap them in, break things, undo with Ctrl+Z and find the hidden fish while the cat misbehaves." }
    ]
  }
};

let lang = getLang();
function render() {
  const t = TXT[lang];
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  document.getElementById("kicker").textContent = t.kicker;
  document.getElementById("lead").textContent = t.lead;
  document.getElementById("pick2").textContent = "↓ " + t.pick;
  const sum = document.getElementById("summary");
  sum.innerHTML = `<p class="sum-kicker">${SUMMARY[lang].title}</p>`; const body = document.createElement("div"); sum.appendChild(body); renderSummary(body, lang);
  document.getElementById("cards").innerHTML = t.cards
    .map((c, i) => `<a class="card" href="${c.href}" style="--i:${i}">
      <span class="shot"><img src="${c.img}" alt="" loading="${i < 2 ? "eager" : "lazy"}" /></span>
      <span class="body"><em>${c.tag}</em><b>${c.title}</b><span>${c.text}</span><i>${t.open} →</i></span></a>`)
    .join("");
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  tilt();
}
document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; setLang(lang); render(); }));

/* inclinação dos cartões seguindo o mouse */
function tilt() {
  if (matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) return;
  document.querySelectorAll(".card").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
    });
    c.addEventListener("pointerleave", () => { c.style.transform = ""; });
  });
}

/* gato passeia no rodapé e acompanha o mouse */
const cat = document.getElementById("cat");
let cx = 40, tx = 40, dir = 1;
addEventListener("pointermove", (e) => { tx = Math.min(innerWidth - 130, Math.max(10, e.clientX - 60)); });
(function loop() {
  const d = tx - cx;
  if (Math.abs(d) > 2) { dir = d > 0 ? 1 : -1; cx += d * 0.04; cat.classList.add("walk"); } else cat.classList.remove("walk");
  cat.style.transform = `translateX(${cx}px) scaleX(${dir})`;
  requestAnimationFrame(loop);
})();

render();
