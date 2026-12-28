const INK_PRIMARY = '#ECEAE4';
const INK_MUTED = '#858B91';
const ACCENT_INDEX = '#D96B43';

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Point2D {
  x: number;
  y: number;
  a: number;
}

interface RadialRay {
  angle: number;
  r0: number;
  r1: number;
  a: number;
}

interface StarMarker {
  x: number;
  y: number;
  size: number;
  label: string;
}

interface FilamentEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  a: number;
}

// Precomputed deterministic point clouds and geometry tables (zero per-frame allocation)
const QUARK_CLOUD: Point2D[] = (() => {
  const rng = createRng(701);
  const pts: Point2D[] = [];
  for (let i = 0; i < 160; i += 1) {
    const u1 = Math.max(1e-5, rng());
    const u2 = rng();
    const mag = Math.sqrt(-2 * Math.log(u1)) * 0.34;
    const angle = u2 * Math.PI * 2;
    const dist = Math.min(1.0, mag);
    pts.push({
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      a: Math.max(0.14, 0.88 - dist * 0.72),
    });
  }
  return pts;
})();

const HYDROGEN_CLOUD: Point2D[] = (() => {
  const rng = createRng(1009);
  const pts: Point2D[] = [];
  for (let i = 0; i < 900; i += 1) {
    // Box-Muller radial Gaussian distribution
    const u1 = Math.max(1e-5, rng());
    const u2 = rng();
    const mag = Math.sqrt(-2 * Math.log(u1)) * 0.36;
    const angle = u2 * Math.PI * 2;
    const dist = Math.min(1.15, mag);
    pts.push({
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      a: Math.max(0.15, 0.9 - dist * 0.65),
    });
  }
  return pts;
})();

const IRIS_FIBERS: RadialRay[] = (() => {
  const rng = createRng(2027);
  const rays: RadialRay[] = [];
  for (let i = 0; i < 140; i += 1) {
    const angle = (i / 140) * Math.PI * 2 + (rng() - 0.5) * 0.03;
    const r0 = 0.34 + rng() * 0.08;
    const r1 = 0.88 + rng() * 0.09;
    rays.push({ angle, r0, r1, a: 0.28 + rng() * 0.45 });
  }
  return rays;
})();

const SUN_GRANULATION: Point2D[] = (() => {
  const rng = createRng(3041);
  const pts: Point2D[] = [];
  for (let i = 0; i < 420; i += 1) {
    const angle = rng() * Math.PI * 2;
    const r = 0.72 + Math.sqrt(rng()) * 0.27;
    pts.push({
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
      a: 0.2 + (r - 0.72) * 1.8,
    });
  }
  return pts;
})();

const KUIPER_BELT: Point2D[] = (() => {
  const rng = createRng(4099);
  const pts: Point2D[] = [];
  for (let i = 0; i < 720; i += 1) {
    const angle = rng() * Math.PI * 2;
    const r = 0.72 + (rng() + rng()) * 0.14;
    pts.push({
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
      a: 0.25 + rng() * 0.55,
    });
  }
  return pts;
})();

const LOCAL_STARS: StarMarker[] = [
  { x: 0, y: 0, size: 1.0, label: 'SOL' },
  { x: -0.22, y: 0.14, size: 0.8, label: 'α CEN' },
  { x: 0.31, y: 0.28, size: 0.85, label: 'SIRIUS' },
  { x: 0.48, y: -0.18, size: 0.65, label: 'PROCYON' },
  { x: -0.62, y: -0.44, size: 0.75, label: 'VEGA' },
  { x: -0.38, y: -0.61, size: 0.65, label: 'ALTAIR' },
  { x: 0.74, y: 0.51, size: 0.55, label: 'FOMALHAUT' },
  { x: -0.78, y: 0.36, size: 0.55, label: 'ε ERI' },
];

const ORION_SPUR_DUST: Point2D[] = (() => {
  const rng = createRng(5113);
  const pts: Point2D[] = [];
  for (let i = 0; i < 1100; i += 1) {
    const t = (rng() - 0.5) * 2.3;
    const spread = (rng() + rng() - 1) * 0.42;
    const rot = -0.52;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const x = t * cosR - spread * sinR;
    const y = t * sinR + spread * cosR;
    pts.push({
      x,
      y,
      a: Math.max(0.12, 0.72 - Math.abs(spread) * 1.4),
    });
  }
  return pts;
})();

