// Estações de projeto: o gato atravessa cada uma e elas reagem quando ele chega perto.
// Tudo procedural (sem modelos nem imagens externas).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { L, std, signMesh } from "./world.js";

const SK = L.sidewalk, CZ = L.catZ;
const clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;
const ease = (v) => v * v * (3 - 2 * v);

/* ---------- utilitários locais ---------- */
function rbox(parent, w, h, d, mat, x, y, z, r = 0.08) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), typeof mat === "string" ? std(mat) : mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function cyl(parent, rt, rb, h, mat, x, y, z, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof mat === "string" ? std(mat) : mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function glow(color, i = 1) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i, roughness: 0.4 });
}
/* tela com canvas que pode ser redesenhada */
function screen(parent, w, h, x, y, z, px = 256) {
  const c = document.createElement("canvas");
  c.width = px; c.height = Math.round(px * (h / w));
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  m.position.set(x, y, z);
  parent.add(m);
  return { m, g, c, tex, W: c.width, H: c.height, draw(fn) { fn(g, c.width, c.height); tex.needsUpdate = true; } };
}
function stripeTex(a, b, n = 8) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 16;
  const g = c.getContext("2d");
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect((i * 128) / n, 0, 128 / n + 1, 16); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const fract = (v) => v - Math.floor(v);

