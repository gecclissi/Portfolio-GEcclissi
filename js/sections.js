// Seções em HTML usadas pelas versões retrô e moderna (o estilo vem do CSS de cada página).
import { T, SKILLS, REPOS, PROJECTS, PROJ_TXT, CONTACT } from "./content.js";

export function buildSections(t) {
  const s = t.sections;
  return [
    {
      id: "about", title: s.about,
      html: `<p class="big">${t.aboutBig}</p><p>${t.aboutP}</p>
        <ul class="chips">${t.traits.map((x) => `<li>${x}</li>`).join("")}</ul>
        <dl class="facts">${t.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`
    },
    {
      id: "stack", title: s.stack,
      html: `<p>${t.stackLead}</p>
        <div class="skills">${SKILLS.map(([k, l]) => `<div class="skill" style="--lvl:${l}"><span>${k}</span><b>${t.yrs(l)}</b><i></i></div>`).join("")}</div>`
    },
    {
      id: "work", title: s.work,
      html: `<div class="jobs">${t.jobs.map((j) => `<article class="job"><div class="when">${j.when}</div><h3>${j.title}</h3>
        <p class="co">${j.co} <em>${j.tag}</em></p><p>${j.desc}</p><p class="tags">${j.stack}</p></article>`).join("")}</div>`
    },
    {
      id: "projects", title: PROJ_TXT[t === T.en ? "en" : "pt"].title,
      html: (() => {
        const L = t === T.en ? "en" : "pt", tx = PROJ_TXT[L];
        return `<p>${tx.lead}</p><div class="repos projs">${PROJECTS.map((p) => {
          const tag = p.url ? `a class="repo proj-card" href="${p.url}" target="_blank" rel="noopener"` : `div class="repo proj-card"`;
          return `<${tag} style="--pc:${p.color}"><i class="pico pico-${p.emblem}" aria-hidden="true"></i><small>${p.kick[L]}</small><b>${p.title[L]}${p.url ? " ↗" : ""}</b><span>${p.desc[L]}</span><em>${p.tags}</em></${p.url ? "a" : "div"}>`;
        }).join("")}</div>`;
      })()
    },
    {
      id: "repos", title: s.repos,
      html: `<p>${t.reposLead}</p><div class="repos">${REPOS.map((r, i) => `<a class="repo" href="${r.url}" target="_blank" rel="noopener"><b>${r.name}</b><span>${t.reposDesc[i]}</span><em>${r.tags}</em></a>`).join("")}
        <a class="repo all" href="${CONTACT.github}?tab=repositories" target="_blank" rel="noopener"><b>${t.reposAll} →</b><em>${CONTACT.githubLabel}</em></a></div>`
    },
    {
      id: "edu", title: s.edu,
      html: `<div class="edus">${t.edu.map(([w, h, p]) => `<div class="edu"><span class="when">${w}</span><h3>${h}</h3><p>${p}</p></div>`).join("")}</div>`
    },
    {
      id: "contact", title: s.contact,
      html: `<p class="big">${t.contactLead}</p><div class="links">
        <a href="mailto:${CONTACT.email}"><span>${t.labels.email}</span><b>${CONTACT.email}</b></a>
        <a href="${CONTACT.linkedin}" target="_blank" rel="noopener"><span>linkedin</span><b>${CONTACT.linkedinLabel}</b></a>
        <a href="${CONTACT.github}" target="_blank" rel="noopener"><span>github</span><b>${CONTACT.githubLabel}</b></a>
        <a href="${CONTACT.links}" target="_blank" rel="noopener"><span>links</span><b>${CONTACT.linksLabel}</b></a></div>`
    }
  ];
}
