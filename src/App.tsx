import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScaleCanvas, type ScaleCanvasHandle } from './components/ScaleCanvas';
import { ScaleRuler } from './components/ScaleRuler';
import { PlateIndex } from './components/PlateIndex';
import { AtlasAudio } from './utils/atlasAudio';
import {
  CLOSING_START,
  INTRO_END,
  LOG_MAX,
  LOG_MIN,
  SPECIMENS,
  formatLightTravel,
  formatScaleUnits,
  getDynamicScaleBar,
  type Specimen,
} from './data/specimens';

gsap.registerPlugin(ScrollTrigger);

const PRIMARY_SPECIMENS = SPECIMENS.filter((s) => !s.isReference);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function findActiveSpecimen(currentLog: number): Specimen | null {
  let best: Specimen | null = null;
  let bestDist = Infinity;

  for (let i = 0; i < PRIMARY_SPECIMENS.length; i += 1) {
    const s = PRIMARY_SPECIMENS[i];
    const delta = s.logMeters - currentLog;
    if (delta >= -0.55 && delta <= 0.45) {
      const dist = Math.abs(delta);
      if (dist < bestDist) {
        bestDist = dist;
        best = s;
      }
    }
  }
  return best;
}

export function App() {
  const canvasRef = useRef<ScaleCanvasHandle | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<AtlasAudio | null>(null);
  const currentLogRef = useRef<number>(LOG_MIN);

  const titlePlateRef = useRef<HTMLElement | null>(null);
  const closingPlateRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const captionRef = useRef<HTMLElement | null>(null);
  const rulerRef = useRef<HTMLElement | null>(null);
  const needleRef = useRef<HTMLDivElement | null>(null);
  const exponentRef = useRef<HTMLElement | null>(null);
  const unitRef = useRef<HTMLParagraphElement | null>(null);
  const lightRef = useRef<HTMLParagraphElement | null>(null);
  const scaleBarWrapRef = useRef<HTMLDivElement | null>(null);
  const scaleBarLineRef = useRef<HTMLDivElement | null>(null);
  const scaleBarLabelRef = useRef<HTMLParagraphElement | null>(null);
  const scrollRailRef = useRef<HTMLDivElement | null>(null);

  const [activeSpecimen, setActiveSpecimen] = useState<Specimen | null>(() =>
    findActiveSpecimen(LOG_MIN),
  );
  const [rulerLog, setRulerLog] = useState<number>(LOG_MIN);
  const [inIntro, setInIntro] = useState<boolean>(true);
  const [inClosing, setInClosing] = useState<boolean>(false);
  const [indexOpen, setIndexOpen] = useState<boolean>(false);
  const [soundOn, setSoundOn] = useState<boolean>(false);

  const lastSpecimenIdRef = useRef<string | null>(activeSpecimen?.id ?? null);
  const lastRulerRoundedRef = useRef<number>(Math.round(LOG_MIN * 4) / 4);
  const lastInIntroRef = useRef<boolean>(true);
  const lastInClosingRef = useRef<boolean>(false);
  const indexOpenRef = useRef<boolean>(false);

  useEffect(() => {
    indexOpenRef.current = indexOpen;
  }, [indexOpen]);

  const initialLogFromQuery = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const raw = new URLSearchParams(window.location.search).get('log');
    if (raw === null) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? clamp(parsed, LOG_MIN, LOG_MAX) : null;
  }, []);

  const scrollToProgress = useCallback((progress: number, immediate = false) => {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const targetY = clamp(progress, 0, 1) * maxScroll;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, {
        immediate: immediate || reducedMotion,
        duration: immediate || reducedMotion ? 0 : 1.05,
      });
    } else {
      window.scrollTo(0, targetY);
    }
  }, []);

  const handleBegin = useCallback(() => {
    scrollToProgress(INTRO_END);
  }, [scrollToProgress]);

  const handleBackToTitle = useCallback(() => {
    scrollToProgress(0);
  }, [scrollToProgress]);

  const handleReturnToClosing = useCallback(() => {
    scrollToProgress(1);
  }, [scrollToProgress]);

  const handleScrub = useCallback(
    (atlasRatio: number) => {
      const scrollProgress = INTRO_END + clamp(atlasRatio, 0, 1) * (CLOSING_START - INTRO_END);
      scrollToProgress(scrollProgress, true);
    },
    [scrollToProgress],
  );

  const handleSelectLog = useCallback(
    (logMeters: number) => {
      const atlasRatio = clamp((logMeters - LOG_MIN) / (LOG_MAX - LOG_MIN), 0, 1);
      const scrollProgress = INTRO_END + atlasRatio * (CLOSING_START - INTRO_END);
      scrollToProgress(scrollProgress);
    },
    [scrollToProgress],
  );

  const handleToggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      audioRef.current?.setEnabled(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const audio = new AtlasAudio();
    audioRef.current = audio;
    return () => {
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      autoRaf: false,
      smoothWheel: !reducedMotion,
      lerp: reducedMotion ? 1 : 0.1,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    if (initialLogFromQuery !== null) {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const atlasRatio = (initialLogFromQuery - LOG_MIN) / (LOG_MAX - LOG_MIN);
      const scrollProgress = INTRO_END + atlasRatio * (CLOSING_START - INTRO_END);
      currentLogRef.current = initialLogFromQuery;
      window.scrollTo(0, scrollProgress * maxScroll);
      lenis.scrollTo(scrollProgress * maxScroll, { immediate: true });
    }

    const onTick = (time: number, deltaTime: number) => {
      lenis.raf(time * 1000);

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const scrollProgress = clamp(window.scrollY / maxScroll, 0, 1);

      const introProgress = clamp(scrollProgress / INTRO_END, 0, 1);
      const titleOpacity = 1 - smoothstep(0, 0.72, introProgress);
      const titleLift = introProgress * -18;
      const titleScale = 1 + introProgress * 0.03;

      const closingProgress =
        scrollProgress <= CLOSING_START
          ? 0
          : clamp((scrollProgress - CLOSING_START) / (1 - CLOSING_START), 0, 1);
      const closingOpacity = smoothstep(0.15, 0.85, closingProgress);
      const atlasFade = 1 - smoothstep(0, 0.72, closingProgress);

      const hudOpacity = smoothstep(0.32, 0.95, introProgress) * atlasFade;
      const rulerOpacity =
        (0.32 + 0.68 * smoothstep(0.25, 0.95, introProgress)) * (1 - 0.68 * closingOpacity);
      const specimenVisibility = smoothstep(0.22, 0.92, introProgress) * atlasFade;

      let atlasProgress = 0;
      if (scrollProgress >= CLOSING_START) {
        atlasProgress = 1;
      } else if (scrollProgress > INTRO_END) {
        atlasProgress = (scrollProgress - INTRO_END) / (CLOSING_START - INTRO_END);
      }
      const targetLog = LOG_MIN + atlasProgress * (LOG_MAX - LOG_MIN);

      if (reducedMotion) {
        currentLogRef.current = targetLog;
      } else {
        const dt = Math.min(deltaTime / 1000, 0.05);
        currentLogRef.current +=
          (targetLog - currentLogRef.current) * (1 - Math.exp(-9 * dt));
      }

      const cur = currentLogRef.current;
      const elapsedSec = reducedMotion ? 0 : time;
      const pulsePhase = reducedMotion ? 0 : time * 0.85;
      canvasRef.current?.render(cur, specimenVisibility, pulsePhase, elapsedSec);

      audioRef.current?.updateLog(cur);

      if (titlePlateRef.current) {
        titlePlateRef.current.style.opacity = titleOpacity.toFixed(3);
        titlePlateRef.current.style.transform = `translate3d(0, ${titleLift.toFixed(1)}px, 0) scale(${titleScale.toFixed(4)})`;
      }
      if (closingPlateRef.current) {
        closingPlateRef.current.style.opacity = closingOpacity.toFixed(3);
      }
      if (headerRef.current) {
        headerRef.current.style.opacity = hudOpacity.toFixed(3);
      }
      if (captionRef.current) {
        captionRef.current.style.opacity = hudOpacity.toFixed(3);
      }
      if (scaleBarWrapRef.current) {
        scaleBarWrapRef.current.style.opacity = hudOpacity.toFixed(3);
      }
      if (rulerRef.current) {
        rulerRef.current.style.opacity = rulerOpacity.toFixed(3);
      }
      if (scrollRailRef.current) {
        scrollRailRef.current.style.height = `${(scrollProgress * 100).toFixed(2)}%`;
      }
      if (exponentRef.current) {
        exponentRef.current.textContent = cur.toFixed(2);
      }
      if (unitRef.current) {
        unitRef.current.textContent = formatScaleUnits(cur);
      }
      if (lightRef.current) {
        lightRef.current.textContent = formatLightTravel(cur);
      }
      if (scaleBarLineRef.current && scaleBarLabelRef.current) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isMobile = vw < 640;
        const baseRefPx = Math.min(vw, vh) * (isMobile ? 0.21 : 0.26);
        const bar = getDynamicScaleBar(cur, baseRefPx, isMobile);
        scaleBarLineRef.current.style.width = `${bar.widthPx.toFixed(1)}px`;
        scaleBarLabelRef.current.textContent = bar.label;
      }
      if (needleRef.current) {
        const pct = ((cur - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;
        needleRef.current.style.left = `${pct}%`;
      }

      const isNowIntro = titleOpacity > 0.05;
      if (isNowIntro !== lastInIntroRef.current) {
        lastInIntroRef.current = isNowIntro;
        setInIntro(isNowIntro);
      }

      const isNowClosing = closingOpacity > 0.05;
      if (isNowClosing !== lastInClosingRef.current) {
        lastInClosingRef.current = isNowClosing;
        setInClosing(isNowClosing);
      }

      const matched = findActiveSpecimen(cur);
      const matchedId = matched?.id ?? null;
      if (matchedId !== lastSpecimenIdRef.current) {
        lastSpecimenIdRef.current = matchedId;
        setActiveSpecimen(matched);
      }

      const quantized = Math.round(cur * 4) / 4;
      if (quantized !== lastRulerRoundedRef.current) {
        lastRulerRoundedRef.current = quantized;
        setRulerLog(cur);
      }
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    canvasRef.current?.render(currentLogRef.current, initialLogFromQuery !== null ? 1 : 0, 0, 0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [initialLogFromQuery]);

  // Keyboard stepping between specimen stops
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (indexOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && target.getAttribute('role') === 'slider') return;

      if (e.key === 'Home') {
        e.preventDefault();
        handleBackToTitle();
        return;
      }
      if (e.key === 'End') {
        e.preventDefault();
        handleReturnToClosing();
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (lastInIntroRef.current) {
          handleBegin();
          return;
        }
        const cur = currentLogRef.current;
        const next = PRIMARY_SPECIMENS.find((s) => s.logMeters > cur + 0.25);
        if (next) {
          handleSelectLog(next.logMeters);
        } else {
          handleReturnToClosing();
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (lastInClosingRef.current) {
          handleSelectLog(PRIMARY_SPECIMENS[PRIMARY_SPECIMENS.length - 1].logMeters);
          return;
        }
        const cur = currentLogRef.current;
        const prev = [...PRIMARY_SPECIMENS]
          .reverse()
          .find((s) => s.logMeters < cur - 0.25);
        if (prev) {
          handleSelectLog(prev.logMeters);
        } else {
          handleBackToTitle();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleBackToTitle, handleBegin, handleReturnToClosing, handleSelectLog]);

  const hudInteractive = !inIntro && !inClosing;

  return (
    <div className="relative min-h-[1800vh] w-full bg-[#0C0E10] text-[#ECEAE4]">
      <ScaleCanvas ref={canvasRef} />

      {/* 1px vermilion vertical scroll rail flush on right edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-0 top-0 z-30 h-full w-px bg-[rgba(236,234,228,0.08)]"
      >
        <div ref={scrollRailRef} className="w-px bg-[#D96B43]" style={{ height: '0%' }} />
      </div>

      {/* Editorial Title Plate (scrollProgress: 0.00 -> 0.08) */}
      <section
        ref={titlePlateRef}
        aria-label="Title plate"
        className={`fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center ${
          inIntro ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <p className="font-plate-mono text-[11px] uppercase tracking-[0.14em] text-[#858B91]">
          10⁻¹⁵ M – 10²⁶ M
        </p>
        <h1 className="font-plate-serif mt-4 text-[52px] sm:text-[72px] font-light leading-none tracking-[-0.03em] text-[#ECEAE4]">
          Exponent
        </h1>
        <p className="font-plate-sans mt-4 max-w-[38ch] text-[14px] sm:text-[15px] leading-[1.55] text-[#858B91]">
          An unbroken scale atlas across forty-one orders of magnitude
        </p>
        <button
          type="button"
          onClick={handleBegin}
          tabIndex={inIntro ? 0 : -1}
          className="font-plate-mono mt-9 inline-flex min-h-[44px] items-center border border-[rgba(236,234,228,0.28)] px-8 text-[11px] uppercase tracking-[0.14em] text-[#ECEAE4] transition-colors duration-200 hover:border-[#ECEAE4]"
        >
          Begin
        </button>
      </section>

      {/* Closing Plate (scrollProgress: 0.94 -> 1.00) */}
      <section
        ref={closingPlateRef}
        aria-label="Closing plate"
        style={{ opacity: 0 }}
        className={`fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center ${
          inClosing ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <p className="font-plate-mono text-[11px] uppercase tracking-[0.14em] text-[#858B91]">
          10⁻¹⁵ M – 10²⁶ M · 23 PLATES
        </p>
        <h2 className="font-plate-serif mt-4 text-[44px] sm:text-[60px] font-light leading-none tracking-[-0.03em] text-[#ECEAE4]">
          Exponent
        </h2>
        <p className="font-plate-sans mt-4 max-w-[38ch] text-[14px] sm:text-[15px] leading-[1.55] text-[#858B91]">
          From the strong-force radius of a proton to the cosmic-web horizon.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleBegin}
            tabIndex={inClosing ? 0 : -1}
            className="font-plate-mono inline-flex min-h-[44px] items-center border border-[rgba(236,234,228,0.28)] px-6 text-[11px] uppercase tracking-[0.12em] text-[#ECEAE4] transition-colors duration-200 hover:border-[#ECEAE4]"
          >
            Return to Proton
          </button>
          <button
            type="button"
            onClick={handleBackToTitle}
            tabIndex={inClosing ? 0 : -1}
            className="font-plate-mono inline-flex min-h-[44px] items-center border border-[rgba(236,234,228,0.14)] px-6 text-[11px] uppercase tracking-[0.12em] text-[#858B91] transition-colors duration-200 hover:border-[#ECEAE4] hover:text-[#ECEAE4]"
          >
            Back to Title
          </button>
        </div>
      </section>

      {/* Top margin stamps & quiet utility controls */}
      <header
        ref={headerRef}
        style={{ opacity: 0 }}
        className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between px-6 pt-5 sm:px-10 sm:pt-7"
      >
        <div className={hudInteractive ? 'pointer-events-auto' : 'pointer-events-none'}>
          <p className="font-plate-serif text-[22px] sm:text-[26px] font-light leading-none tracking-[-0.025em] text-[#ECEAE4]">
            Exponent
          </p>
          <p className="font-plate-mono mt-1.5 text-[11px] uppercase tracking-[0.08em] text-[#858B91]">
            A scale atlas
          </p>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              aria-expanded={indexOpen}
              onClick={() => setIndexOpen((prev) => !prev)}
              tabIndex={hudInteractive ? 0 : -1}
              className="font-plate-mono inline-flex min-h-[44px] sm:min-h-[32px] items-center border border-[rgba(236,234,228,0.18)] px-2.5 text-[10px] sm:text-[11px] uppercase tracking-[0.08em] text-[#858B91] transition-colors duration-200 hover:border-[#ECEAE4] hover:text-[#ECEAE4]"
            >
              Index
            </button>
            <button
              type="button"
              aria-pressed={soundOn}
              onClick={handleToggleSound}
              tabIndex={hudInteractive ? 0 : -1}
              className={`font-plate-mono inline-flex min-h-[44px] sm:min-h-[32px] items-center border px-2.5 text-[10px] sm:text-[11px] uppercase tracking-[0.08em] transition-colors duration-200 ${
                soundOn
                  ? 'border-[#D96B43] text-[#ECEAE4]'
                  : 'border-[rgba(236,234,228,0.18)] text-[#858B91] hover:border-[#ECEAE4] hover:text-[#ECEAE4]'
              }`}
            >
              {soundOn ? 'Sound: On' : 'Sound: Off'}
            </button>
          </div>
        </div>

        <div className="text-right">
          <p
            aria-live="off"
            className="font-plate-mono text-[20px] sm:text-[26px] font-normal leading-none tracking-[-0.02em] text-[#ECEAE4]"
          >
            10
            <sup
              ref={exponentRef}
              className="ml-[0.03em] align-super text-[0.62em] font-normal tracking-normal"
            >
              {LOG_MIN.toFixed(2)}
            </sup>{' '}
            m
          </p>
          <p
            ref={unitRef}
            className="font-plate-mono mt-1.5 text-[11px] sm:text-[12px] tracking-[0.06em] text-[#858B91]"
          >
            {formatScaleUnits(LOG_MIN)}
          </p>
          <p
            ref={lightRef}
            className="font-plate-mono mt-1 text-[10px] sm:text-[11px] tracking-[0.05em] text-[#858B91]"
          >
            {formatLightTravel(LOG_MIN)}
          </p>
        </div>
      </header>

      {/* Active specimen plate note */}
      <main ref={captionRef} style={{ opacity: 0 }} className="pointer-events-none fixed inset-0 z-10">
        {activeSpecimen && (
          <article
            key={activeSpecimen.id}
            className="fixed bottom-[136px] left-6 right-6 sm:bottom-[104px] sm:left-10 sm:right-auto max-w-[34ch]"
          >
            <p className="font-plate-mono text-[11px] uppercase tracking-[0.08em] text-[#D96B43]">
              {activeSpecimen.scientificLabel}
            </p>
            <h2 className="font-plate-serif mt-1.5 text-[28px] sm:text-[34px] font-light leading-[1.02] tracking-[-0.025em] text-[#ECEAE4]">
              {activeSpecimen.name}
            </h2>
            <p className="font-plate-sans mt-2 max-w-[32ch] text-[13px] sm:text-[14px] leading-[1.55] text-[#858B91]">
              {activeSpecimen.description}
            </p>
          </article>
        )}
      </main>

      {/* Dynamic physical scale bar */}
      <div
        ref={scaleBarWrapRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none fixed bottom-[92px] right-6 sm:bottom-[104px] sm:right-10 z-10 flex flex-col items-end"
      >
        <p
          ref={scaleBarLabelRef}
          data-testid="scale-bar-label"
          className="font-plate-mono mb-1 text-[10px] sm:text-[11px] tracking-[0.06em] text-[#858B91]"
        >
          1 fm
        </p>
        <div
          ref={scaleBarLineRef}
          style={{ width: '80px' }}
          className="h-1.5 border-b border-l border-r border-[rgba(236,234,228,0.45)]"
        />
      </div>

      <ScaleRuler
        rulerRef={rulerRef}
        needleRef={needleRef}
        activeLog={rulerLog}
        onScrub={handleScrub}
        onSelectLog={handleSelectLog}
      />

      <PlateIndex
        open={indexOpen}
        activeSpecimenId={activeSpecimen?.id ?? null}
        onClose={() => setIndexOpen(false)}
        onSelectTitle={handleBackToTitle}
        onSelectClosing={handleReturnToClosing}
        onSelectSpecimen={handleSelectLog}
      />
    </div>
  );
}

export default App;