const MILKY_WAY_STARS: Point2D[] = (() => {
  const rng = createRng(6197);
  const pts: Point2D[] = [];
  const armCount = 4;

  // 4,500 deterministic stars: galactic bar + 4 logarithmic spiral arms + halo
  for (let i = 0; i < 4500; i += 1) {
    const mode = rng();
    if (mode < 0.14) {
      // Central bar tilted at 28 deg
      const bx = (rng() + rng() - 1) * 0.24;
      const by = (rng() + rng() - 1) * 0.08;
      const rot = 0.48;
      pts.push({
        x: bx * Math.cos(rot) - by * Math.sin(rot),
        y: bx * Math.sin(rot) + by * Math.cos(rot),
        a: 0.55 + rng() * 0.45,
      });
    } else if (mode < 0.9) {
      const arm = i % armCount;
      const u = Math.pow(rng(), 0.72);
      const radius = 0.1 + u * 0.92;
      const baseAngle = (arm / armCount) * Math.PI * 2;
      const twist = 2.65 * Math.log(1 + radius * 4.2);
      const scatter = (rng() + rng() - 1) * (0.045 + radius * 0.11);
      const angle = baseAngle + twist + scatter;
      pts.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius * 0.86,
        a: Math.max(0.14, (1 - u * 0.68) * (0.45 + rng() * 0.55)),
      });
    } else {
      const angle = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * 1.05;
      pts.push({
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r * 0.86,
        a: 0.15 + rng() * 0.25,
      });
    }
  }
  return pts;
})();

const LANIAKEA_STREAMS: number[][][] = (() => {
  const rng = createRng(7307);
  const streams: number[][][] = [];
  const count = 32;
  for (let i = 0; i < count; i += 1) {
    const startAngle = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.12;
    const startR = 0.96;
    const poly: number[][] = [];
    let angle = startAngle;
    let r = startR;
    const swirl = (rng() - 0.5) * 0.55;
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const curR = r * (1 - t * 0.86);
      const curA = angle + Math.sin(t * Math.PI) * swirl;
      poly.push([Math.cos(curA) * curR + 0.08, Math.sin(curA) * curR - 0.04]);
    }
    streams.push(poly);
  }
  return streams;
})();

const COSMIC_WEB_EDGES: FilamentEdge[] = (() => {
  const rng = createRng(8291);
  const nodes: { x: number; y: number }[] = [];
  for (let i = 0; i < 64; i += 1) {
    const angle = rng() * Math.PI * 2;
    const r = Math.sqrt(rng()) * 0.92;
    nodes.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
  }
  const edges: FilamentEdge[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const d = Math.hypot(dx, dy);
      if (d < 0.34) {
        edges.push({
          x1: nodes[i].x,
          y1: nodes[i].y,
          x2: nodes[j].x,
          y2: nodes[j].y,
          a: Math.max(0.18, 0.72 - d * 1.6),
        });
      }
    }
  }
  return edges;
})();

const CITY_BLOCKS: { x: number; y: number; w: number; h: number }[] = (() => {
  const rng = createRng(9011);
  const blocks: { x: number; y: number; w: number; h: number }[] = [];
  const step = 0.25;
  for (let gx = -1.0; gx < 1.0; gx += step) {
    for (let gy = -1.0; gy < 1.0; gy += step) {
      const dist = Math.hypot(gx + step * 0.5, gy + step * 0.5);
      if (dist > 1.02) continue;
      if (rng() > 0.16) {
        blocks.push({
          x: gx + 0.03,
          y: gy + 0.03,
          w: step - 0.06,
          h: step - 0.06,
        });
      }
    }
  }
  return blocks;
})();

function strokeCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
): void {
  if (radius <= 0.4) return;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function drawProton(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  const baseAlpha = ctx.globalAlpha;

  // Outer probability shell contours
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.2;
  strokeCircle(ctx, 0, 0, r);

  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.24;
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.85;
  strokeCircle(ctx, 0, 0, r * 0.86);
  ctx.setLineDash([3, 5]);
  ctx.lineDashOffset = t * 4;
  strokeCircle(ctx, 0, 0, r * 0.7);
  ctx.restore();

  const labels = ['d', 'u', 'u'] as const;
  const quarks: [number, number][] = [];
  for (let i = 0; i < 3; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    quarks.push([Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4]);
  }

  // Delicate dashed gluon flux curves with gentle phase pulse
  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.55;
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.9;
  ctx.setLineDash([2.5, 3.5]);
  ctx.lineDashOffset = -t * 10;
  for (let i = 0; i < 3; i += 1) {
    const [x1, y1] = quarks[i];
    const [x2, y2] = quarks[(i + 1) % 3];
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(0, 0, x2, y2);
    ctx.stroke();
  }
  ctx.restore();

  // Quark radial stipple probability clouds + center pins + mono ticks
  const cloudRadius = r * 0.22;
  for (let i = 0; i < 3; i += 1) {
    const [qx, qy] = quarks[i];
    const isDown = i === 0;
    const color = isDown ? ACCENT_INDEX : INK_PRIMARY;

    ctx.fillStyle = color;
    for (let p = 0; p < QUARK_CLOUD.length; p += 1) {
      const pt = QUARK_CLOUD[p];
      const shimmer = 1 + 0.04 * Math.sin(t * 1.4 + p * 0.31 + i * 2.1);
      ctx.globalAlpha = baseAlpha * pt.a * (isDown ? 0.78 : 0.65);
      ctx.fillRect(
        qx + pt.x * cloudRadius * shimmer - 0.65,
        qy + pt.y * cloudRadius * shimmer - 0.65,
        1.3,
        1.3,
      );
    }

    ctx.globalAlpha = baseAlpha * 0.4;
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.75;
    strokeCircle(ctx, qx, qy, cloudRadius * 0.72);

    // Tiny dense center pin
    ctx.globalAlpha = baseAlpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(qx, qy, Math.max(1.6, r * 0.018), 0, Math.PI * 2);
    ctx.fill();

    if (r > 55) {
      ctx.fillStyle = isDown ? ACCENT_INDEX : INK_MUTED;
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText(labels[i], qx + cloudRadius * 0.75 + 4, qy + 3);
    }
  }
}

function drawGammaWavelength(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  // Calibration axis & vertical wavelength brackets
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-r * 1.15, 0);
  ctx.lineTo(r * 1.15, 0);
  ctx.moveTo(-r, -r * 0.55);
  ctx.lineTo(-r, r * 0.55);
  ctx.moveTo(r, -r * 0.55);
  ctx.lineTo(r, r * 0.55);
  ctx.stroke();

  // Single-cycle calibrated sine wave with smooth traveling phase shift
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  const steps = 96;
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const x = -r + u * 2 * r;
    const y = -Math.sin(u * Math.PI * 2 - t * 2.1) * r * 0.48;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.fillStyle = ACCENT_INDEX;
  ctx.beginPath();
  ctx.arc(-r, 0, 2.5, 0, Math.PI * 2);
  ctx.arc(r, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHydrogenAtom(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  const baseAlpha = ctx.globalAlpha;
  ctx.save();
  ctx.rotate(t * 0.04);
  ctx.fillStyle = INK_PRIMARY;
  for (let i = 0; i < HYDROGEN_CLOUD.length; i += 1) {
    const pt = HYDROGEN_CLOUD[i];
    ctx.globalAlpha = baseAlpha * pt.a * 0.8;
    ctx.fillRect(pt.x * r - 0.8, pt.y * r - 0.8, 1.6, 1.6);
  }
  ctx.restore();

  ctx.globalAlpha = baseAlpha * 0.5;
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  strokeCircle(ctx, 0, 0, r);
  ctx.setLineDash([]);

  ctx.globalAlpha = baseAlpha;
  ctx.fillStyle = ACCENT_INDEX;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2, r * 0.028), 0, Math.PI * 2);
  ctx.fill();
}

