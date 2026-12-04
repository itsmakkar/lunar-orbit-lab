// Procedural authentic lunar surface albedo map (computed once and cached)

export interface LunarSurfaceMap {
  size: number;
  albedo: Float32Array;
  normalBumpX: Float32Array;
  normalBumpY: Float32Array;
}

let cachedMap: LunarSurfaceMap | null = null;

function hash2D(ix: number, iy: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise(x * freq, y * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

interface MariaFeature {
  u: number;
  v: number;
  ru: number;
  rv: number;
  rot: number;
  depth: number;
}

// Scientifically inspired near-side lunar maria coordinates (u: right +, v: up +)
const MARIA_BASINS: MariaFeature[] = [
  // Oceanus Procellarum (large western dark plain)
  { u: -0.52, v: 0.12, ru: 0.34, rv: 0.44, rot: 0.25, depth: 0.31 },
  { u: -0.34, v: -0.04, ru: 0.24, rv: 0.26, rot: -0.2, depth: 0.25 },
  // Mare Imbrium (upper-left circular basin)
  { u: -0.24, v: 0.44, ru: 0.28, rv: 0.25, rot: 0.1, depth: 0.33 },
  // Mare Frigoris (thin northern band)
  { u: -0.05, v: 0.72, ru: 0.42, rv: 0.08, rot: -0.1, depth: 0.22 },
  // Mare Serenitatis (upper right-center)
  { u: 0.17, v: 0.38, ru: 0.2, rv: 0.19, rot: 0.05, depth: 0.34 },
  // Mare Tranquillitatis (middle-right, Apollo 11)
  { u: 0.34, v: 0.12, ru: 0.23, rv: 0.19, rot: -0.35, depth: 0.35 },
  // Mare Crisium (isolated oval near right limb)
  { u: 0.68, v: 0.22, ru: 0.12, rv: 0.15, rot: 0.1, depth: 0.38 },
  // Mare Foecunditatis (lower right)
  { u: 0.55, v: -0.14, ru: 0.17, rv: 0.21, rot: 0.2, depth: 0.3 },
  // Mare Nectaris
  { u: 0.34, v: -0.25, ru: 0.13, rv: 0.13, rot: 0, depth: 0.28 },
  // Mare Nubium (lower left-center)
  { u: -0.22, v: -0.34, ru: 0.24, rv: 0.17, rot: 0.18, depth: 0.27 },
  // Mare Humorum (lower far left)
  { u: -0.49, v: -0.34, ru: 0.14, rv: 0.13, rot: 0, depth: 0.32 },
  // Mare Vaporum / Sinus Medii
  { u: 0.03, v: 0.12, ru: 0.14, rv: 0.11, rot: 0.1, depth: 0.23 },
];

interface CraterDef {
  u: number;
  v: number;
  r: number;
  rimBright: number;
  floorDark: number;
  rays?: number;
}

function buildCraters(): CraterDef[] {
  const craters: CraterDef[] = [
    // Prominent named craters
    { u: -0.11, v: -0.66, r: 0.068, rimBright: 0.22, floorDark: 0.12, rays: 0.18 }, // Tycho
    { u: -0.32, v: 0.16, r: 0.072, rimBright: 0.18, floorDark: 0.1, rays: 0.13 }, // Copernicus
    { u: -0.56, v: 0.12, r: 0.044, rimBright: 0.16, floorDark: 0.08, rays: 0.09 }, // Kepler
    { u: -0.66, v: 0.36, r: 0.036, rimBright: 0.2, floorDark: 0.06 }, // Aristarchus
    { u: -0.1, v: 0.78, r: 0.055, rimBright: 0.1, floorDark: 0.22 }, // Plato (dark floor)
    { u: 0.37, v: -0.18, r: 0.052, rimBright: 0.12, floorDark: 0.1 }, // Theophilus
    { u: -0.05, v: -0.16, r: 0.062, rimBright: 0.09, floorDark: 0.11 }, // Ptolemaeus
    { u: -0.08, v: -0.82, r: 0.09, rimBright: 0.1, floorDark: 0.1 }, // Clavius
    { u: 0.72, v: -0.16, r: 0.055, rimBright: 0.12, floorDark: 0.09 }, // Langrenus
  ];

  // Deterministic field of subtle background craters
  for (let i = 0; i < 65; i++) {
    const a = hash2D(i * 13 + 7, 19) * Math.PI * 2;
    const dist = Math.sqrt(hash2D(i * 29 + 3, 41)) * 0.92;
    const u = Math.cos(a) * dist;
    const v = Math.sin(a) * dist;
    const r = 0.018 + hash2D(i * 43, 89) * 0.045;
    craters.push({
      u,
      v,
      r,
      rimBright: 0.05 + hash2D(i, 101) * 0.07,
      floorDark: 0.05 + hash2D(i, 211) * 0.07,
    });
  }
  return craters;
}

export function getLunarSurfaceMap(size = 240): LunarSurfaceMap {
  if (cachedMap && cachedMap.size === size) {
    return cachedMap;
  }

  const albedo = new Float32Array(size * size);
  const height = new Float32Array(size * size);
  const craters = buildCraters();

  for (let py = 0; py < size; py++) {
    const v = 1 - ((py + 0.5) / size) * 2; // +1 top, -1 bottom
    for (let px = 0; px < size; px++) {
      const u = ((px + 0.5) / size) * 2 - 1; // -1 left, +1 right
      const idx = py * size + px;
      const r2 = u * u + v * v;
      if (r2 > 1.02) {
        albedo[idx] = 0;
        height[idx] = 0;
        continue;
      }

      // Spherical coordinate projection for seamless texture warping near limb
      const w = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
      const lon = Math.atan2(u, w);
      const lat = Math.asin(Math.max(-1, Math.min(1, v)));

      // Highland base regolith + multi-scale noise
      const nLarge = fbm(lon * 2.8 + 11.4, lat * 2.8 + 5.2, 4);
      const nFine = fbm(lon * 11.5 + 3.1, lat * 11.5 + 17.7, 3);
      let alb = 0.72 + (nLarge - 0.5) * 0.16 + (nFine - 0.5) * 0.09;
      let h = (nLarge - 0.5) * 0.5 + (nFine - 0.5) * 0.25;

      // Apply Maria basins with organic distorted boundaries
      const warpU = (nLarge - 0.5) * 0.13;
      const warpV = (nFine - 0.5) * 0.09;
      for (let m = 0; m < MARIA_BASINS.length; m++) {
        const b = MARIA_BASINS[m];
        const du = u + warpU - b.u;
        const dv = v + warpV - b.v;
        const cosR = Math.cos(b.rot);
        const sinR = Math.sin(b.rot);
        const ru = (du * cosR - dv * sinR) / b.ru;
        const rv = (du * sinR + dv * cosR) / b.rv;
        const d = Math.sqrt(ru * ru + rv * rv);
        if (d < 1.25) {
          const t = Math.max(0, 1 - d / 1.15);
          const smooth = t * t * (3 - 2 * t);
          alb -= b.depth * smooth * 0.72;
          h -= 0.18 * smooth;
        }
      }

      // Apply impact craters and bright ejecta rays
      for (let c = 0; c < craters.length; c++) {
        const cr = craters[c];
        const du = u - cr.u;
        const dv = v - cr.v;
        const dist = Math.sqrt(du * du + dv * dv);

        if (cr.rays && dist > cr.r * 0.7 && dist < cr.r * 8.5) {
          const angle = Math.atan2(dv, du);
          const rayPattern =
            Math.pow(Math.max(0, Math.sin(angle * 7 + 0.8)), 4) * 0.55 +
            Math.pow(Math.max(0, Math.cos(angle * 11 - 1.2)), 6) * 0.45;
          const falloff = Math.max(0, 1 - dist / (cr.r * 8.5));
          alb += cr.rays * rayPattern * falloff * falloff;
        }

        if (dist < cr.r * 1.45) {
          const normD = dist / cr.r;
          if (normD < 0.85) {
            // Crater bowl
            const bowl = 1 - (normD / 0.85) ** 2;
            alb -= cr.floorDark * bowl * 0.6;
            h -= 0.35 * bowl;
          } else {
            // Raised bright crater rim
            const rim = Math.exp(-Math.pow((normD - 0.98) / 0.2, 2));
            alb += cr.rimBright * rim;
            h += 0.25 * rim;
          }
        }
      }

      albedo[idx] = Math.max(0.24, Math.min(0.98, alb));
      height[idx] = h;
    }
  }

  // Compute subtle height derivatives for micro-shadowing near the terminator
  const normalBumpX = new Float32Array(size * size);
  const normalBumpY = new Float32Array(size * size);
  for (let py = 1; py < size - 1; py++) {
    for (let px = 1; px < size - 1; px++) {
      const idx = py * size + px;
      normalBumpX[idx] = (height[idx + 1] - height[idx - 1]) * 0.75;
      normalBumpY[idx] = (height[idx - size] - height[idx + size]) * 0.75;
    }
  }

  cachedMap = { size, albedo, normalBumpX, normalBumpY };
  return cachedMap;
}
