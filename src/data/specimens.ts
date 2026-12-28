export const LOG_MIN = -14.55;
export const LOG_MAX = 27.6;
export const INTRO_END = 0.08;
export const CLOSING_START = 0.94;

export interface Specimen {
  id: string;
  name: string;
  logMeters: number;
  scaleLabel: string;
  scientificLabel: string;
  description: string;
  isReference?: boolean;
}

export interface EraAnchor {
  id: string;
  label: string;
  shortLabel: string;
  logMeters: number;
}

export const ERA_ANCHORS: readonly EraAnchor[] = [
  { id: 'subatomic', label: 'Subatomic', shortLabel: 'Sub', logMeters: -14.77 },
  { id: 'molecular', label: 'Molecular', shortLabel: 'Mol', logMeters: -8.7 },
  { id: 'human', label: 'Human', shortLabel: 'Hum', logMeters: 0.24 },
  { id: 'planetary', label: 'Planetary', shortLabel: 'Pla', logMeters: 7.11 },
  { id: 'galactic', label: 'Galactic', shortLabel: 'Gal', logMeters: 20.98 },
  { id: 'cosmic', label: 'Cosmic', shortLabel: 'Cos', logMeters: 26.94 },
];

export const SPECIMENS: readonly Specimen[] = [
  {
    id: 'proton',
    name: 'Proton',
    logMeters: -14.77,
    scaleLabel: '1.7 fm',
    scientificLabel: '1.7 × 10⁻¹⁵ M',
    description:
      'A composite baryon bound by the strong force, containing two up quarks and one down quark.',
  },
  {
    id: 'gamma-wavelength',
    name: 'Gamma Wavelength',
    logMeters: -12.0,
    scaleLabel: '1.0 pm',
    scientificLabel: '1.0 × 10⁻¹² M',
    description:
      'High-frequency electromagnetic radiation emitted during nuclear decay, shorter than an atomic radius.',
  },
  {
    id: 'hydrogen-atom',
    name: 'Hydrogen Atom',
    logMeters: -9.96,
    scaleLabel: '1.1 Å',
    scientificLabel: '1.1 × 10⁻¹⁰ M',
    description:
      'A single proton orbited by one electron, whose radial probability cloud defines the van der Waals diameter.',
  },
  {
    id: 'dna-helix',
    name: 'DNA Helix',
    logMeters: -8.7,
    scaleLabel: '2.0 nm',
    scientificLabel: '2.0 × 10⁻⁹ M',
    description:
      'Two antiparallel sugar-phosphate backbones linked by paired nucleobases every 0.34 nanometers.',
  },
  {
    id: 'adenovirus',
    name: 'Adenovirus',
    logMeters: -7.05,
    scaleLabel: '90 nm',
    scientificLabel: '9.0 × 10⁻⁸ M',
    description:
      'A non-enveloped icosahedral capsid with projecting trimeric fibers at each of its twelve vertices.',
  },
  {
    id: 'red-blood-cell',
    name: 'Red Blood Cell',
    logMeters: -5.12,
    scaleLabel: '7.5 µm',
    scientificLabel: '7.5 × 10⁻⁶ M',
    description:
      'An anucleate biconcave disc whose depressed center maximizes surface area for oxygen diffusion.',
  },
  {
    id: 'salt-crystal',
    name: 'Salt Crystal',
    logMeters: -3.52,
    scaleLabel: '300 µm',
    scientificLabel: '3.0 × 10⁻⁴ M',
    description:
      'Sodium chloride lattice grown along orthogonal cubic cleavage planes, yielding stepped square faces.',
  },
  {
    id: 'human-iris',
    name: 'Human Iris',
    logMeters: -1.92,
    scaleLabel: '12 mm',
    scientificLabel: '1.2 × 10⁻² M',
    description:
      'A pigmented muscular diaphragm regulating retinal illumination through radial dilator and sphincter fibers.',
  },
  {
    id: 'nautilus-shell',
    name: 'Nautilus Shell',
    logMeters: -0.82,
    scaleLabel: '15 cm',
    scientificLabel: '1.5 × 10⁻¹ M',
    description:
      'A planispiral cephalopod shell divided into gas-filled buoyancy chambers by concave septa.',
  },
  {
    id: 'adult-human',
    name: 'Adult Human',
    logMeters: 0.24,
    scaleLabel: '1.75 m',
    scientificLabel: '1.75 × 10⁰ M',
    description:
      'Bipedal primate stature serving as the baseline reference between microscopic and geographic scales.',
  },
  {
    id: 'regulation-pitch',
    name: 'Regulation Pitch',
    logMeters: 2.02,
    scaleLabel: '105 m',
    scientificLabel: '1.05 × 10² M',
    description:
      'Standard international association football field measuring 105 by 68 meters between touchlines.',
  },
  {
    id: 'city-grid',
    name: 'City Grid',
    logMeters: 4.0,
    scaleLabel: '10 km',
    scientificLabel: '1.0 × 10⁴ M',
    description:
      'Urban street lattice organized into orthogonal arterial blocks bisected by a natural river channel.',
  },
  {
    id: 'tropical-cyclone',
    name: 'Tropical Cyclone',
    logMeters: 5.7,
    scaleLabel: '500 km',
    scientificLabel: '5.0 × 10⁵ M',
    description:
      'A warm-core low-pressure vortex organizing convective rainbands into logarithmic spirals around a calm eye.',
  },
  {
    id: 'earth',
    name: 'Earth',
    logMeters: 7.11,
    scaleLabel: '12,742 km',
    scientificLabel: '1.27 × 10⁷ M',
    description:
      'Oblate terrestrial planet with an equatorial diameter of 12,756 kilometers and an axial tilt of 23.4 degrees.',
  },
  {
    id: 'moon-orbit',
    name: 'Moon Orbit',
    logMeters: 8.89,
    scaleLabel: '769,000 km',
    scientificLabel: '7.69 × 10⁸ M',
    description:
      'Mean orbital diameter of the Moon around Earth, spanning 384,400 kilometers in semi-major axis.',
    isReference: true,
  },
  {
    id: 'the-sun',
    name: 'The Sun',
    logMeters: 9.14,
    scaleLabel: '1.39M km',
    scientificLabel: '1.39 × 10⁹ M',
    description:
      'G-type main-sequence star containing 99.86 percent of the Solar System mass within its photosphere.',
  },
  {
    id: 'inner-solar-system',
    name: 'Inner Solar System',
    logMeters: 11.48,
    scaleLabel: '2 AU',
    scientificLabel: '3.0 × 10¹¹ M',
    description:
      'Orbital zone enclosing Mercury, Venus, Earth, and Mars inside 1.52 astronomical units from the Sun.',
  },
  {
    id: 'outer-solar-system',
    name: 'Outer Solar System',
    logMeters: 12.95,
    scaleLabel: '60 AU',
    scientificLabel: '9.0 × 10¹² M',
    description:
      'Domain of the four giant planets bounded by the Kuiper belt, a circumstellar disc beyond Neptune.',
  },
  {
    id: 'one-light-year',
    name: 'One Light-Year',
    logMeters: 15.98,
    scaleLabel: '9.46 × 10¹⁵ m',
    scientificLabel: '9.46 × 10¹⁵ M',
    description:
      'The distance light travels in vacuum in one Julian year, marking the transition to interstellar space.',
  },
  {
    id: 'local-star-field',
    name: 'Local Star Field',
    logMeters: 17.45,
    scaleLabel: '30 ly',
    scientificLabel: '2.8 × 10¹⁷ M',
    description:
      'Solar neighborhood containing Alpha Centauri, Sirius, Procyon, and Vega within thirty light-years.',
  },
  {
    id: 'orion-spur',
    name: 'Orion Spur',
    logMeters: 19.52,
    scaleLabel: '3,500 ly',
    scientificLabel: '3.3 × 10¹⁹ M',
    description:
      'Minor spiral arm of the Milky Way rich in molecular dust lanes and young OB star associations.',
  },
  {
    id: 'milky-way',
    name: 'Milky Way',
    logMeters: 20.98,
    scaleLabel: '100,000 ly',
    scientificLabel: '9.5 × 10²⁰ M',
    description:
      'Barred spiral galaxy hosting roughly two hundred billion stars across a luminous stellar disc.',
  },
  {
    id: 'local-group',
    name: 'Local Group',
    logMeters: 22.98,
    scaleLabel: '10M ly',
    scientificLabel: '9.5 × 10²² M',
    description:
      'Gravitationally bound galaxy cluster dominated by the Milky Way, Andromeda, and Triangulum.',
  },
  {
    id: 'laniakea-supercluster',
    name: 'Laniakea Supercluster',
    logMeters: 24.69,
    scaleLabel: '520M ly',
    scientificLabel: '4.9 × 10²⁴ M',
    description:
      'Regional watershed of galaxy velocities converging along filaments toward the Great Attractor.',
  },
  {
    id: 'observable-universe',
    name: 'Observable Universe',
    logMeters: 26.94,
    scaleLabel: '93B ly',
    scientificLabel: '8.8 × 10²⁶ M',
    description:
      'Spherical particle horizon enclosing all cosmic-web filaments whose light has reached Earth since recombination.',
  },
];

