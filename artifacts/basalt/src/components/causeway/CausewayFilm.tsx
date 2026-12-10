import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import {
  createField,
  drawField,
  fitView,
  mulberry32,
  palettes,
  project,
  type Camera,
  type Column,
  type ColumnState,
  type ViewFit,
} from '@/lib/causeway';

/**
 * The hero film: a field of Causeway columns that is scanned, where a few
 * columns light up as exposures, are fixed one by one, and are then retested.
 */

const CYCLE = 13.6;
const PHASES = [
  { label: 'Find', caption: 'Find where you are exposed.', start: 0, end: 4.8 },
  { label: 'Fix', caption: 'Fix what matters first.', start: 4.8, end: 8.8 },
  { label: 'Retest', caption: 'Retest until the fixes hold.', start: 8.8, end: CYCLE },
] as const;
const SCAN_FIND = [0.5, 4.1] as const;
const SCAN_RETEST = [9.0, 12.6] as const;

interface Target {
  exposeAt: number;
  fixAt: number;
  confirmAt: number;
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export function CausewayFilm({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rows = 12;
    const cols = createField({ cols: 33, rows, seed: 7, ridge: 3.4, roughness: 0.95, dropFront: 0.35 });
    const depth = Math.sqrt(3) * rows;
    const baseCam: Camera = { yaw: -0.14, pitch: 0.44, dist: 34, lookY: 0.6, centerZ: depth / 2 };
    const cam: Camera = { ...baseCam };
    const pal = palettes.dark;
    const sorted: Parameters<typeof drawField>[5] = [];
    const p = [0, 0, 0];

    let W = 0;
    let H = 0;
    let dpr = 1;
    let fit: ViewFit | null = null;
    let targets = new Map<number, Target>();
    let cycleIndex = -1;
    let clock = 0;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let yawOff = 0;
    let yawTarget = 0;
    let pitchOff = 0;
    let pitchTarget = 0;
    let lastPhase = -1;

    const candidates = cols.filter((c) => Math.abs(c.nx) < 0.5 && c.nz > 0.18 && c.nz < 0.62);

    const beamTime = (sx: number, win: readonly [number, number]) => {
      const pr = (sx / W + 0.1) / 1.2;
      return win[0] + pr * (win[1] - win[0]);
    };

    const pickTargets = (seed: number) => {
      if (!fit) return;
      const rnd = mulberry32(seed * 97 + 13);
      const chosen: Column[] = [];
      // A short ridge of three neighbours, as in the brand film, plus one loner.
      const anchor = candidates[Math.floor(rnd() * candidates.length)]!;
      for (const c of cols) {
        if (c.r === anchor.r && c.q >= anchor.q && c.q <= anchor.q + 2) chosen.push(c);
      }
      let loner: Column | undefined;
      for (let i = 0; i < 20 && !loner; i++) {
        const c = candidates[Math.floor(rnd() * candidates.length)]!;
        if (Math.abs(c.x - anchor.x) > 9) loner = c;
      }
      if (loner) chosen.push(loner);

      const withX = chosen.map((c) => {
        project(cam, c.x, c.h, c.z, p);
        return { c, sx: fit!.ox + fit!.scale * p[0]! };
      });
      withX.sort((a, b) => a.sx - b.sx);
      targets = new Map();
      withX.forEach(({ c, sx }, k) => {
        targets.set(c.id, {
          exposeAt: beamTime(sx, SCAN_FIND),
          fixAt: 5.2 + k * 0.72,
          confirmAt: beamTime(sx, SCAN_RETEST),
        });
      });
    };

    const st: ColumnState = { lift: 0, expose: 0, scan: 0, flash: 0, confirm: 0, ring: -1, ringGreen: false };
    let t = 0;

    const scanAt = (sx: number) => {
      const inFind = t >= SCAN_FIND[0] - 0.3 && t <= SCAN_FIND[1] + 0.3;
      const inRetest = t >= SCAN_RETEST[0] - 0.3 && t <= SCAN_RETEST[1] + 0.3;
      if (!inFind && !inRetest) return 0;
      const win = inFind ? SCAN_FIND : SCAN_RETEST;
      const pr = (t - win[0]) / (win[1] - win[0]);
      const bx = W * (-0.1 + 1.2 * pr);
      const d = (sx - bx) / (0.055 * W);
      return Math.exp(-d * d) * (inFind ? 1 : 0.7);
    };

    const stateFn = (c: Column, sx: number): ColumnState => {
      st.expose = 0;
      st.flash = 0;
      st.confirm = 0;
      st.ring = -1;
      st.ringGreen = false;
      st.scan = reduced ? 0 : scanAt(sx);
      const tg = targets.get(c.id);
      if (tg) {
        if (reduced) {
          st.expose = 1;
        } else {
          const te = t - tg.exposeAt;
          if (te >= 0) {
            st.expose = t < tg.fixAt ? easeOut(te / 0.35) : 1 - easeOut((t - tg.fixAt) / 0.55);
            if (te < 1.3) {
              st.ring = te / 1.3;
              st.ringGreen = true;
            }
          }
          const tf = t - tg.fixAt;
          if (tf >= 0 && tf < 0.9) st.flash = 1 - tf / 0.9;
          const tc = t - tg.confirmAt;
          if (tc >= 0) {
            st.confirm = Math.max(0.65, 1 - tc / 1.6);
            if (tc < 1.2) {
              st.ring = tc / 1.2;
              st.ringGreen = true;
            }
            if (t > CYCLE - 0.7) st.confirm *= (CYCLE - t) / 0.7;
          }
        }
      }
      st.lift = 0.4 * st.expose + 0.07 * st.scan;
      return st;
    };

    const render = () => {
      if (!fit) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#070707';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawField(ctx, cols, cam, fit, { palette: pal, dpr, state: stateFn }, sorted);
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, Math.round(r.width * dpr));
      H = Math.max(1, Math.round(r.height * dpr));
      canvas.width = W;
      canvas.height = H;
      Object.assign(cam, baseCam);
      fit = fitView(cols, cam, W, H, { kind: 'hero', overscanX: 1.3, bottom: 1.02, portraitFill: 0.68 });
      pickTargets(Math.max(0, cycleIndex));
      if (reduced) {
        pickTargets(3);
        render();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) clock += dt;
      const ci = Math.floor(clock / CYCLE);
      if (ci !== cycleIndex) {
        cycleIndex = ci;
        pickTargets(ci);
      }
      t = clock - ci * CYCLE;

      yawOff += (yawTarget - yawOff) * 0.04;
      pitchOff += (pitchTarget - pitchOff) * 0.04;
      cam.yaw = baseCam.yaw + 0.035 * Math.sin(clock * 0.11) + yawOff;
      cam.pitch = baseCam.pitch + pitchOff;

      const ph = t < PHASES[1].start ? 0 : t < PHASES[2].start ? 1 : 2;
      if (ph !== lastPhase) {
        lastPhase = ph;
        setPhase(ph);
      }
      barsRef.current.forEach((el, i) => {
        if (!el) return;
        const P = PHASES[i]!;
        const prog = i < ph ? 1 : i > ph ? 0 : (t - P.start) / (P.end - P.start);
        el.style.transform = `scaleX(${Math.min(1, Math.max(0, prog))})`;
      });

      render();
      if (visible) raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (!reduced) render();
    });
    ro.observe(wrap);
    resize();

