// Starter 3D world: night camp with a tent and a charcoal brazier. Replace the objects for your topic.
// Rule: render(p) is a pure function of p, so any frame can be drawn alone and in any order. Seeded random only.
// Bigger example with interiors, blood cells and a bathroom: glamping-co/src/world.js
import * as THREE from 'three';
const lerp = (a, b, k) => a + (b - a) * k, frac = x => x - Math.floor(x), rnd = i => frac(Math.sin(i * 127.1 + 11.7) * 43758.5453);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...o });
export function createWorld(canvas, w, h) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(w, h, false);
  r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.2;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, w / h, .1, 300); scene.background = new THREE.Color(0x14233f); scene.fog = new THREE.Fog(0x14233f, 16, 60);
  const add = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  scene.add(new THREE.HemisphereLight(0x86a4e0, 0x1a1c18, 1.1)); const moon = new THREE.DirectionalLight(0xa9c4ff, 1.8); moon.position.set(-7, 12, 9); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 40 }); moon.shadow.normalBias = .03; scene.add(moon);
  add(new THREE.PlaneGeometry(160, 160), std(0x24392c)).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 26; i++) { const s = 1 + rnd(i) * 1.1, x = (i % 2 ? 1 : -1) * (6 + rnd(i + 50) * 14), z = -5 - rnd(i + 90) * 16; for (let k = 0; k < 3; k++) add(new THREE.ConeGeometry((1.5 - k * .35) * s, 2 * s, 7), std(0x1b4034), x, (1.4 + k * 1.1) * s, z); }
  // tent: gable front, two roof planes, door
  const shape = new THREE.Shape([[-2.4, 0], [2.4, 0], [2.4, 1.6], [0, 3.5], [-2.4, 1.6]].map(p => new THREE.Vector2(...p))), wall = std(0xe7d3b0, { emissive: 0xff9a45, emissiveIntensity: .3, transparent: true });
  add(new THREE.ExtrudeGeometry(shape, { depth: 5, bevelEnabled: false }), wall, 0, 0, -5);
  for (const s of [-1, 1]) { const o = add(new THREE.BoxGeometry(3.4, .1, 5.6), std(0x3a2a22), s * 1.36, 2.52, -2.5); o.rotation.z = -s * Math.atan2(1.9, 2.4); }
  add(new THREE.BoxGeometry(1.7, 1.9, .08), std(0xb98645, { emissive: 0xff9a45, emissiveIntensity: .35 }), 0, .95, .04);
  // brazier + its light
  const pot = new THREE.Group(); scene.add(pot); add(new THREE.CylinderGeometry(.62, .34, .5, 24, 1, true), std(0x3b2a26, { side: THREE.DoubleSide }), 0, .55, 0, pot); add(new THREE.CylinderGeometry(.3, .4, .3, 20), std(0x2a1d1b), 0, .15, 0, pot);
  const coal = std(0x1d1a1a, { emissive: 0xff4a10 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, d = .42 * Math.sqrt(i / 26), o = add(new THREE.DodecahedronGeometry(.12), coal, Math.cos(a) * d, .74, Math.sin(a) * d, pot); o.rotation.set(i, i * 2, 0); }
  const fire = new THREE.PointLight(0xff8a3a, 9, 12, 1.8); fire.position.y = 1.5; pot.add(fire);
  // gas: points that drift from the brazier to the tent
  const N = 700, pos = new Float32Array(N * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#fff0'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const gasM = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: 0xff4b3a, size: .3, transparent: true, opacity: .75, depthWrite: false }), gas = new THREE.Points(geo, gasM); gas.frustumCulled = false; scene.add(gas);
  /** p: { t, cam, brazier: [x, z], ember 0..1, gas 0..1, xray 0..1 } */
  function render({ t, cam: k, brazier = [1.6, 2.6], ember = 1, gas: fill = 0, xray = 0 }) {
    pot.position.set(brazier[0], 0, brazier[1]); coal.emissiveIntensity = ember * (1.0 + .2 * Math.sin(t * 7)); fire.intensity = ember * (9 + 1 * Math.sin(t * 9)); wall.opacity = 1 - .75 * xray;
    gas.visible = fill > 0; gasM.opacity = .75 * Math.min(1, fill * 2);
    for (let i = 0; i < N; i++) { const u = frac(rnd(i) + t * (.1 + .08 * rnd(i + 900))) * fill, a = rnd(i + 300) * 6.283 + t * .5, s = .25 + u * 1.5; pos.set([lerp(brazier[0], 0, u) + Math.cos(a) * s * .8, .9 + u * 1.1 + Math.sin(a) * s * .5 + .2, lerp(brazier[1], -2.2, u) + Math.sin(a * 1.7) * s], i * 3); } geo.attributes.position.needsUpdate = true;
    cam.fov = k.fov; cam.position.set(...k.p); cam.lookAt(...k.l); cam.updateProjectionMatrix(); r.render(scene, cam);
  }
  return { render };
}