function drawDnaHelix(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  const halfH = r * 1.45;
  const steps = 110;
  const twist = t * 0.45;

  // Base-pair rungs
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 1;
  const rungCount = 14;
  for (let i = 1; i < rungCount; i += 1) {
    const u = i / rungCount;
    const y = -halfH + u * halfH * 2;
    const phase = u * Math.PI * 3.2 + twist;
    const x1 = Math.sin(phase) * r * 0.92;
    const x2 = Math.sin(phase + Math.PI) * r * 0.92;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x1 + (x2 - x1) * 0.44, y);
    ctx.moveTo(x2, y);
    ctx.lineTo(x2 + (x1 - x2) * 0.44, y);
    ctx.stroke();
  }

  // Two antiparallel strands
  for (let s = 0; s < 2; s += 1) {
    const offset = s * Math.PI + twist;
    ctx.strokeStyle = s === 0 ? INK_PRIMARY : INK_MUTED;
    ctx.lineWidth = s === 0 ? 1.6 : 1.25;
    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const y = -halfH + u * halfH * 2;
      const x = Math.sin(u * Math.PI * 3.2 + offset) * r * 0.92;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawAdenovirus(ctx: CanvasRenderingContext2D, r: number): void {
  const outerR = r * 0.78;
  const innerR = r * 0.42;

  const outer: [number, number][] = [];
  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    outer.push([Math.cos(a) * outerR, Math.sin(a) * outerR]);
  }

  const inner: [number, number][] = [];
  for (let i = 0; i < 3; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    inner.push([Math.cos(a) * innerR, Math.sin(a) * innerR]);
  }

  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const [x, y] = outer[i];
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  // Inner icosahedral facets
  ctx.beginPath();
  ctx.moveTo(inner[0][0], inner[0][1]);
  ctx.lineTo(inner[1][0], inner[1][1]);
  ctx.lineTo(inner[2][0], inner[2][1]);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 3; i += 1) {
    const oIdx = i * 2;
    const prevO = (oIdx + 5) % 6;
    const nextO = (oIdx + 1) % 6;
    ctx.moveTo(inner[i][0], inner[i][1]);
    ctx.lineTo(outer[oIdx][0], outer[oIdx][1]);
    ctx.moveTo(inner[i][0], inner[i][1]);
    ctx.lineTo(outer[prevO][0], outer[prevO][1]);
    ctx.moveTo(inner[i][0], inner[i][1]);
    ctx.lineTo(outer[nextO][0], outer[nextO][1]);
  }
  ctx.stroke();

  // Glycoprotein fiber spikes
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    const x1 = Math.cos(a) * outerR;
    const y1 = Math.sin(a) * outerR;
    const x2 = Math.cos(a) * r;
    const y2 = Math.sin(a) * r;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.fillStyle = i === 0 ? ACCENT_INDEX : INK_PRIMARY;
    ctx.beginPath();
    ctx.arc(x2, y2, Math.max(2, r * 0.032), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRedBloodCell(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  const levels = [1.0, 0.88, 0.74, 0.56, 0.36, 0.18];
  const rot = -0.25 + t * 0.03;
  for (let i = 0; i < levels.length; i += 1) {
    const s = levels[i];
    ctx.strokeStyle = i === 0 || i === 3 ? INK_PRIMARY : INK_MUTED;
    ctx.lineWidth = i === 0 ? 1.4 : 0.9;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * s, r * s * 0.93, rot, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawSaltCrystal(ctx: CanvasRenderingContext2D, r: number): void {
  const outer: [number, number][] = [];
  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    outer.push([Math.cos(a) * r, Math.sin(a) * r]);
  }

  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    if (i === 0) ctx.moveTo(outer[i][0], outer[i][1]);
    else ctx.lineTo(outer[i][0], outer[i][1]);
  }
  ctx.closePath();
  ctx.stroke();

  // Isometric inner edges to vertices 1, 3, 5
  ctx.beginPath();
  for (const idx of [1, 3, 5]) {
    ctx.moveTo(0, 0);
    ctx.lineTo(outer[idx][0], outer[idx][1]);
  }
  ctx.stroke();

  // Stepped cleavage growth lines on the three visible faces
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.85;
  const faces = [
    [outer[5], outer[0], outer[1]],
    [outer[1], outer[2], outer[3]],
    [outer[3], outer[4], outer[5]],
  ];
  for (const [pA, pB, pC] of faces) {
    for (const f of [0.35, 0.65]) {
      ctx.beginPath();
      ctx.moveTo(pA[0] * f, pA[1] * f);
      ctx.lineTo(pB[0] * f, pB[1] * f);
      ctx.lineTo(pC[0] * f, pC[1] * f);
      ctx.stroke();
    }
  }
}

function drawHumanIris(ctx: CanvasRenderingContext2D, r: number): void {
  const baseAlpha = ctx.globalAlpha;

  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.3;
  strokeCircle(ctx, 0, 0, r);

  // Limbus degree ticks
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let i = 0; i < 72; i += 1) {
    const a = (i / 72) * Math.PI * 2;
    const len = i % 6 === 0 ? 0.06 : 0.03;
    ctx.moveTo(Math.cos(a) * r * (1 - len), Math.sin(a) * r * (1 - len));
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.stroke();

  // Seeded radial stroma fibers
  for (let i = 0; i < IRIS_FIBERS.length; i += 1) {
    const f = IRIS_FIBERS[i];
    ctx.globalAlpha = baseAlpha * f.a;
    ctx.strokeStyle = INK_PRIMARY;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(f.angle) * r * f.r0, Math.sin(f.angle) * r * f.r0);
    ctx.lineTo(Math.cos(f.angle) * r * f.r1, Math.sin(f.angle) * r * f.r1);
    ctx.stroke();
  }

  ctx.globalAlpha = baseAlpha;
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.25;
  strokeCircle(ctx, 0, 0, r * 0.34);
  ctx.fillStyle = '#0C0E10';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.33, 0, Math.PI * 2);
  ctx.fill();
}