export interface InterstellarMilestone {
  id: string;
  label: string;
  logMeters: number;
  angle: number;
}

export const INTERSTELLAR_MILESTONES: readonly InterstellarMilestone[] = [
  { id: '100-au', label: '100 AU · Radial from Sun', logMeters: 13.17, angle: -Math.PI / 2 },
  { id: '1-light-day', label: '1 light-day · ~Voyager 1 (approx.)', logMeters: 13.41, angle: Math.PI / 2 },
  { id: '1-light-week', label: '1 light-week · Radial from Sun', logMeters: 14.26, angle: -Math.PI / 2 },
  { id: 'oort-inner', label: 'Inner Oort Cloud (~2,000 AU)', logMeters: 14.48, angle: Math.PI / 2 },
  { id: '1-light-month', label: '1 light-month · Radial from Sun', logMeters: 14.9, angle: -Math.PI / 2 },
  { id: 'proxima', label: 'Proxima Centauri (4.24 ly)', logMeters: 16.6, angle: Math.PI / 2 },
];

const METERS_PER_AU = 1.495978707e11;
const METERS_PER_LY = 9.4607304725808e15;
const SPEED_OF_LIGHT = 299792458;
const SECONDS_PER_YEAR = 365.25 * 86400;

function formatCompact(value: number): string {
  if (value >= 100) {
    return Math.round(value).toLocaleString('en-US');
  }
  if (value >= 10) {
    return value.toFixed(1);
  }
  return value.toFixed(2);
}

