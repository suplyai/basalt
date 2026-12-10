/**
 * A small renderer for fields of hexagonal basalt columns, after the
 * Giant's Causeway. Used by the animated hero film and the static card art.
 *
 * World space: x runs left to right, z runs away from the viewer, y is up.
 * Columns are flat-topped hexagonal prisms laid out on an offset hex grid.
 */

export type RGB = [number, number, number];

export const hexToRgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

export const mix = (a: RGB, b: RGB, t: number): RGB => {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};

const css = (c: RGB, alpha = 1) =>
  alpha >= 1
    ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`
    : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha.toFixed(3)})`;

export function mulberry32(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SQ3 = Math.sqrt(3);
const HEX_COS = [0, 1, 2, 3, 4, 5].map((i) => Math.cos((i * Math.PI) / 3));
const HEX_SIN = [0, 1, 2, 3, 4, 5].map((i) => Math.sin((i * Math.PI) / 3));
const FACE_NX = [0, 1, 2, 3, 4, 5].map((i) => Math.cos(((i + 0.5) * Math.PI) / 3));
const FACE_NZ = [0, 1, 2, 3, 4, 5].map((i) => Math.sin(((i + 0.5) * Math.PI) / 3));

export interface Column {
  id: number;
  q: number;
  r: number;
  x: number;
  z: number;
  h: number;
  /** -1..1 across the field */
  nx: number;
  /** 0 at the front row, 1 at the back */
  nz: number;
}

export interface FieldOptions {
  cols: number;
  rows: number;
  seed: number;
  /** How strongly the field rises towards the back centre. */
  ridge?: number;
  /** Random height variation between neighbours. */
  roughness?: number;
  /** Chance of a missing column along the front edge. */
  dropFront?: number;
  baseHeight?: number;
}

export function createField(o: FieldOptions): Column[] {
  const rnd = mulberry32(o.seed);
  const halfW = (1.5 * (o.cols - 1)) / 2;
  const depth = SQ3 * o.rows;
  const ridge = o.ridge ?? 2.4;
  const rough = o.roughness ?? 0.6;
  const drop = o.dropFront ?? 0.3;
  const base = o.baseHeight ?? 0.7;
  const out: Column[] = [];
  let id = 0;
  for (let q = 0; q < o.cols; q++) {
    for (let r = 0; r < o.rows; r++) {
      const x = 1.5 * q - halfW;
      const z = SQ3 * (r + (q % 2) * 0.5);
      const nx = x / halfW;
      const nz = z / depth;
      const rise = Math.exp(-nx * nx * 1.8) * (0.25 + nz) * ridge;
      const swell =
        0.45 * Math.sin(x * 0.45 + o.seed * 0.7) * Math.cos(z * 0.35 - o.seed * 0.3);
      let h = base + rise + swell + rnd() * rough;
      h = Math.max(0.2, Math.round(h / 0.14) * 0.14);
      const r2 = rnd();
      if (nz < 0.14 && r2 < drop) continue;
      out.push({ id: id++, q, r, x, z, h, nx, nz });
    }
  }
  return out;
}

export interface Camera {
  yaw: number;
  pitch: number;
  dist: number;
  lookY: number;
  centerZ: number;
}

export interface ViewFit {
  scale: number;
  ox: number;
  oy: number;
  dNear: number;
  dFar: number;
  hMin: number;
  hMax: number;
}

/** Projects a world point. Returns normalised screen u, v (y down) and depth. */
export function project(cam: Camera, x: number, y: number, z: number, out: number[]) {
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);
  const dz = z - cam.centerZ;
  const xr = x * cy - dz * sy;
  const zr = x * sy + dz * cy;
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const py = y - (cam.lookY + cam.dist * sp);
  const pz = zr + cam.dist * cp;
  const depth = -py * sp + pz * cp;
  const up = py * cp + pz * sp;
  out[0] = xr / depth;
  out[1] = -up / depth;
  out[2] = depth;
}

export type FitMode =
  | { kind: 'cover'; overscan?: number }
  | { kind: 'hero'; overscanX?: number; bottom?: number; portraitFill?: number };

