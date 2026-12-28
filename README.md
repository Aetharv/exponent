# Exponent

A continuous, scroll-driven 2D logarithmic scale atlas spanning forty-one orders of magnitude, from a proton (`1.7 × 10⁻¹⁵ m`) to the observable universe (`8.8 × 10²⁶ m`).

## What it includes

- **Opening Title Plate and Closing Plate**: A minimal frontispiece that dissolves into the framed `Proton` stop on scroll or via `Begin`, paired with a closing plate offering quick links back to `Proton` or the title.
- **23 calibrated specimen plates** (plus the nested `Moon Orbit` reference ring and six interstellar radial milestones between the Outer Solar System and Local Star Field).
- **Live physical translators**: Continuous `10ˣ m` readout, approximate human-unit conversion (`fm` to `B ly`), light-travel time across the active span (`ys` to `Gyr`), and a dynamic end-capped physical scale bar matched to drawn specimen diameters.
- **Interactive navigation**:
  - Mouse wheel, trackpad, touch scrolling, or the `1px` right-edge scroll rail.
  - Bottom hairline scale ruler with pointer-drag scrubbing, keyboard slider controls, and six era anchors (`Subatomic`, `Molecular`, `Human`, `Planetary`, `Galactic`, `Cosmic`).
  - Collapsible `Index` drawer listing all 23 plates grouped by era (`Escape` to close).
  - Keyboard stepping with `ArrowRight` / `ArrowDown`, `ArrowLeft` / `ArrowUp`, `Home`, and `End`.
  - Deep linking to any log scale via `?log=<exponent>` (for example, `?log=7.11` opens directly on Earth).
- **Opt-in procedural audio**: Muted by default (`Sound: Off`), using the Web Audio API for a low-passed harmonic bed and throttled integer-decade ticks.
- **Accessibility**: High-contrast five-token palette (`#0C0E10`, `#ECEAE4`, `#858B91`, hairline white, `#D96B43`), visible `:focus-visible` outlines, 44px mobile touch targets, and `prefers-reduced-motion` support.

## How it is made

- **Stack**: React 19, TypeScript, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), Lenis (`autoRaf: false`), and GSAP (`ScrollTrigger` + `gsap.ticker`). Zero 3D or WebGL dependencies.
- **Rendering engine**: A single fixed full-viewport HTML5 `<canvas>` (`devicePixelRatio` capped at 2) synchronized to a single `gsap.ticker` loop with frame-rate-independent exponential damping.
  - Concentric modulo-1 square frames provide continuous logarithmic speed cues across empty stretches.
  - A strict cull envelope (`delta ∈ [-2.6, +2.3]`) skips offscreen geometry.
  - All stipple fields, star clouds (including the 4,500-star barred spiral Milky Way), and the `256×256` archival paper grain pattern are precomputed once outside the render loop to avoid per-frame allocations.
- **Typography**: `Newsreader` (display titles), `IBM Plex Mono` (tabular-nums telemetry and ruler), and `Inter` (specimen notes), loaded via Google Fonts in [index.html](index.html).

### Project structure

- [src/App.tsx](src/App.tsx): Lenis + GSAP ticker synchronization, Title/Closing plates, live telemetry refs, keyboard stepping, and layout.
- [src/components/ScaleCanvas.tsx](src/components/ScaleCanvas.tsx): HiDPI `<canvas>` renderer, decade lattice, interstellar milestones, archival grain, and specimen culling.
- [src/components/drawSpecimens.ts](src/components/drawSpecimens.ts): Hand-tuned Canvas 2D drafting routines and subtle continuous micro-motion for each specimen.
- [src/components/ScaleRuler.tsx](src/components/ScaleRuler.tsx): Interactive bottom ruler with era anchors, pointer scrubbing, and accessible slider semantics.
- [src/components/PlateIndex.tsx](src/components/PlateIndex.tsx): Collapsible hairline overlay indexing all 23 plates by era.
- [src/data/specimens.ts](src/data/specimens.ts): Specimen catalog, era anchors, interstellar milestones, unit/light-travel formatters, and dynamic scale-bar calculator.
- [src/utils/atlasAudio.ts](src/utils/atlasAudio.ts): Opt-in procedural Web Audio synthesizer with clean teardown.
- [src/index.css](src/index.css): Design tokens, font helpers, hidden native scrollbar rules, and base accessibility styles.
- [DESIGN.md](DESIGN.md): Art direction, palette, typography, and layout specification.

## Running locally

Requires [Node.js](https://nodejs.org/) (with `npm`).

```bash
npm install
npm run dev
```

Vite will print a local URL (by default `http://localhost:5173`). Open it in your browser.

### Other scripts

```bash
npm run build    # Type-check with tsc -b and build production bundle to dist/
npm run preview  # Serve the built dist/ bundle locally
npm run lint     # Run Oxlint across the project
```
