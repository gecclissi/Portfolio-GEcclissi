// Gato procedural, montado só com primitivas do Three.js (sem modelo externo).
// Olha para +X, "em cima" é +Y e a câmera fica em +Z (perna "near" = lado de +Z).
import * as THREE from "three";

const std = (color, extra) =>
  new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.85, metalness: 0 }, extra));

export const BASE_Y = 0.78; // altura do centro do tronco com as patas esticadas

export function defaultPose() {
  return {
    by: 0, br: 0, hr: 0, hy: 0, hx: 0, hd: 0,
    fu: 0, fl: 0, bu: 0, bl: 0,
    tb: -0.5, tc: -0.1, tw: 0.15,
    eye: 1, legs: 1, ear: 0
  };
}

export function createCat(opts = {}) {
  const o = Object.assign(
    { fur: "#e8903a", dark: "#b45f1f", belly: "#fff0d8", inner: "#ff9fb0", iris: "#a6e05c", bow: false, bowColor: "#ff4d8d" },
    opts
  );
  const mFur = std(o.fur);
  const mFurFar = std(new THREE.Color(o.fur).multiplyScalar(0.8));
  const mDark = std(o.dark);
  const mBelly = std(o.belly);
  const mInner = std(o.inner);
  const mIris = std(o.iris, { emissive: o.iris, emissiveIntensity: 0.25 });
  const mClosed = std("#2a1a10");
  const mPupil = std("#101010");
  const mNose = std("#ff7f9a");

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const sph = (r, mat, sx = 1, sy = 1, sz = 1, seg = 20) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(10, seg - 6)), mat);
    m.scale.set(sx, sy, sz);
    return m;
  };

  // tronco
  const torso = sph(0.34, mFur, 1.9, 1, 1, 24);
  body.add(torso);
  const chest = sph(0.3, mBelly, 1.0, 0.8, 0.9);
  chest.position.set(0.3, -0.12, 0);
  body.add(chest);
  // cabeça
  const headPivot = new THREE.Group();
  headPivot.position.set(0.68, 0.2, 0);
  body.add(headPivot);
  const headYaw = new THREE.Group();
  headPivot.add(headYaw);
  const head = sph(0.27, mFur, 1.05, 0.92, 1.1, 24);
  headYaw.add(head);
  const muzzle = sph(0.11, mBelly, 1.05, 0.75, 1.15, 14);
  muzzle.position.set(0.23, -0.07, 0);
  headYaw.add(muzzle);
  const nose = sph(0.032, mNose, 1, 0.8, 1.2, 8);
  nose.position.set(0.335, -0.03, 0);
  headYaw.add(nose);
  for (let i = -1; i <= 1; i++) {
    const s = sph(0.08, mDark, 0.3, 0.1, 0.4, 8);
    s.position.set(0.1, 0.235, i * 0.07);
    s.rotation.x = i * 0.25;
    headYaw.add(s);
  }

  // olhos
  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 10), mIris);
    eye.scale.set(0.8, 1, 0.9);
    eye.position.set(0.2, 0.07, side * 0.135);
    const pupil = sph(0.03, mPupil, 0.5, 1.4, 0.6, 8);
    pupil.position.set(0.04, 0, side * 0.012);
    eye.add(pupil);
    eye.userData.pupil = pupil;
    headYaw.add(eye);
    eyes.push(eye);
  }

  // orelhas
  const ears = [];
  for (const side of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(-0.02, 0.22, side * 0.15);
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 14), mFur);
    outer.position.y = 0.1;
    outer.rotation.y = Math.PI / 4;
    g.add(outer);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 14), mInner);
    inner.position.set(0.025, 0.085, 0);
    inner.rotation.y = Math.PI / 4;
    g.add(inner);
    g.rotation.x = side * 0.22;
    g.userData.base = side * 0.22;
    headYaw.add(g);
    ears.push(g);
  }

  // bigodes
  const wpts = [];
  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      wpts.push(0.27, -0.04 + i * 0.015, side * 0.07, 0.46, -0.04 + i * 0.07, side * 0.3);
    }
  }
  const wg = new THREE.BufferGeometry();
  wg.setAttribute("position", new THREE.Float32BufferAttribute(wpts, 3));
  headYaw.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: "#fff7ea" })));

  if (o.bow) {
    const mBow = std(o.bowColor, { emissive: o.bowColor, emissiveIntensity: 0.2 });
    for (const dz of [0.1, 0.3]) {
      const w = sph(0.075, mBow, 0.8, 0.9, 1.3, 10);
      w.position.set(-0.02, 0.32, dz);
      headYaw.add(w);
    }
    const knot = sph(0.04, mBow, 1, 1, 1, 8);
    knot.position.set(-0.02, 0.32, 0.2);
    headYaw.add(knot);
  }

  // patas: [pivô x, z, material, grupo-tronco]
  const legDefs = [
    { id: "nf", x: 0.4, z: 0.15, mat: mFur, front: true, off: 0 },
    { id: "ff", x: 0.4, z: -0.15, mat: mFurFar, front: true, off: Math.PI },
    { id: "nb", x: -0.42, z: 0.17, mat: mFur, front: false, off: Math.PI },
    { id: "fb", x: -0.42, z: -0.17, mat: mFurFar, front: false, off: 0 }
  ];
  const legs = legDefs.map((d) => {
    const hip = new THREE.Group();
    hip.position.set(d.x, -0.14, d.z);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.08, 0.31, 10), d.mat);
    up.position.y = -0.15;
    hip.add(up);
    const knee = new THREE.Group();
    knee.position.y = -0.31;
    hip.add(knee);
    const low = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.3, 10), d.mat);
    low.position.y = -0.15;
    knee.add(low);
    const paw = sph(0.07, mBelly, 1.35, 0.7, 1, 10);
    paw.position.set(0.04, -0.3, 0);
    knee.add(paw);
    body.add(hip);
    return { def: d, hip, knee };
  });

  // rabo (cadeia de segmentos)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.66, 0.1, 0);
  body.add(tailPivot);
  const tailSegs = [];
  const N = 7, L = 0.17;
  let parent = tailPivot;
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group();
    if (i > 0) g.position.x = -L;
    const r = 0.062 - i * 0.004;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r - 0.003, L + 0.01, 8), i % 2 === 1 || i === N - 1 ? mDark : mFur);
    m.rotation.z = Math.PI / 2;
    m.position.x = -L / 2;
    g.add(m);
    const jt = sph(r + 0.004, i % 2 === 1 || i === N - 1 ? mDark : mFur, 1, 1, 1, 8);
    jt.position.x = -L;
    g.add(jt);
    parent.add(g);
    tailSegs.push(g);
    parent = g;
  }
  const tip = sph(0.05, mDark, 1, 1, 1, 8);
  tip.position.x = -L;
  parent.add(tip);

  const pose = defaultPose();

  function apply(p, gait) {
    // gait: {phase, amp, t}
    const amp = gait.amp, ph = gait.phase;
    const A = 0.55 + 0.35 * Math.max(0, amp - 1);
    const a = Math.min(amp, 1.4);
    body.position.y = BASE_Y + p.by + Math.abs(Math.cos(ph)) * 0.04 * a;
    body.rotation.z = p.br + Math.sin(ph * 2) * 0.02 * a;
    headPivot.position.set(0.68 + p.hx, 0.2 + p.hd, 0);
    headPivot.rotation.z = p.hr - Math.sin(ph * 2) * 0.02 * a;
    headYaw.rotation.y = p.hy;

    for (const l of legs) {
      const s = ph + l.def.off;
      const swing = Math.sin(s) * A * a;
      const bend = Math.max(0, Math.cos(s)) * 0.9 * a;
      l.hip.rotation.z = (l.def.front ? p.fu : p.bu) + swing;
      l.knee.rotation.z = (l.def.front ? p.fl : p.bl) - bend;
      const sc = Math.max(0.001, p.legs);
      l.hip.scale.set(sc, sc, sc);
    }

    // rabo
    for (let i = 0; i < tailSegs.length; i++) {
      const wave = Math.sin(gait.t * 2.2 - i * 0.7) * p.tw * (0.4 + i * 0.12);
      tailSegs[i].rotation.z = (i === 0 ? p.tb : p.tc) + wave;
    }

    // olhos
    const open = Math.max(0, Math.min(1, p.eye * (gait.blink ?? 1)));
    for (const e of eyes) {
      const closed = open < 0.22;
      e.scale.y = closed ? 0.18 : 0.6 + 0.4 * open;
      e.material = closed ? mClosed : mIris;
      e.userData.pupil.visible = !closed;
    }
    for (const e of ears) e.rotation.x = e.userData.base + (e.userData.base > 0 ? 1 : -1) * p.ear * 0.5;
    for (const e of ears) e.rotation.z = p.ear * -0.6;
  }

  const pick = new THREE.Group();
  root.add(pick);
  return { root, body, pose, apply, eyes, headPivot, tailSegs };
}
