// 3D world for the reel. Everything is a pure function of the parameters passed in,
// so any frame can be rendered on its own and in any order.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const softDot = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, metalness: 0, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = sh; return o; };

export function createWorld(canvas, w, h) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(w, h, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(42, w / h, .1, 400);
  scene.fog = new THREE.Fog(0x0b1424, 14, 70);

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight(0x7f9cd6, 0x1a1c18, .9); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xa9c4ff, 1.6); moon.position.set(-7, 12, 9); moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); moon.shadow.bias = -.0015; moon.shadow.normalBias = .03;
  scene.add(moon, moon.target);

  // ---------- sky ----------
  const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 top;uniform vec3 bot;void main(){float k=smoothstep(-.02,.42,p.y);gl_FragColor=vec4(mix(bot,top,k),1.);\n#include <colorspace_fragment>\n}' }));
  scene.add(sky);
  const camp = new THREE.Group(); scene.add(camp);
  const R = rng(7);
  { const p = []; for (let i = 0; i < 420; i++) { const a = R() * Math.PI * 2, e = .08 + R() * 1.2; p.push(Math.cos(a) * Math.cos(e) * 160, Math.sin(e) * 160, Math.sin(a) * Math.cos(e) * 160); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    camp.stars = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot, size: 1.5, transparent: true, depthWrite: false, fog: false, color: 0xdfe9ff })); camp.add(camp.stars); }

  // mountains, layered silhouettes
  const mtn = [];
  [[-62, 24, 0x1c2c4a, 3], [-46, 15, 0x14233c, 11], [-33, 8, 0x0e1b2e, 23]].forEach(([z, H, col, sd]) => {
    const r = rng(sd), s = new THREE.Shape(); s.moveTo(-80, -4); let x = -80;
    const peaks = Array.from({ length: 5 }, () => [-60 + r() * 120, H * (.55 + r() * .5), 14 + r() * 16]);
    for (; x <= 80; x += 1.6) { let y = 1; for (const [px, ph, pw] of peaks) y = Math.max(y, ph * (1 - Math.abs(x - px) / pw)); s.lineTo(x, y + (r() - .5) * H * .05); }
    s.lineTo(80, -4); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: col, fog: false })); m.position.z = z; mtn.push(m); camp.add(m); const m2 = new THREE.Mesh(m.geometry, m.material); m2.position.set(12, -1, -z * 1.15); m2.rotation.y = Math.PI; camp.add(m2);
  });

  // ground
  const gnd = new THREE.PlaneGeometry(120, 90, 70, 54); gnd.rotateX(-Math.PI / 2);
  { const p = gnd.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, (Math.sin(x * .33) * Math.cos(z * .27) * .5 + Math.sin(x * .9 + z * .6) * .1) * smooth(5, 18, d) - .02); } gnd.computeVertexNormals(); }
  const gm = mesh(gnd, std(0x3f5a38, { flatShading: true, roughness: 1 })); gm.castShadow = false; camp.add(gm);
  { // grass tufts
    const g = new THREE.ConeGeometry(.02, .2, 3); g.translate(0, .09, 0); const N = 4200, im = new THREE.InstancedMesh(g, std(0x5d7d47, { roughness: 1 }), N), M = new THREE.Object3D(); let i = 0;
    while (i < N) { const a = R() * 6.283, d = 3.6 + Math.pow(R(), 1.4) * 15, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 3.2 && z > -4 && z < 4.9) continue; M.position.set(x, -.03, z); M.rotation.set((R() - .5) * .5, R() * 3, (R() - .5) * .5); M.scale.setScalar(.5 + R() * 1.1); M.updateMatrix(); im.setMatrixAt(i++, M.matrix); }
    im.receiveShadow = true; camp.add(im); }
  { // pines
    const parts = [[1.25, 1.9, 1.5], [1.0, 1.7, 2.6], [.7, 1.5, 3.6]].map(([r, hh, y]) => { const c = new THREE.ConeGeometry(r, hh, 8); c.translate(0, y, 0); return c; }); const leaf = mergeGeometries(parts), trunk = new THREE.CylinderGeometry(.13, .18, 1.2, 6); trunk.translate(0, .5, 0);
    const N = 46, a = new THREE.InstancedMesh(leaf, std(0x24452f, { flatShading: true }), N), b = new THREE.InstancedMesh(trunk, std(0x4b3524), N), M = new THREE.Object3D();
    for (let i = 0; i < N; i++) { const side = i % 2 ? 1 : -1, x = side * (4.8 + R() * 13), z = i < 34 ? -3 - R() * 20 + (Math.abs(x) > 8 ? 6 : 0) : 26 + R() * 14; M.position.set(x, 0, z); M.rotation.y = R() * 6; M.scale.setScalar(.9 + R() * 1.1); M.updateMatrix(); a.setMatrixAt(i, M.matrix); b.setMatrixAt(i, M.matrix); }
    a.castShadow = true; camp.add(a, b); }
  { const m = std(0x6b7280, { flatShading: true }); for (let i = 0; i < 10; i++) { const s = .16 + R() * .3, o = mesh(new THREE.IcosahedronGeometry(s, 0), m, (R() < .5 ? -1 : 1) * (3.2 + R() * 4), s * .4, 1 + R() * 6); o.rotation.set(R() * 3, R() * 3, 0); camp.add(o); } }

  // ---------- tent ----------
  const HW = 2.1, WH = 1.45, RH = 2.95, D = 2.6, Y0 = .22; // half width, wall height, ridge height, half depth, deck
  const tent = new THREE.Group(); scene.add(tent);
  const planks = canvasTex(512, 512, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#8a6242', '#7c5739', '#916a49', '#805b3d'][i % 4]; g.fillRect(0, i * 64, 512, 64); g.fillStyle = 'rgba(30,18,10,.6)'; g.fillRect(0, i * 64, 512, 4); } });
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(1, 2);
  tent.add(mesh(new THREE.BoxGeometry(5.6, Y0, 7.6), std(0xffffff, { map: planks }), 0, Y0 / 2, .75));
  const shell = std(0xd9c39a, { side: THREE.DoubleSide, emissive: 0xff9142, emissiveIntensity: 0, transparent: true });
  const roofM = std(0xa98a5e, { side: THREE.DoubleSide, emissive: 0xff8a3a, emissiveIntensity: 0, transparent: true });
  const shellG = new THREE.Group(); shellG.position.y = Y0; tent.add(shellG);
  const pent = (door) => { const s = new THREE.Shape(); s.moveTo(-HW, 0); s.lineTo(HW, 0); s.lineTo(HW, WH); s.lineTo(0, RH); s.lineTo(-HW, WH); s.closePath(); if (door) { const p = new THREE.Path(); p.moveTo(-.72, .001); p.lineTo(-.72, 1.75); p.lineTo(.72, 1.75); p.lineTo(.72, .001); p.closePath(); s.holes.push(p); } return new THREE.ShapeGeometry(s); };
  const quad = (a, b, c, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return g; };
  const O = .38, sl = (RH - WH) / HW, ex = HW + O, ey = WH - O * sl; // roof overhang
  const wallL = quad([-HW, 0, -D], [-HW, 0, D], [-HW, WH, D], [-HW, WH, -D]), wallR = quad([HW, 0, D], [HW, 0, -D], [HW, WH, -D], [HW, WH, D]);
  const rL = quad([-ex, ey, D + .5], [0, RH, D + .5], [0, RH, -D - .3], [-ex, ey, -D - .3]), rR = quad([0, RH, D + .5], [ex, ey, D + .5], [ex, ey, -D - .3], [0, RH, -D - .3]);
  const front = mesh(pent(true), shell, 0, 0, D), back = mesh(pent(false), shell, 0, 0, -D);
  shellG.add(front, back, mesh(wallL, shell), mesh(wallR, shell), mesh(rL, roofM, 0, .03), mesh(rR, roofM, 0, .03));
  const flapM = std(0xb99a68, { side: THREE.DoubleSide, emissive: 0xff8a3a, emissiveIntensity: 0, transparent: true }), trimM = std(0x5b3d28, { transparent: true });
  const flapG = new THREE.PlaneGeometry(.74, 1.76); flapG.translate(.37, .88, 0);
  const flapL = new THREE.Group(), flapR = new THREE.Group(); flapL.position.set(-.73, 0, D + .02); flapR.position.set(.73, 0, D + .02); flapR.scale.x = -1; for (const f of [flapL, flapR]) f.add(mesh(flapG, flapM), mesh(new THREE.BoxGeometry(.035, 1.76, .03), trimM, .72, .88, .01));
  shellG.add(mesh(new THREE.BoxGeometry(1.6, .07, .06), trimM, 0, 1.79, D + .03), mesh(new THREE.BoxGeometry(.07, 1.8, .06), trimM, -.77, .9, D + .03), mesh(new THREE.BoxGeometry(.07, 1.8, .06), trimM, .77, .9, D + .03)); shellG.add(flapL, flapR);
  const woodM = std(0x7a5436), poles = new THREE.Group(); shellG.add(poles);
  for (const x of [-ex + .06, ex - .06]) for (const z of [D + .42, -D - .22]) poles.add(mesh(new THREE.CylinderGeometry(.045, .05, ey, 8), woodM, x, ey / 2, z));
  poles.add(mesh(new THREE.CylinderGeometry(.045, .045, 2 * D + .9, 8).rotateX(Math.PI / 2), woodM, 0, RH + .03, .1));
  // edges for the x-ray look
  const edgeM = new THREE.MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: 0, fog: false });
  const xr = []; const seg = (...p) => { for (let i = 0; i < p.length - 1; i++) xr.push(...p[i], ...p[i + 1]); };
  for (const z of [D, -D]) seg([-HW, 0, z], [HW, 0, z], [HW, WH, z], [0, RH, z], [-HW, WH, z], [-HW, 0, z]);
  for (const [x, y] of [[-HW, 0], [HW, 0], [HW, WH], [-HW, WH], [0, RH]]) seg([x, y, D], [x, y, -D]);
  seg([-.72, 0, D], [-.72, 1.75, D], [.72, 1.75, D], [.72, 0, D]);
  const edges = new THREE.Group(); shellG.add(edges);
  for (let i = 0; i < xr.length; i += 6) { const a = V(xr[i], xr[i + 1], xr[i + 2]), b = V(xr[i + 3], xr[i + 4], xr[i + 5]), L = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, L, 6), edgeM); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); edges.add(m); }
  // string lights on the front
  const bulbs = new THREE.Group(), bulbM = new THREE.MeshBasicMaterial({ color: 0xffd08a, fog: false, toneMapped: false }); shellG.add(bulbs);
  const bulbSp = new THREE.SpriteMaterial({ map: softDot, color: 0xffa245, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let i = 0; i <= 12; i++) { const k = i / 12, x = lerp(-ex, ex, k), y = lerp(RH, ey, Math.abs(k * 2 - 1)) - .1 - .1 * Math.sin(k * 6 * Math.PI) ** 2; const b = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), bulbM), s = new THREE.Sprite(bulbSp); b.position.set(x, y, D + .52); s.position.copy(b.position); s.scale.setScalar(.42); bulbs.add(b, s); }

  // interior: rug, beds, sleepers
  const inside = new THREE.Group(); inside.position.y = Y0; tent.add(inside);
  inside.add(mesh(new THREE.CylinderGeometry(1, 1, .02, 28), std(0xa3483a), 0, .02, 1.1));
  const sheet = std(0xf0ece2), headM = std(0xd9a07a), hairs = [0x1d1715, 0x2a1c16, 0x15120f, 0x241a14];
  const sleepers = new THREE.Group(), blankets = [];
  [[-1.02, 0x3f6ea8], [1.02, 0xb5654a]].forEach(([x], bi) => {
    inside.add(mesh(new THREE.BoxGeometry(1.7, .3, 2.15), woodM, x, .15, -1.35), mesh(new THREE.BoxGeometry(1.62, .18, 2.08), sheet, x, .38, -1.35));
    [-.39, .39].forEach((dx, j) => {
      const id = bi * 2 + j, small = bi === 1 ? .86 : 1, s = new THREE.Group(); s.position.set(x + dx, .47, -1.35);
      s.add(mesh(new THREE.BoxGeometry(.56, .12, .36), std(0xffffff), 0, .04, -.82));
      const hd = mesh(new THREE.SphereGeometry(.135 * small, 18, 14), headM, 0, .17, -.72), hr = mesh(new THREE.SphereGeometry(.148 * small, 18, 12, 0, 6.3, 0, 1.5), std(hairs[id]), 0, .172, -.735); hr.rotation.x = -1.28;
      const bg = new THREE.SphereGeometry(1, 22, 14, 0, 6.3, 0, Math.PI / 2); { const q = bg.attributes.position, f = (v, e) => Math.sign(v) * Math.abs(v) ** e; for (let i = 0; i < q.count; i++) q.setXYZ(i, f(q.getX(i), .62), f(q.getY(i), .7), f(q.getZ(i), .55)); bg.computeVertexNormals(); }
      const bl = mesh(bg, std([0x3d6fae, 0x4b86b8, 0xc4694b, 0xd48a4e][id]), 0, -.02, .16); bl.scale.set(.36, .25 * small, .82 * small); blankets.push(bl);
      const ink = std(0x4a2a20); for (const ex2 of [-1, 1]) { const eye = mesh(new THREE.TorusGeometry(.024 * small, .0055, 5, 10, Math.PI), ink, ex2 * .052 * small, .17 + .122 * small, -.7, false); eye.rotation.x = -Math.PI / 2; s.add(eye); }
      const nose = mesh(new THREE.SphereGeometry(.022 * small, 10, 8), headM, 0, .17 + .136 * small, -.665, false); s.add(nose);
      s.add(hd, hr, bl); sleepers.add(s);
    });
  }); inside.add(sleepers);

  // ---------- brazier (tungku tanah liat) ----------
  const clay = std(0xb5603c, { roughness: .95 }), clayD = std(0x7c3d26), coalsM = [];
  function makeBrazier() {
    const g = new THREE.Group();
    const pts = [[0, 0], [.17, 0], [.2, .05], [.15, .13], [.17, .2], [.27, .34], [.31, .42], [.31, .46], [.27, .46], [.25, .4], [.12, .3], [0, .29]].map(p => new THREE.Vector2(...p));
    g.add(mesh(new THREE.LatheGeometry(pts, 32), clay)); const hole = mesh(new THREE.BoxGeometry(.15, .1, .05), std(0x1a0d08), 0, .14, .155); g.add(hole);
    for (const s of [-1, 1]) { const ear = mesh(new THREE.TorusGeometry(.055, .02, 8, 14), clayD, s * .33, .4, 0); g.add(ear); }
    const m = std(0x2a2220, { emissive: 0xff4a12, emissiveIntensity: 2, flatShading: true }); coalsM.push(m); const r = rng(5);
    for (let i = 0; i < 17; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .2, c = mesh(new THREE.IcosahedronGeometry(.045 + r() * .03, 0), m, Math.cos(a) * d, .39 + r() * .06, Math.sin(a) * d); c.rotation.set(r() * 3, r() * 3, r() * 3); g.add(c); }
    g.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xff7a2a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); g.glow.position.y = .5; g.glow.scale.setScalar(1.5); g.add(g.glow);
    g.light = new THREE.PointLight(0xff8a3c, 6, 9, 1.6); g.light.position.y = .75; g.add(g.light); g.coal = m; return g;
  }
  const brz = makeBrazier(); scene.add(brz);

  // POV gloves that hold the brazier
  const gloves = new THREE.Group(); brz.add(gloves);
  for (const s of [-1, 1]) {
    const slv = std(0x2f5d7c), glv = std(0x20252e), g = new THREE.Group();
    const arm = mesh(new THREE.CapsuleGeometry(.085, .75, 6, 14), slv); arm.rotation.x = Math.PI / 2 - .42; arm.position.set(0, .2, .56);
    const cuff = mesh(new THREE.CylinderGeometry(.095, .095, .09, 16), std(0xe8e2d4)); cuff.rotation.x = Math.PI / 2 - .42; cuff.position.set(0, .05, .17);
    const palm = mesh(new THREE.SphereGeometry(.09, 16, 12), glv); palm.scale.set(.75, 1, 1.15); palm.position.set(0, 0, .04);
    const th = mesh(new THREE.CapsuleGeometry(.03, .07, 4, 8), glv, -s * .06, .05, .02); th.rotation.z = s * .7;
    g.add(arm, cuff, palm, th); g.position.set(s * .37, .4, .02); g.rotation.y = s * .2; gloves.add(g);
  }

  // family lanterns, one per person
  const lanterns = [-1.75, -1.25, 1.25, 1.75].map((x) => {
    const g = new THREE.Group(); g.position.set(x, Y0, D + .95);
    const dark = std(0x2b2f36); g.add(mesh(new THREE.CylinderGeometry(.12, .14, .05, 14), dark, 0, .03, 0), mesh(new THREE.ConeGeometry(.14, .1, 14), dark, 0, .4, 0), mesh(new THREE.TorusGeometry(.06, .01, 6, 14), dark, 0, .47, 0));
    g.gl = new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffb04a, transparent: true, opacity: .9 }); g.add(mesh(new THREE.CylinderGeometry(.09, .1, .3, 14), g.gl, 0, .2, 0, false));
    g.sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); g.sp.position.y = .22; g.sp.scale.setScalar(1.3); g.add(g.sp); tent.add(g); return g;
  });
  const inLight = new THREE.PointLight(0xffa860, 0, 9, 1.4); inLight.position.set(0, Y0 + 2.1, .3); tent.add(inLight);

  // ---------- CO gas ----------
  const NP = 1500, gasG = new THREE.BufferGeometry(), gasP = new Float32Array(NP * 3), gasC = new Float32Array(NP * 4); gasG.setAttribute('position', new THREE.BufferAttribute(gasP, 3)); gasG.setAttribute('color', new THREE.BufferAttribute(gasC, 4));
  const gasM = new THREE.PointsMaterial({ map: softDot, size: .2, transparent: true, depthWrite: false, vertexColors: true, fog: false, opacity: .95 });
  const gas = new THREE.Points(gasG, gasM); gas.frustumCulled = false; scene.add(gas);
  const rg = rng(99), gs = Array.from({ length: NP }, () => ({ a: rg(), b: rg(), c: rg(), d: rg(), e: rg(), f: rg() }));
  const roofAt = (x) => lerp(RH, WH, Math.abs(x) / HW) - .12;
  // src: brazier position, fill 0..1, mode 'in' | 'leak' | 'open'
  function setGas(src, fill, t, mode = 'in', tint = 1, box = null) {
    for (let i = 0; i < NP; i++) {
      const s = gs[i], birth = s.a * .92, k = clamp((fill - birth) / .16), alive = fill > birth ? 1 : 0;
      let tx, ty, tz;
      if (box) { tx = lerp(box[0], box[1], s.b); ty = lerp(box[2], box[3], s.c); tz = lerp(box[4], box[5], s.d); }
      else { tx = lerp(-HW + .15, HW - .15, s.b); tz = lerp(-D + .15, D - .15, s.c); ty = Y0 + .1 + s.d * (roofAt(tx) - .1); }
      const wob = .09; tx += Math.sin(t * .7 + s.e * 20) * wob; ty += Math.sin(t * .9 + s.f * 20) * wob; tz += Math.cos(t * .6 + s.d * 20) * wob;
      let x, y, z, vis = alive;
      const top = mode === 'in' ? Math.min(2.6, src.y + 2.2) : src.y + 1.1;
      if (mode === 'open' || (mode === 'leak' && s.e < .5)) { // drifts away in open air
        const life = ((t * .22 + s.a * 1) % 1); x = src.x + (s.b - .5) * (.4 + life * 1.5) + life * life * (mode === 'open' ? .9 : .8); y = src.y + .45 + life * 3.2; z = src.z + (s.c - .5) * (.3 + life * 1.8); vis = (1 - life) * Math.min(1, life * 8) * (fill > .02 ? 1 : 0) * .8;
      } else if (mode === 'leak') { // through the door gap, then into the tent
        const door = [(s.b - .5) * .9, Y0 + .3 + s.c * 1.3, D], k1 = clamp(k * 2.2), k2 = clamp(k * 2.2 - 1.2);
        x = lerp(lerp(src.x, door[0], k1), tx, k2); y = lerp(lerp(src.y + .45, door[1], k1), ty, k2); z = lerp(lerp(src.z, door[2], k1), tz, k2);
      } else { const k1 = smooth(0, .5, k), k2 = smooth(.35, 1, k); x = lerp(src.x + (s.b - .5) * .3 * k1, tx, k2); y = lerp(lerp(src.y + .45, top, k1), ty, k2); z = lerp(src.z + (s.c - .5) * .3 * k1, tz, k2); }
      gasP[i * 3] = x; gasP[i * 3 + 1] = y; gasP[i * 3 + 2] = z;
      const b = vis * (.45 + s.f * .5) * tint; gasC[i * 4] = 1; gasC[i * 4 + 1] = .015 + s.e * .03; gasC[i * 4 + 2] = .012; gasC[i * 4 + 3] = b;
    }
    gasG.attributes.position.needsUpdate = gasG.attributes.color.needsUpdate = true;
  }

  // ---------- studio sets (molecule, blood, bathroom) ----------
  const studio = new THREE.Group(); scene.add(studio);
  const phys = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: .8, clearcoatRoughness: .2, transparent: true, ...o });
  function molecule(cols, rs, gap) { const g = new THREE.Group(); g.mats = cols.map(c => phys(c)); g.add(mesh(new THREE.SphereGeometry(rs[0], 36, 24), g.mats[0], -gap, 0, 0), mesh(new THREE.SphereGeometry(rs[1], 36, 24), g.mats[1], gap, 0, 0)); return g; }
  const coBig = molecule([0x33383f, 0xe23b2e], [.72, .66], .5); studio.add(coBig);
  const key = new THREE.PointLight(0xffffff, 0, 30, 1); key.position.set(2.5, 3.5, 5); const rim = new THREE.PointLight(0xff5a3a, 0, 30, 1); rim.position.set(-4, 1, -2); studio.add(key, rim);

  const blood = new THREE.Group(); studio.add(blood);
  const disc = []; for (let i = 0; i <= 14; i++) { const r = i / 14; disc.push(new THREE.Vector2(r, .5 * Math.sqrt(Math.max(0, 1 - r * r)) * (.2072 + 2.0026 * r * r - 1.1228 * r ** 4) * 1.15 + .0)); }
  const discB = disc.slice(0, -1).reverse().map(p => new THREE.Vector2(p.x, -p.y)); const cellGeo = new THREE.LatheGeometry([...disc, ...discB], 40); 
  const cellM = std(0xd42a2f, { roughness: .45, side: THREE.DoubleSide }), hero = mesh(cellGeo, cellM, 0, 0, 0, false); hero.scale.setScalar(1.45); blood.add(hero);
  const rb = rng(41), minis = Array.from({ length: 20 }, () => { const m = mesh(cellGeo, cellM, 0, 0, 0, false); m.u = [rb(), rb(), rb(), rb()]; m.scale.setScalar(.45 + rb() * .3); blood.add(m); return m; });
  const tube = mesh(new THREE.CylinderGeometry(4.6, 4.6, 40, 40, 1, true), std(0x7a1420, { side: THREE.BackSide, roughness: .7 })); tube.rotation.x = Math.PI / 2; tube.castShadow = false; blood.add(tube);
  const slots = [[-.8, .5], [.8, .5], [-.8, -.5], [.8, -.5]].map(([x, z], i) => { const o2 = molecule([0x58b7ff, 0x58b7ff], [.21, .21], .15), co = molecule([0x2c3138, 0xff5a3a], [.24, .22], .17); blood.add(o2, co); return { x, z, o2, co, i }; });

  const bath = new THREE.Group(); studio.add(bath);
  const tiles = (c1, c2) => { const t = canvasTex(256, 256, (g) => { g.fillStyle = c2; g.fillRect(0, 0, 256, 256); g.fillStyle = c1; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  { const a = tiles('#9fc3c4', '#e4efee'); a.repeat.set(3, 3); const b = tiles('#58727a', '#8ca0a5'); b.repeat.set(3, 3);
    const back = mesh(new THREE.PlaneGeometry(5, 5), std(0xffffff, { map: a, roughness: .35 }), 0, 2.5, -1.6), left = mesh(new THREE.PlaneGeometry(5, 5), std(0xffffff, { map: a, roughness: .35 }), -1.9, 2.5, .9), fl = mesh(new THREE.PlaneGeometry(5, 5), std(0xffffff, { map: b, roughness: .4 }), 0, 0, .9); left.rotation.y = Math.PI / 2; fl.rotation.x = -Math.PI / 2; bath.add(back, left, fl);
    const wh = std(0xf5f6f7, { roughness: .35 }), met = std(0xb9c0c7, { metalness: .8, roughness: .3 }), dk = std(0x23272d);
    bath.add(mesh(new THREE.BoxGeometry(.72, 1.05, .34), wh, .55, 2.75, -1.4), mesh(new THREE.BoxGeometry(.4, .13, .02), dk, .55, 2.62, -1.22), mesh(new THREE.CylinderGeometry(.045, .045, .06, 14).rotateX(1.57), met, .33, 2.36, -1.21), mesh(new THREE.CylinderGeometry(.045, .045, .06, 14).rotateX(1.57), met, .45, 2.36, -1.21));
    bath.flame = new THREE.Mesh(new THREE.PlaneGeometry(.34, .08), new THREE.MeshBasicMaterial({ color: 0x55b4ff })); bath.flame.position.set(.55, 2.62, -1.2); bath.add(bath.flame);
    const pipe = (pts) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .05), 40, .028, 8), met); bath.add(pipe([[.35, 2.2, -1.42], [.35, 1.75, -1.5], [-.55, 1.75, -1.5], [-.55, 3.05, -1.5], [-.55, 3.15, -1.2]]));
    bath.add(mesh(new THREE.CylinderGeometry(.16, .12, .05, 20), met, -.55, 3.1, -1.15)); const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.72, 2.22, -1.42), V(.78, 1.7, -1.4), V(1.25, 1.5, -1.3), V(1.18, 1.16, -1.2)]), 30, .026, 8), std(0xe8792b)); bath.add(hose);
    const cyl = std(0x2f7fb8, { roughness: .5 }); bath.add(mesh(new THREE.CapsuleGeometry(.3, .5, 8, 22), cyl, 1.15, .58, -1.1), mesh(new THREE.CylinderGeometry(.24, .26, .1, 20), cyl, 1.15, .06, -1.1), mesh(new THREE.TorusGeometry(.17, .025, 8, 20).rotateX(1.57), cyl, 1.15, 1.16, -1.1), mesh(new THREE.CylinderGeometry(.05, .05, .12, 10), met, 1.15, 1.13, -1.1));
    bath.add(mesh(new THREE.BoxGeometry(.75, .08, .5), wh, -1.45, .95, -1.3), mesh(new THREE.CylinderGeometry(.26, .16, .12, 24), wh, -1.45, 1.03, -1.25)); }

  // ---------- frame ----------
  const night = { top: 0x071022, bot: 0x24406e, fog: 0x122036 }, dawn = { top: 0x6f93b8, bot: 0xe9cdb4, fog: 0x9fb0bd }, c1 = new THREE.Color(), c2 = new THREE.Color();
  const mix = (a, b, k, out) => out.copy(c1.set(a)).lerp(c2.set(b), k);
  const mCol = [[0x1c2c4a, 0x8ea6bd], [0x14233c, 0x6d879e], [0x0e1b2e, 0x4c6678]];

  function render(p) {
    const { set = 'camp', t = 0 } = p, isCamp = set === 'camp', dn = p.dawn || 0;
    camp.visible = sky.visible = isCamp && !p.black; tent.visible = isCamp; brz.visible = isCamp && p.brazier !== null; studio.visible = !isCamp; coBig.visible = set === 'mol'; blood.visible = set === 'blood'; bath.visible = set === 'bath';
    mix(night.top, dawn.top, dn, skyU.top.value); mix(night.bot, dawn.bot, dn, skyU.bot.value); mix(night.fog, dawn.fog, dn, scene.fog.color);
    mtn.forEach((m, i) => mix(mCol[i][0], mCol[i][1], dn, m.material.color)); camp.stars.material.opacity = 1 - dn;
    scene.background = isCamp && !p.black ? null : new THREE.Color(set === 'blood' ? 0x3a0a10 : set === 'bath' ? 0x1a2529 : 0x0a0f1a);
    scene.fog.near = set === 'blood' ? 5 : 14; scene.fog.far = set === 'blood' ? 17 : 70; if (set === 'blood') scene.fog.color.set(0x3a0a10);
    const st = !isCamp;
    hemi.intensity = st ? (set === 'bath' ? 1.5 : 1.1) : lerp(.95, 1.9, dn) * (p.dim ?? 1); hemi.color.set(st ? 0xffffff : dn > .5 ? 0xdbe6f0 : 0x7f9cd6);
    moon.intensity = st ? (set === 'bath' ? 1.6 : 1.2) : lerp(1.7, 2.3, dn) * (p.dim ?? 1); moon.color.set(st ? 0xffffff : dn > .5 ? 0xffe2c4 : 0xa9c4ff); moon.position.set(set === 'bath' ? 3 : -7, 12, 9);
    key.intensity = set === 'mol' || set === 'blood' ? 26 : 0; rim.intensity = set === 'mol' ? 30 : 0;

    if (isCamp) {
      const x = p.xray || 0, glow = p.glow ?? 1;
      shell.opacity = lerp(1, .07, x); flapM.opacity = lerp(1, .14, x); trimM.opacity = lerp(1, .25, x); flapM.emissiveIntensity = .3 * glow * (1 - x); roofM.opacity = lerp(1, .05, x); shell.depthWrite = roofM.depthWrite = x < .5; edgeM.opacity = x * .95; edges.visible = x > .02 && !p.noEdges;
      shellG.children.forEach(o => { if (o.isMesh) o.castShadow = x < .5; });
      shell.emissiveIntensity = .3 * glow * (1 - x); roofM.emissiveIntensity = .14 * glow * (1 - x); inLight.intensity = 9 * glow + x * 5; inside.visible = true; poles.visible = x < .5; bulbs.visible = x < .5; bulbSp.opacity = .6 * (p.bulbs ?? 1); bulbM.color.setHex(0xfff0c4).multiplyScalar(lerp(.25, 1, p.bulbs ?? 1));
      const door = p.door ?? 0; flapL.rotation.y = -door * 1.9; flapR.rotation.y = door * 1.9; flapL.visible = flapR.visible = true;
      sleepers.visible = p.sleepers !== false; blankets.forEach((b, i) => { b.scale.y = (i > 1 ? .215 : .25) * (1 + (p.breath ?? 1) * .07 * Math.sin(t * 2.1 + i)); });
      lanterns.forEach((l, i) => { const on = p.lanterns ? p.lanterns[i] : 0; l.visible = !!p.lanterns; l.gl.emissiveIntensity = on * 2.4; l.gl.color.setHex(on > .3 ? 0xfff0cc : 0x59606a); l.sp.material.opacity = on * .85; });
      if (brz.visible) {
        const b = p.brazier || { x: .55, y: Y0, z: 1.3 }; brz.position.set(b.x, b.y ?? Y0, b.z); brz.rotation.y = b.ry || 0; const ember = b.ember ?? 1, fl = 1 + .13 * Math.sin(t * 9) + .08 * Math.sin(t * 17 + 1);
        brz.coal.emissiveIntensity = 2.6 * ember * fl; brz.coal.color.setHex(ember > .35 ? 0x2a2220 : 0x9a9692); brz.glow.material.opacity = .75 * ember * fl; brz.light.intensity = 7 * ember * fl * (b.light ?? 1); gloves.visible = !!b.gloves;
      }
      gas.visible = !!p.gas; if (p.gas) { gasM.size = p.gas.size || .26; setGas(brz.position, p.gas.fill, t, p.gas.mode, p.gas.tint ?? 1); }
    } else if (set === 'mol') {
      gas.visible = false; coBig.rotation.set(.25 + Math.sin(t * .8) * .15, t * .9, .18); const o = p.op ?? 1; coBig.scale.setScalar(p.scale ?? 1); coBig.mats.forEach(m => { m.opacity = o; }); coBig.position.set(0, p.y || 0, 0);
    } else if (set === 'blood') {
      gas.visible = false; hero.rotation.set(.62, 0, Math.sin(t * .6) * .08); hero.position.y = Math.sin(t * 1.1) * .06;
      minis.forEach((m, i) => { const [a, b, c, d] = m.u, z = -12 + ((a * 16 + t * (1.6 + b)) % 16), an = c * 6.28, r = 1.9 + d * 1.9; m.position.set(Math.cos(an) * r, Math.sin(an) * r, z); m.rotation.set(t * (.4 + a) + i, t * .5 + i * 2, 0); });
      const S = 1.45, e = new THREE.Euler(.62, 0, Math.sin(t * .6) * .08);
      slots.forEach(s => { const k = clamp(p.swap * 4 - s.i), seat = V(s.x * S, .42 * S * .62 + .16, s.z * S).applyEuler(e); seat.y += hero.position.y; const k2 = smooth(0, 1, k), kick = smooth(.35, 1, k);
        s.o2.position.copy(seat).add(V(Math.sign(s.x) * kick * 3.2, kick * 1.9, kick * 2)); s.o2.rotation.set(kick * 5, kick * 4, .3 * s.i); s.o2.mats.forEach(m => m.opacity = 1 - smooth(.75, 1, k));
        s.o2.visible = k < 1; s.co.visible = k > 0; s.co.position.copy(V(Math.sign(s.x) * -.6, 3.4, 2.2)).lerp(seat, k2); s.co.rotation.set((1 - k2) * 5, .4 * s.i, 0); });
    } else if (set === 'bath') {
      gas.visible = p.fill > 0; bath.flame.material.color.setHex(0x55b4ff).multiplyScalar(1 + .25 * Math.sin(t * 14)); if (gas.visible) { gasM.size = .2; setGas(V(.55, 2.6, -1.0), p.fill, t, 'in', 1, [-1.8, 1.8, .1, 4.2, -1.5, 1.6]); }
    }
    const c = p.cam; cam.fov = c.fov || 42; cam.position.set(...c.p); cam.up.set(c.roll || 0, 1, 0); cam.lookAt(...c.l); cam.updateProjectionMatrix();
    renderer.render(scene, cam);
  }
  return { render, Y0, D };
}
