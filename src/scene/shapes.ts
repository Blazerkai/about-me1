/**
 * Procedural point-cloud formations. Each function fills `count` points and
 * returns a Float32Array of xyz. All shapes sit roughly inside a radius of 2.5
 * so morphing between them keeps a stable silhouette size.
 *
 * Everything is generated from simple geometry: no models to download.
 */

type Vec3 = [number, number, number];

/** Deterministic PRNG so every visit renders the same formations. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand: () => number) {
  const u = Math.max(rand(), 1e-6);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function rotX(p: Vec3, a: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}
function rotY(p: Vec3, a: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}

/** Distribute `n` points along a set of segments, proportional to length. */
function alongSegments(segs: [Vec3, Vec3][], n: number, rand: () => number, jitter = 0.012): Vec3[] {
  const lengths = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const total = lengths.reduce((s, l) => s + l, 0);
  const out: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    let r = rand() * total;
    let k = 0;
    while (k < segs.length - 1 && r > lengths[k]) r -= lengths[k++];
    const p = lerp3(segs[k][0], segs[k][1], rand());
    out.push([p[0] + gauss(rand) * jitter, p[1] + gauss(rand) * jitter, p[2] + gauss(rand) * jitter]);
  }
  return out;
}

function pack(points: Vec3[], count: number, rand: () => number): Float32Array {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = points[i % points.length];
    arr[i * 3] = p[0];
    arr[i * 3 + 1] = p[1];
    arr[i * 3 + 2] = p[2];
  }
  // Shuffle so the index order carries no structure: morph delays look organic.
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    for (let c = 0; c < 3; c++) {
      const t = arr[i * 3 + c];
      arr[i * 3 + c] = arr[j * 3 + c];
      arr[j * 3 + c] = t;
    }
  }
  return arr;
}

