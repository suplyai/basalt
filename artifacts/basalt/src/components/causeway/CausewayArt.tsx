import { useEffect, useRef } from 'react';
import {
  createField,
  drawField,
  fitView,
  idleState,
  mulberry32,
  palettes,
  type Camera,
  type ColumnState,
  type FieldOptions,
  type PaletteName,
} from '@/lib/causeway';
import { cn } from '@/lib/utils';

/**
 * Still artwork of Causeway columns, drawn once per size. Used wherever the
 * reference layout places photography: cards, team tiles, article headers.
 */

export type ArtVariant = 'steps' | 'pavement' | 'organ' | 'shore';

const variants: Record<ArtVariant, { field: Omit<FieldOptions, 'seed'>; cam: Omit<Camera, 'centerZ'> }> = {
  // Stepped columns climbing away from the viewer.
  steps: {
    field: { cols: 21, rows: 12, ridge: 2.8, roughness: 0.6, dropFront: 0.25 },
    cam: { yaw: -0.32, pitch: 0.62, dist: 26, lookY: 0 },
  },
  // Looking down on the honeycomb pavement.
  pavement: {
    field: { cols: 23, rows: 16, ridge: 0.5, roughness: 0.42, dropFront: 0 },
    cam: { yaw: 0.18, pitch: 1.18, dist: 24, lookY: 0 },
  },
  // Low, close view of tall columns, like the Organ on the Causeway coast.
  organ: {
    field: { cols: 15, rows: 5, ridge: 4.2, roughness: 1.6, dropFront: 0, baseHeight: 2.4 },
    cam: { yaw: 0.06, pitch: 0.16, dist: 20, lookY: 3.2 },
  },
  // Broken columns at the water's edge.
  shore: {
    field: { cols: 25, rows: 10, ridge: 1.6, roughness: 0.9, dropFront: 0.55 },
    cam: { yaw: 0.28, pitch: 0.42, dist: 28, lookY: 0 },
  },
};

export function CausewayArt({
  variant = 'steps',
  palette = 'dark',
  seed = 1,
  highlights = 0,
  className,
}: {
  variant?: ArtVariant;
  palette?: PaletteName;
  seed?: number;
  highlights?: number;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const v = variants[variant];
    const cols = createField({ ...v.field, seed });
    const depth = Math.sqrt(3) * v.field.rows;
    const cam: Camera = { ...v.cam, centerZ: depth / 2 };
    const pal = palettes[palette];

    const rnd = mulberry32(seed * 31 + 7);
    const pool = cols.filter((c) => Math.abs(c.nx) < 0.45 && c.nz > 0.25 && c.nz < 0.6);
    const lit = new Set<number>();
    for (let i = 0; i < highlights && pool.length; i++) {
      lit.add(pool[Math.floor(rnd() * pool.length)]!.id);
    }
    const litState: ColumnState = { ...idleState, expose: 1, lift: 0.3 };

    const draw = () => {
      const r = wrap.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(r.width * dpr);
      const H = Math.round(r.height * dpr);
      if (canvas.width === W && canvas.height === H) return;
      canvas.width = W;
      canvas.height = H;
      const fit = fitView(cols, cam, W, H, { kind: 'cover', overscan: 1.1 });
      ctx.fillStyle = `rgb(${pal.bg.join(',')})`;
      ctx.fillRect(0, 0, W, H);
      drawField(ctx, cols, cam, fit, {
        palette: pal,
        dpr,
        state: (c) => (lit.has(c.id) ? litState : idleState),
      });
    };

    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    draw();
    return () => ro.disconnect();
  }, [variant, palette, seed, highlights]);

  return (
    <div ref={wrapRef} aria-hidden className={cn('relative overflow-hidden', className)}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
