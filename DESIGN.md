# DESIGN.md — Exponent

## 1. Concept & Art Direction
A continuous, scroll-driven 2D scale atlas traveling seamlessly from the diameter of a proton ($1.7 \times 10^{-15}\text{ m}$) to the observable universe ($8.8 \times 10^{26}\text{ m}$) with zero section cuts.

- **Mood:** Archival scientific plate, quiet wonder, precision drafting. Think *Charles & Ray Eames' Powers of Ten* paired with a *Swiss astronomical chart*—matte dark ink, bone-white linework, and calibrated vermilion index marks.
- **Lighting / Style Philosophy:** Flat high-DPI 2D vector and stipple drafting on a deep slate canvas. No faux 3D meshes, no neon glows, no gradients, no drop shadows, and no decorative floating particles.
- **Core Rule:** The expanding concentric specimen viewport owns the entire screen. Typography behaves like engraved plate margins—sparse, calibrated, and unobtrusive.

---

## 2. Color System
Strict 5-token archival palette. Zero cyan, zero purple, zero drop shadows.

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-atlas` | `#0C0E10` | Full-viewport archival slate canvas background |
| `--ink-primary` | `#ECEAE4` | Display typography, live exponent readout, active specimen geometry |
| `--ink-muted` | `#858B91` | Secondary notes, ruler tick labels, reference annotations (passes AA contrast on `#0C0E10`) |
| `--hairline` | `rgba(236, 234, 228, 0.14)` | Expanding decade frames, center crosshair reticle, bottom ruler baseline |
| `--accent-index` | `#D96B43` | Active vernier needle on bottom ruler, subtle highlight rings, 1px scroll indicator |

---

## 3. Typography
Load via Google Fonts in `index.html`.

- **Specimen Display Titles:** `Newsreader` (Weights: 300, 400; Italic for Latin/scientific descriptors). Refined editorial serif, tight tracking (`-0.025em`), line-height `1.0`.
- **Technical Readouts & Ruler:** `IBM Plex Mono` (Weights: 400, 500). `font-variant-numeric: tabular-nums`, uppercase labels, tracking `+0.08em`, `11px` minimum for legibility. Used for `10ˣ m`, exact diameters, unit conversions, and ruler ticks.
- **Plate Captions:** `Inter` (Weight: 400, `13px–14px`, line-height `1.55`, max-width `32ch`). Quiet, dry, factual descriptions (1–2 short sentences per specimen).

---

## 4. 2D Canvas Engine & Logarithmic Math (`src/components/scaleCanvas.ts` + `src/data/specimens.ts`)
Pure HTML5 `<canvas>` sized to `100vw × 100vh`, scaled by `Math.min(window.devicePixelRatio, 2)`. Zero Three.js or WebGL dependencies.

- **Core Scalar & Smoothing:**
  - `scrollProgress` (`0.0` → `1.0`) maps linearly onto `targetLog` across `-15.3` to `27.3` (representing $10^{-15.3}\text{ m}$ to $10^{27.3}\text{ m}$).
  - Use a frame-rate-independent exponential damper driven inside the existing `gsap.ticker` loop (`currentLog += (targetLog - currentLog) * (1 - Math.exp(-9 * dt))`) so wheel scrolls, trackpad momentum, and ruler jumps all glide cleanly.
- **Nested Power-of-10 Frame Lattice (Powers of Ten Effect):**
  - Continuously draw concentric calibrated square frames spaced exactly 1 order of magnitude apart using `frac = ((currentLog % 1) + 1) % 1`.
  - As you scroll outward, each square grows smoothly from the center reticle out past the viewport edges while a new faint square emerges at center—reinforcing continuous logarithmic speed even across vast empty stretches like interstellar space.
  - Pair with hairline edge tick marks along the viewport axes and a faint central `+` crosshair.
- **Specimen Rendering Rule:**
  - Every specimen stores its real-world `logMeters` value ($\log_{10}(\text{diameter or length in meters})$).
  - Render radius in pixels: `r = baseRefPx * Math.pow(10, logMeters - currentLog)` where `baseRefPx = Math.min(vw, vh) * 0.28`.
  - **Strict Cull & Opacity Envelope:** Only draw a specimen when `delta = logMeters - currentLog` is inside `[-2.6, +2.3]`. Smoothly fade in as it emerges from center (`-2.6` → `-1.0`), hold crisp full stroke around `-0.8` → `+0.4`, and fade out gracefully as it expands beyond the viewport (`+0.4` → `+2.3`). No massive offscreen strokes or lag.
  - **Vector Craft Standard:** Hand-craft each specimen as a crisp geometric/stippled technical illustration in Canvas 2D helper functions (`src/components/drawSpecimens.ts`)—no crude stick figures, no emoji glyphs, no blurred glow blobs. Use crisp hairline arcs, dashed orbital rings, concentric contour steps, isometric construction lines, and deterministic seeded dot stippling (precomputed once at init, never re-allocated inside the frame loop).

---

## 5. Specimen Catalog (23 Calibrated Stops)

