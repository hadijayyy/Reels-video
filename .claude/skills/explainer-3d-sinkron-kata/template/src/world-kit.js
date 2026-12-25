// Ready-made sets: open field, house with garage, closed room, mosque, shophouse, blood cells; well, hill, clutch and beach are in sets-outdoor.js; storm, truck, tower, cells and living in sets-city.js. Props: generator, phones, sleepers, gas, fan, cord.
// Use it instead of world.js:  import { createWorld } from './world-kit.js'   Example scenes: genset-co/src/main.js
// Everything is a pure function of p, so any frame can be drawn alone and in any order. Parameters are listed above render().
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { outdoorSets } from './sets-outdoor.js';
import { citySets } from './sets-city.js';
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
// Lambert looks the same as Standard on these matte props and draws much faster on a CPU.
const std = (color, { roughness, metalness, ...o } = {}) => new THREE.MeshLambertMaterial({ color, ...o });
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
  let tufts, trees; const rocks = new THREE.Group(); camp.add(rocks);
  { // grass tufts
    const g = new THREE.ConeGeometry(.02, .2, 3); g.translate(0, .09, 0); const N = 4200, im = new THREE.InstancedMesh(g, std(0x5d7d47, { roughness: 1 }), N), M = new THREE.Object3D(); let i = 0;
    while (i < N) { const a = R() * 6.283, d = 3.6 + Math.pow(R(), 1.4) * 15, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 3.2 && z > -4 && z < 4.9) continue; M.position.set(x, -.03, z); M.rotation.set((R() - .5) * .5, R() * 3, (R() - .5) * .5); M.scale.setScalar(.5 + R() * 1.1); M.updateMatrix(); im.setMatrixAt(i++, M.matrix); }
    im.receiveShadow = true; camp.add(im); tufts = im; }
  { // pines
    const parts = [[1.25, 1.9, 1.5], [1.0, 1.7, 2.6], [.7, 1.5, 3.6]].map(([r, hh, y]) => { const c = new THREE.ConeGeometry(r, hh, 8); c.translate(0, y, 0); return c; }); const leaf = mergeGeometries(parts), trunk = new THREE.CylinderGeometry(.13, .18, 1.2, 6); trunk.translate(0, .5, 0);
    const N = 46, a = new THREE.InstancedMesh(leaf, std(0x24452f, { flatShading: true }), N), b = new THREE.InstancedMesh(trunk, std(0x4b3524), N), M = new THREE.Object3D();
    for (let i = 0; i < N; i++) { const side = i % 2 ? 1 : -1, x = side * (4.8 + R() * 13), z = i < 34 ? -3 - R() * 20 + (Math.abs(x) > 8 ? 6 : 0) : 26 + R() * 14; M.position.set(x, 0, z); M.rotation.y = R() * 6; M.scale.setScalar(.9 + R() * 1.1); M.updateMatrix(); a.setMatrixAt(i, M.matrix); b.setMatrixAt(i, M.matrix); }
    a.castShadow = true; camp.add(a, b); trees = [a, b]; }
  { const m = std(0x6b7280, { flatShading: true }); for (let i = 0; i < 10; i++) { const s = .16 + R() * .3, o = mesh(new THREE.IcosahedronGeometry(s, 0), m, (R() < .5 ? -1 : 1) * (3.2 + R() * 4), s * .4, 1 + R() * 6); o.rotation.set(R() * 3, R() * 3, 0); rocks.add(o); } }

  // ---------- shared builders ----------
  const quadBox = (w, hh, d, m, x, y, z, p) => { const o = mesh(new THREE.BoxGeometry(w, hh, d), m, x, y, z); p.add(o); return o; };
  const edgeM = new THREE.MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: 0, fog: false });
  const edgesOf = (segs, p) => { const g = new THREE.Group(); p.add(g); for (const [a0, b0] of segs) { const a = V(...a0), b = V(...b0), L = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, L, 6), edgeM); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); g.add(m); } return g; };
  const boxSegs = (x0, x1, y0, y1, z0, z1) => { const s = []; for (const y of [y0, y1]) s.push([[x0, y, z0], [x1, y, z0]], [[x0, y, z1], [x1, y, z1]], [[x0, y, z0], [x0, y, z1]], [[x1, y, z0], [x1, y, z1]]); for (const x of [x0, x1]) for (const z of [z0, z1]) s.push([[x, y0, z], [x, y1, z]]); return s; };
  const see = (o) => { const ms = []; o.traverse(c => { if (c.isMesh && c.material.transparent && !ms.includes(c.material)) ms.push(c.material); }); return ms; };
  const T1 = { transparent: true, side: THREE.DoubleSide };
  const glowSprite = (c, s) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); o.scale.setScalar(s); return o; };

  // ---------- generator ----------
  const gen = new THREE.Group(); scene.add(gen); const genB = new THREE.Group(); gen.add(genB);
  { const red = std(0xd8432f, { roughness: .45 }), blk = std(0x22262d, { roughness: .6 }), gr = std(0x8d959f, { roughness: .5, metalness: .3 }), dk = std(0x3a4049);
    const tube = (a, b) => { const p = V(...a), q = V(...b), L = p.distanceTo(q), m = mesh(new THREE.CylinderGeometry(.028, .028, L, 10), blk); m.position.copy(p).lerp(q, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()); genB.add(m); };
    const x = .52, z = .34, h2 = .86; for (const s of [-1, 1]) { tube([s * x, .06, -z], [s * x, h2, -z]); tube([s * x, .06, z], [s * x, h2, z]); tube([s * x, h2, -z], [s * x, h2, z]); tube([s * x, .1, -z], [s * x, .1, z]); tube([-x, h2, s * z], [x, h2, s * z]); tube([-x, .1, s * z], [x, .1, s * z]); quadBox(.12, .06, .8, blk, s * .4, .03, 0, genB); }
    const tank = mesh(new THREE.CapsuleGeometry(.17, .62, 8, 20), red, 0, .74, 0); tank.rotation.z = Math.PI / 2; tank.scale.set(1, 1, 1.75); genB.add(tank); genB.add(mesh(new THREE.CylinderGeometry(.07, .07, .05, 18), blk, 0, .93, 0));
    quadBox(.42, .36, .46, gr, .2, .34, 0, genB); for (let i = 0; i < 5; i++) quadBox(.44, .02, .5, dk, .2, .22 + i * .065, 0, genB);
    const alt = mesh(new THREE.CylinderGeometry(.19, .19, .36, 24), dk, -.2, .33, 0); alt.rotation.z = Math.PI / 2; genB.add(alt);
    quadBox(.5, .34, .04, blk, -.2, .36, .34, genB); quadBox(.13, .13, .02, std(0xf1f3f5), -.32, .38, .37, genB); quadBox(.13, .13, .02, std(0xf1f3f5), -.14, .38, .37, genB); for (const ox of [-.32, -.14]) for (const s of [-1, 1]) { const hole = mesh(new THREE.CylinderGeometry(.013, .013, .02, 10).rotateX(1.57), blk, ox + s * .028, .38, .381); genB.add(hole); }
    gen.lamp = std(0x1f3325, { emissive: 0x3ddc84 }); genB.add(mesh(new THREE.SphereGeometry(.022, 12, 10), gen.lamp, -.02, .47, .37));
    const muf = mesh(new THREE.CylinderGeometry(.1, .1, .3, 20), gr, .5, .52, -.02); muf.rotation.x = Math.PI / 2; genB.add(muf); const pipe = mesh(new THREE.CylinderGeometry(.032, .032, .2, 12), dk, .66, .52, -.02); pipe.rotation.z = Math.PI / 2; genB.add(pipe); }
  const EXH = V(.78, .52, -.02);

  // ---------- phones ----------
  const cableM = std(0xe9edf2), phoneB = std(0x15181d, { roughness: .4 });
  function phone() { const g = new THREE.Group(); g.add(mesh(new RoundedBoxGeometry(.2, .025, .4, 3, .012), phoneB)); g.m = new THREE.MeshBasicMaterial({ color: 0x8fd2ff, toneMapped: false }); const s = new THREE.Mesh(new THREE.PlaneGeometry(.175, .365), g.m); s.rotation.x = -Math.PI / 2; s.position.y = .0135; g.add(s);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(.07, .12), new THREE.MeshBasicMaterial({ color: 0x3ddc84, toneMapped: false })); b.rotation.x = -Math.PI / 2; b.position.y = .0145; g.bat = b; g.add(b); g.gl = glowSprite(0x6fc0ff, .9); g.gl.position.y = .08; g.add(g.gl); return g; }
  const setPhone = (p, on) => { p.m.color.setHex(0x8fd2ff).multiplyScalar(lerp(.035, 1, on)); p.bat.visible = on > .3; p.gl.material.opacity = .5 * on; };
  const cable = (pts) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 40, .011, 8), cableM);
  const heroPhone = phone(); heroPhone.position.set(-.18, 1.0, .1); heroPhone.rotation.set(.22, .25, 0); const heroCable = cable([[-.14, .38, .39], [-.12, .36, .56], [.12, .55, .62], [.1, .9, .5], [-.1, 1.0, .33]]); const heroSet = new THREE.Group(); heroSet.add(heroPhone, heroCable); genB.add(heroSet);

  // ---------- sleepers ----------
  const headM = std(0xd9a07a), hairs = [0x1d1715, 0x2a1c16, 0x15120f];
  function sleeper(i, col) { const s = new THREE.Group(); s.add(mesh(new THREE.BoxGeometry(.78, .05, 2.1), std([0x7f5a45, 0x5d6f5a, 0x6a5a78][i % 3]), 0, .0, .05), mesh(new THREE.BoxGeometry(.56, .12, .36), std(0xf4f1ea), 0, .06, -.8));
    const hd = mesh(new THREE.SphereGeometry(.14, 20, 16), headM, 0, .2, -.72), hr = mesh(new THREE.SphereGeometry(.152, 20, 14, 0, 6.3, 0, 1.5), std(hairs[i % 3]), 0, .2, -.735); hr.rotation.x = -1.28;
    const bg = new THREE.SphereGeometry(1, 24, 16, 0, 6.3, 0, Math.PI / 2); { const q = bg.attributes.position, f = (a, e) => Math.sign(a) * Math.abs(a) ** e; for (let k = 0; k < q.count; k++) q.setXYZ(k, f(q.getX(k), .62), f(q.getY(k), .7), f(q.getZ(k), .55)); bg.computeVertexNormals(); }
    const bl = mesh(bg, std(col), 0, .01, .18); bl.scale.set(.36, .25, .82); s.bl = bl; const ink = std(0x4a2a20); for (const e of [-1, 1]) { const y = mesh(new THREE.TorusGeometry(.025, .006, 5, 10, Math.PI), ink, e * .054, .327, -.7, false); y.rotation.x = -Math.PI / 2; s.add(y); }
    s.add(mesh(new THREE.SphereGeometry(.022, 10, 8), headM, 0, .34, -.665, false), hd, hr, bl); return s; }

  // ---------- room (behind the mosque; also any closed room) ----------
  const room = new THREE.Group(); scene.add(room); const RX = 1.9, RZ = 2.5;
  { const w = std(0x9db3ae), fl = canvasTex(512, 512, g => { g.fillStyle = '#5f7f74'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(225,235,220,.28)'; g.lineWidth = 6; for (let i = 0; i < 4; i++) g.strokeRect(14, i * 128 + 12, 484, 104); });
    quadBox(RX * 2, .1, RZ * 2, std(0xffffff, { map: fl }), 0, -.05, 0, room); quadBox(RX * 2 + .2, 2.7, .1, w, 0, 1.35, -RZ, room); quadBox(.1, 2.7, RZ * 2, w, -RX - .05, 1.35, 0, room); quadBox(.1, 2.7, RZ * 2, w, RX + .05, 1.35, 0, room);
    quadBox(.92, 1.95, .06, std(0x6a4630), .95, .98, -RZ + .07, room); room.add(mesh(new THREE.SphereGeometry(.04, 12, 10), std(0xd9b45a), .6, .95, -RZ + .13)); room.win = new THREE.MeshBasicMaterial({ color: 0x24406e }); const wn = new THREE.Mesh(new THREE.PlaneGeometry(.9, .55), room.win); wn.position.set(-.75, 1.95, -RZ + .06); room.add(wn); quadBox(1.0, .05, .05, std(0xe8ece8), -.75, 1.66, -RZ + .08, room); quadBox(.04, .55, .04, std(0xe8ece8), -.75, 1.95, -RZ + .08, room);
    quadBox(1.5, .07, .16, std(0xf4f5f7), 0, .035, -.62, room); }
  const phones = Array.from({ length: 5 }, (_, i) => { const p = phone(), g = new THREE.Group(), x = -1.12 + i * .56; p.position.set(x, .02, -.12); p.rotation.y = (i - 2) * .06; g.add(p, cable([[-.56 + i * .28, .08, -.58], [-.56 + i * .28, .12, -.46], [x, .03, -.4], [x, .02, -.31]])); g.p = p; room.add(g); return g; });
  const strip = cable([[-.75, .06, -.62], [-1.2, .02, -.8], [-1.25, .02, -1.1], [-1.05, .3, -1.25]]); room.add(strip);
  const beds = [[-1.12, 0x3d6fae], [0, 0xc4694b], [1.12, 0x5b8f6a]].map(([x, c], i) => { const s = sleeper(i, c); s.position.set(x, .03, 1.35); room.add(s); return s; });
  const fan = new THREE.Group(); fan.position.set(1.35, 0, -1.2); fan.rotation.y = -.5; room.add(fan); fan.add(mesh(new THREE.CylinderGeometry(.24, .26, .05, 24), std(0xe9edf2), 0, .03, 0), mesh(new THREE.CylinderGeometry(.025, .025, 1.1, 10), std(0xe9edf2), 0, .58, 0)); const cage = mesh(new THREE.TorusGeometry(.36, .018, 8, 32), std(0xe9edf2), 0, 1.3, .1), blades = new THREE.Group(); blades.position.set(0, 1.3, .1); for (let i = 0; i < 3; i++) { const b = mesh(new THREE.CircleGeometry(.3, 14, 0, .95), std(0x58b7ff, { side: THREE.DoubleSide })); b.rotation.z = i * 2.094; blades.add(b); } fan.add(cage, blades);
  const roomL = new THREE.PointLight(0xd8e4f2, 0, 12, 1.2); roomL.position.set(0, 2.5, .8); room.add(roomL); const phoneL = new THREE.PointLight(0x7cc4ff, 0, 4, 1.6); phoneL.position.set(0, .6, -.1); room.add(phoneL);

  // ---------- house with a garage ----------
  const house = new THREE.Group(); scene.add(house); const HX = 2.5, HZ0 = -3.6, HZ1 = 0, WH = 2.2, RH = 3.5;
  { const wm = std(0xe6d4b4, { ...T1, emissive: 0xffa24a, emissiveIntensity: .12 }), rm = std(0x8c4a3a, T1), tm = std(0x5b3d28, T1);
    const sh = new THREE.Shape(); sh.moveTo(-HX, 0); sh.lineTo(HX, 0); sh.lineTo(HX, WH); sh.lineTo(0, RH); sh.lineTo(-HX, WH); sh.closePath(); const hole = (x0, x1, y0, y1) => { const p = new THREE.Path(); p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.closePath(); sh.holes.push(p); };
    hole(-.75, .1, .002, 1.75); hole(-2.05, -1.2, .8, 1.6); hole(.55, 2.2, .002, 1.75); house.add(mesh(new THREE.ShapeGeometry(sh), wm, 0, 0, HZ1));
    const s2 = new THREE.Shape(sh.getPoints()); house.add(mesh(new THREE.ShapeGeometry(s2), wm, 0, 0, HZ0)); for (const s of [-1, 1]) { house.add(mesh(new THREE.BoxGeometry(.06, WH, HZ1 - HZ0), wm, s * HX, WH / 2, (HZ0 + HZ1) / 2)); const L = Math.hypot(HX + .3, (RH - WH) * (HX + .3) / HX), r = mesh(new THREE.BoxGeometry(L, .09, HZ1 - HZ0 + .7), rm, s * (HX + .3) / 2, RH - (RH - WH) * (HX + .3) / HX / 2 + .06, (HZ0 + HZ1) / 2); r.rotation.z = -s * Math.atan2(RH - WH, HX); house.add(r); }
    house.add(mesh(new THREE.BoxGeometry(.06, WH, HZ1 - HZ0), wm, .35, WH / 2, (HZ0 + HZ1) / 2)); quadBox(5.2, .06, 5.6, std(0x9a8f80), 0, -.0, -1.0, house);
    for (const [x0, x1, y0, y1] of [[-.75, .1, 0, 1.75], [-2.05, -1.2, .8, 1.6], [.55, 2.2, 0, 1.75]]) { quadBox(x1 - x0 + .14, .07, .08, tm, (x0 + x1) / 2, y1 + .03, .03, house); quadBox(.07, y1 - y0, .08, tm, x0 - .03, (y0 + y1) / 2, .03, house); quadBox(.07, y1 - y0, .08, tm, x1 + .03, (y0 + y1) / 2, .03, house); if (y0) quadBox(x1 - x0 + .14, .07, .08, tm, (x0 + x1) / 2, y0 - .03, .03, house); }
    house.ms = see(house); house.ed = edgesOf([...[HZ0, HZ1].flatMap(z => [[[-HX, 0, z], [HX, 0, z]], [[HX, 0, z], [HX, WH, z]], [[HX, WH, z], [0, RH, z]], [[0, RH, z], [-HX, WH, z]], [[-HX, WH, z], [-HX, 0, z]]]), ...[[-HX, 0], [HX, 0], [HX, WH], [-HX, WH], [0, RH], [.35, 0], [.35, WH]].map(([x, y]) => [[x, y, HZ0], [x, y, HZ1]])], house);
    house.sl = [sleeper(0, 0x3d6fae), sleeper(1, 0xc4694b)]; house.sl.forEach((s, i) => { s.position.set(-1.75 + i * .95, .05, -2.2); house.add(s); }); house.L = new THREE.PointLight(0xffb468, 0, 8, 1.3); house.L.position.set(-.9, 1.9, -1.2); house.add(house.L); }

  const cordG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.25, .42, 6.75], [1.0, .06, 7.0], [.1, .05, 6.2], [.5, .05, 4.4], [-.5, .05, 2.6], [-.2, .06, 1.0], [-.32, .06, -.8]].map(q => V(...q))), 160, .045, 8), cord = mesh(cordG, new THREE.MeshBasicMaterial({ color: 0xffb347 })); house.add(cord);
  const dist = Array.from({ length: 9 }, (_, i) => { const m = mesh(new THREE.BoxGeometry(.16, .05, .38), new THREE.MeshBasicMaterial({ color: 0x3ddc84, toneMapped: false }), 1.4, .08, 5.55 - i * .62, false); house.add(m); return m; });

  // ---------- mosque ----------
  const mosque = new THREE.Group(); scene.add(mosque);
  { const w = std(0xe9ece4), g = std(0x3f8f78, { roughness: .5 }), gold = std(0xe2b64f, { roughness: .35, metalness: .4 }); mosque.lit = new THREE.MeshBasicMaterial({ color: 0xffcf86, toneMapped: false });
    quadBox(5.0, 2.3, 3.8, w, 0, 1.15, -1.9, mosque); quadBox(5.3, .22, 4.1, g, 0, 2.4, -1.9, mosque); quadBox(2.4, .5, 2.4, w, 0, 2.7, -1.9, mosque); const dome = mesh(new THREE.SphereGeometry(1.2, 32, 20, 0, 6.3, 0, 1.75), g, 0, 3.2, -1.9); dome.scale.y = 1.12; mosque.add(dome); mosque.add(mesh(new THREE.CylinderGeometry(.03, .03, .5, 10), gold, 0, 4.75, -1.9)); const cr = mesh(new THREE.TorusGeometry(.14, .032, 10, 24, 4.6), gold, 0, 5.1, -1.9); cr.rotation.z = 2.35; mosque.add(cr);
    const arch = (r, hh) => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hh); s.absarc(0, hh, r, 0, Math.PI, false); s.closePath(); return new THREE.ShapeGeometry(s, 20); };
    for (const x of [-1.7, 0, 1.7]) { const big = x === 0, f = new THREE.Mesh(arch(big ? .62 : .46, big ? 1.1 : .75), g), d = new THREE.Mesh(arch(big ? .5 : .36, big ? 1.1 : .75), mosque.lit); f.position.set(x, big ? 0 : .45, .012); d.position.set(x, big ? 0 : .45, .024); mosque.add(f, d); } quadBox(5.6, .12, 5.2, std(0xb9b4a6), 0, 0, -1.4, mosque);
    mosque.gl = glowSprite(0xffb45a, 4.5); mosque.gl.position.set(0, 1.1, .5); mosque.add(mosque.gl); mosque.L = new THREE.PointLight(0xffc27a, 0, 9, 1.5); mosque.L.position.set(0, 1.2, 1.6); mosque.add(mosque.L); }

  // ---------- shophouse ----------
  const ruko = new THREE.Group(); scene.add(ruko);
  { const w = std(0xd8dfe6, T1), sideM = std(0x5d6a78), shut = canvasTex(64, 256, g => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#8e99a5' : '#aab4bf'; g.fillRect(0, i * 16, 64, 16); } }), sm = std(0xffffff, { map: shut, ...T1 }), aw = std(0x3d7fc4, T1), wn = std(0x26354a, T1);
    quadBox(3.2, 4.6, .08, w, 0, 2.3, 0, ruko); quadBox(.08, 4.6, 3.6, w, -1.6, 2.3, -1.8, ruko); quadBox(.08, 4.6, 3.6, w, 1.6, 2.3, -1.8, ruko); quadBox(3.3, .12, 3.8, w, 0, 4.62, -1.8, ruko); quadBox(2.7, 1.95, .06, sm, 0, 1.0, .06, ruko); quadBox(3.2, .5, .5, aw, 0, 2.3, .25, ruko); for (const x of [-.75, .75]) quadBox(.85, .9, .05, wn, x, 3.5, .05, ruko);
    for (const s of [-1, 1]) { quadBox(3.0, 4.2 - .2 * s, 3.6, sideM, s * 3.15, 2.1, -1.85, ruko); quadBox(2.5, 1.9, .06, std(0x47525e), s * 3.15, .97, .0, ruko); } quadBox(9.4, .1, 3, std(0x4b5058), 0, -.02, 1.2, ruko);
    ruko.ms = see(ruko); ruko.ed = edgesOf([...boxSegs(-1.6, 1.6, 0, 4.6, -3.6, 0), [[-1.6, 2.2, 0], [1.6, 2.2, 0]]], ruko); }

  // ---------- blood ----------
  const studio = new THREE.Group(); scene.add(studio);
  const phys = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: .8, clearcoatRoughness: .2, transparent: true, ...o });
  function molecule(cols, rs, gap) { const g = new THREE.Group(); g.mats = cols.map(c => phys(c)); g.add(mesh(new THREE.SphereGeometry(rs[0], 36, 24), g.mats[0], -gap, 0, 0), mesh(new THREE.SphereGeometry(rs[1], 36, 24), g.mats[1], gap, 0, 0)); return g; }
  const key = new THREE.PointLight(0xffffff, 0, 30, 1); key.position.set(2.5, 3.5, 5); const rim = new THREE.PointLight(0xff5a3a, 0, 30, 1); rim.position.set(-4, 1, -2); studio.add(key, rim);

  const blood = new THREE.Group(); studio.add(blood);
  const disc = []; for (let i = 0; i <= 14; i++) { const r = i / 14; disc.push(new THREE.Vector2(r, .5 * Math.sqrt(Math.max(0, 1 - r * r)) * (.2072 + 2.0026 * r * r - 1.1228 * r ** 4) * 1.15 + .0)); }
  const discB = disc.slice(0, -1).reverse().map(p => new THREE.Vector2(p.x, -p.y)); const cellGeo = new THREE.LatheGeometry([...disc, ...discB], 40); 
  const cellM = std(0xd42a2f, { roughness: .45, side: THREE.DoubleSide }), hero = mesh(cellGeo, cellM, 0, 0, 0, false); hero.scale.setScalar(1.45); blood.add(hero);
  const rb = rng(41), minis = Array.from({ length: 20 }, () => { const m = mesh(cellGeo, cellM, 0, 0, 0, false); m.u = [rb(), rb(), rb(), rb()]; m.scale.setScalar(.45 + rb() * .3); blood.add(m); return m; });
  const tube = mesh(new THREE.CylinderGeometry(4.6, 4.6, 40, 40, 1, true), std(0x7a1420, { side: THREE.BackSide, roughness: .7 })); tube.rotation.x = Math.PI / 2; tube.castShadow = false; blood.add(tube);
  const slots = [[-.8, .5], [.8, .5], [-.8, -.5], [.8, -.5]].map(([x, z], i) => { const o2 = molecule([0x58b7ff, 0x58b7ff], [.21, .21], .15), co = molecule([0x2c3138, 0xff5a3a], [.24, .22], .17); blood.add(o2, co); return { x, z, o2, co, i }; });


  // ---------- CO gas ----------
  const NP = 1500, gasG = new THREE.BufferGeometry(), gasP = new Float32Array(NP * 3), gasC = new Float32Array(NP * 4); gasG.setAttribute('position', new THREE.BufferAttribute(gasP, 3)); gasG.setAttribute('color', new THREE.BufferAttribute(gasC, 4));
  const gasM = new THREE.PointsMaterial({ map: softDot, size: .2, transparent: true, depthWrite: false, vertexColors: true, fog: false, opacity: .95 });
  const gas = new THREE.Points(gasG, gasM); gas.frustumCulled = false; scene.add(gas);
  const rg = rng(99), gs = Array.from({ length: NP }, () => ({ a: rg(), b: rg(), c: rg(), d: rg(), e: rg(), f: rg() }));
  // g: { fill 0..1, box [x0,x1,y0,y1,z0,z1] to fill, via [[x,y,z,spread], …] openings, open: share that drifts away outside }
  function setGas(src, dir, g, t) {
    const [x0, x1, y0, y1, z0, z1] = g.box || [0, 0, 0, 0, 0, 0], open = g.open || 0;
    for (let i = 0; i < NP; i++) { const s = gs[i], k = clamp((g.fill - s.a * .92) / .16); let x, y, z, vis = g.fill > s.a * .92 ? 1 : 0;
      if (s.e < open) { const l = (t * .24 + s.a) % 1; x = src.x + dir.x * l * 2.2 + (s.b - .5) * (.12 + l * 1.5); y = src.y + l * 1.9 + (s.d - .5) * l * .8; z = src.z + dir.z * l * 2.2 + (s.c - .5) * (.12 + l * 1.5); vis = (1 - l) * Math.min(1, l * 10) * (g.fill > .02 ? .85 : 0); }
      else { const tx = lerp(x0, x1, s.b) + Math.sin(t * .7 + s.e * 20) * .09, ty = lerp(y0, y1, s.c) + Math.sin(t * .9 + s.f * 20) * .09, tz = lerp(z0, z1, s.d) + Math.cos(t * .6 + s.d * 20) * .09, v = g.via && g.via[i % g.via.length];
        const m = v ? [v[0] + (s.b - .5) * v[3], v[1] + (s.c - .5) * v[3], v[2]] : [src.x + dir.x * .5 + (s.b - .5) * .4, Math.min(y1, src.y + 1.1 + s.c * .4), src.z + dir.z * .5 + (s.d - .5) * .4], a = smooth(0, .55, k), b = smooth(.4, 1, k);
        x = lerp(lerp(src.x, m[0], a), tx, b); y = lerp(lerp(src.y, m[1], a), ty, b); z = lerp(lerp(src.z, m[2], a), tz, b); }
      gasP[i * 3] = x; gasP[i * 3 + 1] = y; gasP[i * 3 + 2] = z; gasC[i * 4] = 1; gasC[i * 4 + 1] = .015 + s.e * .03; gasC[i * 4 + 2] = .012; gasC[i * 4 + 3] = vis * (.45 + s.f * .5) * (g.tint ?? 1); }
    gasG.attributes.position.needsUpdate = gasG.attributes.color.needsUpdate = true;
  }

  const more = outdoorSets({ scene, std, mesh, canvasTex, softDot, rng, sky }), city = citySets({ scene, std, mesh, canvasTex, softDot, rng, kit: more.kit }), flat = ['well', 'hill', ...city.sets];

  // ---------- frame ----------
  const day = { top: 0x3f83c6, bot: 0xcfe4ee, fog: 0xc3d8e2 }, gale = { top: 0x36424f, bot: 0x9aa7af, fog: 0x86949d }, white = new THREE.Color(0xe6f0ff);
  const night = { top: 0x071022, bot: 0x24406e, fog: 0x122036 }, dawn = { top: 0x5f86b4, bot: 0xf0c39c, fog: 0x9fb0bd }, c1 = new THREE.Color(), c2 = new THREE.Color();
  const mix = (a, b, k, out) => out.copy(c1.set(a)).lerp(c2.set(b), k), mCol = [[0x1c2c4a, 0x8ea6bd], [0x14233c, 0x6d879e], [0x0e1b2e, 0x4c6678]];
  const xr = (o, x) => { o.ms.forEach(m => { m.opacity = lerp(1, .07, x); m.depthWrite = x < .5; }); o.traverse(c => { if (c.isMesh && o.ms.includes(c.material)) c.castShadow = x < .5; }); o.ed.visible = x > .02; edgeM.opacity = x * .95; };
  /** p: { set: open|house|mosque|ruko|room|blood, t, dawn, gen: { x,y,z,ry,s,on,phone } | null, gas, xray, lit, phones[5], away 0..1, beds 0..3, fan, swap, cam } */
  let shKey;
  function render(p) {
    const { set = 'open', t = 0 } = p, blo = set === 'blood', inr = set === 'room', stu = set === 'clutch' || set === 'cells' || set === 'living', out = !blo && !inr && !stu, dn = p.day ? 1 : p.dawn || 0, D = p.gale ? gale : p.day ? day : dawn, fl = p.flash || 0, x = p.xray || 0;
    camp.visible = out && set !== 'beach' && set !== 'truck' && set !== 'tower'; sky.visible = out; gm.visible = tufts.visible = trees[0].visible = trees[1].visible = !flat.includes(set); rocks.visible = gm.visible; studio.visible = blood.visible = blo; room.visible = inr; house.visible = set === 'house'; mosque.visible = set === 'mosque'; ruko.visible = set === 'ruko';
    mix(night.top, D.top, dn, skyU.top.value); mix(night.bot, D.bot, dn, skyU.bot.value); mix(night.fog, D.fog, dn, scene.fog.color); mtn.forEach((m, i) => mix(mCol[i][0], mCol[i][1], dn, m.material.color)); camp.stars.material.opacity = 1 - dn; if (fl) { skyU.top.value.lerp(white, fl * .6); skyU.bot.value.lerp(white, fl * .75); }
    scene.background = out ? null : new THREE.Color(blo ? 0x3a0a10 : 0x0a1220); scene.fog.near = blo ? 5 : 14; scene.fog.far = blo ? 17 : 70; if (blo) scene.fog.color.set(0x3a0a10);
    hemi.intensity = (blo ? 1.1 : inr ? lerp(.75, 1.7, dn) : lerp(1.05, 1.9, dn)) * (p.dim ?? 1); hemi.color.set(blo ? 0xffffff : dn > .5 ? 0xe6e4e0 : 0x7f9cd6); moon.intensity = (blo ? 1.2 : inr ? lerp(.55, 1.5, dn) : lerp(1.8, 2.3, dn)) * (p.dim ?? 1); moon.color.set(blo ? 0xffffff : dn > .5 ? 0xffe2c4 : 0xa9c4ff); key.intensity = blo ? 26 : 0; rim.intensity = 0;
    if (p.gale) hemi.intensity *= 1.45; if (fl) { hemi.intensity += fl * 2.2; moon.intensity += fl * 2; } const g = p.gen; gen.visible = !!g && !blo; if (g) { const on = g.on ?? 1; gen.position.set(g.x || 0, g.y || 0, g.z || 0); gen.rotation.y = g.ry || 0; gen.scale.setScalar(g.s || 1); genB.position.set(Math.sin(t * 61) * .006 * on, Math.abs(Math.sin(t * 47)) * .008 * on, 0); gen.lamp.emissiveIntensity = 2.5 * on; heroSet.visible = !!g.phone; setPhone(heroPhone, on * (.92 + .08 * Math.sin(t * 5))); }
    if (set === 'house') { cord.visible = !!p.cord; dist.forEach((d, i) => { d.visible = (p.dist || 0) * 9 > i; }); cordG.setDrawRange(0, Math.floor((p.cord || 0) * 160) * 48); xr(house, x); house.L.intensity = 9 * (p.lit ?? 1) + x * 4; house.sl.forEach(s => { s.visible = p.sleep !== false; }); }
    if (set === 'ruko') xr(ruko, x);
    if (set === 'mosque') { const l = p.lit ?? 1; mosque.lit.color.setHex(0xffcf86).multiplyScalar(lerp(.09, 1, l)); mosque.gl.material.opacity = .55 * l * (1 - dn * .7); mosque.L.intensity = 14 * l; }
    if (inr) { strip.visible = !!p.gen; const ph = p.phones || [1, 1, 1, 1, 1], aw = p.away || 0; phones.forEach((q, i) => { const go = i === 0 || i === 4; setPhone(q.p, ph[i]); q.visible = !(go && aw >= 1); q.position.set(go ? (i ? 1 : -1) * aw * 1.6 : 0, 0, go ? aw * 3.2 : 0); }); phoneL.intensity = 1.1 * ph.reduce((a, b) => a + b); roomL.intensity = (p.lamp ?? .8) * 8; room.win.color.setHex(dn > .5 ? 0xf0d2b0 : 0x24406e); beds.forEach((b, i) => { b.visible = i < (p.beds ?? 3); b.bl.scale.y = .25 * (1 + (p.breath ?? 1) * .07 * Math.sin(t * 2.1 + i)); }); fan.visible = !!p.fan; blades.rotation.z = t * 17; }
    more.update(p); city.update(p);
    gas.visible = !!p.gas && (!!g || !!p.gas.src); if (gas.visible) { gen.updateMatrixWorld(true); const s = p.gas.src ? V(...p.gas.src) : EXH.clone().applyMatrix4(gen.matrixWorld), d = V(1, 0, 0).applyAxisAngle(V(0, 1, 0), p.gas.src ? 0 : gen.rotation.y); gasM.size = p.gas.size || .24; setGas(s, d, p.gas, t); }
    if (blo) { gas.visible = false; hero.rotation.set(.62, 0, Math.sin(t * .6) * .08); hero.position.y = Math.sin(t * 1.1) * .06;
      minis.forEach((m, i) => { const [a, b, c, d] = m.u, z = -12 + ((a * 16 + t * (1.6 + b)) % 16), an = c * 6.28, r = 1.9 + d * 1.9; m.position.set(Math.cos(an) * r, Math.sin(an) * r, z); m.rotation.set(t * (.4 + a) + i, t * .5 + i * 2, 0); });
      const S = 1.45, e = new THREE.Euler(.62, 0, Math.sin(t * .6) * .08);
      slots.forEach(s => { const k = clamp(p.swap * 4 - s.i), seat = V(s.x * S, .42 * S * .62 + .16, s.z * S).applyEuler(e); seat.y += hero.position.y; const k2 = smooth(0, 1, k), kick = smooth(.35, 1, k);
        s.o2.position.copy(seat).add(V(Math.sign(s.x) * kick * 3.2, kick * 1.9, kick * 2)); s.o2.rotation.set(kick * 5, kick * 4, .3 * s.i); s.o2.mats.forEach(m => m.opacity = 1 - smooth(.75, 1, k));
        s.o2.visible = k < 1; s.co.visible = k > 0; s.co.position.copy(V(Math.sign(s.x) * -.6, 3.4, 2.2)).lerp(seat, k2); s.co.rotation.set((1 - k2) * 5, .4 * s.i, 0); }); }
    const c = p.cam; cam.fov = c.fov || 42; cam.position.set(...c.p); cam.up.set(0, 1, 0); cam.lookAt(...c.l); cam.updateProjectionMatrix();
    // the light never moves, so shadows are redrawn only when an object does
    const now = p.fan ? NaN : JSON.stringify({ ...p, t: 0, cam: 0, gas: 0, lamp: 0, dawn: 0, lit: 0, phones: 0, breath: 0, heat: 0, smoke: 0, light: 0, wave: 0, flow: 0, feed: 0, side: 0, rain: 0, flash: 0, bolt: 0, extra: 0, ground: 0, path: 0, shell: 0, fire: 0, plume: 0, burn: 0, zone: 0, mark: 0, mirror: 0, mring: 0, hl: 0, hot: 0, phone: 0 }); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = now !== shKey; shKey = now;
    renderer.render(scene, cam);
  }
  return { render };
}