/* ---------- cada projeto ganha um cenário ---------- */
const BUILDERS = {
  /* Hipercombo: fliperamas neon e moedas que o gato coleta */
  arcade(g, color) {
    const cabs = [];
    for (const [cx, col] of [[-1.5, color], [1.3, "#5b5bff"]]) {
      const cab = new THREE.Group(); cab.position.set(cx, SK, -2.1); g.add(cab);
      rbox(cab, 1.5, 2.7, 1.2, "#1d1630", 0, 1.35, 0, 0.12);
      rbox(cab, 1.56, 0.42, 1.26, glow(col, 0.9), 0, 2.55, 0, 0.1);
      rbox(cab, 1.6, 0.16, 0.7, "#2a2140", 0, 1.25, 0.62, 0.06);
      const stick = cyl(cab, 0.04, 0.04, 0.34, "#ddd", -0.3, 1.45, 0.75, 10);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), glow("#ff3355", 0.6)); ball.position.y = 0.18; stick.add(ball);
      for (let b = 0; b < 3; b++) cyl(cab, 0.07, 0.07, 0.05, glow(["#ffd166", "#06d6a0", "#4ea8de"][b], 0.8), 0.15 + b * 0.22, 1.35, 0.78, 14);
      const scr = screen(cab, 1.15, 0.95, 0, 1.95, 0.61, 128);
      cabs.push({ stick, scr, col });
    }
    const coins = [];
    const coinMat = new THREE.MeshStandardMaterial({ color: "#ffcf3a", emissive: "#ffb000", emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.3 });
    for (let k = 0; k < 5; k++) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 28), coinMat);
      c.rotation.x = Math.PI / 2;
      c.position.set(-2.6 + k * 1.3, SK + 1.2, CZ);
      g.add(c); coins.push(c);
    }
    let frame = -1;
    return (t, dx, k) => {
      for (const [i, c] of cabs.entries()) {
        c.stick.rotation.z = Math.sin(t * 9 + i) * 0.35 * k;
        c.stick.rotation.x = Math.cos(t * 7 + i) * 0.25 * k;
      }
      const f = Math.floor(t * 12);
      if (f !== frame) {
        frame = f;
        cabs.forEach((c, i) => c.scr.draw((x, w, h) => {
          x.fillStyle = "#07051a"; x.fillRect(0, 0, w, h);
          for (let s = 0; s < 14; s++) { x.fillStyle = "#ffffff55"; x.fillRect((s * 37 + f * (2 + s % 3)) % w, (s * 23) % h, 2, 2); }
          const bx = (Math.sin(f * 0.21 + i) * 0.4 + 0.5) * (w - 16), by = (Math.abs(Math.sin(f * 0.33 + i)) * 0.7 + 0.1) * (h - 16);
          x.fillStyle = c.col; x.fillRect(bx, by, 14, 14);
          x.fillStyle = "#fff"; x.fillRect(8, h - 14 - (f % 6), w * 0.25, 6); x.fillRect(w * 0.65, h - 14, w * 0.28, 6);
          x.fillStyle = "#ffd166"; x.font = "bold 14px monospace"; x.fillText(String(1000 + f * 7 % 9000).padStart(5, "0"), 6, 16);
        }));
      }
      coins.forEach((c, i) => {
        const cx = -2.6 + i * 1.3;
        const got = clamp((dx - cx + 0.2) / 0.6, 0, 1);       // o gato passou pela moeda
        c.rotation.z = t * 3 + i;
        c.position.y = SK + 1.2 + Math.sin(t * 3 + i) * 0.08 + got * 1.6;
        c.scale.setScalar(Math.max(0.001, 1 - got));
      });
    };
  },

  /* Portal de notícias: banca, celular e tablet com manchetes rolando, jornais voando */
  news(g, color) {
    const kiosk = new THREE.Group(); kiosk.position.set(-1.3, SK, -2.2); g.add(kiosk);
    rbox(kiosk, 2.4, 2.2, 1.3, "#2d4a6e", 0, 1.1, 0, 0.1);
    rbox(kiosk, 2.8, 0.18, 1.7, glow(color, 0.4), 0, 2.4, 0.15, 0.06);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) rbox(kiosk, 0.42, 0.55, 0.05, ["#f4f1e8", "#ffd166", "#e8eef7", "#ff8c8c"][(r + c) % 4], -0.8 + c * 0.53, 0.55 + r * 0.6, 0.67, 0.02);
    const phone = rbox(g, 1.0, 1.9, 0.12, "#15151c", 1.25, SK + 1.4, -2.0, 0.12);
    const tab = rbox(g, 1.7, 1.2, 0.1, "#15151c", 2.9, SK + 1.1, -2.4, 0.1);
    tab.rotation.y = -0.3;
    const sPh = screen(phone, 0.86, 1.72, 0, 0, 0.065, 128);
    const sTb = screen(tab, 1.56, 1.06, 0, 0, 0.055, 192);
    const lines = ["ÚLTIMAS", "Revista digital nova", "Vídeo ao vivo", "Esportes", "Cultura", "Tecnologia", "Economia", "Mundo"];
    const drawFeed = (s, off) => s.draw((x, w, h) => {
      x.fillStyle = "#f7f7fb"; x.fillRect(0, 0, w, h);
      x.fillStyle = color; x.fillRect(0, 0, w, 18);
      x.fillStyle = "#1b1b22"; x.font = "bold 12px sans-serif"; x.fillText("NEWS", 6, 13);
      for (let i = 0; i < 10; i++) {
        const y = 24 + ((i * 34 - off) % (10 * 34) + 10 * 34) % (10 * 34);
        if (y > h) continue;
        x.fillStyle = ["#c9d6ea", "#ffe3a3", "#ffc9c9"][i % 3]; x.fillRect(6, y, 26, 26);
        x.fillStyle = "#333"; x.font = "11px sans-serif"; x.fillText(lines[i % lines.length], 38, y + 11);
        x.fillStyle = "#999"; x.fillRect(38, y + 16, w * 0.4, 4);
      }
    });
    const papers = [];
    const paperMat = new THREE.MeshStandardMaterial({ color: "#f3efe3", side: THREE.DoubleSide, roughness: 0.9 });
    for (let k = 0; k < 4; k++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5, 4, 1), paperMat);
      g.add(p); papers.push(p);
    }
    let last = -1;
    return (t, dx, k) => {
      const f = Math.floor(t * 20);
      if (f !== last) { last = f; drawFeed(sPh, t * 40); drawFeed(sTb, t * 25 + 50); }
      papers.forEach((p, i) => {
        const a = t * (0.7 + i * 0.13) + i * 1.7;
        p.position.set(Math.sin(a) * 2.4, SK + 2.6 + Math.sin(a * 1.7) * 0.4 + k * 0.6, CZ - 0.8 + Math.cos(a) * 0.9);
        p.rotation.set(Math.sin(t * 4 + i) * 0.6, a, Math.sin(t * 6 + i) * 0.4);
      });
    };
  },

  /* Motor de promoções: presente gigante que abre e solta confete */
  gift(g, color) {
    const big = new THREE.Group(); big.position.set(0, SK, -2.0); g.add(big);
    rbox(big, 2.0, 1.6, 1.6, color, 0, 0.8, 0, 0.08);
    rbox(big, 0.3, 1.62, 1.62, "#ffd166", 0, 0.8, 0, 0.04);
    const lidPivot = new THREE.Group(); lidPivot.position.set(-1.08, 1.6, -0.82); big.add(lidPivot);
    rbox(lidPivot, 2.16, 0.36, 1.76, color, 1.08, 0.18, 0.82, 0.08);
    rbox(lidPivot, 0.32, 0.38, 1.78, "#ffd166", 1.08, 0.18, 0.82, 0.04);
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 12, 28), std("#ffd166")); b.position.set(1.08 + s * 0.26, 0.5, 0.82); b.rotation.y = s * 0.7; lidPivot.add(b); }
    rbox(g, 1.0, 0.8, 1.0, "#4ea8de", -2.4, SK + 0.4, -2.3, 0.06);
    rbox(g, 0.8, 1.0, 0.8, "#06d6a0", 2.3, SK + 0.5, -2.4, 0.06);
    rbox(g, 0.2, 1.02, 0.82, "#ffffff", 2.3, SK + 0.5, -2.4, 0.04);
    const N = 70;
    const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.07), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), N);
    const pal = ["#ff5d73", "#ffd166", "#06d6a0", "#4ea8de", "#c77dff", "#ffffff"].map((c) => new THREE.Color(c));
    const seeds = [];
    for (let i = 0; i < N; i++) { conf.setColorAt(i, pal[i % pal.length]); seeds.push([Math.random() * 6.28, 0.6 + Math.random() * 1.4, Math.random()]); }
    g.add(conf);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
    let open = 0;
    return (t, dx, k, dt) => {
      const target = Math.abs(dx) < 3.2 ? 1 : 0;
      open += (target - open) * Math.min(1, dt * 5);
      lidPivot.rotation.z = ease(open) * 2.0;
      big.scale.y = 1 + Math.sin(t * 8) * 0.02 * (1 - open);
      for (let i = 0; i < N; i++) {
        const [ang, sp, ph] = seeds[i];
        const p = fract(t * 0.55 + ph);
        pos.set(Math.cos(ang) * sp * p * 1.6, SK + 1.8 + p * 4.2 - p * p * 4.6, -2.0 + Math.sin(ang) * sp * p * 1.4);
        e.set(t * 5 + i, t * 3 + i, 0); q.setFromEuler(e);
        sc.setScalar(open > 0.05 ? open : 0.0001);
        M.compose(pos, q, sc); conf.setMatrixAt(i, M);
      }
      conf.instanceMatrix.needsUpdate = true;
    };
  },

  /* IoT de linha de produção: o gato anda na esteira; bobinas passam pelo sensor; painel com gráfico */
  conveyor(g, color) {
    const beltTex = stripeTex("#2c2f38", "#3a3e4a", 10); beltTex.repeat.set(6, 1);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 1.7), [std("#24262e"), std("#24262e"), new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.8 }), std("#24262e"), std("#24262e"), std("#24262e")]);
    belt.position.set(0, SK + 0.03, CZ); g.add(belt);
    for (const s of [-1, 1]) { const r = cyl(g, 0.16, 0.16, 1.8, "#8a8f9c", s * 3.6, SK + 0.08, CZ, 20); r.rotation.x = Math.PI / 2; }
    // esteira de trás com bobinas de cabo
    const back = new THREE.Group(); back.position.set(0, SK, -2.3); g.add(back);
    const tex2 = beltTex.clone(); tex2.needsUpdate = true; tex2.repeat.set(6, 1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 1.0), [std("#33363f"), std("#33363f"), new THREE.MeshStandardMaterial({ map: tex2, roughness: 0.8 }), std("#33363f"), std("#33363f"), std("#33363f")]);
    b2.position.y = 1.1; back.add(b2);
    for (const px of [-3.2, 0, 3.2]) for (const pz of [-0.4, 0.4]) cyl(back, 0.06, 0.06, 1.05, "#555b68", px, 0.52, pz, 10);
    const spools = [];
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Group(); back.add(s);
      const core = cyl(s, 0.18, 0.18, 0.5, ["#ff8c42", "#4ea8de", "#06d6a0", "#ffd166"][i], 0, 0, 0, 20); core.rotation.x = Math.PI / 2;
      for (const z of [-0.27, 0.27]) { const d = cyl(s, 0.34, 0.34, 0.04, "#c9a46a", 0, 0, z, 24); d.rotation.x = Math.PI / 2; }
      spools.push(s);
    }
    // portal do sensor
    const gate = new THREE.Group(); gate.position.set(0.4, 1.1, 0); back.add(gate);
    for (const z of [-0.55, 0.55]) rbox(gate, 0.14, 1.1, 0.14, "#7b8090", 0, 0.55, z, 0.04);
    rbox(gate, 0.2, 0.18, 1.3, "#7b8090", 0, 1.1, 0, 0.05);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), glow("#36ff7a", 2)); led.position.set(0.12, 1.1, 0.5); gate.add(led);
    // painel na nuvem
    const post = cyl(g, 0.06, 0.06, 2.2, "#3a3b46", 3.2, SK + 1.1, -1.2, 10);
    void post;
    const panel = rbox(g, 1.6, 1.0, 0.1, "#101218", 3.2, SK + 2.6, -1.2, 0.06);
    const scr = screen(panel, 1.48, 0.88, 0, 0, 0.055, 192);
    const hist = [];
    let last = -1;
    return (t, dx, k) => {
      beltTex.offset.x = -t * 0.5;
      tex2.offset.x = -t * 0.35;
      let hit = 0;
      spools.forEach((s, i) => {
        const p = fract(t * 0.12 + i / 4);
        s.position.set(-3.4 + p * 6.8, 1.5, 0);
        s.rotation.z = -p * 20;
        if (Math.abs(s.position.x - 0.4) < 0.25) hit = 1;
      });
      led.material.emissive.set(hit ? "#ffd166" : "#36ff7a");
      led.material.emissiveIntensity = hit ? 3 : 1.4;
      const f = Math.floor(t * 8);
      if (f !== last) {
        last = f;
        hist.push(0.5 + Math.sin(t * 1.3) * 0.25 + Math.sin(t * 3.7) * 0.1 + hit * 0.15);
        if (hist.length > 40) hist.shift();
        scr.draw((x, w, h) => {
          x.fillStyle = "#0b1020"; x.fillRect(0, 0, w, h);
          x.strokeStyle = "#ffffff18"; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, (h * i) / 4); x.lineTo(w, (h * i) / 4); x.stroke(); }
          x.strokeStyle = color; x.lineWidth = 3; x.beginPath();
          hist.forEach((v, i) => { const px = (i / 39) * w, py = h - v * h * 0.8 - 6; i ? x.lineTo(px, py) : x.moveTo(px, py); });
          x.stroke();
          x.fillStyle = "#36ff7a"; x.font = "bold 13px monospace"; x.fillText("LIVE · " + (120 + f % 30) + " m/min", 6, 15);
        });
      }
      void dx; void k;
    };
  },

  /* IoT de empacotadora: pistão, caixas saindo e contador */
  packer(g, color) {
    const m = new THREE.Group(); m.position.set(-1.6, SK, -2.2); g.add(m);
    rbox(m, 2.4, 2.4, 1.6, "#4b5563", 0, 1.2, 0, 0.1);
    rbox(m, 2.46, 0.3, 1.66, glow(color, 0.5), 0, 2.2, 0, 0.06);
    rbox(m, 0.9, 0.6, 0.06, "#0c0f14", 0.5, 1.5, 0.82, 0.04);
    const cnt = screen(m, 0.84, 0.54, 0.5, 1.5, 0.86, 128);
    const piston = new THREE.Group(); piston.position.set(-0.4, 2.4, 0); m.add(piston);
    cyl(piston, 0.12, 0.12, 0.9, "#c0c6d0", 0, 0.45, 0, 16);
    const head = rbox(piston, 0.6, 0.18, 0.6, "#e0a96d", 0, 0, 0, 0.05);
    void head;
    const out = new THREE.Group(); out.position.set(0, SK, -2.2); g.add(out);
    rbox(out, 4.2, 0.12, 0.9, "#30343c", 1.6, 0.75, 0, 0.04);
    for (const px of [0, 3.4]) cyl(out, 0.05, 0.05, 0.75, "#555b68", px, 0.37, 0, 10);
    const boxes = [];
    for (let i = 0; i < 4; i++) {
      const b = rbox(out, 0.55, 0.45, 0.55, "#c99a62", 0, 1.03, 0, 0.05);
      rbox(b, 0.57, 0.08, 0.2, "#a77c48", 0, 0.21, 0, 0.02);
      boxes.push(b);
    }
    let shown = -1;
    return (t, dx, k) => {
      const cyc = fract(t * 0.6);
      piston.children[0].scale.y = 1;
      piston.position.y = 2.4 - Math.max(0, Math.sin(cyc * Math.PI * 2)) * 0.5;
      boxes.forEach((b, i) => {
        const p = fract(t * 0.15 + i / 4);
        b.position.x = -0.1 + p * 3.8;
        b.visible = p > 0.02 && p < 0.97;
      });
      const n = 4200 + Math.floor(t * 0.6);
      if (n !== shown) {
        shown = n;
        cnt.draw((x, w, h) => {
          x.fillStyle = "#06120c"; x.fillRect(0, 0, w, h);
          x.fillStyle = "#36ff7a"; x.font = "bold 30px monospace"; x.textAlign = "center"; x.fillText(String(n), w / 2, h * 0.58);
          x.font = "11px monospace"; x.fillText("PACOTES/DIA", w / 2, h * 0.88);
        });
      }
      void dx; void k;
    };
  },

  /* FIEC: fogão com vazamento; o sensor dispara o alerta quando o gato chega e o celular recebe */
  gas(g, color) {
    const kit = new THREE.Group(); kit.position.set(-1.2, SK, -2.3); g.add(kit);
    rbox(kit, 2.6, 1.1, 1.2, "#e9e4da", 0, 0.55, 0, 0.06);
    rbox(kit, 2.7, 0.08, 1.3, "#8a8f9c", 0, 1.14, 0, 0.03);
    const flames = [];
    for (const px of [-0.6, 0.6]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 10, 28), std("#2b2d36")); ring.rotation.x = Math.PI / 2; ring.position.set(px, 1.2, 0); kit.add(ring);
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 18, 1, true), new THREE.MeshBasicMaterial({ color: "#4ea8ff", transparent: true, opacity: 0.85, toneMapped: false }));
      fl.position.set(px, 1.38, 0); kit.add(fl); flames.push(fl);
    }
    const tank = new THREE.Group(); tank.position.set(1.0, 0, 0.2); kit.add(tank);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.6, 8, 20), std("#d63a3a")); body.position.y = 0.6; tank.add(body);
    cyl(tank, 0.08, 0.08, 0.16, "#888", 0, 1.22, 0, 12);
    tank.position.x = 1.7;
    // sensor IoT na parede
    const sensor = new THREE.Group(); sensor.position.set(0.9, SK + 2.4, -2.9); g.add(sensor);
    rbox(sensor, 0.6, 0.6, 0.18, "#f4f4f6", 0, 0, 0, 0.08);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), glow("#36ff7a", 1.5)); led.position.set(0, 0.1, 0.1); sensor.add(led);
    // ondas de sinal até o celular
    const waves = [];
    for (let i = 0; i < 3; i++) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 8, 40, Math.PI * 0.6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false }));
      w.rotation.z = -Math.PI * 0.3; w.position.set(0.9, SK + 2.4, -2.75);
      g.add(w); waves.push(w);
    }
    const phone = rbox(g, 0.9, 1.6, 0.1, "#15151c", 3.0, SK + 2.2, -2.2, 0.1);
    phone.rotation.y = -0.35;
    const scr = screen(phone, 0.78, 1.44, 0, 0, 0.055, 128);
    // nuvem de gás
    const puffs = [];
    const puffMat = new THREE.MeshBasicMaterial({ color: "#b7f5a0", transparent: true, opacity: 0, depthWrite: false });
    for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), puffMat); g.add(p); puffs.push(p); }
    let state = -1;
    return (t, dx, k) => {
      const alarm = Math.abs(dx) < 3.4 ? 1 : 0;
      flames.forEach((f, i) => { f.scale.set(1, 0.85 + Math.sin(t * 20 + i * 2) * 0.15, 1); f.material.color.set(alarm ? "#ff7a3a" : "#4ea8ff"); });
      puffMat.opacity = 0.18 + 0.12 * k;
      puffs.forEach((p, i) => {
        const ph = fract(t * 0.25 + i / 7);
        p.position.set(-0.6 + Math.sin(i * 2.1 + t) * 0.6 + ph * 2.2, SK + 1.5 + ph * 1.4, -2.3 + Math.cos(i) * 0.3);
        p.scale.setScalar(0.4 + ph * 0.9);
      });
      const blink = alarm && Math.sin(t * 14) > 0;
      led.material.emissive.set(alarm ? (blink ? "#ff2a2a" : "#550000") : "#36ff7a");
      waves.forEach((w, i) => {
        const p = fract(t * 0.9 + i / 3);
        w.scale.setScalar(0.6 + p * 3.2);
        w.material.opacity = alarm ? (1 - p) * 0.9 : 0;
      });
      const s = alarm ? (blink ? 2 : 1) : 0;
      if (s !== state) {
        state = s;
        scr.draw((x, w, h) => {
          x.fillStyle = alarm ? (blink ? "#ff3b3b" : "#a41616") : "#10202a"; x.fillRect(0, 0, w, h);
          x.fillStyle = "#fff"; x.textAlign = "center";
          x.font = "bold 18px sans-serif"; x.fillText(alarm ? "ALERTA" : "OK", w / 2, h * 0.38);
          x.font = "12px sans-serif"; x.fillText(alarm ? "vazamento" : "sem gás", w / 2, h * 0.52);
          x.fillText(alarm ? "na cozinha" : "no ambiente", w / 2, h * 0.62);
          x.fillStyle = alarm ? "#fff" : "#36ff7a"; x.beginPath(); x.arc(w / 2, h * 0.8, 10, 0, 7); x.fill();
        });
      }
    };
  },

  /* Techfilter: tanques, canos com água correndo, manômetro e CLP */
  filter(g, color) {
    const flow = stripeTex("#7fd8ff", "#2f8fc8", 6); flow.repeat.set(3, 1);
    const pipeMat = new THREE.MeshStandardMaterial({ map: flow, roughness: 0.3, metalness: 0.2, emissive: "#0a3550", emissiveIntensity: 0.4 });
    for (const [px, h] of [[-2.6, 2.6], [-0.9, 3.0], [0.8, 2.4]]) {
      const tk = cyl(g, 0.6, 0.6, h, "#c8ced8", px, SK + h / 2 + 0.2, -2.4, 32);
      tk.material = new THREE.MeshStandardMaterial({ color: "#c8ced8", metalness: 0.5, roughness: 0.35 });
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), tk.material); cap.position.set(px, SK + h + 0.2, -2.4); g.add(cap);
      rbox(g, 1.3, 0.12, 0.08, glow(color, 0.6), px, SK + h * 0.6, -1.78, 0.03);
    }
    for (const [x0, x1, y] of [[-2.6, -0.9, 1.0], [-0.9, 0.8, 1.6], [0.8, 2.6, 1.0]]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, x1 - x0, 16), pipeMat);
      p.rotation.z = Math.PI / 2; p.position.set((x0 + x1) / 2, SK + y, -1.7); g.add(p);
    }
    // manômetro
    const gauge = new THREE.Group(); gauge.position.set(-0.9, SK + 2.3, -1.78); g.add(gauge);
    const face = cyl(gauge, 0.32, 0.32, 0.06, "#ffffff", 0, 0, 0, 32); face.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 10, 32), std("#555b68")); gauge.add(rim);
    const needle = new THREE.Group(); needle.position.z = 0.05; gauge.add(needle);
    rbox(needle, 0.04, 0.26, 0.02, "#e63946", 0, 0.12, 0, 0.01);
    // CLP com LEDs (linguagem estruturada)
    const plc = rbox(g, 1.1, 1.3, 0.4, "#2b3340", 2.6, SK + 1.9, -2.3, 0.06);
    const leds = [];
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), glow("#36ff7a", 1)); l.position.set(-0.35 + (i % 3) * 0.35, 0.4 - Math.floor(i / 3) * 0.2, 0.21); plc.add(l); leds.push(l); }
    const scr = screen(plc, 0.9, 0.5, 0, -0.25, 0.205, 128);
    let last = -1;
    return (t, dx, k) => {
      flow.offset.x = -t * (0.8 + k * 1.5);
      needle.rotation.z = 0.9 - (0.6 + Math.sin(t * 1.7) * 0.15 + k * 0.5);
      leds.forEach((l, i) => { l.material.emissiveIntensity = Math.sin(t * (3 + i) + i) > 0 ? 2 : 0.2; });
      const f = Math.floor(t * 6);
      if (f !== last) {
        last = f;
        scr.draw((x, w, h) => {
          x.fillStyle = "#0b1020"; x.fillRect(0, 0, w, h);
          x.fillStyle = "#7fd8ff"; x.font = "10px monospace";
          x.fillText("IF P > SP THEN", 4, 12); x.fillText("  VALVE := TRUE;", 4, 24);
          for (let i = 0; i < 6; i++) { const v = 0.4 + 0.5 * Math.abs(Math.sin(t * 0.8 + i)); x.fillStyle = color; x.fillRect(w * 0.6 + i * 8, h - v * h * 0.85, 6, v * h * 0.85); }
        });
      }
    };
  },

  /* Ebravo: hospital com cruz pulsando, relógio de ponto, estoque e prescrição */
  hospital(g, color) {
    const hq = new THREE.Group(); hq.position.set(-0.6, SK, -2.6); g.add(hq);
    rbox(hq, 4.4, 3.6, 1.4, "#f4f6f8", 0, 1.8, 0, 0.1);
    rbox(hq, 4.46, 0.3, 1.46, glow("#3d8bfd", 0.4), 0, 2.9, 0, 0.05);
    for (let i = 0; i < 4; i++) rbox(hq, 0.7, 0.6, 0.05, "#bcd6f5", -1.6 + i * 1.07, 2.25, 0.71, 0.04);
    const doors = [];
    for (const s of [-1, 1]) { const d = rbox(hq, 0.6, 1.6, 0.06, "#9cc9e8", s * 0.3, 0.8, 0.72, 0.03); doors.push([d, s]); }
    const cross = new THREE.Group(); cross.position.set(1.5, 3.7, 0.75); hq.add(cross);
    const cm = glow(color, 1.2);
    rbox(cross, 0.9, 0.3, 0.2, cm, 0, 0, 0, 0.06); rbox(cross, 0.3, 0.9, 0.2, cm, 0, 0, 0, 0.06);
    // relógio de ponto
    const clock = rbox(g, 0.8, 1.0, 0.3, "#30343c", 2.6, SK + 1.7, -1.7, 0.06);
    cyl(g, 0.05, 0.05, 1.2, "#3a3b46", 2.6, SK + 0.6, -1.7, 10);
    const cScr = screen(clock, 0.64, 0.36, 0, 0.18, 0.155, 128);
    const card = rbox(g, 0.36, 0.5, 0.03, "#ffd166", 2.6, SK + 1.4, -1.5, 0.02);
    // estoque
    const shelf = new THREE.Group(); shelf.position.set(-3.4, SK, -1.8); g.add(shelf);
    for (const y of [0.4, 1.0, 1.6]) rbox(shelf, 1.0, 0.06, 0.6, "#8a8f9c", 0, y, 0, 0.02);
    const items = [];
    for (let i = 0; i < 6; i++) { const it = rbox(shelf, 0.26, 0.32, 0.3, ["#ff8c8c", "#8cd3ff", "#b6f5a0"][i % 3], -0.3 + (i % 3) * 0.3, 0.6 + Math.floor(i / 3) * 0.6, 0, 0.05); items.push(it); }
    // cápsula flutuando (prescrição)
    const pill = new THREE.Group(); g.add(pill);
    const pa = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.3, 8, 16), std("#ff5d73")); pa.position.y = 0.15; pill.add(pa);
    const pb = new THREE.Mesh(new THREE.CapsuleGeometry(0.162, 0.3, 8, 16), std("#ffffff")); pb.position.y = -0.15; pill.add(pb);
    pa.scale.y = pb.scale.y = 0.55;
    let lastS = -1;
    return (t, dx, k) => {
      const s = 1 + Math.sin(t * 4) * 0.06 + k * 0.15;
      cross.scale.setScalar(s); cross.rotation.y = Math.sin(t * 0.8) * 0.4;
      const open = smooth(3.0 - Math.abs(dx), 0, 1.5);
      for (const [d, sg] of doors) d.position.x = sg * (0.3 + open * 0.55);
      const swipe = fract(t * 0.4);
      card.position.y = SK + 1.6 - Math.min(1, swipe * 3) * 0.3;
      items.forEach((it, i) => { it.position.y = 0.6 + Math.floor(i / 3) * 0.6 + Math.max(0, Math.sin(t * 2 + i * 1.3)) * 0.06; });
      pill.position.set(1.2, SK + 3.2 + Math.sin(t * 2) * 0.15, -1.2);
      pill.rotation.set(t * 0.9, t * 1.3, 0.6);
      const sec = Math.floor(t);
      if (sec !== lastS) {
        lastS = sec;
        cScr.draw((x, w, h) => {
          const hh = 8 + Math.floor(sec / 60) % 10, mm = sec % 60;
          x.fillStyle = "#06120c"; x.fillRect(0, 0, w, h);
          x.fillStyle = "#36ff7a"; x.font = "bold 34px monospace"; x.textAlign = "center";
          x.fillText(String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0"), w / 2, h * 0.75);
        });
      }
    };
  }
};