/* 0. Sphere: the halo around the hero core. */
function sphere(n: number, rand: () => number): Vec3[] {
  const pts: Vec3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const shell = Math.floor(n * 0.82);
  for (let i = 0; i < shell; i++) {
    const y = 1 - (i / (shell - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const R = 2.1 + gauss(rand) * 0.035;
    pts.push([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R]);
  }
  for (let i = shell; i < n; i++) {
    // Loose dust drifting just outside the shell.
    const u = rand() * 2 - 1, th = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    const R = 2.3 + Math.pow(rand(), 2) * 1.4;
    pts.push([Math.cos(th) * r * R, u * R, Math.sin(th) * r * R]);
  }
  return pts;
}

/* 1. Circuit: a chip with Manhattan traces and pads. Technology. */
function circuit(n: number, rand: () => number): Vec3[] {
  const segs: [Vec3, Vec3][] = [];
  const sq = (s: number) => {
    const c: Vec3[] = [[-s, 0, -s], [s, 0, -s], [s, 0, s], [-s, 0, s]];
    for (let i = 0; i < 4; i++) segs.push([c[i], c[(i + 1) % 4]]);
  };
  sq(0.62);
  sq(0.42);
  const pads: Vec3[] = [];
  for (let side = 0; side < 4; side++) {
    for (let k = 0; k < 6; k++) {
      const off = -0.5 + (k + 0.5) / 6;
      let p: Vec3 = [off * 1.24, 0, -0.62];
      let d: Vec3 = [0, 0, -1];
      const rot = (v: Vec3) => rotY(v, (side * Math.PI) / 2);
      const l1 = 0.25 + rand() * 0.7;
      const q: Vec3 = [p[0] + d[0] * l1, 0, p[2] + d[2] * l1];
      segs.push([rot(p), rot(q)]);
      p = q;
      const turn = rand() < 0.5 ? -1 : 1;
      d = [turn, 0, 0];
      const l2 = 0.2 + rand() * 0.6;
      const r: Vec3 = [p[0] + d[0] * l2, 0, p[2] + d[2] * l2];
      segs.push([rot(p), rot(r)]);
      const l3 = 0.15 + rand() * 0.45;
      const s: Vec3 = [r[0], 0, r[2] - l3];
      segs.push([rot(r), rot(s)]);
      pads.push(rot(s));
    }
  }
  const body = alongSegments(segs, Math.floor(n * 0.8), rand, 0.008);
  const padPts: Vec3[] = [];
  for (let i = body.length; i < n; i++) {
    const c = pads[Math.floor(rand() * pads.length)];
    const a = rand() * Math.PI * 2, rr = 0.045 + rand() * 0.02;
    padPts.push([c[0] + Math.cos(a) * rr, c[1], c[2] + Math.sin(a) * rr]);
  }
  return [...body, ...padPts].map((p) => rotX([p[0] * 1.15, p[1], p[2] * 1.15], -0.95));
}

/* 2. Neural: layered nodes with weighted connections. AI. */
function neural(n: number, rand: () => number): Vec3[] {
  const layers = [4, 6, 6, 3];
  const nodes: Vec3[][] = layers.map((count, li) => {
    const x = -2.1 + (li / (layers.length - 1)) * 4.2;
    return Array.from({ length: count }, (_, i) => {
      const y = (i - (count - 1) / 2) * 0.62;
      const z = (rand() - 0.5) * 0.9;
      return [x, y, z] as Vec3;
    });
  });
  const segs: [Vec3, Vec3][] = [];
  for (let l = 0; l < nodes.length - 1; l++)
    for (const a of nodes[l]) for (const b of nodes[l + 1]) segs.push([a, b]);
  const edgePts = alongSegments(segs, Math.floor(n * 0.62), rand, 0.006);
  const all = nodes.flat();
  const nodePts: Vec3[] = [];
  for (let i = edgePts.length; i < n; i++) {
    const c = all[Math.floor(rand() * all.length)];
    nodePts.push([c[0] + gauss(rand) * 0.06, c[1] + gauss(rand) * 0.06, c[2] + gauss(rand) * 0.06]);
  }
  return [...edgePts, ...nodePts].map((p) => rotY(p, -0.35));
}

/* 3. Stack: layered plates, isometric. Software. */
function stack(n: number, rand: () => number): Vec3[] {
  const pts: Vec3[] = [];
  const levels = [-1.05, -0.35, 0.35, 1.05];
  const s = 1.15;
  for (let i = 0; i < n; i++) {
    const y = levels[i % levels.length];
    let x: number, z: number;
    if (rand() < 0.55) {
      // outline
      const t = rand() * 4, e = Math.floor(t), f = (t - e) * 2 - 1;
      [x, z] = e === 0 ? [f * s, -s] : e === 1 ? [s, f * s] : e === 2 ? [-f * s, s] : [-s, -f * s];
    } else {
      // sparse inner grid
      const g = 8;
      x = (Math.floor(rand() * (g + 1)) / g) * 2 * s - s;
      z = (rand() * 2 - 1) * s;
      if (rand() < 0.5) [x, z] = [z, x];
      x *= 0.86;
      z *= 0.86;
    }
    pts.push(rotX(rotY([x, y + gauss(rand) * 0.01, z], Math.PI / 4), 0.5));
  }
  return pts;
}

/* 4. Padlock: shackle, body and keyhole. Cybersecurity. */
function padlock(n: number, rand: () => number): Vec3[] {
  const bw = 1.15, bh = 0.85, bd = 0.28; // body half-width, half-height, half-depth
  const by = -0.55; // body centre
  // Body: front and back outlines plus the depth edges, as a 3D box outline.
  const segs: [Vec3, Vec3][] = [];
  for (const z of [-bd, bd]) {
    const c: Vec3[] = [[-bw, by - bh, z], [bw, by - bh, z], [bw, by + bh, z], [-bw, by + bh, z]];
    for (let i = 0; i < 4; i++) segs.push([c[i], c[(i + 1) % 4]]);
  }
  for (const x of [-bw, bw]) for (const y of [by - bh, by + bh]) segs.push([[x, y, -bd], [x, y, bd]]);
  const body = alongSegments(segs, Math.floor(n * 0.36), rand, 0.01);
  // Shackle: two legs and an arch, drawn as a thick tube.
  const shackle: Vec3[] = [];
  const r = 0.72, legTop = 0.62;
  for (let i = 0; i < Math.floor(n * 0.3); i++) {
    const t = rand();
    let p: Vec3;
    if (t < 0.25) p = [-r, by + bh + (legTop - by - bh) * (t / 0.25), 0];
    else if (t < 0.5) p = [r, by + bh + (legTop - by - bh) * ((t - 0.25) / 0.25), 0];
    else {
      const a = Math.PI * ((t - 0.5) / 0.5);
      p = [Math.cos(a) * r, legTop + Math.sin(a) * r, 0];
    }
    const g = 0.06;
    shackle.push([p[0] + gauss(rand) * g, p[1] + gauss(rand) * g * 0.6, p[2] + gauss(rand) * g]);
  }
  // Front plate: a sparse dot grid, leaving the keyhole clear.
  const plate: Vec3[] = [];
  const kx = 0, ky = by + 0.12;
  while (plate.length < Math.floor(n * 0.2)) {
    const x = (Math.round((rand() * 2 - 1) * 9) / 9) * bw * 0.9;
    const y = by + (rand() * 2 - 1) * bh * 0.9;
    if (Math.hypot(x - kx, y - ky) < 0.3 || (Math.abs(x) < 0.16 && y < ky && y > ky - 0.5)) continue;
    plate.push([x + gauss(rand) * 0.01, y, bd]);
  }
  // Keyhole: a ring and a tapered slot.
  const key: Vec3[] = [];
  for (let i = body.length + shackle.length + plate.length; i < n; i++) {
    if (rand() < 0.6) {
      const a = rand() * Math.PI * 2;
      key.push([kx + Math.cos(a) * 0.17, ky + Math.sin(a) * 0.17, bd + 0.02]);
    } else {
      const t = rand();
      const side = rand() < 0.5 ? -1 : 1;
      key.push([kx + side * (0.06 + t * 0.05), ky - 0.12 - t * 0.38, bd + 0.02]);
    }
  }
  return [...body, ...shackle, ...plate, ...key].map((p) => rotY([p[0], p[1] + 0.05, p[2]], -0.3));
}

/* 5. Growth: a widening double spiral rising upward. Entrepreneurship. */
function growth(n: number, rand: () => number): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const t = Math.pow(rand(), 0.8);
    const strand = i % 2;
    const a = t * Math.PI * 2 * 2.6 + strand * Math.PI;
    const r = 0.25 + t * 1.75;
    const y = -2.1 + t * 4.2;
    const spread = 0.04 + t * 0.06;
    pts.push([Math.cos(a) * r + gauss(rand) * spread, y + gauss(rand) * spread, Math.sin(a) * r + gauss(rand) * spread]);
  }
  return pts;
}