export function fitView(cols: Column[], cam: Camera, w: number, h: number, mode: FitMode): ViewFit {
  const p = [0, 0, 0];
  let minU = Infinity,
    maxU = -Infinity,
    minV = Infinity,
    maxV = -Infinity,
    dNear = Infinity,
    dFar = -Infinity,
    hMin = Infinity,
    hMax = -Infinity;
  for (const c of cols) {
    project(cam, c.x, c.h, c.z, p);
    if (p[0] < minU) minU = p[0];
    if (p[0] > maxU) maxU = p[0];
    if (p[1] < minV) minV = p[1];
    if (p[1] > maxV) maxV = p[1];
    if (p[2] < dNear) dNear = p[2];
    if (p[2] > dFar) dFar = p[2];
    if (c.h < hMin) hMin = c.h;
    if (c.h > hMax) hMax = c.h;
  }
  const bw = maxU - minU;
  const bh = maxV - minV;
  let scale: number, ox: number, oy: number;
  if (mode.kind === 'cover') {
    scale = Math.max(w / bw, h / bh) * (mode.overscan ?? 1.12);
    ox = w / 2 - (scale * (minU + maxU)) / 2;
    oy = h / 2 - (scale * (minV + maxV)) / 2;
  } else {
    const portrait = h / w > 0.85;
    if (portrait) {
      scale = Math.max((h * (mode.portraitFill ?? 0.62)) / bh, w / bw);
    } else {
      scale = (w * (mode.overscanX ?? 1.15)) / bw;
    }
    ox = w / 2 - (scale * (minU + maxU)) / 2;
    oy = h * (mode.bottom ?? 1.02) - scale * maxV;
  }
  return { scale, ox, oy, dNear, dFar, hMin, hMax };
}

export interface Palette {
  bg: RGB;
  top: RGB;
  topHigh: RGB;
  sideLight: RGB;
  sideDark: RGB;
  rim: string;
  signal: RGB;
  signalSide: RGB;
  scan: RGB;
  fog: number;
}

export const palettes = {
  dark: {
    bg: hexToRgb('#070707'),
    top: hexToRgb('#6f7a6f'),
    topHigh: hexToRgb('#9aa69a'),
    sideLight: hexToRgb('#4a524a'),
    sideDark: hexToRgb('#181a17'),
    rim: 'rgba(255,255,255,0.08)',
    signal: hexToRgb('#45ed7d'),
    signalSide: hexToRgb('#1c6e3d'),
    scan: hexToRgb('#dbe5db'),
    fog: 0.78,
  },
  moss: {
    bg: hexToRgb('#dbe5db'),
    top: hexToRgb('#bed0be'),
    topHigh: hexToRgb('#edf2ed'),
    sideLight: hexToRgb('#8d9a8d'),
    sideDark: hexToRgb('#3f463f'),
    rim: 'rgba(255,255,255,0.45)',
    signal: hexToRgb('#45ed7d'),
    signalSide: hexToRgb('#23a457'),
    scan: hexToRgb('#ffffff'),
    fog: 0.55,
  },
  stone: {
    bg: hexToRgb('#e8e5e3'),
    top: hexToRgb('#e8e5e3'),
    topHigh: hexToRgb('#fbfbfb'),
    sideLight: hexToRgb('#b9b4b1'),
    sideDark: hexToRgb('#6f6c6b'),
    rim: 'rgba(255,255,255,0.7)',
    signal: hexToRgb('#45ed7d'),
    signalSide: hexToRgb('#23a457'),
    scan: hexToRgb('#ffffff'),
    fog: 0.5,
  },
} satisfies Record<string, Palette>;

export type PaletteName = keyof typeof palettes;

export interface ColumnState {
  lift: number;
  expose: number;
  scan: number;
  flash: number;
  confirm: number;
  /** 0..1 progress of an expanding ring, or -1 for none. */
  ring: number;
  ringGreen: boolean;
}

export const idleState: ColumnState = {
  lift: 0,
  expose: 0,
  scan: 0,
  flash: 0,
  confirm: 0,
  ring: -1,
  ringGreen: false,
};

const LIGHT_X = -0.78;
const LIGHT_Z = -0.62;
const RADIUS = 0.93;
const BOTTOM = -3.2;

export interface DrawOptions {
  palette: Palette;
  dpr: number;
  /** Optional per-column state. */
  state?: (c: Column, screenX: number) => ColumnState;
  /** Called with each column's screen x before drawing (for scan timing). */
}

interface Sorted {
  c: Column;
  depth: number;
  sx: number;
}

const scratch = [0, 0, 0];
const T = new Float32Array(12);
const B = new Float32Array(12);

