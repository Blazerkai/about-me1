import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  IcosahedronGeometry,
  Mesh,
  NoToneMapping,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';
import { gsap } from '../lib/gsap';
import { forceGL, type Tier } from '../lib/device';
import { SECTION_TONE, world, type Tone } from '../lib/world';
import { buildShape, SHAPE_COUNT } from './shapes';
import { blobFragment, blobVertex, formationFragment, formationVertex } from './shaders';

/*
 * The WebGL world has two small jobs and nothing else:
 * - the landing page's glass forms: three soft, rim-lit shapes the hero type
 *   sits over (visible only while the hero is on screen);
 * - the formation that morphs through the seven "More than code" facets in
 *   About (circuit, neural net, stack, padlock, ...), visible only there.
 * No dust, no streaks: the rest of the page is type and colour.
 *
 * The canvas is transparent and the particles are ink over the page's colour
 * chapters (graphite on ice, ice on slag), never light in a void.
 */
const ICE = new Color('#ebecee');
const SLAG = new Color('#3d3d3d');
const LICHEN = new Color('#c4e326');

/** Per chapter: the main ink of the particles and their accent. */
const INK: Record<Tone, { ink: Color; accent: Color }> = {
  ice: { ink: SLAG, accent: new Color('#8ea51a') },
  stone: { ink: new Color('#1f1f1f'), accent: LICHEN },
  slag: { ink: ICE, accent: LICHEN },
  lichen: { ink: SLAG, accent: ICE },
};

/** Deliberately sparse: the shapes should read as drawings, not clouds. */
const BUDGET: Record<Tier, { formation: number; dpr: number; blobDetail: number }> = {
  high: { formation: 6500, dpr: 1.75, blobDetail: 6 },
  mid: { formation: 4200, dpr: 1.5, blobDetail: 5 },
  low: { formation: 2400, dpr: 1, blobDetail: 4 },
};

/** Glass forms: position and size on desktop and on phones (camera at z 10, fov 35). */
const BLOBS = [
  { desk: [1.4, 0.75, 0], phone: [0.35, 0.95, 0], size: [2.35, 1.55], seed: 1.3, rim: ['#c4e326', '#ebecee', '#8a8c8f'] },
  { desk: [-4.1, -3.25, -1.2], phone: [-1.25, -2.6, -1], size: [1.45, 1.0], seed: 7.1, rim: ['#8a8c8f', '#c4e326', '#ebecee'] },
  { desk: [-5.4, 2.25, -2.4], phone: [2.2, -0.6, -3], size: [0.95, 0.6], seed: 3.7, rim: ['#ebecee', '#8a8c8f', '#c4e326'] },
] as const;

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  tier: Tier;
  reducedMotion: boolean;
  onFirstFrame?: () => void;
  onContextLost?: () => void;
}

const damp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));