| Order (`log₁₀ m`) | Specimen | Scale Label | Visual Drafting Approach |
| :--- | :--- | :--- | :--- |
| `-14.77` | **Proton** | `1.7 fm` | Soft probability ring with 3 quark nodes linked by subtle curved flux arcs |
| `-12.00` | **Gamma Wavelength** | `1.0 pm` | Crisp calibrated single-cycle sine oscillation spanning the target bracket |
| `-9.96` | **Hydrogen Atom** | `1.1 Å` | Precomputed radial Gaussian stipple cloud (dense core fading outward) + faint Bohr circle |
| `-8.70` | **DNA Helix** | `2.0 nm` | Clean vertical double-helix ladder spanning across the frame with crisp base-pair rungs |
| `-7.05` | **Adenovirus** | `90 nm` | Precision isometric icosahedron wireframe with radial glycoprotein fiber ticks |
| `-5.12` | **Red Blood Cell** | `7.5 µm` | Top-down biconcave contour profile built from layered concentric iso-rings |
| `-3.52` | **Salt Crystal** | `300 µm` | Isometric halite cube with stepped square cleavage growth lines |
| `-1.92` | **Human Iris** | `12 mm` | Concentric pupil aperture ringed by fine seeded radial stroma fibers and limbus ticks |
| `-0.82` | **Nautilus Shell** | `15 cm` | Exact golden logarithmic spiral with curved internal chamber septa |
| `0.24` | **Adult Human** | `1.75 m` | Minimal Vitruvian-inspired proportional drafting outline and span circle |
| `2.02` | **Regulation Pitch** | `105 m` | Architectural top-down line blueprint (touchlines, penalty boxes, center circle) |
| `4.00` | **City Grid** | `10 km` | Crisp orthogonal arterial streets, block footprints, and a winding river channel |
| `5.70` | **Tropical Cyclone** | `500 km` | Swirling logarithmic rainband spirals overlaid with subtle pressure isobar rings |
| `7.11` | **Earth** | `12,742 km` | Orthographic wireframe globe (parallels, meridians, limb circle) + quiet terminator arc |
| `8.89` | *(Nested Ghost Ring)* | `769,000 km` | Dashed **Moon Orbit** reference ring fading in around Earth and sitting inside the Sun |
| `9.14` | **The Sun** | `1.39M km` | Fine solar limb with subtle prominence loops and seeded granulation stipple edge |
| `11.48` | **Inner Solar System** | `2 AU` | Calibrated elliptical orbits (Mercury, Venus, Earth, Mars) with tiny orbital tick markers |
| `12.95` | **Outer Solar System** | `60 AU` | Jupiter–Neptune orbital rings encircled by a crisp stippled Kuiper belt band |
| `15.98` | **One Light-Year** | `9.46 × 10¹⁵ m` | Open deep-space calibration crosshair illustrating the scale gap beyond the Solar System |
| `17.45` | **Local Star Field** | `30 ly` | Seeded nearby stars mapped in 2D projection with faint vector ticks (Alpha Centauri, Sirius, Vega) |
| `19.52` | **Orion Spur** | `3,500 ly` | Dense diagonal band of seeded dust-lane stipples and star-density contours |
| `20.98` | **Milky Way** | `100,000 ly` | Logarithmic 4-arm barred spiral plotted from ~4,500 deterministic precomputed star dots |
| `22.98` | **Local Group** | `10M ly` | Milky Way, Andromeda, and Triangulum markers connected by measured separation hairlines |
| `24.69` | **Laniakea Supercluster** | `520M ly` | Curved gravitational flow-line streams converging softly toward a central basin point |
| `26.94` | **Observable Universe** | `93B ly` | Spherical horizon ring containing a clean geometric cosmic-web filament lattice |

*(Note: 24 major stops including the nested Moon Orbit ghost ring—totaling 23 primary specimen plates plus 1 nested orbital reference.)*

---

## 6. Interactive UI & Navigation (Zero Cards / Zero Clutter)
- **Top Bar (minimal margin stamps):**
  - Top-left: `Exponent` (serif mark) and quiet subtitle (`A scale atlas`).
  - Top-right: Live scientific readout — large crisp `10ˣ m` (tabular-nums mono with live exponent shifting smoothly) stacked above the approximate human unit equivalent (`1.7 fm`, `7.5 µm`, `12,742 km`, `100,000 ly`, etc.).
- **Active Specimen Margin Note (cross-fading directly on `#0C0E10`):**
  - Appears when any specimen sits within `delta ∈ [-0.55, +0.45]`.
  - Desktop: lower-left margin (`left: 40px, bottom: 96px`). Mobile: cleanly above the bottom ruler with generous breathing room so text avoids the center specimen.
  - Displays: small mono scale stamp (`1.7 × 10⁻¹⁵ M`), `Newsreader` specimen name, and a single crisp 1–2 line description.
- **Interactive Bottom Scale Ruler (`pointer-events-auto`):**
  - Full-width hairline track anchored cleanly near the bottom spanning `10⁻¹⁵` to `10²⁶` with minor tick marks per integer power of 10 and 6 clickable era anchors: `Subatomic`, `Molecular`, `Human`, `Planetary`, `Galactic`, `Cosmic`.
  - A sharp `1px` `--accent-index` (`#D96B43`) vertical needle tracks `currentLog` in real time.
  - Users can click or drag anywhere along the ruler to scrub smoothly across the atlas (updates the Lenis scroll target directly so scroll state and ruler stay unified).
- **Scroll Depth:** Spacer height `~1800vh` (feels deliberate and unhurried per order of magnitude; works smoothly with mouse wheel, trackpad, touch, and keyboard arrows).
- **Opening Entry Cue:** At `scrollProgress = 0`, faint quiet prompt `Scroll outward` next to the bottom-right margin that fades away once scrolled past `2%`.

---

## 7. Anti-Slop & Mobile Guardrails
- No cards, panels, pills, borders, glassmorphism, or backdrop blur containers behind text.
- No `//` separators, no emojis, no stock icons, no buzzwords (*immersive*, *mind-blowing*, *journey through*, *seamless*, *unleash*). Keep captions dry, exact, and encyclopedic.
- Respect `prefers-reduced-motion` (reduce damping whip and avoid pulsing animations).
- Mobile (`390×844`): shorten ruler labels cleanly so none collide (e.g., show compact numeric exponents or key ticks), reduce `baseRefPx` proportionally, guarantee zero horizontal overflow, and keep mono text ≥ `10px–11px`.
