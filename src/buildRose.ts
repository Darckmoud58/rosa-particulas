/** Genera buffers de partículas: pétalos, tallo, hojas y polvo. */

export type RoseBuffers = {
  position: Float32Array;
  aSeed: Float32Array;
  aLayer: Float32Array;
  aKind: Float32Array;
  count: number;
};

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildRose(density = 1): RoseBuffers {
  const rnd = mulberry32(42);
  const positions: number[] = [];
  const seeds: number[] = [];
  const layers: number[] = [];
  const kinds: number[] = [];

  const push = (x: number, y: number, z: number, seed: number, layer: number, kind: number) => {
    positions.push(x, y, z);
    seeds.push(seed);
    layers.push(layer);
    kinds.push(kind);
  };

  const petalLayers = 22;
  const samplesPerPetal = Math.floor(520 * density);

  for (let i = 0; i < petalLayers; i++) {
    const layer = i / (petalLayers - 1);
    const ang = i * 2.399963229728653;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const width = 0.12 + layer * 0.55;
    const len = 0.18 + layer * 0.85;

    for (let s = 0; s < samplesPerPetal; s++) {
      const u = (rnd() * 2 - 1) * (0.35 + rnd() * 0.65);
      const v = rnd();
      const flare = Math.sin(v * Math.PI);
      let x = u * width * flare;
      let y = 0.55 + v * len - layer * 0.05;
      let z = (u * u) * 0.12 + v * v * (0.28 + layer * 0.35);
      // curl natural
      y += Math.sin(u * Math.PI) * 0.04 * (1 - layer);
      const xr = x * ca - z * sa;
      const zr = x * sa + z * ca;
      push(xr, y, zr, rnd(), layer, 0);
    }
  }

  // centro / pistilos
  const centerN = Math.floor(900 * density);
  for (let i = 0; i < centerN; i++) {
    const a = rnd() * Math.PI * 2;
    const r = rnd() * 0.11;
    push(Math.cos(a) * r, 0.72 + rnd() * 0.18, Math.sin(a) * r, rnd(), 0.05, 0);
  }

  // tallo
  const stemN = Math.floor(2800 * density);
  for (let i = 0; i < stemN; i++) {
    const t = i / stemN;
    const y = -1.35 + t * 1.95;
    const a = rnd() * Math.PI * 2;
    const r = 0.028 + (1 - t) * 0.012 + (rnd() - 0.5) * 0.008;
    push(Math.cos(a) * r, y, Math.sin(a) * r, rnd(), t, 1);
  }

  // hojas
  const leaves = [
    { y: -0.25, ang: 0.55, flip: 1 },
    { y: -0.7, ang: -0.85, flip: -1 },
    { y: -0.45, ang: 2.4, flip: 1 },
  ];
  for (const leaf of leaves) {
    const n = Math.floor(1400 * density);
    for (let i = 0; i < n; i++) {
      const vv = rnd();
      const uu = (rnd() * 2 - 1) * Math.sin(vv * Math.PI);
      const width = 0.32;
      let x = leaf.flip * (0.05 + vv * 0.55);
      let y = leaf.y + uu * width * 0.45;
      let z = uu * width * 0.12;
      const ca = Math.cos(leaf.ang);
      const sa = Math.sin(leaf.ang);
      const xr = x * ca - z * sa;
      const zr = x * sa + z * ca;
      push(xr, y, zr, rnd(), vv, 2);
    }
  }

  const count = seeds.length;
  return {
    position: new Float32Array(positions),
    aSeed: new Float32Array(seeds),
    aLayer: new Float32Array(layers),
    aKind: new Float32Array(kinds),
    count,
  };
}

export function buildDust(count = 2500): { position: Float32Array; aSeed: Float32Array } {
  const rnd = mulberry32(7);
  const position = new Float32Array(count * 3);
  const aSeed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    position[i * 3] = (rnd() - 0.5) * 3.2;
    position[i * 3 + 1] = rnd() * 2.4 - 0.6;
    position[i * 3 + 2] = (rnd() - 0.5) * 3.2;
    aSeed[i] = rnd();
  }
  return { position, aSeed };
}
