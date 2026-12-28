import { useEffect, useRef } from 'react';
import { SPECIMENS, type Specimen } from '../data/specimens';

interface PlateIndexProps {
  open: boolean;
  activeSpecimenId: string | null;
  onClose: () => void;
  onSelectTitle: () => void;
  onSelectClosing: () => void;
  onSelectSpecimen: (logMeters: number) => void;
}

interface EraGroup {
  label: string;
  minLog: number;
  maxLog: number;
}

const ERA_GROUPS: readonly EraGroup[] = [
  { label: 'Subatomic', minLog: -16, maxLog: -9.5 },
  { label: 'Molecular', minLog: -9.5, maxLog: -2.5 },
  { label: 'Human', minLog: -2.5, maxLog: 4.5 },
  { label: 'Planetary', minLog: 4.5, maxLog: 16.5 },
  { label: 'Galactic', minLog: 16.5, maxLog: 23.5 },
  { label: 'Cosmic', minLog: 23.5, maxLog: 28 },
];

const PRIMARY_SPECIMENS: readonly Specimen[] = SPECIMENS.filter((s) => !s.isReference);

export function PlateIndex({
  open,
  activeSpecimenId,
  onClose,
  onSelectTitle,
  onSelectClosing,
  onSelectSpecimen,
}: PlateIndexProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Specimen index"
      className="fixed inset-0 z-40 overflow-y-auto bg-[#0C0E10]/96 px-6 py-6 sm:px-10 sm:py-8"
    >
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between border-b border-[rgba(236,234,228,0.14)] pb-4">
          <div>
            <h2 className="font-plate-serif text-[24px] sm:text-[28px] font-light leading-none tracking-[-0.025em] text-[#ECEAE4]">
              Plate Index
            </h2>
            <p className="font-plate-mono mt-1.5 text-[11px] uppercase tracking-[0.08em] text-[#858B91]">
              23 calibrated specimens · 10⁻¹⁵ m – 10²⁶ m
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="font-plate-mono inline-flex min-h-[44px] items-center border border-[rgba(236,234,228,0.22)] px-4 text-[11px] uppercase tracking-[0.1em] text-[#ECEAE4] transition-colors duration-200 hover:border-[#ECEAE4]"
          >
            Close
          </button>
        </div>

        {/* Frontispiece & Closing Plate */}
        <div className="flex flex-wrap gap-3 border-b border-[rgba(236,234,228,0.14)] py-4">
          <button
            type="button"
            onClick={() => {
              onSelectTitle();
              onClose();
            }}
            className="font-plate-mono inline-flex min-h-[44px] items-center border border-[rgba(236,234,228,0.14)] px-4 text-[11px] uppercase tracking-[0.08em] text-[#858B91] transition-colors duration-200 hover:border-[#ECEAE4] hover:text-[#ECEAE4]"
          >
            Title Plate
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectClosing();
              onClose();
            }}
            className="font-plate-mono inline-flex min-h-[44px] items-center border border-[rgba(236,234,228,0.14)] px-4 text-[11px] uppercase tracking-[0.08em] text-[#858B91] transition-colors duration-200 hover:border-[#ECEAE4] hover:text-[#ECEAE4]"
          >
            Closing Plate
          </button>
        </div>

        {/* 6 Era Groups */}
        <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {ERA_GROUPS.map((group) => {
            const items = PRIMARY_SPECIMENS.filter(
              (s) => s.logMeters >= group.minLog && s.logMeters < group.maxLog,
            );
            return (
              <section key={group.label} aria-label={group.label}>
                <h3 className="font-plate-mono border-b border-[rgba(236,234,228,0.14)] pb-2 text-[11px] uppercase tracking-[0.1em] text-[#858B91]">
                  {group.label}
                </h3>
                <ul className="mt-2 divide-y divide-[rgba(236,234,228,0.08)]">
                  {items.map((item) => {
                    const isActive = item.id === activeSpecimenId;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSpecimen(item.logMeters);
                            onClose();
                          }}
                          className="flex min-h-[44px] w-full items-center justify-between py-2 text-left transition-colors duration-150 hover:text-[#ECEAE4]"
                        >
                          <span
                            className={`font-plate-serif text-[17px] leading-tight ${
                              isActive ? 'text-[#D96B43]' : 'text-[#ECEAE4]'
                            }`}
                          >
                            {item.name}
                          </span>
                          <span
                            className={`font-plate-mono text-[11px] tracking-[0.04em] ${
                              isActive ? 'text-[#D96B43]' : 'text-[#858B91]'
                            }`}
                          >
                            {item.scaleLabel}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
