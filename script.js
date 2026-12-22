/* =========================================================
   PORTFÓLIO DESCONSTRUÍDO — Gabriel Ecclissi
   interações + Pong jogável · vanilla JS
   ========================================================= */
(() => {
  "use strict";
  const $  = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp  = (a, b, t) => a + (b - a) * t;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     I18N — 10 idiomas (troca de idioma sem recarregar)
     ========================================================= */
  const SUPPORTED = ["pt","en","es","fr","de","it","nl","ru","ja","zh"];
  const BCP47 = { pt:"pt-BR", en:"en", es:"es", fr:"fr", de:"de", it:"it", nl:"nl", ru:"ru", ja:"ja", zh:"zh-Hans" };
  const I18N = {
    pt:{
      nav_sobre:`sobre`, nav_arsenal:`arsenal`, nav_trabalho:`trabalho`, nav_promocoes:`promoções`, nav_jogo:`jogo`, nav_repos:`repos`, nav_contato:`contato`,
      hero_role:`DESENVOLVEDOR DE SOFTWARE`,
      hero_sub:`eu pego o <em>inimaginável</em> e coloco em <em>produção</em>. role a página &mdash; e veja tudo <span class="warp">desmoronar</span>.`,
      scroll_hint:`role & descubra`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ JOGOS ✳ \u00A0`,
      sec_sobre:`quem_é_isso?`,
      sobre_big:`Sou o <strong>Gabriel Primiano Moreira Ecclissi</strong>. +5 anos transformando problema de cliente em <mark>solução em produção</mark> &mdash; em qualquer linguagem que o problema exigir.`,
      sobre_p:`Comecei fazendo <strong>jogos digitais</strong> e nunca larguei a mentalidade de jogo: experimentar, quebrar, iterar. Hoje construo do banco de dados ao pixel &mdash; back, front, IoT, 3D, IA pra refatorar código legado. Autodidata, rápido, e um pouco viciado em resolver o que dizem ser impossível.`,
      trait_1:`resolução de problemas`, trait_2:`autodidata`, trait_3:`aprendizado rápido`, trait_4:`comunicativo`, trait_5:`empático`, trait_6:`resiliente`,
      card_local:`local`, card_status:`status`, card_status_v:`buscando emprego`, card_model:`modelo`, card_model_v:`híbrido / remoto`, card_langs:`línguas`, card_exp:`exp.`, card_exp_v:`+5 anos`, hire_me:`me contrate →`,
      sec_stack:`arsenal`, stack_lead:`as ferramentas — passe o mouse, elas reagem. os números são anos de estrada.`, yr5:`5a`, yr2:`2a`, yr1:`1a`, mo6:`6m`,
      sec_traj:`linha_torta_do_tempo`, job1_when:`2026 — atual`, job_fullstack:`Desenvolvedor Full Stack`,
      job1_desc:`Do zero: uma plataforma de <strong>Gestão Eletrônica da Informação</strong> pra digitalizar e orquestrar o fluxo (workflow) de documentos, cortar custo operacional e cravar segurança documental. Arquitetura, APIs e até IA pra refatorar legado. Equipe de 3, ritmo Scrum.`,
      job2_desc:`Projeto <strong>Ecosys</strong>: monitoramento remoto de kits para lagos/aquários ornamentais. App Android em Flutter, dashboards em tempo real via WebSocket, renderização 3D no navegador, pipeline CI/CD na AWS, 2FA + biometria e controle de acesso por perfil (RBAC).`,
      job_software:`Desenvolvedor de Software`, tag_remote:`remoto`,
      job3_desc:`Onde nasceu a <strong>Máquina de Promoções</strong> &mdash; plataforma de campanhas gamificadas e landing pages que rodou campanhas reais em produção. Também toquei o <strong>Tramar</strong>, MVP de IoT pra monitorar linha de produção em tempo real.`,
      sec_promo:`a_máquina_de_promoções`,
      promo_lead:`campanhas premiadas de verdade que rodaram na plataforma que ajudei a construir. raspadinha, número da sorte, quiz, sorteio &mdash; tudo no ar, em produção. <b>passe o mouse / toque pra raspar.</b>`,
      promo_k1:`promoção`, promo_p1:`barras de ouro + PicPay`, promo_k2:`sorteio`, promo_p2:`R$ 1 milhão · 28 carros 0km`, promo_k3:`rádio`, promo_p3:`carro zero km`, promo_k4:`super bowl`, promo_p4:`dá um hut no super bowl`, promo_k5:`volta às aulas`, promo_p5:`volta às aulas premiado`, promo_k6:`25 anos`, promo_p6:`+festa +prêmios +chances`, promo_k7:`bem-estar`, promo_p7:`amor que faz história`, promo_k8:`beauty fair`, promo_p8:`feira internacional de beleza`,
      promo_note:`* marcas dos clientes das campanhas. logos não reproduzidos — só a vibe do que foi ao ar.`,
      sec_pong:`zona_de_jogo`,
      pong_lead:`um <strong>PONG de verdade</strong>, jogável aqui dentro. sua raquete é a <b>barra de rolagem</b> à esquerda: <b>arraste-a</b> pra cima e pra baixo. (ou arraste no tabuleiro / use ↑ ↓ / o dedo). primeiro a <b>5</b> vence.`,
      pong_scroller_aria:`Raquete — arraste para jogar`, pong_you:`VOCÊ`, pong_cpu:`MÁQUINA`, pong_canvas_aria:`Jogo de Pong`, pong_start:`► INICIAR`, pong_hint:`arraste a barra ⟵  ·  ↑ ↓  ·  toque`,
      sec_proj:`coisas_que_construí`, proj_lead:`recortes do github. de VR no Meta Quest a uma ferramenta MIDI pra Rock Band.`,
      proj1_desc:`Minecraft Java moderno em VR standalone no Meta Quest, projeto da comunidade sobre QuestCraft, Pojlib e Vivecraft.`, proj2_desc:`estúdio MIDI que transforma instrumentos de Rock Band e Guitar Hero em controladores MIDI no PC.`, proj3_desc:`este portfólio: rua 3D com gato, fliperama jogável, realidade aumentada e este aqui, o desconstruído.`, proj4_desc:`tradução para PT-BR do jogo Use Your Words: textos, menus e vídeos.`, proj5_desc:`jogo 3D feito na Unity, com GDD. herança direta da faculdade de jogos digitais.`, proj6_desc:`site de um mágico ilusionista: página única com SEO, sitemap e robots, no GitHub Pages.`, proj_all_name:`ver tudo no GitHub →`, proj_all_desc:`jogo da velha e calculadora em Python, e mais.`,
      sec_form:`de_onde_veio`, edu1_h:`Pós-graduação · Análise e Desenvolvimento de Sistemas`, edu1_p:`Anhanguera — foco em arquitetura e engenharia de software.`, edu2_h:`Graduação · Jogos Digitais`, edu2_p:`Cruzeiro do Sul — onde a mentalidade de "quebrar e iterar" começou.`, edu3_h:`Técnico · Informática`, edu3_p:`FIEC — Git, GitHub e a base de tudo.`, edu4_h:`Inglês Intermediário`, edu4_p:`UPTIME — certificação de idioma.`,
      sec_contato:`fala_comigo`, contato_lead:`tem um problema que dizem ser impossível? é o meu tipo favorito.`, c_email:`e-mail`, c_links:`links`,
      footer_made:`feito à mão em HTML/CSS/JS · sem framework · `, footer_reset:`re-alinhar realidade`,
      meta_title:`GABRIEL ECCLISSI // portfólio desconstruído`, meta_desc:`Portfólio desconstruído de Gabriel Ecclissi — Desenvolvedor de Software Full Stack. Faço o inimaginável virar produto em produção.`,
      destroy:`DESTRUIR`, restore:`RESTAURAR`, pong_win:`VOCÊ VENCEU ⟳`, pong_lose:`A MÁQUINA VENCEU ⟳`
    },
    en:{
      nav_sobre:`about`, nav_arsenal:`arsenal`, nav_trabalho:`work`, nav_promocoes:`promos`, nav_jogo:`game`, nav_repos:`repos`, nav_contato:`contact`,
      hero_role:`SOFTWARE DEVELOPER`,
      hero_sub:`i take the <em>unimaginable</em> and ship it to <em>production</em>. scroll the page &mdash; and watch everything <span class="warp">fall apart</span>.`,
      scroll_hint:`scroll & discover`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ GAMES ✳ \u00A0`,
      sec_sobre:`who_is_this?`,
      sobre_big:`I'm <strong>Gabriel Primiano Moreira Ecclissi</strong>. +5 years turning client problems into <mark>production-ready solutions</mark> &mdash; in whatever language the problem demands.`,
      sobre_p:`I started building <strong>digital games</strong> and never dropped the game mindset: experiment, break, iterate. Today I build from the database to the pixel &mdash; back end, front end, IoT, 3D, AI to refactor legacy code. Self-taught, fast, and a little addicted to solving what people call impossible.`,
      trait_1:`problem solving`, trait_2:`self-taught`, trait_3:`fast learner`, trait_4:`communicative`, trait_5:`empathetic`, trait_6:`resilient`,
      card_local:`location`, card_status:`status`, card_status_v:`open to work`, card_model:`model`, card_model_v:`hybrid / remote`, card_langs:`languages`, card_exp:`exp.`, card_exp_v:`+5 years`, hire_me:`hire me →`,
      sec_stack:`arsenal`, stack_lead:`the tools — hover and they react. the numbers are years on the road.`, yr5:`5y`, yr2:`2y`, yr1:`1y`, mo6:`6mo`,
      sec_traj:`crooked_timeline`, job1_when:`2026 — now`, job_fullstack:`Full Stack Developer`,
      job1_desc:`From scratch: an <strong>Electronic Information Management</strong> platform to digitize and orchestrate document workflows, cut operational cost and lock down document security. Architecture, APIs and even AI to refactor legacy. Team of 3, Scrum pace.`,
      job2_desc:`<strong>Ecosys</strong> project: remote monitoring of kits for ornamental ponds/aquariums. Android app in Flutter, real-time dashboards over WebSocket, 3D rendering in the browser, CI/CD pipeline on AWS, 2FA + biometrics and role-based access control (RBAC).`,
      job_software:`Software Developer`, tag_remote:`remote`,
      job3_desc:`Where the <strong>Promo Machine</strong> was born &mdash; a platform for gamified campaigns and landing pages that ran real campaigns in production. I also ran <strong>Tramar</strong>, an IoT MVP to monitor a production line in real time.`,
      sec_promo:`the_promo_machine`,
      promo_lead:`real award-winning campaigns that ran on the platform I helped build. scratch card, lucky number, quiz, sweepstakes &mdash; all live, in production. <b>hover / tap to scratch.</b>`,
      promo_k1:`promo`, promo_p1:`gold bars + PicPay`, promo_k2:`sweepstakes`, promo_p2:`R$ 1 million · 28 brand-new cars`, promo_k3:`radio`, promo_p3:`brand-new car`, promo_k4:`super bowl`, promo_p4:`grab a hut at the super bowl`, promo_k5:`back to school`, promo_p5:`back to school with prizes`, promo_k6:`25 years`, promo_p6:`+party +prizes +chances`, promo_k7:`well-being`, promo_p7:`love that makes history`, promo_k8:`beauty fair`, promo_p8:`international beauty fair`,
      promo_note:`* brands are campaign clients. logos not reproduced — just the vibe of what went live.`,
      sec_pong:`game_zone`,
      pong_lead:`a <strong>real PONG</strong>, playable right here. your paddle is the <b>scrollbar</b> on the left: <b>drag it</b> up and down. (or drag on the board / use ↑ ↓ / your finger). first to <b>5</b> wins.`,
      pong_scroller_aria:`Paddle — drag to play`, pong_you:`YOU`, pong_cpu:`MACHINE`, pong_canvas_aria:`Pong game`, pong_start:`► START`, pong_hint:`drag the bar ⟵  ·  ↑ ↓  ·  touch`,
      sec_proj:`stuff_i_built`, proj_lead:`cuts from github. from VR on the Meta Quest to a MIDI tool for Rock Band.`,
      sec_trab:"projects_i_worked_on", trab_lead:"Products, clients and college. On the 3D street the cat walks through each one.", nav_trab:"projects", pj0_k:"Personal project · live", pj0_t:"Hipercombo", pj0_d:"Neon arcade with about 40 free browser games: arcade, puzzle, word and board, daily challenges, rankings and real-time 1v1 duels. No sign-up, no install. The studio also ships its own mobile games.", pj1_k:"Client · Lumminy", pj1_t:"News Portal, web and mobile", pj1_d:"News portal with magazines, videos and other multimedia content, built in Flutter for web and mobile, with a PayloadCMS backend on PostgreSQL.", pj2_k:"Client · Lumminy", pj2_t:"Promotions Game Engine", pj2_d:"Web platform with playable games that lets companies run promotional campaigns.", pj3_k:"Client · Lumminy", pj3_t:"IoT: production line monitoring", pj3_d:"MVP that monitors a cable production line in real time, connecting embedded devices to a cloud dashboard.", pj4_k:"Client · Lumminy", pj4_t:"IoT: packer monitoring", pj4_d:"MVP to track and monitor the usage of an industrial packer, from firmware to the web interface.", pj5_k:"College · FIEC", pj5_t:"Kitchen gas leak detector", pj5_d:"Kitchen gas leak detection with IoT and an online site to follow the alerts.", pj6_k:"Techfilter · Water Solution", pj6_t:"Industrial filter control", pj6_d:"Programming of industrial filters in a structured language, plus a site to monitor the data.", pj7_k:"Ebravo Consultoria", pj7_t:"Hospital system and legacy systems", pj7_d:"Updates to legacy systems and the from-scratch foundation of a hospital web system: from time-clock integration to stock control and medical prescriptions.", proj1_desc:`modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.`, proj2_desc:`MIDI studio that turns Rock Band and Guitar Hero instruments into MIDI controllers for PC.`, proj3_desc:`this portfolio: 3D street with a cat, playable arcade, augmented-reality look and this deconstructed one.`, proj4_desc:`Brazilian Portuguese translation of the game Use Your Words: texts, menus and videos.`, proj5_desc:`3D game made in Unity, with a GDD. direct heritage of the digital games degree.`, proj6_desc:`website for a stage magician: single page with SEO, sitemap and robots, on GitHub Pages.`, proj_all_name:`see it all on GitHub →`, proj_all_desc:`a Python tic-tac-toe, a Python calculator and more.`,
      sec_form:`where_it_came_from`, edu1_h:`Postgraduate · Systems Analysis and Development`, edu1_p:`Anhanguera — focus on software architecture and engineering.`, edu2_h:`Bachelor · Digital Games`, edu2_p:`Cruzeiro do Sul — where the "break and iterate" mindset began.`, edu3_h:`Technical · Information Technology`, edu3_p:`FIEC — Git, GitHub and the base of it all.`, edu4_h:`Intermediate English`, edu4_p:`UPTIME — language certification.`,
      sec_contato:`talk_to_me`, contato_lead:`got a problem they say is impossible? that's my favorite kind.`, c_email:`e-mail`, c_links:`links`,
      footer_made:`handmade in HTML/CSS/JS · no framework · `, footer_reset:`re-align reality`,
      meta_title:`GABRIEL ECCLISSI // deconstructed portfolio`, meta_desc:`Deconstructed portfolio of Gabriel Ecclissi — Full Stack Software Developer. I turn the unimaginable into production-ready products.`,
      destroy:`DESTROY`, restore:`RESTORE`, pong_win:`YOU WON ⟳`, pong_lose:`THE MACHINE WON ⟳`
    },
    es:{
      nav_sobre:`sobre`, nav_arsenal:`arsenal`, nav_trabalho:`trabajo`, nav_promocoes:`promos`, nav_jogo:`juego`, nav_repos:`repos`, nav_contato:`contacto`,
      hero_role:`DESARROLLADOR DE SOFTWARE`,
      hero_sub:`tomo lo <em>inimaginable</em> y lo pongo en <em>producción</em>. desplázate por la página &mdash; y mira cómo todo se <span class="warp">desmorona</span>.`,
      scroll_hint:`desplaza y descubre`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ JUEGOS ✳ \u00A0`,
      sec_sobre:`¿quién_es_esto?`,
      sobre_big:`Soy <strong>Gabriel Primiano Moreira Ecclissi</strong>. +5 años convirtiendo el problema del cliente en <mark>solución en producción</mark> &mdash; en cualquier lenguaje que el problema exija.`,
      sobre_p:`Empecé haciendo <strong>videojuegos</strong> y nunca solté la mentalidad de juego: experimentar, romper, iterar. Hoy construyo desde la base de datos hasta el píxel &mdash; back, front, IoT, 3D, IA para refactorizar código heredado. Autodidacta, rápido y un poco adicto a resolver lo que dicen que es imposible.`,
      trait_1:`resolución de problemas`, trait_2:`autodidacta`, trait_3:`aprendizaje rápido`, trait_4:`comunicativo`, trait_5:`empático`, trait_6:`resiliente`,
      card_local:`ubicación`, card_status:`estado`, card_status_v:`buscando empleo`, card_model:`modelo`, card_model_v:`híbrido / remoto`, card_langs:`idiomas`, card_exp:`exp.`, card_exp_v:`+5 años`, hire_me:`contrátame →`,
      sec_stack:`arsenal`, stack_lead:`las herramientas — pasa el ratón y reaccionan. los números son años de camino.`, yr5:`5a`, yr2:`2a`, yr1:`1a`, mo6:`6m`,
      sec_traj:`línea_torcida_del_tiempo`, job1_when:`2026 — actual`, job_fullstack:`Desarrollador Full Stack`,
      job1_desc:`Desde cero: una plataforma de <strong>Gestión Electrónica de la Información</strong> para digitalizar y orquestar el flujo (workflow) de documentos, recortar costes operativos y blindar la seguridad documental. Arquitectura, APIs e incluso IA para refactorizar legado. Equipo de 3, ritmo Scrum.`,
      job2_desc:`Proyecto <strong>Ecosys</strong>: monitoreo remoto de kits para estanques/acuarios ornamentales. App Android en Flutter, dashboards en tiempo real vía WebSocket, renderizado 3D en el navegador, pipeline CI/CD en AWS, 2FA + biometría y control de acceso por rol (RBAC).`,
      job_software:`Desarrollador de Software`, tag_remote:`remoto`,
      job3_desc:`Where the <strong>Promo Machine</strong> was born &mdash; a platform for gamified campaigns and landing pages that ran real campaigns in production. I also ran <strong>Tramar</strong>, an IoT MVP to monitor a production line in real time.`,
      sec_promo:`la_máquina_de_promociones`,
      promo_lead:`campañas premiadas de verdad que corrieron en la plataforma que ayudé a construir. rasca y gana, número de la suerte, quiz, sorteo &mdash; todo en el aire, en producción. <b>pasa el ratón / toca para rascar.</b>`,
      promo_k1:`promoción`, promo_p1:`barras de oro + PicPay`, promo_k2:`sorteo`, promo_p2:`R$ 1 millón · 28 autos 0 km`, promo_k3:`radio`, promo_p3:`auto cero km`, promo_k4:`super bowl`, promo_p4:`pídete un hut en el super bowl`, promo_k5:`vuelta a clases`, promo_p5:`vuelta a clases premiada`, promo_k6:`25 años`, promo_p6:`+fiesta +premios +chances`, promo_k7:`bienestar`, promo_p7:`amor que hace historia`, promo_k8:`beauty fair`, promo_p8:`feria internacional de belleza`,
      promo_note:`* marcas son clientes de las campañas. logos no reproducidos — solo la vibra de lo que salió al aire.`,
      sec_pong:`zona_de_juego`,
      pong_lead:`un <strong>PONG de verdad</strong>, jugable aquí mismo. tu paleta es la <b>barra de desplazamiento</b> de la izquierda: <b>arrástrala</b> arriba y abajo. (o arrastra en el tablero / usa ↑ ↓ / el dedo). el primero en llegar a <b>5</b> gana.`,
      pong_scroller_aria:`Paleta — arrastra para jugar`, pong_you:`TÚ`, pong_cpu:`MÁQUINA`, pong_canvas_aria:`Juego de Pong`, pong_start:`► INICIAR`, pong_hint:`arrastra la barra ⟵  ·  ↑ ↓  ·  toca`,
      sec_proj:`cosas_que_construí`, proj_lead:`cuts from github. from VR on the Meta Quest to a MIDI tool for Rock Band.`,
      proj1_desc:`modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.`, proj2_desc:`MIDI studio that turns Rock Band and Guitar Hero instruments into MIDI controllers for PC.`, proj3_desc:`this portfolio: 3D street with a cat, playable arcade, augmented-reality look and this deconstructed one.`, proj4_desc:`Brazilian Portuguese translation of the game Use Your Words: texts, menus and videos.`, proj5_desc:`3D game made in Unity, with a GDD. direct heritage of the digital games degree.`, proj6_desc:`website for a stage magician: single page with SEO, sitemap and robots, on GitHub Pages.`, proj_all_name:`ver todo en GitHub →`, proj_all_desc:`a Python tic-tac-toe, a Python calculator and more.`,
      sec_form:`de_dónde_viene`, edu1_h:`Posgrado · Análisis y Desarrollo de Sistemas`, edu1_p:`Anhanguera — enfoque en arquitectura e ingeniería de software.`, edu2_h:`Grado · Videojuegos`, edu2_p:`Cruzeiro do Sul — donde empezó la mentalidad de "romper e iterar".`, edu3_h:`Técnico · Informática`, edu3_p:`FIEC — Git, GitHub y la base de todo.`, edu4_h:`Inglés Intermedio`, edu4_p:`UPTIME — certificación de idioma.`,
      sec_contato:`habla_conmigo`, contato_lead:`¿tienes un problema que dicen que es imposible? es mi tipo favorito.`, c_email:`correo`, c_links:`enlaces`,
      footer_made:`hecho a mano en HTML/CSS/JS · sin framework · `, footer_reset:`re-alinear la realidad`,
      meta_title:`GABRIEL ECCLISSI // portafolio deconstruido`, meta_desc:`Portafolio deconstruido de Gabriel Ecclissi — Desarrollador de Software Full Stack. Convierto lo inimaginable en producto en producción.`,
      destroy:`DESTRUIR`, restore:`RESTAURAR`, pong_win:`GANASTE ⟳`, pong_lose:`GANÓ LA MÁQUINA ⟳`
    },
    fr:{
      nav_sobre:`à propos`, nav_arsenal:`arsenal`, nav_trabalho:`travail`, nav_promocoes:`promos`, nav_jogo:`jeu`, nav_repos:`repos`, nav_contato:`contact`,
      hero_role:`DÉVELOPPEUR LOGICIEL`,
      hero_sub:`je prends l'<em>inimaginable</em> et je le mets en <em>production</em>. fais défiler la page &mdash; et regarde tout <span class="warp">s'effondrer</span>.`,
      scroll_hint:`défile & découvre`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ JEUX ✳ \u00A0`,
      sec_sobre:`c'est_qui_ça?`,
      sobre_big:`Je suis <strong>Gabriel Primiano Moreira Ecclissi</strong>. +5 ans à transformer le problème du client en <mark>solution en production</mark> &mdash; dans n'importe quel langage que le problème exige.`,
      sobre_p:`J'ai commencé par faire des <strong>jeux vidéo</strong> et je n'ai jamais lâché l'état d'esprit du jeu : expérimenter, casser, itérer. Aujourd'hui je construis de la base de données au pixel &mdash; back, front, IoT, 3D, IA pour refactoriser du code legacy. Autodidacte, rapide, et un peu accro à résoudre ce qu'on dit impossible.`,
      trait_1:`résolution de problèmes`, trait_2:`autodidacte`, trait_3:`apprentissage rapide`, trait_4:`communicatif`, trait_5:`empathique`, trait_6:`résilient`,
      card_local:`lieu`, card_status:`statut`, card_status_v:`en recherche d'emploi`, card_model:`modèle`, card_model_v:`hybride / distanciel`, card_langs:`langues`, card_exp:`exp.`, card_exp_v:`+5 ans`, hire_me:`recrute-moi →`,
      sec_stack:`arsenal`, stack_lead:`les outils — survole-les, ils réagissent. les chiffres sont des années de route.`, yr5:`5a`, yr2:`2a`, yr1:`1a`, mo6:`6m`,
      sec_traj:`chronologie_tordue`, job1_when:`2026 — actuel`, job_fullstack:`Développeur Full Stack`,
      job1_desc:`Depuis zéro : une plateforme de <strong>Gestion Électronique de l'Information</strong> pour numériser et orchestrer le flux (workflow) documentaire, réduire les coûts opérationnels et verrouiller la sécurité documentaire. Architecture, APIs et même de l'IA pour refactoriser le legacy. Équipe de 3, rythme Scrum.`,
      job2_desc:`Projet <strong>Ecosys</strong> : surveillance à distance de kits pour bassins/aquariums ornementaux. App Android en Flutter, tableaux de bord en temps réel via WebSocket, rendu 3D dans le navigateur, pipeline CI/CD sur AWS, 2FA + biométrie et contrôle d'accès par rôle (RBAC).`,
      job_software:`Développeur Logiciel`, tag_remote:`distanciel`,
      job3_desc:`Where the <strong>Promo Machine</strong> was born &mdash; a platform for gamified campaigns and landing pages that ran real campaigns in production. I also ran <strong>Tramar</strong>, an IoT MVP to monitor a production line in real time.`,
      sec_promo:`la_machine_à_promos`,
      promo_lead:`de vraies campagnes primées qui ont tourné sur la plateforme que j'ai aidé à construire. carte à gratter, numéro chance, quiz, tirage &mdash; tout en ligne, en production. <b>survole / touche pour gratter.</b>`,
      promo_k1:`promo`, promo_p1:`lingots d'or + PicPay`, promo_k2:`tirage`, promo_p2:`1 million de R$ · 28 voitures neuves`, promo_k3:`radio`, promo_p3:`voiture neuve`, promo_k4:`super bowl`, promo_p4:`prends un hut au super bowl`, promo_k5:`rentrée`, promo_p5:`rentrée avec des prix`, promo_k6:`25 ans`, promo_p6:`+fête +prix +chances`, promo_k7:`bien-être`, promo_p7:`l'amour qui fait l'histoire`, promo_k8:`beauty fair`, promo_p8:`salon international de la beauté`,
      promo_note:`* les marques sont les clients des campagnes. logos non reproduits — juste l'ambiance de ce qui est passé en ligne.`,
      sec_pong:`zone_de_jeu`,
      pong_lead:`un <strong>vrai PONG</strong>, jouable ici même. ta raquette, c'est la <b>barre de défilement</b> à gauche : <b>fais-la glisser</b> de haut en bas. (ou glisse sur le plateau / utilise ↑ ↓ / ton doigt). le premier à <b>5</b> gagne.`,
      pong_scroller_aria:`Raquette — fais glisser pour jouer`, pong_you:`TOI`, pong_cpu:`MACHINE`, pong_canvas_aria:`Jeu de Pong`, pong_start:`► DÉMARRER`, pong_hint:`glisse la barre ⟵  ·  ↑ ↓  ·  toucher`,
      sec_proj:`trucs_que_j'ai_bâtis`, proj_lead:`cuts from github. from VR on the Meta Quest to a MIDI tool for Rock Band.`,
      proj1_desc:`modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.`, proj2_desc:`MIDI studio that turns Rock Band and Guitar Hero instruments into MIDI controllers for PC.`, proj3_desc:`this portfolio: 3D street with a cat, playable arcade, augmented-reality look and this deconstructed one.`, proj4_desc:`Brazilian Portuguese translation of the game Use Your Words: texts, menus and videos.`, proj5_desc:`3D game made in Unity, with a GDD. direct heritage of the digital games degree.`, proj6_desc:`website for a stage magician: single page with SEO, sitemap and robots, on GitHub Pages.`, proj_all_name:`tout voir sur GitHub →`, proj_all_desc:`a Python tic-tac-toe, a Python calculator and more.`,
      sec_form:`d'où_ça_vient`, edu1_h:`Post-diplôme · Analyse et Développement de Systèmes`, edu1_p:`Anhanguera — axé sur l'architecture et l'ingénierie logicielle.`, edu2_h:`Licence · Jeux Vidéo`, edu2_p:`Cruzeiro do Sul — là où l'état d'esprit "casser et itérer" a commencé.`, edu3_h:`Technique · Informatique`, edu3_p:`FIEC — Git, GitHub et la base de tout.`, edu4_h:`Anglais Intermédiaire`, edu4_p:`UPTIME — certification de langue.`,
      sec_contato:`parle-moi`, contato_lead:`un problème qu'on dit impossible ? c'est mon type préféré.`, c_email:`e-mail`, c_links:`liens`,
      footer_made:`fait main en HTML/CSS/JS · sans framework · `, footer_reset:`réaligner la réalité`,
      meta_title:`GABRIEL ECCLISSI // portfolio déconstruit`, meta_desc:`Portfolio déconstruit de Gabriel Ecclissi — Développeur logiciel Full Stack. Je transforme l'inimaginable en produit en production.`,
      destroy:`DÉTRUIRE`, restore:`RESTAURER`, pong_win:`TU AS GAGNÉ ⟳`, pong_lose:`LA MACHINE A GAGNÉ ⟳`
    },
    de:{
      nav_sobre:`über`, nav_arsenal:`arsenal`, nav_trabalho:`arbeit`, nav_promocoes:`promos`, nav_jogo:`spiel`, nav_repos:`repos`, nav_contato:`kontakt`,
      hero_role:`SOFTWARE-ENTWICKLER`,
      hero_sub:`ich nehme das <em>Unvorstellbare</em> und bringe es in die <em>Produktion</em>. scrolle die Seite &mdash; und sieh zu, wie alles <span class="warp">zerfällt</span>.`,
      scroll_hint:`scrollen & entdecken`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ SPIELE ✳ \u00A0`,
      sec_sobre:`wer_ist_das?`,
      sobre_big:`Ich bin <strong>Gabriel Primiano Moreira Ecclissi</strong>. +5 Jahre, in denen ich Kundenprobleme in <mark>produktionsreife Lösungen</mark> verwandle &mdash; in welcher Sprache das Problem es auch verlangt.`,
      sobre_p:`Ich habe mit <strong>digitalen Spielen</strong> angefangen und die Spiel-Mentalität nie abgelegt: experimentieren, kaputtmachen, iterieren. Heute baue ich von der Datenbank bis zum Pixel &mdash; Back-End, Front-End, IoT, 3D, KI zum Refactoring von Legacy-Code. Autodidakt, schnell und ein bisschen süchtig danach, das zu lösen, was man für unmöglich hält.`,
      trait_1:`Problemlösung`, trait_2:`Autodidakt`, trait_3:`schnelles Lernen`, trait_4:`kommunikativ`, trait_5:`empathisch`, trait_6:`resilient`,
      card_local:`Ort`, card_status:`Status`, card_status_v:`auf Jobsuche`, card_model:`Modell`, card_model_v:`hybrid / remote`, card_langs:`Sprachen`, card_exp:`Erf.`, card_exp_v:`+5 Jahre`, hire_me:`stell mich ein →`,
      sec_stack:`arsenal`, stack_lead:`die Werkzeuge — fahr mit der Maus drüber, sie reagieren. die Zahlen sind Jahre auf der Straße.`, yr5:`5J`, yr2:`2J`, yr1:`1J`, mo6:`6M`,
      sec_traj:`krumme_zeitleiste`, job1_when:`2026 — aktuell`, job_fullstack:`Full-Stack-Entwickler`,
      job1_desc:`Von null: eine Plattform für <strong>elektronisches Informationsmanagement</strong>, um Dokumenten-Workflows zu digitalisieren und zu orchestrieren, Betriebskosten zu senken und Dokumentensicherheit festzunageln. Architektur, APIs und sogar KI zum Refactoring von Legacy. Team aus 3, Scrum-Takt.`,
      job2_desc:`Projekt <strong>Ecosys</strong>: Fernüberwachung von Kits für Zierteiche/-aquarien. Android-App in Flutter, Echtzeit-Dashboards über WebSocket, 3D-Rendering im Browser, CI/CD-Pipeline auf AWS, 2FA + Biometrie und rollenbasierte Zugriffskontrolle (RBAC).`,
      job_software:`Software-Entwickler`, tag_remote:`remote`,
      job3_desc:`Where the <strong>Promo Machine</strong> was born &mdash; a platform for gamified campaigns and landing pages that ran real campaigns in production. I also ran <strong>Tramar</strong>, an IoT MVP to monitor a production line in real time.`,
      sec_promo:`die_promo_maschine`,
      promo_lead:`echte preisgekrönte Kampagnen, die auf der Plattform liefen, die ich mitgebaut habe. Rubbellos, Glückszahl, Quiz, Gewinnspiel &mdash; alles live, in Produktion. <b>zum Rubbeln mit der Maus rüberfahren / tippen.</b>`,
      promo_k1:`aktion`, promo_p1:`Goldbarren + PicPay`, promo_k2:`gewinnspiel`, promo_p2:`1 Mio. R$ · 28 Neuwagen`, promo_k3:`radio`, promo_p3:`Neuwagen`, promo_k4:`super bowl`, promo_p4:`hol dir einen Hut beim Super Bowl`, promo_k5:`schulanfang`, promo_p5:`Schulanfang mit Preisen`, promo_k6:`25 jahre`, promo_p6:`+Party +Preise +Chancen`, promo_k7:`wohlbefinden`, promo_p7:`Liebe, die Geschichte schreibt`, promo_k8:`beauty fair`, promo_p8:`internationale Beauty-Messe`,
      promo_note:`* Marken sind Kampagnen-Kunden. Logos nicht reproduziert — nur der Vibe dessen, was live ging.`,
      sec_pong:`spiel_zone`,
      pong_lead:`ein <strong>echtes PONG</strong>, direkt hier spielbar. dein Schläger ist die <b>Scrollleiste</b> links: <b>zieh sie</b> hoch und runter. (oder zieh auf dem Feld / nutze ↑ ↓ / den Finger). wer zuerst <b>5</b> hat, gewinnt.`,
      pong_scroller_aria:`Schläger — zum Spielen ziehen`, pong_you:`DU`, pong_cpu:`MASCHINE`, pong_canvas_aria:`Pong-Spiel`, pong_start:`► START`, pong_hint:`zieh die Leiste ⟵  ·  ↑ ↓  ·  tippen`,
      sec_proj:`dinge_die_ich_baute`, proj_lead:`cuts from github. from VR on the Meta Quest to a MIDI tool for Rock Band.`,
      proj1_desc:`modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.`, proj2_desc:`MIDI studio that turns Rock Band and Guitar Hero instruments into MIDI controllers for PC.`, proj3_desc:`this portfolio: 3D street with a cat, playable arcade, augmented-reality look and this deconstructed one.`, proj4_desc:`Brazilian Portuguese translation of the game Use Your Words: texts, menus and videos.`, proj5_desc:`3D game made in Unity, with a GDD. direct heritage of the digital games degree.`, proj6_desc:`website for a stage magician: single page with SEO, sitemap and robots, on GitHub Pages.`, proj_all_name:`alles auf GitHub ansehen →`, proj_all_desc:`a Python tic-tac-toe, a Python calculator and more.`,
      sec_form:`woher_es_kommt`, edu1_h:`Aufbaustudium · Systemanalyse und -entwicklung`, edu1_p:`Anhanguera — Fokus auf Softwarearchitektur und -engineering.`, edu2_h:`Bachelor · Digitale Spiele`, edu2_p:`Cruzeiro do Sul — wo die "kaputtmachen und iterieren"-Mentalität begann.`, edu3_h:`Techniker · Informatik`, edu3_p:`FIEC — Git, GitHub und die Basis von allem.`, edu4_h:`Englisch Mittelstufe`, edu4_p:`UPTIME — Sprachzertifikat.`,
      sec_contato:`sprich_mit_mir`, contato_lead:`ein Problem, das angeblich unmöglich ist? genau mein Typ.`, c_email:`e-mail`, c_links:`links`,
      footer_made:`von Hand in HTML/CSS/JS · ohne Framework · `, footer_reset:`Realität neu ausrichten`,
      meta_title:`GABRIEL ECCLISSI // dekonstruiertes Portfolio`, meta_desc:`Dekonstruiertes Portfolio von Gabriel Ecclissi — Full-Stack-Softwareentwickler. Ich verwandle das Unvorstellbare in produktionsreife Produkte.`,
      destroy:`ZERSTÖREN`, restore:`WIEDERHERSTELLEN`, pong_win:`DU HAST GEWONNEN ⟳`, pong_lose:`DIE MASCHINE HAT GEWONNEN ⟳`
    },
    it:{
      nav_sobre:`chi`, nav_arsenal:`arsenal`, nav_trabalho:`lavoro`, nav_promocoes:`promo`, nav_jogo:`gioco`, nav_repos:`repos`, nav_contato:`contatto`,
      hero_role:`SVILUPPATORE SOFTWARE`,
      hero_sub:`prendo l'<em>inimmaginabile</em> e lo porto in <em>produzione</em>. scorri la pagina &mdash; e guarda tutto <span class="warp">sgretolarsi</span>.`,
      scroll_hint:`scorri & scopri`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ GIOCHI ✳ \u00A0`,
      sec_sobre:`chi_è_questo?`,
      sobre_big:`Sono <strong>Gabriel Primiano Moreira Ecclissi</strong>. +5 anni a trasformare il problema del cliente in <mark>soluzione in produzione</mark> &mdash; in qualunque linguaggio il problema richieda.`,
      sobre_p:`Ho iniziato facendo <strong>videogiochi</strong> e non ho mai mollato la mentalità da gioco: sperimentare, rompere, iterare. Oggi costruisco dal database al pixel &mdash; back, front, IoT, 3D, IA per rifattorizzare codice legacy. Autodidatta, veloce e un po' dipendente dal risolvere ciò che dicono impossibile.`,
      trait_1:`problem solving`, trait_2:`autodidatta`, trait_3:`apprendimento rapido`, trait_4:`comunicativo`, trait_5:`empatico`, trait_6:`resiliente`,
      card_local:`luogo`, card_status:`stato`, card_status_v:`in cerca di lavoro`, card_model:`modello`, card_model_v:`ibrido / remoto`, card_langs:`lingue`, card_exp:`esp.`, card_exp_v:`+5 anni`, hire_me:`assumimi →`,
      sec_stack:`arsenal`, stack_lead:`gli strumenti — passa il mouse, reagiscono. i numeri sono anni di strada.`, yr5:`5a`, yr2:`2a`, yr1:`1a`, mo6:`6m`,
      sec_traj:`linea_storta_del_tempo`, job1_when:`2026 — attuale`, job_fullstack:`Sviluppatore Full Stack`,
      job1_desc:`Da zero: una piattaforma di <strong>Gestione Elettronica dell'Informazione</strong> per digitalizzare e orchestrare il flusso (workflow) documentale, tagliare i costi operativi e blindare la sicurezza documentale. Architettura, API e persino IA per rifattorizzare il legacy. Team di 3, ritmo Scrum.`,
      job2_desc:`Progetto <strong>Ecosys</strong>: monitoraggio remoto di kit per laghetti/acquari ornamentali. App Android in Flutter, dashboard in tempo reale via WebSocket, rendering 3D nel browser, pipeline CI/CD su AWS, 2FA + biometria e controllo accessi per ruolo (RBAC).`,
      job_software:`Sviluppatore Software`, tag_remote:`remoto`,
      job3_desc:`Where the <strong>Promo Machine</strong> was born &mdash; a platform for gamified campaigns and landing pages that ran real campaigns in production. I also ran <strong>Tramar</strong>, an IoT MVP to monitor a production line in real time.`,
      sec_promo:`la_macchina_delle_promo`,
      promo_lead:`campagne premiate vere che hanno girato sulla piattaforma che ho aiutato a costruire. gratta e vinci, numero fortunato, quiz, estrazione &mdash; tutto online, in produzione. <b>passa il mouse / tocca per grattare.</b>`,
      promo_k1:`promo`, promo_p1:`lingotti d'oro + PicPay`, promo_k2:`estrazione`, promo_p2:`1 milione di R$ · 28 auto nuove`, promo_k3:`radio`, promo_p3:`auto nuova`, promo_k4:`super bowl`, promo_p4:`prenditi un hut al super bowl`, promo_k5:`rientro a scuola`, promo_p5:`rientro a scuola con premi`, promo_k6:`25 anni`, promo_p6:`+festa +premi +chance`, promo_k7:`benessere`, promo_p7:`amore che fa la storia`, promo_k8:`beauty fair`, promo_p8:`fiera internazionale della bellezza`,
      promo_note:`* i marchi sono clienti delle campagne. loghi non riprodotti — solo la vibe di ciò che è andato online.`,
      sec_pong:`zona_di_gioco`,
      pong_lead:`un <strong>PONG vero</strong>, giocabile proprio qui. la tua racchetta è la <b>barra di scorrimento</b> a sinistra: <b>trascinala</b> su e giù. (oppure trascina sul campo / usa ↑ ↓ / il dito). il primo a <b>5</b> vince.`,
      pong_scroller_aria:`Racchetta — trascina per giocare`, pong_you:`TU`, pong_cpu:`MACCHINA`, pong_canvas_aria:`Gioco di Pong`, pong_start:`► AVVIA`, pong_hint:`trascina la barra ⟵  ·  ↑ ↓  ·  tocca`,
      sec_proj:`cose_che_ho_costruito`, proj_lead:`cuts from github. from VR on the Meta Quest to a MIDI tool for Rock Band.`,
      proj1_desc:`modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.`, proj2_desc:`MIDI studio that turns Rock Band and Guitar Hero instruments into MIDI controllers for PC.`, proj3_desc:`this portfolio: 3D street with a cat, playable arcade, augmented-reality look and this deconstructed one.`, proj4_desc:`Brazilian Portuguese translation of the game Use Your Words: texts, menus and videos.`, proj5_desc:`3D game made in Unity, with a GDD. direct heritage of the digital games degree.`, proj6_desc:`website for a stage magician: single page with SEO, sitemap and robots, on GitHub Pages.`, proj_all_name:`vedi tutto su GitHub →`, proj_all_desc:`a Python tic-tac-toe, a Python calculator and more.`,
      sec_form:`da_dove_viene`, edu1_h:`Post-laurea · Analisi e Sviluppo di Sistemi`, edu1_p:`Anhanguera — focus su architettura e ingegneria del software.`, edu2_h:`Laurea · Videogiochi`, edu2_p:`Cruzeiro do Sul — dove è iniziata la mentalità del "rompere e iterare".`, edu3_h:`Tecnico · Informatica`, edu3_p:`FIEC — Git, GitHub e la base di tutto.`, edu4_h:`Inglese Intermedio`, edu4_p:`UPTIME — certificazione linguistica.`,
      sec_contato:`parlami`, contato_lead:`hai un problema che dicono impossibile? è il mio tipo preferito.`, c_email:`e-mail`, c_links:`link`,
      footer_made:`fatto a mano in HTML/CSS/JS · senza framework · `, footer_reset:`riallinea la realtà`,
      meta_title:`GABRIEL ECCLISSI // portfolio decostruito`, meta_desc:`Portfolio decostruito di Gabriel Ecclissi — Sviluppatore Software Full Stack. Trasformo l'inimmaginabile in prodotto in produzione.`,
      destroy:`DISTRUGGI`, restore:`RIPRISTINA`, pong_win:`HAI VINTO ⟳`, pong_lose:`HA VINTO LA MACCHINA ⟳`
    },
    nl:{
      nav_sobre:`over`, nav_arsenal:`arsenal`, nav_trabalho:`werk`, nav_promocoes:`promos`, nav_jogo:`spel`, nav_repos:`repos`, nav_contato:`contact`,
      hero_role:`SOFTWAREONTWIKKELAAR`,
      hero_sub:`ik neem het <em>onvoorstelbare</em> en zet het in <em>productie</em>. scroll de pagina &mdash; en kijk hoe alles <span class="warp">instort</span>.`,
      scroll_hint:`scroll & ontdek`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ GAMES ✳ \u00A0`,
      sec_sobre:`wie_is_dit?`,
      sobre_big:`Ik ben <strong>Gabriel Primiano Moreira Ecclissi</strong>. +5 jaar klantproblemen omzetten in <mark>productieklare oplossingen</mark> &mdash; in welke taal het probleem ook vraagt.`,
      sobre_p:`Ik begon met <strong>digitale games</strong> en liet de game-mindset nooit los: experimenteren, breken, itereren. Vandaag bouw ik van database tot pixel &mdash; back-end, front-end, IoT, 3D, AI om legacy-code te refactoren. Autodidact, snel, en een beetje verslaafd aan het oplossen van wat men onmogelijk noemt.`,
      trait_1:`probleemoplossing`, trait_2:`autodidact`, trait_3:`snel leren`, trait_4:`communicatief`, trait_5:`empathisch`, trait_6:`veerkrachtig`,
      card_local:`locatie`, card_status:`status`, card_status_v:`op zoek naar werk`, card_model:`model`, card_model_v:`hybride / remote`, card_langs:`talen`, card_exp:`erv.`, card_exp_v:`+5 jaar`, hire_me:`neem me aan →`,
      sec_stack:`arsenal`, stack_lead:`het gereedschap — beweeg de muis, ze reageren. de getallen zijn jaren op de weg.`, yr5:`5j`, yr2:`2j`, yr1:`1j`, mo6:`6m`,
      sec_traj:`kromme_tijdlijn`, job1_when:`2026 — nu`, job_fullstack:`Full-stack-ontwikkelaar`,
      job1_desc:`Vanaf nul: een platform voor <strong>Elektronisch Informatiebeheer</strong> om documentworkflows te digitaliseren en te orkestreren, operationele kosten te verlagen en documentbeveiliging vast te zetten. Architectuur, API's en zelfs AI om legacy te refactoren. Team van 3, Scrum-tempo.`,
      job2_desc:`Project <strong>Ecosys</strong>: monitoring op afstand van kits voor siervijvers/-aquaria. Android-app in Flutter, realtime dashboards via WebSocket, 3D-rendering in de browser, CI/CD-pijplijn op AWS, 2FA + biometrie en rolgebaseerde toegangscontrole (RBAC).`,
      job_software:`Softwareontwikkelaar`, tag_remote:`remote`,
      job3_desc:`Where the <strong>Promo Machine</strong> was born &mdash; a platform for gamified campaigns and landing pages that ran real campaigns in production. I also ran <strong>Tramar</strong>, an IoT MVP to monitor a production line in real time.`,
      sec_promo:`de_promo_machine`,
      promo_lead:`echte bekroonde campagnes die draaiden op het platform dat ik hielp bouwen. kraskaart, geluksnummer, quiz, loterij &mdash; allemaal live, in productie. <b>beweeg de muis / tik om te krassen.</b>`,
      promo_k1:`actie`, promo_p1:`goudstaven + PicPay`, promo_k2:`loterij`, promo_p2:`1 miljoen R$ · 28 nieuwe auto's`, promo_k3:`radio`, promo_p3:`nieuwe auto`, promo_k4:`super bowl`, promo_p4:`pak een hut op de super bowl`, promo_k5:`terug naar school`, promo_p5:`terug naar school met prijzen`, promo_k6:`25 jaar`, promo_p6:`+feest +prijzen +kansen`, promo_k7:`welzijn`, promo_p7:`liefde die geschiedenis schrijft`, promo_k8:`beauty fair`, promo_p8:`internationale beautybeurs`,
      promo_note:`* merken zijn campagneklanten. logo's niet gereproduceerd — alleen de vibe van wat live ging.`,
      sec_pong:`spel_zone`,
      pong_lead:`een <strong>echte PONG</strong>, hier speelbaar. je bat is de <b>scrollbalk</b> links: <b>sleep hem</b> omhoog en omlaag. (of sleep op het bord / gebruik ↑ ↓ / je vinger). eerste bij <b>5</b> wint.`,
      pong_scroller_aria:`Bat — sleep om te spelen`, pong_you:`JIJ`, pong_cpu:`MACHINE`, pong_canvas_aria:`Pong-spel`, pong_start:`► START`, pong_hint:`sleep de balk ⟵  ·  ↑ ↓  ·  tik`,
      sec_proj:`dingen_die_ik_bouwde`, proj_lead:`cuts from github. from VR on the Meta Quest to a MIDI tool for Rock Band.`,
      proj1_desc:`modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.`, proj2_desc:`MIDI studio that turns Rock Band and Guitar Hero instruments into MIDI controllers for PC.`, proj3_desc:`this portfolio: 3D street with a cat, playable arcade, augmented-reality look and this deconstructed one.`, proj4_desc:`Brazilian Portuguese translation of the game Use Your Words: texts, menus and videos.`, proj5_desc:`3D game made in Unity, with a GDD. direct heritage of the digital games degree.`, proj6_desc:`website for a stage magician: single page with SEO, sitemap and robots, on GitHub Pages.`, proj_all_name:`bekijk alles op GitHub →`, proj_all_desc:`a Python tic-tac-toe, a Python calculator and more.`,
      sec_form:`waar_het_vandaan_komt`, edu1_h:`Postdoctoraal · Systeemanalyse en -ontwikkeling`, edu1_p:`Anhanguera — focus op softwarearchitectuur en -engineering.`, edu2_h:`Bachelor · Digitale Games`, edu2_p:`Cruzeiro do Sul — waar de "breken en itereren"-mindset begon.`, edu3_h:`Technicus · Informatica`, edu3_p:`FIEC — Git, GitHub en de basis van alles.`, edu4_h:`Engels Gevorderd`, edu4_p:`UPTIME — taalcertificaat.`,
      sec_contato:`praat_met_me`, contato_lead:`een probleem dat volgens hen onmogelijk is? dat is mijn favoriete soort.`, c_email:`e-mail`, c_links:`links`,
      footer_made:`met de hand gemaakt in HTML/CSS/JS · zonder framework · `, footer_reset:`realiteit opnieuw uitlijnen`,
      meta_title:`GABRIEL ECCLISSI // gedeconstrueerd portfolio`, meta_desc:`Gedeconstrueerd portfolio van Gabriel Ecclissi — Full-stack softwareontwikkelaar. Ik verander het onvoorstelbare in productieklare producten.`,
      destroy:`VERNIETIG`, restore:`HERSTEL`, pong_win:`JIJ WON ⟳`, pong_lose:`DE MACHINE WON ⟳`
    },
    ru:{
      nav_sobre:`обо мне`, nav_arsenal:`арсенал`, nav_trabalho:`работа`, nav_promocoes:`промо`, nav_jogo:`игра`, nav_repos:`репо`, nav_contato:`контакт`,
      hero_role:`РАЗРАБОТЧИК ПО`,
      hero_sub:`беру <em>невообразимое</em> и вывожу в <em>продакшн</em>. прокрути страницу &mdash; и смотри, как всё <span class="warp">рушится</span>.`,
      scroll_hint:`прокрути и открой`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ ИГРЫ ✳ \u00A0`,
      sec_sobre:`кто_это?`,
      sobre_big:`Я <strong>Gabriel Primiano Moreira Ecclissi</strong>. +5 лет превращаю проблему клиента в <mark>решение в продакшене</mark> &mdash; на любом языке, которого требует задача.`,
      sobre_p:`Начинал с <strong>цифровых игр</strong> и так и не бросил игровое мышление: экспериментировать, ломать, итерировать. Сегодня строю от базы данных до пикселя &mdash; бэкенд, фронтенд, IoT, 3D, ИИ для рефакторинга легаси. Самоучка, быстрый и немного зависимый от решения того, что называют невозможным.`,
      trait_1:`решение задач`, trait_2:`самоучка`, trait_3:`быстрое обучение`, trait_4:`коммуникабельный`, trait_5:`эмпатичный`, trait_6:`стрессоустойчивый`,
      card_local:`место`, card_status:`статус`, card_status_v:`в поиске работы`, card_model:`формат`, card_model_v:`гибрид / удалёнка`, card_langs:`языки`, card_exp:`опыт`, card_exp_v:`+5 лет`, hire_me:`нанять меня →`,
      sec_stack:`арсенал`, stack_lead:`инструменты — наведи мышь, они реагируют. цифры — это годы за плечами.`, yr5:`5л`, yr2:`2г`, yr1:`1г`, mo6:`6мес`,
      sec_traj:`кривая_линия_времени`, job1_when:`2026 — сейчас`, job_fullstack:`Full Stack разработчик`,
      job1_desc:`С нуля: платформа <strong>электронного управления информацией</strong> для оцифровки и оркестрации документооборота, снижения операционных затрат и укрепления документальной безопасности. Архитектура, API и даже ИИ для рефакторинга легаси. Команда из 3, ритм Scrum.`,
      job2_desc:`Проект <strong>Ecosys</strong>: удалённый мониторинг наборов для декоративных прудов/аквариумов. Android-приложение на Flutter, дашборды в реальном времени через WebSocket, 3D-рендеринг в браузере, CI/CD-пайплайн на AWS, 2FA + биометрия и ролевой контроль доступа (RBAC).`,
      job_software:`Разработчик ПО`, tag_remote:`удалённо`,
      job3_desc:`Where the <strong>Promo Machine</strong> was born &mdash; a platform for gamified campaigns and landing pages that ran real campaigns in production. I also ran <strong>Tramar</strong>, an IoT MVP to monitor a production line in real time.`,
      sec_promo:`промо_машина`,
      promo_lead:`настоящие премированные кампании, работавшие на платформе, которую я помогал строить. скретч-карта, счастливый номер, квиз, розыгрыш &mdash; всё в эфире, в продакшене. <b>наведи мышь / коснись, чтобы стереть.</b>`,
      promo_k1:`промо`, promo_p1:`золотые слитки + PicPay`, promo_k2:`розыгрыш`, promo_p2:`1 млн R$ · 28 новых авто`, promo_k3:`радио`, promo_p3:`новый автомобиль`, promo_k4:`супербоул`, promo_p4:`закажи hut на супербоуле`, promo_k5:`снова в школу`, promo_p5:`снова в школу с призами`, promo_k6:`25 лет`, promo_p6:`+праздник +призы +шансы`, promo_k7:`благополучие`, promo_p7:`любовь, что творит историю`, promo_k8:`beauty fair`, promo_p8:`международная выставка красоты`,
      promo_note:`* бренды — клиенты кампаний. логотипы не воспроизведены — только вайб того, что вышло в эфир.`,
      sec_pong:`игровая_зона`,
      pong_lead:`<strong>настоящий PONG</strong>, играбельный прямо здесь. твоя ракетка — <b>полоса прокрутки</b> слева: <b>тяни её</b> вверх и вниз. (или тяни по полю / жми ↑ ↓ / пальцем). первый до <b>5</b> побеждает.`,
      pong_scroller_aria:`Ракетка — тяни, чтобы играть`, pong_you:`ТЫ`, pong_cpu:`МАШИНА`, pong_canvas_aria:`Игра Понг`, pong_start:`► СТАРТ`, pong_hint:`тяни полосу ⟵  ·  ↑ ↓  ·  касание`,
      sec_proj:`что_я_построил`, proj_lead:`cuts from github. from VR on the Meta Quest to a MIDI tool for Rock Band.`,
      proj1_desc:`modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.`, proj2_desc:`MIDI studio that turns Rock Band and Guitar Hero instruments into MIDI controllers for PC.`, proj3_desc:`this portfolio: 3D street with a cat, playable arcade, augmented-reality look and this deconstructed one.`, proj4_desc:`Brazilian Portuguese translation of the game Use Your Words: texts, menus and videos.`, proj5_desc:`3D game made in Unity, with a GDD. direct heritage of the digital games degree.`, proj6_desc:`website for a stage magician: single page with SEO, sitemap and robots, on GitHub Pages.`, proj_all_name:`смотреть всё на GitHub →`, proj_all_desc:`a Python tic-tac-toe, a Python calculator and more.`,
      sec_form:`откуда_это`, edu1_h:`Магистратура · Анализ и разработка систем`, edu1_p:`Anhanguera — фокус на архитектуре и инженерии ПО.`, edu2_h:`Бакалавр · Цифровые игры`, edu2_p:`Cruzeiro do Sul — где началось мышление «ломай и итерируй».`, edu3_h:`Техникум · Информатика`, edu3_p:`FIEC — Git, GitHub и основа всего.`, edu4_h:`Английский, средний уровень`, edu4_p:`UPTIME — языковой сертификат.`,
      sec_contato:`напиши_мне`, contato_lead:`есть задача, которую называют невозможной? это мой любимый тип.`, c_email:`почта`, c_links:`ссылки`,
      footer_made:`сделано вручную на HTML/CSS/JS · без фреймворка · `, footer_reset:`перевыровнять реальность`,
      meta_title:`GABRIEL ECCLISSI // деконструированное портфолио`, meta_desc:`Деконструированное портфолио Gabriel Ecclissi — Full Stack разработчик ПО. Превращаю невообразимое в продукт в продакшене.`,
      destroy:`РАЗРУШИТЬ`, restore:`ВОССТАНОВИТЬ`, pong_win:`ТЫ ПОБЕДИЛ ⟳`, pong_lose:`МАШИНА ПОБЕДИЛА ⟳`
    },
    ja:{
      nav_sobre:`概要`, nav_arsenal:`武器`, nav_trabalho:`仕事`, nav_promocoes:`プロモ`, nav_jogo:`ゲーム`, nav_repos:`リポジトリ`, nav_contato:`連絡`,
      hero_role:`ソフトウェア開発者`,
      hero_sub:`<em>想像を超えるもの</em>を<em>本番環境</em>に届ける。ページをスクロールして &mdash; すべてが<span class="warp">崩れる</span>のを見て。`,
      scroll_hint:`スクロールして発見`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ ゲーム ✳ \u00A0`,
      sec_sobre:`これは_誰?`,
      sobre_big:`<strong>Gabriel Primiano Moreira Ecclissi</strong>です。5年以上、クライアントの課題を<mark>本番で動く解決策</mark>に変えてきました &mdash; 課題が求めるどんな言語でも。`,
      sobre_p:`<strong>デジタルゲーム</strong>制作から始め、ゲーム的な発想を手放したことはありません：試す、壊す、反復する。今はデータベースからピクセルまで作ります &mdash; バックエンド、フロントエンド、IoT、3D、レガシーコードをリファクタするAI。独学で、速く、不可能と言われることを解くのが少し中毒です。`,
      trait_1:`問題解決`, trait_2:`独学`, trait_3:`高速な学習`, trait_4:`コミュニケーション上手`, trait_5:`共感力`, trait_6:`折れない`,
      card_local:`場所`, card_status:`ステータス`, card_status_v:`求職中`, card_model:`形態`, card_model_v:`ハイブリッド / リモート`, card_langs:`言語`, card_exp:`経験`, card_exp_v:`5年以上`, hire_me:`採用する →`,
      sec_stack:`武器`, stack_lead:`道具たち — ホバーすると反応する。数字は現場での年数。`, yr5:`5年`, yr2:`2年`, yr1:`1年`, mo6:`6ヶ月`,
      sec_traj:`歪んだ_年表`, job1_when:`2026 — 現在`, job_fullstack:`フルスタック開発者`,
      job1_desc:`ゼロから：文書ワークフローをデジタル化し統括する<strong>電子情報管理</strong>プラットフォーム。運用コストを削減し、文書セキュリティを固める。アーキテクチャ、API、そしてレガシーをリファクタするAIまで。3人チーム、Scrumのペース。`,
      job2_desc:`<strong>Ecosys</strong>プロジェクト：観賞用の池・水槽キットのリモート監視。FlutterのAndroidアプリ、WebSocketによるリアルタイムダッシュボード、ブラウザでの3Dレンダリング、AWS上のCI/CDパイプライン、2FA＋生体認証、ロールベースのアクセス制御（RBAC）。`,
      job_software:`ソフトウェア開発者`, tag_remote:`リモート`,
      job3_desc:`Where the <strong>Promo Machine</strong> was born &mdash; a platform for gamified campaigns and landing pages that ran real campaigns in production. I also ran <strong>Tramar</strong>, an IoT MVP to monitor a production line in real time.`,
      sec_promo:`プロモ_マシン`,
      promo_lead:`私が構築を手伝ったプラットフォームで実際に走った受賞キャンペーンの数々。スクラッチ、ラッキーナンバー、クイズ、抽選 &mdash; すべて本番で稼働。<b>ホバー／タップで削る。</b>`,
      promo_k1:`プロモ`, promo_p1:`金の延べ棒 + PicPay`, promo_k2:`抽選`, promo_p2:`100万R$ · 新車28台`, promo_k3:`ラジオ`, promo_p3:`新車`, promo_k4:`スーパーボウル`, promo_p4:`スーパーボウルでhutを`, promo_k5:`新学期`, promo_p5:`賞品付き新学期`, promo_k6:`25周年`, promo_p6:`＋祭り ＋賞品 ＋チャンス`, promo_k7:`ウェルビーイング`, promo_p7:`歴史をつくる愛`, promo_k8:`beauty fair`, promo_p8:`国際ビューティー見本市`,
      promo_note:`※ ブランドはキャンペーンのクライアント。ロゴは再現せず — 放映された雰囲気だけ。`,
      sec_pong:`ゲーム_ゾーン`,
      pong_lead:`ここで遊べる<strong>本物のPONG</strong>。あなたのパドルは左の<b>スクロールバー</b>：<b>上下にドラッグ</b>。（ボード上をドラッグ／↑ ↓／指でもOK）。先に<b>5</b>点で勝ち。`,
      pong_scroller_aria:`パドル — ドラッグして遊ぶ`, pong_you:`あなた`, pong_cpu:`マシン`, pong_canvas_aria:`ポンのゲーム`, pong_start:`► スタート`, pong_hint:`バーをドラッグ ⟵  ·  ↑ ↓  ·  タッチ`,
      sec_proj:`作った_もの`, proj_lead:`cuts from github. from VR on the Meta Quest to a MIDI tool for Rock Band.`,
      proj1_desc:`modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.`, proj2_desc:`MIDI studio that turns Rock Band and Guitar Hero instruments into MIDI controllers for PC.`, proj3_desc:`this portfolio: 3D street with a cat, playable arcade, augmented-reality look and this deconstructed one.`, proj4_desc:`Brazilian Portuguese translation of the game Use Your Words: texts, menus and videos.`, proj5_desc:`3D game made in Unity, with a GDD. direct heritage of the digital games degree.`, proj6_desc:`website for a stage magician: single page with SEO, sitemap and robots, on GitHub Pages.`, proj_all_name:`GitHubですべて見る →`, proj_all_desc:`a Python tic-tac-toe, a Python calculator and more.`,
      sec_form:`どこから_来たか`, edu1_h:`大学院 · システム分析・開発`, edu1_p:`Anhanguera — ソフトウェアアーキテクチャと工学に注力。`, edu2_h:`学士 · デジタルゲーム`, edu2_p:`Cruzeiro do Sul —「壊して反復する」発想が始まった場所。`, edu3_h:`専門 · 情報技術`, edu3_p:`FIEC — Git、GitHub、そしてすべての基礎。`, edu4_h:`英語 中級`, edu4_p:`UPTIME — 語学認定。`,
      sec_contato:`話しかけて`, contato_lead:`不可能と言われる課題は？それが一番好きなタイプ。`, c_email:`メール`, c_links:`リンク`,
      footer_made:`HTML/CSS/JSで手作り · フレームワークなし · `, footer_reset:`現実を再調整`,
      meta_title:`GABRIEL ECCLISSI // 脱構築ポートフォリオ`, meta_desc:`Gabriel Ecclissiの脱構築ポートフォリオ — フルスタックのソフトウェア開発者。想像を超えるものを本番の製品に変えます。`,
      destroy:`破壊`, restore:`復元`, pong_win:`あなたの勝ち ⟳`, pong_lose:`マシンの勝ち ⟳`
    },
    zh:{
      nav_sobre:`关于`, nav_arsenal:`武器库`, nav_trabalho:`工作`, nav_promocoes:`促销`, nav_jogo:`游戏`, nav_repos:`仓库`, nav_contato:`联系`,
      hero_role:`软件开发者`,
      hero_sub:`我把<em>无法想象的</em>东西送进<em>生产环境</em>。滚动页面 &mdash; 看着一切<span class="warp">崩塌</span>。`,
      scroll_hint:`滚动并发现`,
      marquee:`FULL STACK ✳ NODEJS ✳ C# ✳ REACT ✳ GOLANG ✳ NEXTJS ✳ PYTHON ✳ DOCKER ✳ AWS ✳ POSTGRES ✳ IOT ✳ 3D ✳ 游戏 ✳ \u00A0`,
      sec_sobre:`这是_谁?`,
      sobre_big:`我是 <strong>Gabriel Primiano Moreira Ecclissi</strong>。5 年以上把客户的问题变成<mark>生产环境中的解决方案</mark> &mdash; 用问题所需的任何语言。`,
      sobre_p:`我从做<strong>数字游戏</strong>起步，从未丢掉游戏思维：尝试、打破、迭代。如今我从数据库做到像素 &mdash; 后端、前端、IoT、3D，用 AI 重构遗留代码。自学、快速，并且有点沉迷于解决别人口中不可能的事。`,
      trait_1:`解决问题`, trait_2:`自学`, trait_3:`快速学习`, trait_4:`善于沟通`, trait_5:`有同理心`, trait_6:`有韧性`,
      card_local:`位置`, card_status:`状态`, card_status_v:`正在找工作`, card_model:`模式`, card_model_v:`混合 / 远程`, card_langs:`语言`, card_exp:`经验`, card_exp_v:`5 年以上`, hire_me:`雇用我 →`,
      sec_stack:`武器库`, stack_lead:`这些工具 — 悬停会有反应。数字是从业年数。`, yr5:`5年`, yr2:`2年`, yr1:`1年`, mo6:`6个月`,
      sec_traj:`扭曲的_时间线`, job1_when:`2026 — 至今`, job_fullstack:`全栈开发者`,
      job1_desc:`从零开始：一个<strong>电子信息管理</strong>平台，用于数字化并编排文档工作流、削减运营成本、锁定文档安全。架构、API，甚至用 AI 重构遗留系统。3 人团队，Scrum 节奏。`,
      job2_desc:`<strong>Ecosys</strong> 项目：远程监控观赏池/鱼缸套件。Flutter 的 Android 应用、通过 WebSocket 的实时仪表盘、浏览器中的 3D 渲染、AWS 上的 CI/CD 流水线、2FA + 生物识别以及基于角色的访问控制（RBAC）。`,
      job_software:`软件开发者`, tag_remote:`远程`,
      job3_desc:`Where the <strong>Promo Machine</strong> was born &mdash; a platform for gamified campaigns and landing pages that ran real campaigns in production. I also ran <strong>Tramar</strong>, an IoT MVP to monitor a production line in real time.`,
      sec_promo:`促销_机器`,
      promo_lead:`在我参与搭建的平台上真实上线的获奖活动。刮刮卡、幸运号码、问答、抽奖 &mdash; 全部在线、在生产环境运行。<b>悬停 / 触摸来刮开。</b>`,
      promo_k1:`促销`, promo_p1:`金条 + PicPay`, promo_k2:`抽奖`, promo_p2:`100 万雷亚尔 · 28 辆新车`, promo_k3:`电台`, promo_p3:`全新汽车`, promo_k4:`超级碗`, promo_p4:`在超级碗来个 hut`, promo_k5:`返校季`, promo_p5:`有奖返校季`, promo_k6:`25 周年`, promo_p6:`+派对 +奖品 +机会`, promo_k7:`健康生活`, promo_p7:`创造历史的爱`, promo_k8:`beauty fair`, promo_p8:`国际美妆展`,
      promo_note:`* 品牌为活动客户。未复制其标志 —— 只还原上线时的氛围。`,
      sec_pong:`游戏_区`,
      pong_lead:`一个可以在这里玩的<strong>真正的 PONG</strong>。你的球拍就是左侧的<b>滚动条</b>：<b>上下拖动它</b>。（也可在球场上拖动 / 用 ↑ ↓ / 手指）。先得 <b>5</b> 分者胜。`,
      pong_scroller_aria:`球拍 — 拖动来玩`, pong_you:`你`, pong_cpu:`机器`, pong_canvas_aria:`Pong 游戏`, pong_start:`► 开始`, pong_hint:`拖动滚动条 ⟵  ·  ↑ ↓  ·  触摸`,
      sec_proj:`我_造的东西`, proj_lead:`cuts from github. from VR on the Meta Quest to a MIDI tool for Rock Band.`,
      proj1_desc:`modern Minecraft Java Edition in standalone VR on the Meta Quest, a community project built on QuestCraft, Pojlib and Vivecraft.`, proj2_desc:`MIDI studio that turns Rock Band and Guitar Hero instruments into MIDI controllers for PC.`, proj3_desc:`this portfolio: 3D street with a cat, playable arcade, augmented-reality look and this deconstructed one.`, proj4_desc:`Brazilian Portuguese translation of the game Use Your Words: texts, menus and videos.`, proj5_desc:`3D game made in Unity, with a GDD. direct heritage of the digital games degree.`, proj6_desc:`website for a stage magician: single page with SEO, sitemap and robots, on GitHub Pages.`, proj_all_name:`在 GitHub 上看全部 →`, proj_all_desc:`a Python tic-tac-toe, a Python calculator and more.`,
      sec_form:`从哪里_来`, edu1_h:`研究生 · 系统分析与开发`, edu1_p:`Anhanguera —— 专注于软件架构与工程。`, edu2_h:`本科 · 数字游戏`, edu2_p:`Cruzeiro do Sul —— “打破并迭代”思维开始的地方。`, edu3_h:`中专 · 信息技术`, edu3_p:`FIEC —— Git、GitHub 以及一切的基础。`, edu4_h:`英语 中级`, edu4_p:`UPTIME —— 语言认证。`,
      sec_contato:`找我聊`, contato_lead:`有个被说成不可能的难题？那是我最爱的类型。`, c_email:`邮箱`, c_links:`链接`,
      footer_made:`用 HTML/CSS/JS 手工打造 · 无框架 · `, footer_reset:`重新校准现实`,
      meta_title:`GABRIEL ECCLISSI // 解构作品集`, meta_desc:`Gabriel Ecclissi 的解构作品集 —— 全栈软件开发者。我把无法想象的东西变成生产环境中的产品。`,
      destroy:`摧毁`, restore:`恢复`, pong_win:`你赢了 ⟳`, pong_lose:`机器赢了 ⟳`
    }
  };
  let LANG = "pt";
  const dynamicRefreshers = [];
  const t = (k) => (I18N[LANG] && I18N[LANG][k] != null) ? I18N[LANG][k] : (I18N.pt[k] != null ? I18N.pt[k] : k);
  function applyLang(lang) {
    if (!SUPPORTED.includes(lang)) lang = "pt";
    LANG = lang;
    const dict = I18N[lang] || I18N.pt;
    document.documentElement.setAttribute("lang", BCP47[lang] || lang);
    $$("[data-i18n]").forEach(el => {
      const v = dict[el.dataset.i18n];
      if (v == null) return;
      if (el.hasAttribute("data-i18n-html")) el.innerHTML = v;
      else { el.textContent = v; if (el.hasAttribute("data-scramble")) el.dataset.scramble = v; el._scrambling = false; }
    });
    $$("[data-i18n-aria-label]").forEach(el => {
      const v = dict[el.getAttribute("data-i18n-aria-label")];
      if (v != null) el.setAttribute("aria-label", v);
    });
    document.title = t("meta_title");
    const md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", t("meta_desc"));
    const ot = document.querySelector('meta[property="og:title"]'); if (ot) ot.setAttribute("content", t("meta_title"));
    const od = document.querySelector('meta[property="og:description"]'); if (od) od.setAttribute("content", t("meta_desc"));
    dynamicRefreshers.forEach(fn => { try { fn(); } catch (e) {} });
    const sel = document.querySelector("#langSelect"); if (sel && sel.value !== lang) sel.value = lang;
    try { localStorage.setItem("lang", lang); } catch (e) {}
  }
  function detectLang() {
    let saved = null; try { saved = localStorage.getItem("lang"); } catch (e) {}
    if (saved && SUPPORTED.includes(saved)) return saved;
    const navs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "pt"];
    for (const l of navs) { const code = String(l).toLowerCase().split("-")[0]; if (SUPPORTED.includes(code)) return code; }
    return "pt";
  }

  /* ---------- year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- random rotation vars (skills/jobs) ---------- */
  $$(".skill, .job, .edu").forEach(el => el.style.setProperty("--r", Math.random().toFixed(3)));

  /* =========================================================
     CUSTOM CURSOR
     ========================================================= */
  const cursor = $(".cursor"), dot = $(".cursor-dot");
  if (cursor && !matchMedia("(hover:none)").matches) {
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener("mousemove", e => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate(${tx}px,${ty}px) translate(-50%,-50%)`;
    });
    (function trail() {
      cx = lerp(cx, tx, 0.2); cy = lerp(cy, ty, 0.2);
      cursor.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(trail);
    })();
    const hov = "a,button,.skill,.proj,.promo-card,.job,.pong-scroller,.pong-handle,#pongCanvas,input,.traits li,select,.lang-select";
    document.addEventListener("mouseover", e => {
      if (e.target.closest(hov)) { cursor.classList.add("hovering"); if (e.target.closest("button,a")) cursor.classList.add("rot"); }
    });
    document.addEventListener("mouseout", e => {
      if (e.target.closest(hov)) { cursor.classList.remove("hovering", "rot"); }
    });
  }

  /* =========================================================
     SCROLL → HUE + DEFORM + HUD
     ========================================================= */
  const hudFill = $(".hud-fill"), hudPct = $(".hud-pct");
  let ticking = false;
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
    // hue travels the whole wheel as you descend
    const hue = Math.round(120 + p * 320) % 360;
    document.documentElement.style.setProperty("--hue", hue);
    // deform pulses with local scroll velocity + depth
    const deform = reduceMotion ? 0 : clamp(0.15 + p * 0.85, 0, 1);
    if (!document.body.classList.contains("destroyed"))
      document.documentElement.style.setProperty("--deform", deform.toFixed(3));
    hudFill.style.width = (p * 100) + "%";
    hudPct.textContent = Math.round((document.body.classList.contains("destroyed") ? 1 : deform) * 100) + "%";
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- floaty parallax ---------- */
  const floaties = $$(".floaty");
  if (floaties.length && !reduceMotion) {
    addEventListener("scroll", () => {
      floaties.forEach(f => {
        const sp = parseFloat(f.dataset.speed || 1);
        f.style.transform = `translateY(${scrollY * sp * 0.06}px) rotate(${scrollY * sp * 0.02}deg)`;
      });
    }, { passive: true });
  }

  /* =========================================================
     TEXT SCRAMBLE
     ========================================================= */
  const GLYPHS = "▚▞█▓▒░<>/\\{}[]#*+=—01xÆØ§¥";
  function scramble(el) {
    if (reduceMotion || el._scrambling) return;
    const target = el.dataset.scramble || el.textContent;
    const len = target.length;
    el._scrambling = true;
    let frame = 0;
    const dur = 16 + len * 1.4;
    const tick = () => {
      let out = "";
      for (let i = 0; i < len; i++) {
        if (i < (frame / dur) * len) out += target[i];
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (frame++ < dur) requestAnimationFrame(tick);
      else { el.textContent = target; el._scrambling = false; }
    };
    tick();
  }
  $$("[data-scramble]").forEach(el => {
    if (!el.dataset.scramble) el.dataset.scramble = el.textContent.trim();
    el.addEventListener("mouseenter", () => scramble(el));
  });

  /* =========================================================
     REVEAL ON SCROLL + auto-scramble titles
     ========================================================= */
  $$(".section, .job, .skill, .proj, .edu, .promo-card, .hero-meta").forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        const t = e.target.querySelector?.("[data-scramble]");
        if (t && e.target.classList.contains("section")) scramble(t);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(el => io.observe(el));

  /* ---------- hero glitch pulses ---------- */
  const heroGlitch = $(".hero-title.glitch, .line-b");
  const glitchEls = $$(".glitch");
  if (!reduceMotion) setInterval(() => {
    const g = glitchEls[(Math.random() * glitchEls.length) | 0];
    if (g) { g.classList.add("go"); setTimeout(() => g.classList.remove("go"), 320); }
  }, 2600);

  /* =========================================================
     DESTRUIR MODE
     ========================================================= */
  const destroyBtn = $("#destroyBtn"), resetBtn = $("#resetDeform");
  function setDestroyed(on) {
    document.body.classList.toggle("destroyed", on);
    destroyBtn.setAttribute("aria-pressed", String(on));
    const span = destroyBtn.querySelector("span");
    span.textContent = on ? t("restore") : t("destroy");
    span.dataset.scramble = span.textContent;
    if (on) glitchEls.forEach(g => { g.classList.add("go"); setTimeout(() => g.classList.remove("go"), 400); });
    onScroll();
  }
  dynamicRefreshers.push(() => {
    const span = destroyBtn.querySelector("span");
    const on = document.body.classList.contains("destroyed");
    span.textContent = on ? t("restore") : t("destroy");
    span.dataset.scramble = span.textContent;
  });
  destroyBtn.addEventListener("click", () => setDestroyed(!document.body.classList.contains("destroyed")));
  resetBtn?.addEventListener("click", () => { setDestroyed(false); scrollTo({ top: 0, behavior: "smooth" }); });

  /* =========================================================
     PROMOÇÕES — scratch to reveal
     ========================================================= */
  $$(".promo-card").forEach(card => {
    const scratch = $(".promo-scratch", card);
    let hits = 0;
    const reveal = () => card.classList.add("revealed");
    const touch = () => { if (++hits > 3) reveal(); };
    scratch.addEventListener("mousemove", touch);
    scratch.addEventListener("pointerdown", touch);
    scratch.addEventListener("touchmove", (e) => { e.preventDefault(); touch(); }, { passive: false });
    card.addEventListener("click", reveal);
  });

  /* =========================================================
     PONG — jogável, controlado pela "barra de rolagem"
     ========================================================= */
  const canvas = $("#pongCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;

    const PADDLE_W = 14, PADDLE_H = 92, BALL_R = 9, WIN = 5;
    const player = { x: 24, y: H / 2 - PADDLE_H / 2 };
    const cpu    = { x: W - 24 - PADDLE_W, y: H / 2 - PADDLE_H / 2 };
    const ball   = { x: W / 2, y: H / 2, vx: 0, vy: 0, speed: 6 };
    let scoreYou = 0, scoreCpu = 0;
    let running = false, over = false, pongYouWon = false;
    let targetNorm = 0.5; // 0..1 desired paddle center position

    const scroller = $("#pongScroller"), handle = $("#pongHandle");
    const overlay = $("#pongOverlay"), startBtn = $("#pongStart"), startTxt = startBtn;
    const elYou = $("#scoreYou"), elCpu = $("#scoreCpu");

    const accent = () => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#3fd07f";
    const accent2 = () => getComputedStyle(document.documentElement).getPropertyValue("--accent-2").trim() || "#d03f90";

    /* --- map normalized position (0..1) to paddle + move the handle --- */
    function applyNorm(n, moveHandle = true) {
      targetNorm = clamp(n, 0, 1);
      if (moveHandle) {
        const trackH = scroller.clientHeight;
        const hH = handle.offsetHeight;
        handle.style.top = (targetNorm * (trackH - hH)) + "px";
      }
      scroller.setAttribute("aria-valuenow", Math.round(targetNorm * 100));
    }

    /* --- drag the scrollbar handle --- */
    let dragging = false;
    function handleFromClientY(clientY) {
      const r = scroller.getBoundingClientRect();
      const hH = handle.offsetHeight;
      const rel = clamp(clientY - r.top - hH / 2, 0, r.height - hH);
      applyNorm(rel / (r.height - hH), true);
    }
    scroller.addEventListener("pointerdown", e => { dragging = true; scroller.setPointerCapture(e.pointerId); handleFromClientY(e.clientY); });
    scroller.addEventListener("pointermove", e => { if (dragging) handleFromClientY(e.clientY); });
    scroller.addEventListener("pointerup",   () => dragging = false);
    scroller.addEventListener("pointercancel", () => dragging = false);
    scroller.addEventListener("keydown", e => {
      if (e.key === "ArrowUp")   { applyNorm(targetNorm - 0.06); e.preventDefault(); }
      if (e.key === "ArrowDown") { applyNorm(targetNorm + 0.06); e.preventDefault(); }
    });

    /* --- drag directly on the board too --- */
    let boardDrag = false;
    function boardFromClientY(clientY) {
      const r = canvas.getBoundingClientRect();
      const y = (clientY - r.top) / r.height; // 0..1 within canvas
      applyNorm(y, true);
    }
    canvas.addEventListener("pointerdown", e => { boardDrag = true; canvas.setPointerCapture(e.pointerId); boardFromClientY(e.clientY); });
    canvas.addEventListener("pointermove", e => { if (boardDrag) boardFromClientY(e.clientY); });
    canvas.addEventListener("pointerup",   () => boardDrag = false);
    canvas.addEventListener("pointercancel", () => boardDrag = false);

    /* --- keyboard anywhere while playing --- */
    addEventListener("keydown", e => {
      if (!running) return;
      if (e.key === "ArrowUp")   { applyNorm(targetNorm - 0.05); e.preventDefault(); }
      if (e.key === "ArrowDown") { applyNorm(targetNorm + 0.05); e.preventDefault(); }
    });

    function resetBall(dir) {
      ball.x = W / 2; ball.y = H / 2; ball.speed = 6;
      const angle = (Math.random() * 0.6 - 0.3); // -0.3..0.3 rad
      ball.vx = dir * ball.speed * Math.cos(angle);
      ball.vy = ball.speed * Math.sin(angle);
    }

    function startGame() {
      scoreYou = 0; scoreCpu = 0; over = false;
      elYou.textContent = "0"; elCpu.textContent = "0";
      applyNorm(0.5);
      resetBall(Math.random() < 0.5 ? -1 : 1);
      overlay.classList.add("hidden");
      running = true;
    }
    startBtn.addEventListener("click", startGame);

    function endGame(youWon) {
      running = false; over = true; pongYouWon = youWon;
      startTxt.textContent = t(youWon ? "pong_win" : "pong_lose");
      startTxt.dataset.scramble = startTxt.textContent;
      overlay.classList.remove("hidden");
    }
    dynamicRefreshers.push(() => {
      startTxt.textContent = over ? t(pongYouWon ? "pong_win" : "pong_lose") : t("pong_start");
      startTxt.dataset.scramble = startTxt.textContent;
    });

    function update() {
      // player paddle follows target (snappy)
      const targetY = targetNorm * (H - PADDLE_H);
      player.y = lerp(player.y, targetY, 0.35);

      // cpu AI — tracks ball with capped speed + slight error → beatable
      const cpuCenter = cpu.y + PADDLE_H / 2;
      const aim = ball.y + (Math.sin(ball.x / 90) * 14);
      const cpuSpeed = 5.4;
      if (cpuCenter < aim - 8) cpu.y += cpuSpeed;
      else if (cpuCenter > aim + 8) cpu.y -= cpuSpeed;
      cpu.y = clamp(cpu.y, 0, H - PADDLE_H);

      // ball
      ball.x += ball.vx; ball.y += ball.vy;

      // top/bottom
      if (ball.y - BALL_R < 0)      { ball.y = BALL_R; ball.vy *= -1; }
      if (ball.y + BALL_R > H)      { ball.y = H - BALL_R; ball.vy *= -1; }

      // player paddle collision
      if (ball.x - BALL_R < player.x + PADDLE_W &&
          ball.x - BALL_R > player.x &&
          ball.y > player.y && ball.y < player.y + PADDLE_H && ball.vx < 0) {
        bounce(player);
      }
      // cpu paddle collision
      if (ball.x + BALL_R > cpu.x &&
          ball.x + BALL_R < cpu.x + PADDLE_W &&
          ball.y > cpu.y && ball.y < cpu.y + PADDLE_H && ball.vx > 0) {
        bounce(cpu);
      }

      // scoring
      if (ball.x < -20) { scoreCpu++; elCpu.textContent = scoreCpu; score(1); }
      if (ball.x > W + 20) { scoreYou++; elYou.textContent = scoreYou; score(-1); }
    }

    function bounce(pad) {
      const rel = (ball.y - (pad.y + PADDLE_H / 2)) / (PADDLE_H / 2); // -1..1
      const angle = rel * (Math.PI / 3.2); // up to ~56°
      ball.speed = Math.min(ball.speed + 0.5, 15);
      const dir = pad === player ? 1 : -1;
      ball.vx = dir * ball.speed * Math.cos(angle);
      ball.vy = ball.speed * Math.sin(angle);
      // nudge out of paddle
      ball.x += dir * 4;
    }

    function score(dir) {
      if (scoreYou >= WIN) return endGame(true);
      if (scoreCpu >= WIN) return endGame(false);
      resetBall(dir);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // center dashed net
      ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 3; ctx.setLineDash([12, 16]);
      ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);

      // paddles
      ctx.fillStyle = accent();
      roundRect(player.x, player.y, PADDLE_W, PADDLE_H, 7); ctx.fill();
      ctx.fillStyle = accent2();
      roundRect(cpu.x, cpu.y, PADDLE_W, PADDLE_H, 7); ctx.fill();

      // ball (with glow trail feel)
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = accent();
      ctx.beginPath(); ctx.arc(ball.x, ball.y, BALL_R * 0.5, 0, Math.PI * 2); ctx.fill();
    }

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function loop() {
      if (running) update();
      draw();
      requestAnimationFrame(loop);
    }
    applyNorm(0.5);
    resetBall(1);
    draw();
    loop();

    // keep handle aligned if layout changes
    addEventListener("resize", () => applyNorm(targetNorm, true));
  }

  /* ---------- smooth-scroll offset already handled by CSS scroll-behavior ---------- */

  /* =========================================================
     LANGUAGE SWITCHER wiring
     ========================================================= */
  const langSel = $("#langSelect");
  if (langSel) langSel.addEventListener("change", () => applyLang(langSel.value));
  applyLang(detectLang());
})();
