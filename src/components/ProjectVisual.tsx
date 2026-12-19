import { useEffect, useState } from 'react';
import type { ProjectItem } from '../utils/portfolioData';

interface ProjectVisualProps {
  visualType: ProjectItem['visualType'];
  compact?: boolean;
}

const SORT_STEPS: number[][] = [
  [38, 82, 54, 91, 29, 66],
  [38, 54, 82, 29, 66, 91],
  [38, 54, 29, 66, 82, 91],
  [38, 29, 54, 66, 82, 91],
  [29, 38, 54, 66, 82, 91],
];

export function ProjectVisual({ visualType, compact = false }: ProjectVisualProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (visualType !== 'c-study' && visualType !== 'slides') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setStep((s) => (s + 1) % (visualType === 'c-study' ? SORT_STEPS.length : 3));
    }, 1800);
    return () => window.clearInterval(timer);
  }, [visualType]);

  const heightClass = compact ? 'h-48 sm:h-56' : 'h-60 sm:h-72';

  if (visualType === 'agrova') {
    return (
      <div
        className={`relative flex ${heightClass} w-full items-center justify-center overflow-hidden rounded-xl bg-[#0F1115] p-6`}
      >
        <svg
          viewBox="0 0 640 220"
          className="h-full w-full max-w-[580px]"
          role="img"
          aria-label="Animated Agrova crop recovery and settlement flow diagram"
        >
          <defs>
            <pattern id="agrova-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="640" height="220" fill="url(#agrova-grid)" rx="12" />

          {/* Connecting animated flow paths */}
          <path
            d="M 188 110 C 216 110, 218 110, 240 110"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="2.5"
            className="animate-signal-dash"
          />
          <path
            d="M 400 110 C 424 110, 428 110, 452 110"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="2.5"
            className="animate-signal-dash"
          />

          {/* Stage 1: Harvest Quality */}
          <g transform="translate(24, 56)">
            <rect
              width="164"
              height="108"
              rx="12"
              fill="#171A21"
              stroke="#2C3340"
              strokeWidth="1.5"
            />
            <text
              x="18"
              y="34"
              fill="#93C5FD"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              01
            </text>
            <text
              x="18"
              y="60"
              fill="#F9FAFB"
              fontSize="15"
              fontWeight="600"
              fontFamily="Bricolage Grotesque, sans-serif"
            >
              Crop Quality
            </text>
            <text x="18" y="80" fill="#9CA3AF" fontSize="12" fontFamily="DM Sans, sans-serif">
              Mismatch logged
            </text>
            <text x="18" y="96" fill="#9CA3AF" fontSize="12" fontFamily="DM Sans, sans-serif">
              at intake stage
            </text>
          </g>

          {/* Stage 2: Recovery Buyers */}
          <g transform="translate(238, 46)">
            <g className="animate-float-slow">
              <rect
                width="164"
                height="128"
                rx="12"
                fill="#1D4ED8"
                stroke="#60A5FA"
                strokeWidth="1.5"
              />
              <text
                x="18"
                y="36"
                fill="#DBEAFE"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                02
              </text>
              <text
                x="18"
                y="64"
                fill="#FFFFFF"
                fontSize="16"
                fontWeight="600"
                fontFamily="Bricolage Grotesque, sans-serif"
              >
                Recovery Match
              </text>
              <text x="18" y="86" fill="#DBEAFE" fontSize="12" fontFamily="DM Sans, sans-serif">
                Routes surplus lots
              </text>
              <text x="18" y="103" fill="#DBEAFE" fontSize="12" fontFamily="DM Sans, sans-serif">
                to verified buyers
              </text>
            </g>
          </g>

          {/* Stage 3: Farmer Settlement */}
          <g transform="translate(452, 56)">
            <rect
              width="164"
              height="108"
              rx="12"
              fill="#171A21"
              stroke="#2C3340"
              strokeWidth="1.5"
            />
            <text
              x="18"
              y="34"
              fill="#93C5FD"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              03
            </text>
            <text
              x="18"
              y="60"
              fill="#F9FAFB"
              fontSize="15"
              fontWeight="600"
              fontFamily="Bricolage Grotesque, sans-serif"
            >
              Fair Settlement
            </text>
            <text x="18" y="80" fill="#9CA3AF" fontSize="12" fontFamily="DM Sans, sans-serif">
              Transparent farmer
            </text>
            <text x="18" y="96" fill="#9CA3AF" fontSize="12" fontFamily="DM Sans, sans-serif">
              payout ledger
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (visualType === 'kinematics') {
    return (
      <div
        className={`relative flex ${heightClass} w-full items-center justify-center overflow-hidden rounded-xl bg-[#0F1115] p-6`}
      >
        <svg
          viewBox="0 0 360 220"
          className="h-full w-full max-w-[340px]"
          role="img"
          aria-label="Schematic of 2-link arm law of cosines geometry"
        >
          <path
            d="M 40 184 L 320 184"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.2"
          />
          <path
            d="M 76 184 A 196 196 0 0 1 284 86"
            fill="none"
            stroke="rgba(96,165,250,0.28)"
            strokeWidth="1.2"
            strokeDasharray="4 6"
          />
          <line
            x1="88"
            y1="184"
            x2="268"
            y2="76"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          <line
            x1="88"
            y1="184"
            x2="178"
            y2="68"
            stroke="#F3F4F6"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <line
            x1="178"
            y1="68"
            x2="268"
            y2="76"
            stroke="#93C5FD"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="88" cy="184" r="9" fill="#0F1115" stroke="#3B82F6" strokeWidth="2.5" />
          <circle cx="178" cy="68" r="7" fill="#0F1115" stroke="#F3F4F6" strokeWidth="2" />
          <circle cx="268" cy="76" r="6" fill="#2563EB" stroke="#DBEAFE" strokeWidth="2" />
          <text x="108" y="122" fill="#E5E7EB" fontSize="12" fontFamily="IBM Plex Mono, monospace">
            L1
          </text>
          <text x="218" y="58" fill="#93C5FD" fontSize="12" fontFamily="IBM Plex Mono, monospace">
            L2
          </text>
          <text x="128" y="172" fill="#93C5FD" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            θ1
          </text>
          <text x="180" y="148" fill="#9CA3AF" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            d = √(x² + y²)
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === 'slides') {
    const activeSlide = step % 3;
    const slides = [
      { label: '01 · Framing the Problem', bar: 'w-3/4', color: 'bg-[#2563EB]' },
      { label: '02 · Visual Architecture', bar: 'w-1/2', color: 'bg-[#111214]' },
      { label: '03 · Clear Takeaway', bar: 'w-2/3', color: 'bg-[#2563EB]' },
    ];
    return (
      <div
        className={`relative flex ${heightClass} w-full items-center justify-center overflow-hidden rounded-xl bg-[#ECEEEB] p-6`}
      >
        <div className="relative h-36 w-64 sm:h-40 sm:w-72">
          {slides.map((slide, idx) => {
            const offset = (idx - activeSlide + 3) % 3;
            const transformClass =
              offset === 0
                ? 'translate-y-0 translate-x-0 scale-100 opacity-100 z-30'
                : offset === 1
                  ? 'translate-y-3 translate-x-3 scale-[0.95] opacity-80 z-20'
                  : 'translate-y-6 translate-x-6 scale-[0.9] opacity-55 z-10';
            return (
              <div
                key={slide.label}
                className={`absolute inset-0 flex flex-col justify-between rounded-xl border border-[#D4D7DC] bg-white p-5 transition-all duration-500 ease-out ${transformClass}`}
              >
                <span className="font-mono text-[11px] text-[#52555C]">{slide.label}</span>
                <div className="space-y-2.5">
                  <div className={`h-2.5 rounded-sm ${slide.bar} ${slide.color}`} />
                  <div className="h-2 w-full rounded-sm bg-[#E5E7EB]" />
                  <div className="h-2 w-4/5 rounded-sm bg-[#E5E7EB]" />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="h-5 rounded bg-[#F3F4F6]" />
                  <div className="h-5 rounded bg-[#F3F4F6]" />
                  <div className="h-5 rounded bg-[#F3F4F6]" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // c-study sorting pass visualizer
  const values = SORT_STEPS[step % SORT_STEPS.length];
  return (
    <div
      className={`relative flex ${heightClass} w-full flex-col justify-between overflow-hidden rounded-xl bg-[#0F1115] p-6`}
    >
      <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
        <span>bubble_sort.c</span>
        <span className="tabular-nums">pass {step + 1} / {SORT_STEPS.length}</span>
      </div>
      <div className="flex h-32 items-end justify-center gap-3 px-4">
        {values.map((v, i) => {
          const isSorted = i >= values.length - step;
          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div
                style={{ height: `${Math.round((v / 100) * 100)}px` }}
                className={`w-full max-w-[32px] rounded-t transition-all duration-500 ease-out ${
                  isSorted ? 'bg-[#2563EB]' : 'bg-slate-200'
                }`}
              />
              <span className="font-mono text-[10px] tabular-nums text-slate-400">{v}</span>
            </div>
          );
        })}
      </div>
      <div className="font-mono text-[11px] text-slate-500">
        for (i = 0; i &lt; n - 1; i++)
      </div>
    </div>
  );
}