/**
 * Convert a base-10 log meter value into an approximate human-readable unit string.
 */
export function formatScaleUnits(logMeters: number): string {
  const meters = Math.pow(10, logMeters);

  if (logMeters < -12) {
    return `≈ ${formatCompact(meters * 1e15)} fm`;
  }
  if (logMeters < -9) {
    return `≈ ${formatCompact(meters * 1e12)} pm`;
  }
  if (logMeters < -6) {
    return `≈ ${formatCompact(meters * 1e9)} nm`;
  }
  if (logMeters < -3) {
    return `≈ ${formatCompact(meters * 1e6)} µm`;
  }
  if (logMeters < -2) {
    return `≈ ${formatCompact(meters * 1e3)} mm`;
  }
  if (logMeters < 0) {
    return `≈ ${formatCompact(meters * 1e2)} cm`;
  }
  if (logMeters < 3) {
    return `≈ ${formatCompact(meters)} m`;
  }
  if (logMeters < 10.5) {
    const km = meters / 1e3;
    if (km >= 1e6) {
      return `≈ ${formatCompact(km / 1e6)}M km`;
    }
    return `≈ ${formatCompact(km)} km`;
  }
  if (logMeters < 15.2) {
    const au = meters / METERS_PER_AU;
    return `≈ ${formatCompact(au)} AU`;
  }

  const ly = meters / METERS_PER_LY;
  if (ly >= 1e9) {
    return `≈ ${formatCompact(ly / 1e9)}B ly`;
  }
  if (ly >= 1e6) {
    return `≈ ${formatCompact(ly / 1e6)}M ly`;
  }
  if (ly >= 1e3) {
    return `≈ ${formatCompact(ly / 1e3)}k ly`;
  }
  return `≈ ${formatCompact(ly)} ly`;
}

/**
 * Format an integer or decimal exponent using Unicode superscript digits.
 */
export function formatSuperscript(value: number, decimals = 2): string {
  const SUP: Record<string, string> = {
    '-': '⁻',
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
    '.': '·',
  };
  const str = decimals === 0 ? Math.round(value).toString() : value.toFixed(decimals);
  let out = '';
  for (let i = 0; i < str.length; i += 1) {
    out += SUP[str[i]] ?? str[i];
  }
  return out;
}

/**
 * Format light-travel time across 10^logMeters meters (c = 299,792,458 m/s).
 */