/** Draws the whole field, back to front. */
export function drawField(
  ctx: CanvasRenderingContext2D,
  cols: Column[],
  cam: Camera,
  fit: ViewFit,
  opts: DrawOptions,
  sorted: Sorted[] = [],
) {
  const { palette: pal, dpr } = opts;
  const { scale, ox, oy } = fit;

  // Depth sort (painter's algorithm).
  sorted.length = cols.length;
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i]!;
    project(cam, c.x, c.h, c.z, scratch);
    const entry = sorted[i] ?? { c, depth: 0, sx: 0 };
    entry.c = c;
    entry.depth = scratch[2]!;
    entry.sx = ox + scale * scratch[0]!;
    sorted[i] = entry;
  }
  sorted.sort((a, b) => b.depth - a.depth);

  const dRange = Math.max(0.001, fit.dFar - fit.dNear);
  const hRange = Math.max(0.001, fit.hMax - fit.hMin);
  ctx.lineJoin = 'round';

  for (const s of sorted) {
    const c = s.c;
    const st = opts.state ? opts.state(c, s.sx) : idleState;
    const topY = c.h + st.lift;
    for (let i = 0; i < 6; i++) {
      const vx = c.x + RADIUS * HEX_COS[i]!;
      const vz = c.z + RADIUS * HEX_SIN[i]!;
      project(cam, vx, topY, vz, scratch);
      T[i * 2] = ox + scale * scratch[0]!;
      T[i * 2 + 1] = oy + scale * scratch[1]!;
      project(cam, vx, BOTTOM, vz, scratch);
      B[i * 2] = ox + scale * scratch[0]!;
      B[i * 2 + 1] = oy + scale * scratch[1]!;
    }

    const fogT = Math.pow(Math.max(0, Math.min(1, (s.depth - fit.dNear) / dRange)), 1.25) * pal.fog;
    const heightT = (c.h - fit.hMin) / hRange;

    // Winding of the top face; visible sides wind the other way on screen.
    let topArea = 0;
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      topArea += T[i * 2]! * T[j * 2 + 1]! - T[j * 2]! * T[i * 2 + 1]!;
    }
    const topSign = Math.sign(topArea);

    // Side faces
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      const ax = T[i * 2]!, ay = T[i * 2 + 1]!;
      const bx = T[j * 2]!, by = T[j * 2 + 1]!;
      const cx = B[j * 2]!, cy = B[j * 2 + 1]!;
      const dx = B[i * 2]!, dy = B[i * 2 + 1]!;
      const area =
        ax * by - bx * ay + (bx * cy - cx * by) + (cx * dy - dx * cy) + (dx * ay - ax * dy);
      if (Math.sign(area) === topSign || area === 0) continue;
      const lambert = Math.max(0, FACE_NX[i]! * LIGHT_X + FACE_NZ[i]! * LIGHT_Z);
      let col = mix(pal.sideDark, pal.sideLight, 0.12 + 0.88 * lambert);
      col = mix(col, pal.topHigh, heightT * 0.08);
      if (st.expose > 0) col = mix(col, pal.signalSide, st.expose * (0.35 + 0.5 * lambert));
      col = mix(col, pal.bg, fogT);
      ctx.fillStyle = css(col);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineTo(cx, cy);
      ctx.lineTo(dx, dy);
      ctx.closePath();
      ctx.fill();
    }

    // Top face
    let top = mix(pal.top, pal.topHigh, heightT * 0.55);
    if (st.scan > 0) top = mix(top, pal.scan, st.scan * 0.45);
    if (st.flash > 0) top = mix(top, [255, 255, 255], st.flash * 0.7);
    if (st.confirm > 0) top = mix(top, pal.signal, st.confirm * 0.22);
    if (st.expose > 0) top = mix(top, pal.signal, st.expose);
    top = mix(top, pal.bg, fogT * (st.expose > 0 ? 0.35 : 1));
    ctx.beginPath();
    ctx.moveTo(T[0]!, T[1]!);
    for (let i = 1; i < 6; i++) ctx.lineTo(T[i * 2]!, T[i * 2 + 1]!);
    ctx.closePath();
    if (st.expose > 0.05) {
      ctx.save();
      ctx.shadowColor = css(pal.signal, 0.85 * st.expose);
      ctx.shadowBlur = 26 * dpr * st.expose;
      ctx.fillStyle = css(top);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = css(top);
      ctx.fill();
    }
    ctx.lineWidth = Math.max(1, dpr * 0.9);
    if (st.confirm > 0) {
      ctx.strokeStyle = css(pal.signal, st.confirm);
      ctx.lineWidth = Math.max(1.5, dpr * 2);
    } else {
      ctx.strokeStyle = pal.rim;
    }
    ctx.stroke();

    // Expanding ring on the column's top plane
    if (st.ring >= 0 && st.ring <= 1) {
      const rr = RADIUS * (1.1 + st.ring * 2.2);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        project(cam, c.x + rr * HEX_COS[i]!, topY, c.z + rr * HEX_SIN[i]!, scratch);
        const px = ox + scale * scratch[0]!;
        const py = oy + scale * scratch[1]!;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = st.ringGreen
        ? css(pal.signal, (1 - st.ring) * 0.9)
        : css([255, 255, 255], (1 - st.ring) * 0.6);
      ctx.lineWidth = Math.max(1, dpr * 1.4);
      ctx.stroke();
    }
  }
}
