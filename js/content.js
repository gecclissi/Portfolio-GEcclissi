/* Conteúdo compartilhado pelas versões retrô, moderna e rua 3D.
   Fonte: index.html (portfólio desconstruído). Idiomas: pt, en. */

export const LANGS = ["pt", "en"];

export function getLang() {
  const saved = localStorage.getItem("lang");
  if (saved && LANGS.includes(saved)) return saved;
  return (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en";
}
export function setLang(l) {
  localStorage.setItem("lang", l);
}

export const CONTACT = {
  email: "gabriel.m.ecclissi@gmail.com",
  github: "https://github.com/gecclissi",
  githubLabel: "@gecclissi",
  linkedin: "https://www.linkedin.com/in/gabriel-ecclissi/",
  linkedinLabel: "/in/gabriel-ecclissi",
  links: "https://linklist.bio/GECCLISSI",
  linksLabel: "linklist.bio/GECCLISSI"
};

export const SKILLS = [
  ["NodeJS", 5], ["C# / .NET", 5], ["ReactJS", 5], ["NextJS", 4], ["TypeScript", 4],
  ["Golang", 3], ["Python", 3], ["PostgreSQL", 3], ["MongoDB", 3], ["MySQL / SQL", 3],
  ["C / C++", 3], ["Java / Spring", 2], ["NestJS", 2], ["Docker", 2], ["AWS", 2],
  ["Unity / Blender", 2], ["Flutter", 2], ["Figma", 2]
];

export const PROMOS = [
  { name: "MINGAU PREMIADO", color: "#e8c547" },
  { name: "ZÉ BRASIL", color: "#ff5470" },
  { name: "BAND FM", color: "#4ea8de" },
  { name: "PIZZA HUT", color: "#ff8c42" },
  { name: "TRIS", color: "#c77dff" },
  { name: "LOJAS REDE", color: "#06d6a0" },
  { name: "MENOALIV", color: "#adb5bd" },
  { name: "ANYLOVY", color: "#ff70a6" }
];

export const REPOS = [
  { name: "MineQuest", url: "https://github.com/gecclissi/Update-QuestCraft-Minequest-V26.2", tags: "Java · VR · Meta Quest" },
  { name: "MidGuitar", url: "https://github.com/gecclissi/MidGuitar", tags: "Python · MIDI · Rock Band" },
  { name: "Portfolio GEcclissi", url: "https://github.com/gecclissi/Portfolio-GEcclissi", tags: "JavaScript · Three.js · Canvas" },
  { name: "Fox Game 3D", url: "https://github.com/gecclissi/Fox_Game-3D-Unity", tags: "Unity · C# · 3D" }
];

/* Resumo para recrutadores (aparece no menu e como painel em todas as versões) */
export const SUMMARY = {
  pt: {
    title: "Em 30 segundos",
    lead: "Desenvolvedor Full Stack com mais de 5 anos de estrada. Transformo problema de cliente em sistema em produção, do banco de dados à interface.",
    facts: [["Local", "Indaiatuba · SP · híbrido ou remoto"], ["Status", "buscando emprego"], ["Idiomas", "Português, inglês intermediário, espanhol"]],
    stackTitle: "Stack principal",
    stack: ["NodeJS", "C# / .NET", "ReactJS", "NextJS", "TypeScript", "Java / Spring", "Python", "PostgreSQL", "AWS", "Docker"],
    hiTitle: "O que já entreguei",
    highlights: [
      ["2026 — atual · Ebravo Consultoria", "Plataforma de Gestão Eletrônica da Informação (GED/ECM) feita do zero para digitalizar e orquestrar fluxos de documentos. Arquitetura, APIs e equipe de 3 em Scrum."],
      ["2025 — 2026 · Techfilter", "Projeto Ecosys, IoT para lagos e aquários: app Flutter, dashboards em tempo real via WebSocket, 3D no navegador, CI/CD na AWS, 2FA, biometria e controle de acesso por perfil."],
      ["2022 — 2025 · Lumminy", "Plataforma de campanhas gamificadas em produção para grandes marcas e um MVP de IoT para monitorar linha de produção em tempo real."]
    ],
    edu: "Pós em Análise e Desenvolvimento de Sistemas (Anhanguera) · Graduação em Jogos Digitais · Técnico em Informática",
    cta: "Entendi, ver o portfólio", open: "Resumo", mail: "Falar comigo", links: "linkedin · github"
  },
  en: {
    title: "In 30 seconds",
    lead: "Full Stack developer with 5+ years on the road. I turn client problems into systems in production, from the database to the interface.",
    facts: [["Location", "Indaiatuba · SP · hybrid or remote"], ["Status", "looking for a job"], ["Languages", "Portuguese, intermediate English, Spanish"]],
    stackTitle: "Main stack",
    stack: ["NodeJS", "C# / .NET", "ReactJS", "NextJS", "TypeScript", "Java / Spring", "Python", "PostgreSQL", "AWS", "Docker"],
    hiTitle: "What I've delivered",
    highlights: [
      ["2026 — present · Ebravo Consultoria", "Electronic document management platform (ECM) built from scratch to digitize and orchestrate document workflows. Architecture, APIs and a team of 3 in Scrum."],
      ["2025 — 2026 · Techfilter", "Ecosys project, IoT for ponds and aquariums: Flutter app, real-time dashboards over WebSocket, 3D in the browser, CI/CD on AWS, 2FA, biometrics and role-based access."],
      ["2022 — 2025 · Lumminy", "Gamified campaign platform running in production for large brands, plus an IoT MVP to monitor a production line in real time."]
    ],
    edu: "Postgraduate in Systems Analysis and Development (Anhanguera) · Bachelor in Digital Games · Technical in Computing",
    cta: "Got it, show the portfolio", open: "Summary", mail: "Talk to me", links: "linkedin · github"
  }
};

export const T = {
  pt: {
    name: "GABRIEL ECCLISSI",
    role: "Desenvolvedor de Software Full Stack",
    tagline: "Eu pego o inimaginável e coloco em produção.",
    nav: { menu: "☰ Menu", retro: "Retrô", modern: "Moderno", street: "Rua 3D", decon: "Desconstruído" },
    scroll: "role para continuar",
    sections: {
      about: "Quem é ele?", stack: "Arsenal", work: "Trajetória", promo: "A máquina de promoções",
      repos: "Coisas que construí", edu: "De onde veio", contact: "Fala comigo"
    },
    aboutBig: "Sou o Gabriel Primiano Moreira Ecclissi. Mais de 5 anos transformando problema de cliente em solução em produção, em qualquer linguagem que o problema exigir.",
    aboutP: "Comecei fazendo jogos digitais e nunca larguei a mentalidade de jogo: experimentar, quebrar, iterar. Hoje construo do banco de dados ao pixel: back, front, IoT, 3D e IA para refatorar código legado. Autodidata, rápido, e um pouco viciado em resolver o que dizem ser impossível.",
    traits: ["resolução de problemas", "autodidata", "aprendizado rápido", "comunicativo", "empático", "resiliente"],
    facts: [
      ["local", "Indaiatuba · SP · BR"], ["status", "buscando emprego"],
      ["modelo", "híbrido / remoto"], ["línguas", "PT · EN · ES"], ["exp.", "+5 anos"]
    ],
    stackLead: "As ferramentas. Os números são anos de estrada.",
    yrs: (n) => (n === 5 ? "5 anos" : n === 3 ? "2 anos" : "•"),
    jobs: [
      { when: "2026 — atual", title: "Desenvolvedor Full Stack", co: "Ebravo Consultoria", tag: "GED / ECM",
        desc: "Do zero: uma plataforma de Gestão Eletrônica da Informação para digitalizar e orquestrar o fluxo de documentos, cortar custo operacional e garantir segurança documental. Arquitetura, APIs e IA para refatorar legado. Equipe de 3, ritmo Scrum.",
        stack: "NextJS · ReactJS · Angular · Java Spring Boot · C# .NET" },
      { when: "2025 — 2026", title: "Desenvolvedor Full Stack", co: "Techfilter · Water Solution", tag: "IoT / 3D",
        desc: "Projeto Ecosys: monitoramento remoto de kits para lagos e aquários ornamentais. App Android em Flutter, dashboards em tempo real via WebSocket, 3D no navegador, CI/CD na AWS, 2FA, biometria e controle de acesso por perfil.",
        stack: "NextJS · React · Three.js · Python FastAPI · Flutter · AWS · Docker · MySQL" },
      { when: "2022 — 2025", title: "Desenvolvedor de Software", co: "Lumminy Ltda", tag: "remoto",
        desc: "Onde nasceu a Máquina de Promoções: plataforma de campanhas gamificadas e landing pages. Também toquei o Tramar, MVP de IoT para monitorar linha de produção em tempo real.",
        stack: "NextJS · Vercel · ReactJS · PostgreSQL · NestJS · C/C++ · RethinkDB · AWS" }
    ],
    promoLead: "Campanhas de verdade que rodaram na plataforma que ajudei a construir: raspadinha, número da sorte, quiz, sorteio. Tudo no ar, em produção.",
    promoNote: "Marcas dos clientes das campanhas. Logos não reproduzidos.",
    reposLead: "Alguns projetos meus no GitHub: VR, uma ferramenta MIDI, um jogo em Unity e este portfólio.",
    reposDesc: [
      "Minecraft Java moderno em VR standalone no Meta Quest, projeto da comunidade construído sobre QuestCraft, Pojlib e Vivecraft.",
      "Estúdio MIDI que transforma guitarras e outros instrumentos de Rock Band e Guitar Hero em controladores MIDI para PC.",
      "Este portfólio: quatro versões (rua 3D com um gato, fliperama jogável, realidade aumentada e desconstruído) em HTML, CSS e JS, com Three.js.",
      "Jogo 3D feito na Unity, com documento de game design (GDD). Herança direta da faculdade de jogos digitais."
    ],
    reposAll: "Ver tudo no GitHub",
    edu: [
      ["2025", "Pós-graduação · Análise e Desenvolvimento de Sistemas", "Anhanguera. Foco em arquitetura e engenharia de software."],
      ["2021 — 2022", "Graduação · Jogos Digitais", "Cruzeiro do Sul. Onde a mentalidade de quebrar e iterar começou."],
      ["2021 — 2022", "Técnico · Informática", "FIEC. Git, GitHub e a base de tudo."],
      ["2018", "Inglês Intermediário", "UPTIME. Certificação de idioma."]
    ],
    contactLead: "Tem um problema que dizem ser impossível? É o meu tipo favorito.",
    labels: { email: "e-mail", hire: "me contrate", back: "voltar ao topo", visit: "abrir" }
  },
  en: {
    name: "GABRIEL ECCLISSI",
    role: "Full Stack Software Developer",
    tagline: "I take the unimaginable and put it in production.",
    nav: { menu: "☰ Menu", retro: "Retro", modern: "Modern", street: "3D Street", decon: "Deconstructed" },
    scroll: "scroll to continue",
    sections: {
      about: "Who is he?", stack: "Arsenal", work: "Experience", promo: "The promotions machine",
      repos: "Things I built", edu: "Where he comes from", contact: "Talk to me"
    },
    aboutBig: "I'm Gabriel Primiano Moreira Ecclissi. Over 5 years turning client problems into solutions in production, in whatever language the problem demands.",
    aboutP: "I started making digital games and never dropped the game mindset: try, break, iterate. Today I build from the database to the pixel: back end, front end, IoT, 3D and AI to refactor legacy code. Self-taught, fast, and a little addicted to solving what people call impossible.",
    traits: ["problem solving", "self-taught", "fast learner", "communicative", "empathetic", "resilient"],
    facts: [
      ["location", "Indaiatuba · SP · BR"], ["status", "looking for a job"],
      ["model", "hybrid / remote"], ["languages", "PT · EN · ES"], ["exp.", "5+ years"]
    ],
    stackLead: "The tools. The numbers are years on the road.",
    yrs: (n) => (n === 5 ? "5 yrs" : n === 3 ? "2 yrs" : "•"),
    jobs: [
      { when: "2026 — present", title: "Full Stack Developer", co: "Ebravo Consultoria", tag: "ECM / DMS",
        desc: "From scratch: an electronic document management platform to digitize and orchestrate document workflows, cut operating cost and secure documents. Architecture, APIs and AI to refactor legacy code. Team of 3, Scrum.",
        stack: "NextJS · ReactJS · Angular · Java Spring Boot · C# .NET" },
      { when: "2025 — 2026", title: "Full Stack Developer", co: "Techfilter · Water Solution", tag: "IoT / 3D",
        desc: "Ecosys project: remote monitoring of kits for ornamental ponds and aquariums. Android app in Flutter, real-time dashboards over WebSocket, 3D in the browser, CI/CD on AWS, 2FA, biometrics and role-based access.",
        stack: "NextJS · React · Three.js · Python FastAPI · Flutter · AWS · Docker · MySQL" },
      { when: "2022 — 2025", title: "Software Developer", co: "Lumminy Ltda", tag: "remote",
        desc: "Where the Promotions Machine was born: a platform for gamified campaigns and landing pages. I also worked on Tramar, an IoT MVP to monitor a production line in real time.",
        stack: "NextJS · Vercel · ReactJS · PostgreSQL · NestJS · C/C++ · RethinkDB · AWS" }
    ],
    promoLead: "Real campaigns that ran on the platform I helped build: scratch cards, lucky numbers, quizzes, raffles. All live, in production.",
    promoNote: "Client brands of the campaigns. Logos not reproduced.",
    reposLead: "A few of my projects on GitHub: VR, a MIDI tool, a Unity game and this portfolio.",
    reposDesc: [
      "Modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.",
      "MIDI studio that turns Rock Band and Guitar Hero guitars and instruments into MIDI controllers for PC.",
      "This portfolio: four versions (3D street with a cat, playable arcade, augmented-reality look and deconstructed) in HTML, CSS and JS, with Three.js.",
      "3D game made in Unity, with a game design document (GDD). Direct heritage of the digital games degree."
    ],
    reposAll: "See everything on GitHub",
    edu: [
      ["2025", "Postgraduate · Systems Analysis and Development", "Anhanguera. Focus on software architecture and engineering."],
      ["2021 — 2022", "Bachelor · Digital Games", "Cruzeiro do Sul. Where the break-and-iterate mindset began."],
      ["2021 — 2022", "Technical · Computing", "FIEC. Git, GitHub and the base of everything."],
      ["2018", "Intermediate English", "UPTIME. Language certification."]
    ],
    contactLead: "Got a problem people call impossible? It's my favorite kind.",
    labels: { email: "e-mail", hire: "hire me", back: "back to top", visit: "open" }
  }
};
