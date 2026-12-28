import { useRef, useState, type PointerEvent, type KeyboardEvent } from 'react';
import { ERA_ANCHORS, LOG_MAX, LOG_MIN } from '../data/specimens';

interface ScaleRulerProps {
  rulerRef: React.RefObject<HTMLElement | null>;
  needleRef: React.RefObject<HTMLDivElement | null>;
  activeLog: number;
  onScrub: (progress: number) => void;
  onSelectLog: (logMeters: number) => void;
}

const MAJOR_TICKS = [-15, -10, -5, 0, 5, 10, 15, 20, 25];
const ALL_TICKS = Array.from({ length: 43 }, (_, idx) => idx - 15);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function logToPercent(log: number): number {
  return ((log - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;
}

export function ScaleRuler({
  rulerRef,
  needleRef,
  activeLog,
  onScrub,
  onSelectLog,
}: ScaleRulerProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const scrubFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    onScrub(ratio);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    scrubFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    scrubFromClientX(e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 2.0 : 0.5;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onSelectLog(clamp(activeLog + step, LOG_MIN, LOG_MAX));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onSelectLog(clamp(activeLog - step, LOG_MIN, LOG_MAX));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onSelectLog(LOG_MIN);
    } else if (e.key === 'End') {
      e.preventDefault();
      onSelectLog(LOG_MAX);
    }
  };

  return (
    <nav
      ref={rulerRef}
      aria-label="Logarithmic scale ruler"
      className="fixed inset-x-0 bottom-0 z-20 select-none bg-[#0C0E10]/90 px-5 pt-2 pb-3 sm:px-10 sm:pb-4 pointer-events-auto"
    >
      {/* Era anchor links */}
      <div className="relative mx-auto mb-1 flex h-11 w-full items-end justify-between sm:h-9">
        {ERA_ANCHORS.map((anchor) => {
          const isNear = Math.abs(activeLog - anchor.logMeters) < 2.2;
          return (
            <button
              key={anchor.id}
              type="button"
              onClick={() => onSelectLog(anchor.logMeters)}
              className={`font-plate-mono inline-flex min-h-[44px] sm:min-h-[36px] items-end pb-1.5 px-1 text-[10px] sm:text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.08em] transition-colors duration-200 ${
                isNear
                  ? 'text-[#ECEAE4]'
                  : 'text-[#858B91] hover:text-[#ECEAE4]'
              }`}
            >
              <span className="sm:hidden">{anchor.shortLabel}</span>
              <span className="hidden sm:inline">{anchor.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrubbing hairline track */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Scale exponent position"
        aria-valuemin={LOG_MIN}
        aria-valuemax={LOG_MAX}
        aria-valuenow={Number(activeLog.toFixed(2))}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative h-7 w-full touch-none border-t border-[rgba(236,234,228,0.14)]"
      >
        {/* Integer power-of-10 tick marks */}
        {ALL_TICKS.map((exp) => {
          const pct = logToPercent(exp);
          const isMajor = MAJOR_TICKS.includes(exp);
          const showMobileTick = exp % 10 === 0 || exp === -15 || exp === 25;
          return (
            <div
              key={exp}
              style={{ left: `${pct}%` }}
              className="pointer-events-none absolute top-0 -translate-x-1/2"
            >
              <div
                className={`w-px ${
                  isMajor
                    ? 'h-2.5 bg-[rgba(236,234,228,0.34)]'
                    : 'h-1.5 bg-[rgba(236,234,228,0.14)]'
                }`}
              />
              {isMajor && (
                <span
                  className={`font-plate-mono mt-1 block -translate-x-1/2 text-[10px] tracking-[0.04em] text-[#858B91] ${
                    showMobileTick ? 'block' : 'hidden sm:block'
                  }`}
                >
                  {exp}
                </span>
              )}
            </div>
          );
        })}

        {/* Active 1px vermilion vernier needle */}
        <div
          ref={needleRef}
          aria-hidden="true"
          style={{ left: `${logToPercent(activeLog)}%` }}
          className="pointer-events-none absolute -top-1.5 h-6 w-px -translate-x-1/2 bg-[#D96B43]"
        >
          <div className="h-1.5 w-1.5 -translate-x-[2.5px] -translate-y-1 bg-[#D96B43]" />
        </div>
      </div>
    </nav>
  );
}