/* 6. Football: a truncated icosahedron, edges plus filled pentagon panels. */
function football(n: number, rand: () => number): Vec3[] {
  const phi = (1 + Math.sqrt(5)) / 2;
  const ico: Vec3[] = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const edges: [number, number][] = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(dist(ico[i], ico[j]) - 2) < 0.01) edges.push([i, j]);

  const segs: [Vec3, Vec3][] = [];
  const near: Vec3[][] = Array.from({ length: 12 }, () => []);
  for (const [i, j] of edges) {
    const a = lerp3(ico[i], ico[j], 1 / 3);
    const b = lerp3(ico[i], ico[j], 2 / 3);
    segs.push([a, b]); // hexagon/hexagon edge
    near[i].push(a);
    near[j].push(b);
  }
  const pentagons: Vec3[][] = [];
  for (const ring of near) {
    // Pentagon sides are the short pairs (length 2/3); diagonals are longer.
    for (let a = 0; a < ring.length; a++)
      for (let b = a + 1; b < ring.length; b++) if (Math.abs(dist(ring[a], ring[b]) - 2 / 3) < 0.01) segs.push([ring[a], ring[b]]);
    // Sort the five corners by angle around the panel centre.
    const c = ring.reduce<Vec3>((s, p) => [s[0] + p[0] / 5, s[1] + p[1] / 5, s[2] + p[2] / 5], [0, 0, 0]);
    const cl = Math.hypot(c[0], c[1], c[2]);
    const nrm: Vec3 = [c[0] / cl, c[1] / cl, c[2] / cl];
    const u0: Vec3 = [ring[0][0] - c[0], ring[0][1] - c[1], ring[0][2] - c[2]];
    const w: Vec3 = [nrm[1] * u0[2] - nrm[2] * u0[1], nrm[2] * u0[0] - nrm[0] * u0[2], nrm[0] * u0[1] - nrm[1] * u0[0]];
    const angle = (p: Vec3) => {
      const d: Vec3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
      return Math.atan2(d[0] * w[0] + d[1] * w[1] + d[2] * w[2], d[0] * u0[0] + d[1] * u0[1] + d[2] * u0[2]);
    };
    pentagons.push([...ring].sort((a, b) => angle(a) - angle(b)));
  }
  const edgePts = alongSegments(segs, Math.floor(n * 0.58), rand, 0.004);
  const facePts: Vec3[] = [];
  for (let i = edgePts.length; i < n; i++) {
    const ring = pentagons[Math.floor(rand() * 12)];
    const c = ring.reduce<Vec3>((s, p) => [s[0] + p[0] / 5, s[1] + p[1] / 5, s[2] + p[2] / 5], [0, 0, 0]);
    // fan triangle from the centre across one side (ring is sorted, so k and k+1 share a side)
    const k = Math.floor(rand() * 5);
    const p1 = ring[k];
    const p2 = ring[(k + 1) % 5];
    let u = rand(), v = rand();
    if (u + v > 1) [u, v] = [1 - u, 1 - v];
    facePts.push([
      c[0] + (p1[0] - c[0]) * u + (p2[0] - c[0]) * v,
      c[1] + (p1[1] - c[1]) * u + (p2[1] - c[1]) * v,
      c[2] + (p1[2] - c[2]) * u + (p2[2] - c[2]) * v,
    ]);
  }
  // Spherize partway so it reads as a ball, not a polyhedron.
  return [...edgePts, ...facePts].map((p) => {
    const l = Math.hypot(p[0], p[1], p[2]);
    const k = (0.35 + 0.65 * (2.45 / l)) * 0.78;
    return [p[0] * k, p[1] * k, p[2] * k];
  });
}