/* ---------- monta todas as estações ---------- */
export function buildProjects(scene, projects) {
  const list = [];
  // portal de entrada do trecho
  {
    const ex = L.projX0 - 6.5;
    const s = signMesh(["PROJETOS", "o gato atravessa cada um"], 6.5, 1.7, { bg: "#14141a", fg: "#ffd166", sub: "#ffffffcc" });
    s.position.set(ex, SK + 6.2, -1.2);
    scene.add(s);
    for (const dz of [-1.3]) cyl(scene, 0.12, 0.12, 6, "#3a3b46", ex, SK + 3, dz - 0.05, 12);
  }
  projects.forEach((p, i) => {
    const g = new THREE.Group();
    const x = L.projX0 + i * L.projStep;
    g.position.x = x;
    scene.add(g);
    // piso da estação
    const padMat = new THREE.MeshStandardMaterial({ color: p.color, emissive: p.color, emissiveIntensity: 0.05, roughness: 0.6 });
    rbox(g, 8.2, 0.05, 3.0, padMat, 0, SK + 0.01, CZ, 0.02);
    // aro de neon na entrada: o gato passa por dentro
    const archMat = glow(p.color, 0.8);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.07, 14, 64), archMat);
    hoop.rotation.y = Math.PI / 2;
    hoop.position.set(-3.7, SK + 1.25, CZ);
    g.add(hoop);
    // placa baixa num poste atrás do caminho
    cyl(g, 0.06, 0.06, 3.0, "#2a2b33", -2.9, SK + 1.5, -1.05, 12);
    const sign = signMesh([p.sign, p.origin], 2.9, 0.8, { bg: p.color, fg: "#14141a", sub: "#14141acc" });
    sign.position.set(-2.6, SK + 3.25, -0.95);
    g.add(sign);
    const num = signMesh([String(i + 1).padStart(2, "0")], 0.6, 0.6, { bg: "#14141a", fg: p.color });
    num.position.set(-4.35, SK + 3.25, -0.94);
    g.add(num);
    const anim = BUILDERS[p.emblem] ? BUILDERS[p.emblem](g, p.color) : () => {};
    let lastT = 0;
    list.push({
      x,
      update(t, dx, reduce) {
        const far = Math.abs(dx) > 34;
        g.visible = Math.abs(dx) < 90;
        if (far) return;
        const k = 1 - smooth(Math.abs(dx), 0, 5);
        padMat.emissiveIntensity = 0.05 + k * 0.5;
        archMat.emissiveIntensity = 0.8 + k * 2.2;
        hoop.rotation.x = Math.sin(t * 2) * 0.05 * k;
        const dt = clamp(t - lastT, 0, 0.1); lastT = t;
        anim(reduce ? 0 : t, dx, k, dt);
      }
    });
  });
  return list;
}