function drawNautilusShell(ctx: CanvasRenderingContext2D, r: number): void {
  const b = Math.log(1.6180339887) / (Math.PI / 2);
  const maxTheta = Math.PI * 3.85;
  const norm = Math.exp(b * maxTheta);
  const a = (r * 0.98) / norm;

  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  const steps = 180;
  for (let i = 0; i <= steps; i += 1) {
    const theta = (i / steps) * maxTheta;
    const rad = a * Math.exp(b * theta);
    const x = Math.cos(theta) * rad;
    const y = Math.sin(theta) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Internal curved chamber septa
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.9;
  for (let t = 0.9; t < maxTheta - 0.3; t += 0.34) {
    const rOuter = a * Math.exp(b * t);
    const rInner = a * Math.exp(b * Math.max(0, t - Math.PI * 2));
    const x1 = Math.cos(t) * rOuter;
    const y1 = Math.sin(t) * rOuter;
    const x2 = Math.cos(t) * rInner;
    const y2 = Math.sin(t) * rInner;
    const midA = t - 0.28;
    const midR = (rOuter + rInner) * 0.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(Math.cos(midA) * midR, Math.sin(midA) * midR, x2, y2);
    ctx.stroke();
  }
}

function drawAdultHuman(ctx: CanvasRenderingContext2D, r: number): void {
  // Circumscribing Vitruvian span circle and proportional square
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.9;
  strokeCircle(ctx, 0, 0, r);
  const sq = r * 0.82;
  ctx.strokeRect(-sq, -sq * 0.82, sq * 2, sq * 1.82);

  // Minimalist symmetrical proportional figure outline centered at (0, 0)
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.3;
  const headR = r * 0.11;
  strokeCircle(ctx, 0, -r * 0.68, headR);

  ctx.beginPath();
  // Spine & outstretched horizontal arms spanning the square
  ctx.moveTo(0, -r * 0.57);
  ctx.lineTo(0, r * 0.05);
  ctx.moveTo(-sq, -r * 0.44);
  ctx.lineTo(sq, -r * 0.44);
  // Torso taper
  ctx.moveTo(-r * 0.2, -r * 0.44);
  ctx.lineTo(-r * 0.13, r * 0.05);
  ctx.lineTo(r * 0.13, r * 0.05);
  ctx.lineTo(r * 0.2, -r * 0.44);
  // Legs
  ctx.moveTo(-r * 0.1, r * 0.05);
  ctx.lineTo(-r * 0.12, r * 0.99);
  ctx.moveTo(r * 0.1, r * 0.05);
  ctx.lineTo(r * 0.12, r * 0.99);
  ctx.stroke();
}

function drawRegulationPitch(ctx: CanvasRenderingContext2D, r: number): void {
  const halfW = r;
  const halfH = r * (68 / 105);

  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(-halfW, -halfH, halfW * 2, halfH * 2);

  // Halfway line & center circle
  ctx.beginPath();
  ctx.moveTo(0, -halfH);
  ctx.lineTo(0, halfH);
  ctx.stroke();
  strokeCircle(ctx, 0, 0, r * (9.15 / 52.5));

  // Penalty boxes & goal areas
  const penW = r * (16.5 / 52.5);
  const penH = r * (20.16 / 52.5);
  const goalW = r * (5.5 / 52.5);
  const goalH = r * (9.16 / 52.5);

  ctx.strokeRect(-halfW, -penH, penW, penH * 2);
  ctx.strokeRect(halfW - penW, -penH, penW, penH * 2);
  ctx.strokeRect(-halfW, -goalH, goalW, goalH * 2);
  ctx.strokeRect(halfW - goalW, -goalH, goalW, goalH * 2);
}

function drawCityGrid(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  // Block footprints
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.75;
  for (let i = 0; i < CITY_BLOCKS.length; i += 1) {
    const b = CITY_BLOCKS[i];
    ctx.strokeRect(b.x * r, b.y * r, b.w * r, b.h * r);
  }

  // Orthogonal arterial streets
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  for (let g = -0.75; g <= 0.75; g += 0.5) {
    ctx.moveTo(-r, g * r);
    ctx.lineTo(r, g * r);
    ctx.moveTo(g * r, -r);
    ctx.lineTo(g * r, r);
  }
  ctx.stroke();

  // Winding river channel
  ctx.strokeStyle = ACCENT_INDEX;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-r * 1.05, r * 0.42);
  ctx.bezierCurveTo(-r * 0.35, r * 0.12, r * 0.15, r * 0.52, r * 1.05, -r * 0.38);
  ctx.stroke();

  ctx.restore();
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 1;
  strokeCircle(ctx, 0, 0, r);
}