/* 7. Blocks: a stepped structure of cube edges, partly assembled. Building. */
function blocks(n: number, rand: () => number): Vec3[] {
  const s = 0.62;
  const cubes: Vec3[] = [];
  for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) cubes.push([x * s, -s * 1.2, z * s]);
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) cubes.push([x * s, -s * 0.2, z * s]);
  cubes.push([0, s * 0.8, 0]);
  cubes.push([s * 1.1, s * 1.55, s * 0.3]); // the block still being placed
  const segs: [Vec3, Vec3][] = [];
  const h = s / 2;
  cubes.forEach((c, ci) => {
    const v = (dx: number, dy: number, dz: number): Vec3 => [c[0] + dx * h, c[1] + dy * h, c[2] + dz * h];
    const corners = [v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), v(-1, 1, -1), v(1, 1, -1), v(1, 1, 1), v(-1, 1, 1)];
    const idx = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    const keep = ci === cubes.length - 1 ? 7 : 12;
    idx.slice(0, keep).forEach(([a, b]) => segs.push([corners[a], corners[b]]));
  });
  return alongSegments(segs, n, rand, 0.006).map((p) => rotX(rotY(p, 0.62), 0.32));
}

/* 8. Field: the formation dissolves into a wide shell around the viewer. */
function field(n: number, rand: () => number): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const u = rand() * 2 - 1, th = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    const R = 4.5 + rand() * 5.5;
    pts.push([Math.cos(th) * r * R * 1.4, u * R * 0.8, Math.sin(th) * r * R - 1.5]);
  }
  return pts;
}

/* 9. Ring: a portal for the finale. */
function ring(n: number, rand: () => number): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const pick = rand();
    let R: number, spread: number;
    if (pick < 0.7) [R, spread] = [2.35, 0.05];
    else if (pick < 0.88) [R, spread] = [1.85, 0.02];
    else [R, spread] = [2.35 + Math.pow(rand(), 2) * 1.8, 0.03];
    pts.push([Math.cos(a) * R + gauss(rand) * spread, Math.sin(a) * R + gauss(rand) * spread, gauss(rand) * spread * 2]);
  }
  return pts;
}

const GENERATORS = [sphere, circuit, neural, stack, padlock, growth, football, blocks, field, ring];

export const SHAPE_COUNT = GENERATORS.length;

/** One formation. Deterministic: the same index always yields the same cloud. */
export function buildShape(index: number, count: number): Float32Array {
  const rand = mulberry32(1337 + index * 101);
  return pack(GENERATORS[index](count, rand), count, rand);
}