export function createEngine({ canvas, tier, reducedMotion, onFirstFrame, onContextLost }: EngineOptions) {
  const budget = BUDGET[tier];
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    premultipliedAlpha: true,
    antialias: tier === 'high',
    powerPreference: 'high-performance',
    stencil: false,
    failIfMajorPerformanceCaveat: !forceGL,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NoToneMapping;

  let dpr = Math.min(window.devicePixelRatio || 1, budget.dpr);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0, 10);

  /* ---------- Formation ---------- */
  // Formations are built lazily: the first on demand, the rest in idle time,
  // and every slot points at the first until its own cloud exists.
  const first = buildShape(0, budget.formation);
  const built = new Array<boolean>(SHAPE_COUNT).fill(false);
  built[0] = true;
  const fGeo = new BufferGeometry();
  fGeo.setAttribute('position', new BufferAttribute(first, 3));
  for (let i = 0; i < SHAPE_COUNT; i++) fGeo.setAttribute(`p${i}`, new BufferAttribute(first, 3));
  const ensureShape = (i: number) => {
    if (built[i]) return;
    built[i] = true;
    fGeo.setAttribute(`p${i}`, new BufferAttribute(buildShape(i, budget.formation), 3));
  };
  // Safari has no requestIdleCallback; a short timeout is a fine stand-in there.
  const hasIdle = typeof window.requestIdleCallback === 'function';
  const whenIdle = (fn: () => void) => (hasIdle ? window.requestIdleCallback(fn, { timeout: 2000 }) : window.setTimeout(fn, 60));
  const cancelIdle = (id: number) => (hasIdle ? window.cancelIdleCallback(id) : window.clearTimeout(id));
  let idleJob = 0;
  let builderStarted = false;
  const buildNext = () => {
    const next = built.indexOf(false);
    if (next < 0) return;
    ensureShape(next);
    idleJob = whenIdle(buildNext);
  };

  const rnd = new Float32Array(budget.formation * 4);
  for (let i = 0; i < rnd.length; i++) rnd[i] = Math.random();
  fGeo.setAttribute('aRnd', new BufferAttribute(rnd, 4));

  const fMat = new ShaderMaterial({
    vertexShader: formationVertex,
    fragmentShader: formationFragment,
    uniforms: {
      uA: { value: 0 },
      uB: { value: 0 },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: tier === 'low' ? 2.6 : 2.2 },
      uPixelRatio: { value: dpr },
      uEnergy: { value: 0 },
      uDim: { value: 1 },
      uHeatBoost: { value: 0 },
      uCold: { value: SLAG.clone() },
      uWarm: { value: LICHEN.clone() },
    },
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
  });
  const formation = new Points(fGeo, fMat);
  formation.frustumCulled = false;
  const rig = new Group();
  rig.add(formation);
  scene.add(rig);

  /* ---------- Glass forms (hero) ---------- */
  const blobGeo = new IcosahedronGeometry(1, budget.blobDetail);
  const blobRig = new Group();
  scene.add(blobRig);
  const blobs = BLOBS.map((b) => {
    const mat = new ShaderMaterial({
      vertexShader: blobVertex,
      fragmentShader: blobFragment,
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: b.seed },
        uAmp: { value: 0.16 },
        uOpacity: { value: 0 },
        uA: { value: new Color(b.rim[0]) },
        uB: { value: new Color(b.rim[1]) },
        uC: { value: new Color(b.rim[2]) },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const mesh = new Mesh(blobGeo, mat);
    mesh.frustumCulled = false;
    blobRig.add(mesh);
    return { mesh, mat, def: b };
  });

  /* ---------- Sizing ---------- */
  let width = 0;
  let height = 0;
  let desktop = true;
  /** Idle gating: once nothing moves, drift renders at half rate (never with reduced motion). */
  const IDLE_AFTER = 1800;
  let idleFor = 0;
  let banked = 0;
  let parity = false;

  function applyResolution() {
    renderer.setPixelRatio(dpr);
    fMat.uniforms.uPixelRatio.value = dpr;
  }
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (w === width && h === height) return;
    width = w;
    height = h;
    desktop = w >= 900;
    idleFor = 0;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    applyResolution();
  }
  resize();
  window.addEventListener('resize', resize);

  /* ---------- Loop ---------- */
  const s = { shape: world.shape, presence: 0, glass: 0, heroOut: 0, px: 0, py: 0, time: 0 };
  /** The glass forms show while the hero is on screen. */
  const glassTarget = () => (world.section === 'hero' ? 1 - Math.min(world.heroOut * 1.25, 1) : 0);
  let spin = 0;
  let firstFrame = true;
  let slowWindow = 0;
  let sampled = 0;

  const near = (a: number, b: number, eps = 1e-3) => Math.abs(a - b) < eps;
  function settled() {
    return (
      near(s.shape, world.shape) &&
      near(s.presence, world.formation ? 1 : 0) &&
      near(s.glass, glassTarget()) &&
      world.energy < 0.004 &&
      near(s.px, reducedMotion ? 0 : world.pointer.x) &&
      near(s.py, reducedMotion ? 0 : world.pointer.y)
    );
  }

  function frame(_time: number, tickMs: number) {
    banked += tickMs;
    const idle = idleFor > IDLE_AFTER && settled();
    if (idle) {
      // Nothing to show or nothing moving: skip work entirely when the
      // formation is hidden, and halve the drift rate when it is visible.
      if (reducedMotion || (s.presence < 0.001 && s.glass < 0.001)) return;
      parity = !parity;
      if (parity) return;
    } else if (idleFor > IDLE_AFTER) {
      idleFor = 0;
    }
    const deltaMs = banked;
    banked = 0;
    const dt = Math.min(deltaMs / 1000, 0.05);
    if (!reducedMotion) s.time += dt;

    // Adaptive quality: give back pixels if frames run slow (wall-clock window).
    if (!idle) {
      slowWindow += deltaMs;
      sampled++;
    }
    if (slowWindow >= 900) {
      if (slowWindow / sampled > 26 && dpr > 0.75) {
        dpr = Math.max(0.75, dpr - 0.25);
        applyResolution();
      }
      slowWindow = 0;
      sampled = 0;
    }

    s.shape = damp(s.shape, world.shape, reducedMotion ? 1000 : 3.2, dt);
    s.presence = damp(s.presence, world.formation ? 1 : 0, reducedMotion ? 1000 : 3, dt);
    s.glass = damp(s.glass, glassTarget(), reducedMotion ? 1000 : 2.5, dt);
    s.heroOut = damp(s.heroOut, world.heroOut, reducedMotion ? 1000 : 6, dt);
    s.px = damp(s.px, reducedMotion ? 0 : world.pointer.x, 3, dt);
    s.py = damp(s.py, reducedMotion ? 0 : world.pointer.y, 3, dt);
    world.energy = damp(world.energy, 0, 1.4, dt);

    // Framing: beside the facet text on desktop, above it on phones.
    const frameScale = desktop ? 1 : Math.min(Math.max(camera.aspect / 0.95, 0.5), 0.8);
    rig.position.set(desktop ? 2.25 : 0, desktop ? -0.05 : 1.5, 0);
    // The formation gathers in as the chapter arrives and loosens as it leaves.
    rig.scale.setScalar(frameScale * (0.82 + 0.18 * s.presence));

    const shape = Math.min(Math.max(s.shape, 0), SHAPE_COUNT - 1);
    const a = Math.floor(shape);
    const b = Math.min(a + 1, SHAPE_COUNT - 1);
    ensureShape(a);
    if (shape - a > 0.0005) ensureShape(b);
    if (!builderStarted && !world.filming) {
      builderStarted = true;
      idleJob = window.setTimeout(() => (idleJob = whenIdle(buildNext)), 600);
    }
    fMat.uniforms.uA.value = a;
    fMat.uniforms.uB.value = b;
    fMat.uniforms.uMix.value = shape - a;
    fMat.uniforms.uTime.value = s.time;
    fMat.uniforms.uEnergy.value = world.energy;
    fMat.uniforms.uDim.value = 1 - s.presence;
    fMat.uniforms.uHeatBoost.value = world.energy;

    if (!reducedMotion) {
      // A slow sway rather than a full spin, so flat formations never go edge-on.
      spin += dt * 0.18;
      formation.rotation.y = Math.sin(spin * 0.5) * 0.55 + s.px * 0.2;
      formation.rotation.x = Math.sin(s.time * 0.2) * 0.08 - s.py * 0.1;
    }

    const tone = INK[SECTION_TONE[world.section]];
    const k = 1 - Math.exp(-3.5 * dt);
    (fMat.uniforms.uCold.value as Color).lerp(tone.ink, k);
    (fMat.uniforms.uWarm.value as Color).lerp(tone.accent, k);

    // Glass forms: slow drift and breathing, a lean toward the pointer, and a
    // lift off the page as the hero scrolls away.
    blobRig.visible = s.glass > 0.002;
    if (blobRig.visible) {
      blobRig.position.set(s.px * 0.25, s.py * 0.18 + s.heroOut * 3.2, 0);
      blobs.forEach(({ mesh, mat, def }, i) => {
        const p = desktop ? def.desk : def.phone;
        const size = def.size[desktop ? 0 : 1];
        mesh.position.set(p[0] + Math.sin(s.time * 0.21 + i * 2) * 0.12, p[1] + Math.cos(s.time * 0.17 + i) * 0.14, p[2]);
        mesh.scale.setScalar(size);
        mesh.rotation.set(s.time * 0.05 + i, s.time * 0.07 + i * 1.7, 0);
        mat.uniforms.uTime.value = s.time + i * 3.1;
        // Phones keep only the main form, behind the name; the others would sit under text.
        mat.uniforms.uOpacity.value = s.glass * (desktop || i === 0 ? 1 : 0);
      });
    }

    renderer.render(scene, camera);
    idleFor = settled() ? idleFor + deltaMs : 0;

    if (firstFrame) {
      firstFrame = false;
      onFirstFrame?.();
    }
  }

  const handleLost = (e: Event) => {
    e.preventDefault();
    gsap.ticker.remove(frame);
    onContextLost?.();
  };
  canvas.addEventListener('webglcontextlost', handleLost);
  gsap.ticker.add(frame);

  return {
    dispose() {
      cancelIdle(idleJob);
      window.clearTimeout(idleJob);
      gsap.ticker.remove(frame);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', handleLost);
      fGeo.dispose();
      fMat.dispose();
      blobGeo.dispose();
      blobs.forEach((b) => b.mat.dispose());
      renderer.dispose();
    },
  };
}