function drawTropicalCyclone(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  // Dashed pressure isobars
  ctx.save();
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.85;
  ctx.setLineDash([4, 5]);
  strokeCircle(ctx, 0, 0, r * 0.96);
  strokeCircle(ctx, 0, 0, r * 0.64);
  strokeCircle(ctx, 0, 0, r * 0.34);
  ctx.restore();

  // Eye & eyewall
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.4;
  strokeCircle(ctx, 0, 0, r * 0.11);

  // 5 logarithmic spiral rainbands with subtle rotation
  ctx.save();
  ctx.rotate(-t * 0.06);
  ctx.lineWidth = 1.15;
  const arms = 5;
  for (let aIdx = 0; aIdx < arms; aIdx += 1) {
    const startA = (aIdx / arms) * Math.PI * 2;
    ctx.beginPath();
    for (let s = 0; s <= 48; s += 1) {
      const u = s / 48;
      const rad = r * (0.12 + u * 0.88);
      const angle = startA + u * 2.55;
      const x = Math.cos(angle) * rad;
      const y = Math.sin(angle) * rad;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawEarth(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.4;
  strokeCircle(ctx, 0, 0, r);

  // Parallels & meridians
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.85;
  for (const lat of [-0.6, -0.3, 0, 0.3, 0.6]) {
    const y = lat * r;
    const halfChord = Math.sqrt(Math.max(0, 1 - lat * lat)) * r;
    ctx.beginPath();
    ctx.moveTo(-halfChord, y);
    ctx.lineTo(halfChord, y);
    ctx.stroke();
  }

  for (const rx of [0.28, 0.62, 0.88]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, r * rx, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 23.4° axial tilt indicator
  const tilt = (23.4 * Math.PI) / 180;
  ctx.strokeStyle = ACCENT_INDEX;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.sin(tilt) * r * 1.08, -Math.cos(tilt) * r * 1.08);
  ctx.lineTo(-Math.sin(tilt) * r * 1.08, Math.cos(tilt) * r * 1.08);
  ctx.stroke();
}

function drawMoonOrbit(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.save();
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 6]);
  strokeCircle(ctx, 0, 0, r);
  ctx.restore();

  const mx = Math.cos(-0.65) * r;
  const my = Math.sin(-0.65) * r;
  ctx.fillStyle = INK_PRIMARY;
  ctx.beginPath();
  ctx.arc(mx, my, Math.max(2, r * 0.014), 0, Math.PI * 2);
  ctx.fill();
}

function drawSun(ctx: CanvasRenderingContext2D, r: number): void {
  const baseAlpha = ctx.globalAlpha;

  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.5;
  strokeCircle(ctx, 0, 0, r);

  // Granulation stipple near limb
  ctx.fillStyle = INK_PRIMARY;
  for (let i = 0; i < SUN_GRANULATION.length; i += 1) {
    const pt = SUN_GRANULATION[i];
    ctx.globalAlpha = baseAlpha * pt.a * 0.55;
    ctx.fillRect(pt.x * r - 0.7, pt.y * r - 0.7, 1.4, 1.4);
  }

  // Magnetic prominence loops
  ctx.globalAlpha = baseAlpha;
  ctx.strokeStyle = ACCENT_INDEX;
  ctx.lineWidth = 1.1;
  for (const angle of [0.4, 2.1, 3.8, 5.2]) {
    const a1 = angle - 0.08;
    const a2 = angle + 0.08;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a1) * r, Math.sin(a1) * r);
    ctx.quadraticCurveTo(
      Math.cos(angle) * r * 1.16,
      Math.sin(angle) * r * 1.16,
      Math.cos(a2) * r,
      Math.sin(a2) * r,
    );
    ctx.stroke();
  }
}

