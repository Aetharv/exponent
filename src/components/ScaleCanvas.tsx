import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { INTERSTELLAR_MILESTONES, SPECIMENS } from '../data/specimens';
import { drawSpecimen } from './drawSpecimens';

export interface ScaleCanvasHandle {
  render: (
    currentLog: number,
    specimenVisibility?: number,
    pulsePhase?: number,
    elapsedSec?: number,
  ) => void;
}

const BG_ATLAS = '#0C0E10';
const HAIRLINE = 'rgba(236, 234, 228, 0.14)';
const HAIRLINE_SOFT = 'rgba(236, 234, 228, 0.08)';
const INK_MUTED = '#858B91';
const ACCENT_INDEX = '#D96B43';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Pre-baked 256x256 tileable archival paper grain (zero per-frame generation)
let cachedGrainCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (cachedGrainCanvas) return cachedGrainCanvas;

  const size = 256;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return null;

  const img = octx.createImageData(size, size);
  const data = img.data;
  let s = 1337;
  for (let i = 0; i < data.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const v = (s >>> 24) & 0xff;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  octx.putImageData(img, 0, 0);
  cachedGrainCanvas = off;
  return cachedGrainCanvas;
}

export const ScaleCanvas = forwardRef<ScaleCanvasHandle>(function ScaleCanvas(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const patternRef = useRef<CanvasPattern | null>(null);
  const sizeRef = useRef<{ vw: number; vh: number; dpr: number }>({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
    dpr: 1,
  });

  useEffect(() => {
    const updateSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      sizeRef.current = { vw, vh, dpr };
    };

    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    return () => {
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    render(currentLog: number, specimenVisibility = 1, pulsePhase = 0, elapsedSec = 0) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (!patternRef.current) {
        const grain = getGrainCanvas();
        if (grain) {
          patternRef.current = ctx.createPattern(grain, 'repeat');
        }
      }

      const { vw, vh, dpr } = sizeRef.current;
      const isMobile = vw < 640;
      const baseRefPx = Math.min(vw, vh) * (isMobile ? 0.21 : 0.26);
      const cx = vw * 0.5;
      const cy = isMobile ? vh * 0.41 : vh * 0.48;
      const maxHalfViewport = Math.max(vw, vh) * 0.65;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Matte archival background
      ctx.fillStyle = BG_ATLAS;
      ctx.fillRect(0, 0, vw, vh);

      // Concentric modulo-1 expanding frame lattice
      const introWeight = 1 - specimenVisibility;
      const pulseScale = 1 + Math.sin(pulsePhase) * 0.025 * introWeight;
      const frac = ((currentLog % 1) + 1) % 1;

      for (let k = -3; k <= 2; k += 1) {
        const delta = k - frac;
        const halfSize = baseRefPx * Math.pow(10, delta) * pulseScale;
        if (halfSize < 2 || halfSize > maxHalfViewport * 1.8) continue;

        let frameAlpha = 1;
        if (delta < -0.8) {
          frameAlpha = smoothstep(-2.4, -0.8, delta);
        } else if (halfSize > maxHalfViewport * 0.75) {
          frameAlpha = 1 - smoothstep(maxHalfViewport * 0.75, maxHalfViewport * 1.75, halfSize);
        }
        frameAlpha *= 0.65 + 0.35 * specimenVisibility;
        if (frameAlpha <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = frameAlpha;
        ctx.strokeStyle = Math.abs(delta) < 0.35 ? HAIRLINE : HAIRLINE_SOFT;
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - halfSize, cy - halfSize, halfSize * 2, halfSize * 2);

        if (halfSize > 28 && halfSize < maxHalfViewport) {
          const tick = Math.min(8, halfSize * 0.12);
          ctx.strokeStyle = HAIRLINE;
          ctx.beginPath();
          ctx.moveTo(cx - halfSize, cy - halfSize + tick);
          ctx.lineTo(cx - halfSize, cy - halfSize);
          ctx.lineTo(cx - halfSize + tick, cy - halfSize);
          ctx.moveTo(cx + halfSize - tick, cy + halfSize);
          ctx.lineTo(cx + halfSize, cy + halfSize);
          ctx.lineTo(cx + halfSize, cy + halfSize - tick);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Faint central '+' crosshair reticle
      ctx.strokeStyle = HAIRLINE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx, cy + 8);
      ctx.stroke();

      // Subtle viewport axis ticks
      ctx.strokeStyle = HAIRLINE_SOFT;
      ctx.beginPath();
      ctx.moveTo(cx, 16);
      ctx.lineTo(cx, 24);
      ctx.moveTo(16, cy);
      ctx.lineTo(24, cy);
      ctx.moveTo(vw - 24, cy);
      ctx.lineTo(vw - 16, cy);
      ctx.stroke();

      // Interstellar gap milestones (quiet radial distance rings between 13 and 17)
      if (specimenVisibility > 0.005 && currentLog > 10.5 && currentLog < 19.2) {
        ctx.save();
        ctx.translate(cx, cy);
        for (let i = 0; i < INTERSTELLAR_MILESTONES.length; i += 1) {
          const m = INTERSTELLAR_MILESTONES[i];
          const delta = m.logMeters - currentLog;
          if (delta < -2.3 || delta > 1.8) continue;

          let alpha = 1;
          if (delta < -0.9) {
            alpha = smoothstep(-2.3, -0.9, delta);
          } else if (delta > 0.35) {
            alpha = 1 - smoothstep(0.35, 1.8, delta);
          }
          alpha *= 0.28 * specimenVisibility;
          if (alpha <= 0.005) continue;

          const r = baseRefPx * Math.pow(10, delta);
          if (r < 8) continue;

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = INK_MUTED;
          ctx.lineWidth = 0.85;
          ctx.setLineDash([3, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          if (r > 34 && r < maxHalfViewport * 0.78) {
            const lx = Math.cos(m.angle) * r;
            const ly = Math.sin(m.angle) * r;
            const isTop = Math.sin(m.angle) < 0;
            ctx.fillStyle = INK_MUTED;
            ctx.font = '10px "IBM Plex Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(m.label, lx, ly + (isTop ? -7 : 14));
          }
          ctx.restore();
        }
        ctx.restore();
      }

      // Culled base-10 specimen rendering
      if (specimenVisibility > 0.005) {
        ctx.save();
        ctx.translate(cx, cy);
        for (let i = 0; i < SPECIMENS.length; i += 1) {
          const specimen = SPECIMENS[i];
          const delta = specimen.logMeters - currentLog;
          if (delta < -2.6 || delta > 2.3) continue;

          let alpha = 1;
          if (delta < -1.0) {
            alpha = smoothstep(-2.6, -1.0, delta);
          } else if (delta > 0.4) {
            alpha = 1 - smoothstep(0.4, 2.3, delta);
          }
          if (specimen.isReference) {
            alpha *= 0.52;
          }
          alpha *= specimenVisibility;
          if (alpha <= 0.005) continue;

          const r = baseRefPx * Math.pow(10, delta);
          drawSpecimen(ctx, specimen.id, r, alpha, elapsedSec);
        }
        ctx.restore();
      }

      ctx.fillStyle = ACCENT_INDEX;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(cx - 0.5, cy - 0.5, 1, 1);

      // Subtle archival paper grain (~2.5% opacity)
      if (patternRef.current) {
        ctx.globalAlpha = 0.025;
        ctx.fillStyle = patternRef.current;
        ctx.fillRect(0, 0, vw, vh);
      }

      ctx.restore();
    },
  }));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{
        maskImage:
          'linear-gradient(to bottom, transparent 0px, black 92px, black calc(100% - 104px), transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to bottom, transparent 0px, black 92px, black calc(100% - 104px), transparent 100%)',
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
});