export function formatLightTravel(logMeters: number): string {
  const sec = Math.pow(10, logMeters) / SPEED_OF_LIGHT;

  if (sec < 1e-21) return `Light: ${formatCompact(sec * 1e24)} ys`;
  if (sec < 1e-18) return `Light: ${formatCompact(sec * 1e21)} zs`;
  if (sec < 1e-15) return `Light: ${formatCompact(sec * 1e18)} as`;
  if (sec < 1e-12) return `Light: ${formatCompact(sec * 1e15)} fs`;
  if (sec < 1e-9) return `Light: ${formatCompact(sec * 1e12)} ps`;
  if (sec < 1e-6) return `Light: ${formatCompact(sec * 1e9)} ns`;
  if (sec < 1e-3) return `Light: ${formatCompact(sec * 1e6)} µs`;
  if (sec < 1) return `Light: ${formatCompact(sec * 1e3)} ms`;
  if (sec < 60) return `Light: ${formatCompact(sec)} s`;
  if (sec < 3600) return `Light: ${formatCompact(sec / 60)} min`;
  if (sec < 86400) return `Light: ${formatCompact(sec / 3600)} hr`;
  if (sec < SECONDS_PER_YEAR) return `Light: ${formatCompact(sec / 86400)} days`;

  const yr = sec / SECONDS_PER_YEAR;
  if (yr < 1e3) return `Light: ${formatCompact(yr)} yr`;
  if (yr < 1e6) return `Light: ${formatCompact(yr / 1e3)} kyr`;
  if (yr < 1e9) return `Light: ${formatCompact(yr / 1e6)} Myr`;
  return `Light: ${formatCompact(yr / 1e9)} Gyr`;
}

interface ScaleBarStep {
  logMeters: number;
  label: string;
}

const SCALE_BAR_STEPS: readonly ScaleBarStep[] = (() => {
  const steps: ScaleBarStep[] = [];
  const metricUnits: [number, string, number][] = [
    [-15, 'fm', 2],
    [-12, 'pm', 2],
    [-9, 'nm', 2],
    [-6, 'µm', 2],
    [-3, 'mm', 0],
    [-2, 'cm', 1],
    [0, 'm', 2],
    [3, 'km', 6],
  ];
  for (let u = 0; u < metricUnits.length; u += 1) {
    const [baseExp, unit, maxDecade] = metricUnits[u];
    for (let d = 0; d <= maxDecade; d += 1) {
      const multBase = Math.pow(10, d);
      for (const m of [1, 2, 5]) {
        const val = m * multBase;
        const labelVal = val >= 1e6 ? `${val / 1e6}M` : val.toLocaleString('en-US');
        steps.push({
          logMeters: baseExp + d + Math.log10(m),
          label: `${labelVal} ${unit}`,
        });
      }
    }
  }
  // Astronomical Units
  for (const val of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]) {
    steps.push({
      logMeters: Math.log10(val * METERS_PER_AU),
      label: `${val.toLocaleString('en-US')} AU`,
    });
  }
  // Light-years
  const lyUnits: [number, string][] = [
    [0, 'ly'],
    [3, 'kly'],
    [6, 'Mly'],
    [9, 'Gly'],
  ];
  for (let u = 0; u < lyUnits.length; u += 1) {
    const [baseExp, unit] = lyUnits[u];
    for (let d = 0; d <= 2; d += 1) {
      const multBase = Math.pow(10, d);
      for (const m of [1, 2, 5]) {
        const val = m * multBase;
        steps.push({
          logMeters: Math.log10(val * Math.pow(10, baseExp) * METERS_PER_LY),
          label: `${val} ${unit}`,
        });
      }
    }
  }
  return steps.sort((a, b) => a.logMeters - b.logMeters);
})();

/**
 * Compute a calibrated physical scale bar matching the canvas diameter scale (2 * baseRefPx * 10^(step - currentLog)).
 */
export function getDynamicScaleBar(
  currentLog: number,
  baseRefPx: number,
  isMobile: boolean,
): { widthPx: number; label: string } {
  const minPx = isMobile ? 38 : 52;
  const maxPx = isMobile ? 118 : 165;
  const targetPx = (minPx + maxPx) * 0.5;

  let best = SCALE_BAR_STEPS[0];
  let bestWidth = 2 * baseRefPx * Math.pow(10, best.logMeters - currentLog);
  let bestDiff = Infinity;
  let fallback = SCALE_BAR_STEPS[0];
  let fallbackWidth = bestWidth;
  let fallbackDiff = Infinity;

  for (let i = 0; i < SCALE_BAR_STEPS.length; i += 1) {
    const step = SCALE_BAR_STEPS[i];
    const w = 2 * baseRefPx * Math.pow(10, step.logMeters - currentLog);
    const diff = Math.abs(w - targetPx);
    if (diff < fallbackDiff) {
      fallbackDiff = diff;
      fallback = step;
      fallbackWidth = w;
    }
    if (w >= minPx && w <= maxPx && diff < bestDiff) {
      bestDiff = diff;
      best = step;
      bestWidth = w;
    }
  }

  const chosen = bestDiff < Infinity ? best : fallback;
  const chosenWidth = bestDiff < Infinity ? bestWidth : fallbackWidth;

  return {
    widthPx: Math.max(minPx, Math.min(maxPx, chosenWidth)),
    label: chosen.label,
  };
}