function drawInnerSolarSystem(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  // Mercury (0.39 AU), Venus (0.72 AU), Earth (1.0 AU), Mars (1.52 AU)
  const orbits = [
    { frac: 0.195, angle: 0.8, speed: 0.24, highlight: false },
    { frac: 0.36, angle: 2.4, speed: 0.14, highlight: false },
    { frac: 0.5, angle: -0.5, speed: 0.09, highlight: true },
    { frac: 0.76, angle: 4.1, speed: 0.05, highlight: false },
  ];

  ctx.fillStyle = ACCENT_INDEX;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.2, r * 0.018), 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < orbits.length; i += 1) {
    const orb = orbits[i];
    const or = r * orb.frac;
    ctx.strokeStyle = orb.highlight ? INK_PRIMARY : INK_MUTED;
    ctx.lineWidth = orb.highlight ? 1.25 : 0.9;
    strokeCircle(ctx, 0, 0, or);

    const a = orb.angle + t * orb.speed;
    const px = Math.cos(a) * or;
    const py = Math.sin(a) * or;
    ctx.fillStyle = orb.highlight ? ACCENT_INDEX : INK_PRIMARY;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(2, r * 0.016), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOuterSolarSystem(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  const baseAlpha = ctx.globalAlpha;

  // Kuiper belt stipple ring
  ctx.save();
  ctx.rotate(t * 0.008);
  ctx.fillStyle = INK_MUTED;
  for (let i = 0; i < KUIPER_BELT.length; i += 1) {
    const pt = KUIPER_BELT[i];
    ctx.globalAlpha = baseAlpha * pt.a * 0.7;
    ctx.fillRect(pt.x * r - 0.75, pt.y * r - 0.75, 1.5, 1.5);
  }
  ctx.restore();

  ctx.globalAlpha = baseAlpha;
  // Jupiter (5.2), Saturn (9.5), Uranus (19.2), Neptune (30.1)
  const orbits = [
    { frac: 0.12, angle: 1.1, speed: 0.07 },
    { frac: 0.22, angle: 3.4, speed: 0.04 },
    { frac: 0.44, angle: 5.1, speed: 0.02 },
    { frac: 0.68, angle: -0.9, speed: 0.012 },
  ];
  for (let i = 0; i < orbits.length; i += 1) {
    const orb = orbits[i];
    const or = r * orb.frac;
    ctx.strokeStyle = i === 3 ? INK_PRIMARY : INK_MUTED;
    ctx.lineWidth = i === 3 ? 1.2 : 0.9;
    strokeCircle(ctx, 0, 0, or);

    const a = orb.angle + t * orb.speed;
    ctx.fillStyle = INK_PRIMARY;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * or, Math.sin(a) * or, Math.max(1.8, r * 0.012), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOneLightYear(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 1;

  // Four calibrated corner arc brackets
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.arc(0, 0, r, a - 0.22, a + 0.22);
    ctx.stroke();
  }

  // Cardinal vernier ticks
  ctx.strokeStyle = INK_PRIMARY;
  ctx.beginPath();
  ctx.moveTo(-r * 1.06, 0);
  ctx.lineTo(-r * 0.88, 0);
  ctx.moveTo(r * 0.88, 0);
  ctx.lineTo(r * 1.06, 0);
  ctx.moveTo(0, -r * 1.06);
  ctx.lineTo(0, -r * 0.88);
  ctx.moveTo(0, r * 0.88);
  ctx.lineTo(0, r * 1.06);
  ctx.stroke();
}

function drawLocalStarField(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.8;

  for (let i = 1; i < LOCAL_STARS.length; i += 1) {
    const star = LOCAL_STARS[i];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(star.x * r, star.y * r);
    ctx.stroke();
  }

  for (let i = 0; i < LOCAL_STARS.length; i += 1) {
    const star = LOCAL_STARS[i];
    const sx = star.x * r;
    const sy = star.y * r;
    ctx.fillStyle = i === 0 ? ACCENT_INDEX : INK_PRIMARY;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(1.8, r * 0.018 * star.size), 0, Math.PI * 2);
    ctx.fill();

    if (r > 65) {
      ctx.fillStyle = INK_MUTED;
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText(star.label, sx + 6, sy - 5);
    }
  }
}

function drawOrionSpur(ctx: CanvasRenderingContext2D, r: number): void {
  const baseAlpha = ctx.globalAlpha;
  ctx.fillStyle = INK_PRIMARY;
  for (let i = 0; i < ORION_SPUR_DUST.length; i += 1) {
    const pt = ORION_SPUR_DUST[i];
    ctx.globalAlpha = baseAlpha * pt.a * 0.72;
    ctx.fillRect(pt.x * r - 0.75, pt.y * r - 0.75, 1.5, 1.5);
  }

  ctx.globalAlpha = baseAlpha * 0.55;
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.9;
  strokeCircle(ctx, 0, 0, r * 0.95);
  strokeCircle(ctx, 0, 0, r * 0.55);
}

function drawMilkyWay(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  const baseAlpha = ctx.globalAlpha;
  ctx.save();
  ctx.rotate(t * 0.014);
  ctx.fillStyle = INK_PRIMARY;
  for (let i = 0; i < MILKY_WAY_STARS.length; i += 1) {
    const pt = MILKY_WAY_STARS[i];
    ctx.globalAlpha = baseAlpha * pt.a * 0.85;
    ctx.fillRect(pt.x * r - 0.7, pt.y * r - 0.7, 1.4, 1.4);
  }

  // Solar neighborhood marker ~26,000 ly from core
  ctx.globalAlpha = baseAlpha;
  ctx.strokeStyle = ACCENT_INDEX;
  ctx.lineWidth = 1;
  strokeCircle(ctx, r * 0.52, r * 0.14, Math.max(3.5, r * 0.03));
  ctx.restore();
}

function drawLocalGroup(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  ctx.save();
  ctx.rotate(t * 0.008);
  const galaxies = [
    { x: -0.32, y: 0.18, rad: 0.12, label: 'MILKY WAY' },
    { x: 0.38, y: -0.22, rad: 0.16, label: 'M31 ANDROMEDA' },
    { x: 0.56, y: 0.08, rad: 0.07, label: 'M33' },
  ];

  // Measured separation hairlines
  ctx.strokeStyle = INK_MUTED;
  ctx.lineWidth = 0.9;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(galaxies[0].x * r, galaxies[0].y * r);
  ctx.lineTo(galaxies[1].x * r, galaxies[1].y * r);
  ctx.lineTo(galaxies[2].x * r, galaxies[2].y * r);
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < galaxies.length; i += 1) {
    const g = galaxies[i];
    const gx = g.x * r;
    const gy = g.y * r;
    ctx.strokeStyle = i === 0 ? ACCENT_INDEX : INK_PRIMARY;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(gx, gy, g.rad * r, g.rad * r * 0.45, -0.4, 0, Math.PI * 2);
    ctx.stroke();

    if (r > 70) {
      ctx.fillStyle = INK_MUTED;
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText(g.label, gx + g.rad * r + 6, gy + 3);
    }
  }
  ctx.restore();
}