    let io: IntersectionObserver | null = null;
    if (!reduced) {
      io = new IntersectionObserver(([entry]) => {
        const nowVisible = !!entry?.isIntersecting;
        if (nowVisible && !visible) {
          visible = true;
          last = performance.now();
          raf = requestAnimationFrame(tick);
        } else if (!nowVisible) {
          visible = false;
          cancelAnimationFrame(raf);
        }
      });
      io.observe(wrap);
      raf = requestAnimationFrame(tick);
    }

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      yawTarget = ((e.clientX - r.left) / r.width - 0.5) * 0.12;
      pitchTarget = ((e.clientY - r.top) / r.height - 0.5) * 0.06;
    };
    const onLeave = () => {
      yawTarget = 0;
      pitchTarget = 0;
    };
    if (!reduced) {
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  return (
    <div
      ref={wrapRef}
      className={`relative w-full overflow-hidden bg-ink ${className ?? ''}`}
      role="img"
      aria-label="Animation of hexagonal basalt columns, like the Giant's Causeway. A scan passes across them, a few columns light up green as exposures, they are fixed one by one, then a second scan confirms each fix held."
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Atmosphere: fade the far field and edges into the dark. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, #070707 0%, rgba(7,7,7,0.92) 18%, rgba(7,7,7,0) 52%), radial-gradient(120% 90% at 50% 70%, rgba(7,7,7,0) 45%, rgba(7,7,7,0.9) 100%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background: 'radial-gradient(40% 35% at 50% 62%, rgba(69,237,125,0.10), rgba(69,237,125,0) 70%)',
        }}
      />

      <p className="absolute left-5 top-4 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-white/40 md:left-8 md:top-7">
        Giant&rsquo;s Causeway, Co. Antrim
      </p>

      {/* Caption */}
      <div className="pointer-events-none absolute inset-x-0 top-[13%] px-6 text-center md:top-[17%]">
        {reduced ? (
          <p className="type-h2 text-white">Find it. Fix it. Prove it held.</p>
        ) : (
          <AnimatePresence mode="wait">
            <motion.p
              key={phase}
              className="type-h2 text-white"
              initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
              transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
              aria-live="off"
            >
              {PHASES[phase]!.caption}
            </motion.p>
          </AnimatePresence>
        )}
      </div>

      {/* Step indicator and controls */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-8">
        <ol className="flex flex-1 gap-3 md:max-w-[26rem] md:gap-4">
          {PHASES.map((ph, i) => (
            <li key={ph.label} className="flex-1">
              <div className="relative h-[2px] overflow-hidden rounded-full bg-white/15">
                <span
                  ref={(el) => {
                    barsRef.current[i] = el;
                  }}
                  className="absolute inset-0 origin-left bg-signal"
                  style={{ transform: reduced ? 'scaleX(1)' : 'scaleX(0)' }}
                />
              </div>
              <p
                className={`mt-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] transition-colors duration-300 ${
                  reduced || i === phase ? 'text-white' : 'text-white/45'
                }`}
              >
                0{i + 1} {ph.label}
              </p>
            </li>
          ))}
        </ol>
        {!reduced && (
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            className="icon-btn border border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/20"
            aria-label={paused ? 'Play animation' : 'Pause animation'}
          >
            {paused ? <Play className="h-4 w-4" fill="currentColor" /> : <Pause className="h-4 w-4" fill="currentColor" />}
          </button>
        )}
      </div>
    </div>
  );
}