function drawLaniakea(ctx: CanvasRenderingContext2D, r: number, t: number): void {
  ctx.save();
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1;
  ctx.setLineDash([7, 7]);
  ctx.lineDashOffset = -t * 14;

  for (let i = 0; i < LANIAKEA_STREAMS.length; i += 1) {
    const poly = LANIAKEA_STREAMS[i];
    ctx.beginPath();
    for (let s = 0; s < poly.length; s += 1) {
      const px = poly[s][0] * r;
      const py = poly[s][1] * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Great Attractor basin marker
  ctx.fillStyle = ACCENT_INDEX;
  ctx.beginPath();
  ctx.arc(r * 0.08, -r * 0.04, Math.max(2.5, r * 0.025), 0, Math.PI * 2);
  ctx.fill();
}

function drawObservableUniverse(ctx: CanvasRenderingContext2D, r: number): void {
  const baseAlpha = ctx.globalAlpha;

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  // Cosmic-web filament lattice
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 0.85;
  for (let i = 0; i < COSMIC_WEB_EDGES.length; i += 1) {
    const e = COSMIC_WEB_EDGES[i];
    ctx.globalAlpha = baseAlpha * e.a;
    ctx.beginPath();
    ctx.moveTo(e.x1 * r, e.y1 * r);
    ctx.lineTo(e.x2 * r, e.y2 * r);
    ctx.stroke();
  }
  ctx.restore();

  // Particle horizon ring
  ctx.globalAlpha = baseAlpha;
  ctx.strokeStyle = INK_PRIMARY;
  ctx.lineWidth = 1.5;
  strokeCircle(ctx, 0, 0, r);

  ctx.fillStyle = ACCENT_INDEX;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2, r * 0.015), 0, Math.PI * 2);
  ctx.fill();
}

export function drawSpecimen(
  ctx: CanvasRenderingContext2D,
  id: string,
  radiusPx: number,
  alpha: number,
  elapsedSec = 0,
): void {
  if (alpha <= 0.005 || radiusPx <= 0.5) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  switch (id) {
    case 'proton':
      drawProton(ctx, radiusPx, elapsedSec);
      break;
    case 'gamma-wavelength':
      drawGammaWavelength(ctx, radiusPx, elapsedSec);
      break;
    case 'hydrogen-atom':
      drawHydrogenAtom(ctx, radiusPx, elapsedSec);
      break;
    case 'dna-helix':
      drawDnaHelix(ctx, radiusPx, elapsedSec);
      break;
    case 'adenovirus':
      drawAdenovirus(ctx, radiusPx);
      break;
    case 'red-blood-cell':
      drawRedBloodCell(ctx, radiusPx, elapsedSec);
      break;
    case 'salt-crystal':
      drawSaltCrystal(ctx, radiusPx);
      break;
    case 'human-iris':
      drawHumanIris(ctx, radiusPx);
      break;
    case 'nautilus-shell':
      drawNautilusShell(ctx, radiusPx);
      break;
    case 'adult-human':
      drawAdultHuman(ctx, radiusPx);
      break;
    case 'regulation-pitch':
      drawRegulationPitch(ctx, radiusPx);
      break;
    case 'city-grid':
      drawCityGrid(ctx, radiusPx);
      break;
    case 'tropical-cyclone':
      drawTropicalCyclone(ctx, radiusPx, elapsedSec);
      break;
    case 'earth':
      drawEarth(ctx, radiusPx);
      break;
    case 'moon-orbit':
      drawMoonOrbit(ctx, radiusPx);
      break;
    case 'the-sun':
      drawSun(ctx, radiusPx);
      break;
    case 'inner-solar-system':
      drawInnerSolarSystem(ctx, radiusPx, elapsedSec);
      break;
    case 'outer-solar-system':
      drawOuterSolarSystem(ctx, radiusPx, elapsedSec);
      break;
    case 'one-light-year':
      drawOneLightYear(ctx, radiusPx);
      break;
    case 'local-star-field':
      drawLocalStarField(ctx, radiusPx);
      break;
    case 'orion-spur':
      drawOrionSpur(ctx, radiusPx);
      break;
    case 'milky-way':
      drawMilkyWay(ctx, radiusPx, elapsedSec);
      break;
    case 'local-group':
      drawLocalGroup(ctx, radiusPx, elapsedSec);
      break;
    case 'laniakea-supercluster':
      drawLaniakea(ctx, radiusPx, elapsedSec);
      break;
    case 'observable-universe':
      drawObservableUniverse(ctx, radiusPx);
      break;
    default:
      strokeCircle(ctx, 0, 0, radiusPx);
      break;
  }

  ctx.restore();
}
