import React from 'react';

export type MotionAnimType =
  | 'static'
  | 'push_in'
  | 'track'
  | 'tilt'
  | 'whip_pan'
  | 'crane'
  | 'orbit'
  | 'handheld';

export type ActionAnimType =
  | 'squash_stretch'
  | 'particles'
  | 'spark'
  | 'liquid'
  | 'sprint'
  | 'reveal';

export function detectMotionAnimType(text: string): MotionAnimType {
  const lower = text.toLowerCase();
  if (/\bwhip\b|\bsnap[- ]?zoom\b|\bsnap motion\b/.test(lower)) return 'whip_pan';
  if (/\borbit\b|\barc\b|\b360/.test(lower)) return 'orbit';
  if (/\bcrane\b|\bjib\b|\bvertical (rise|sweep)\b/.test(lower)) return 'crane';
  if (/\bpush[- ]?in\b|\bdolly[- ]?in\b|\bzoom[- ]?in\b/.test(lower)) return 'push_in';
  if (/\bhandheld\b|\bsway\b|\bjolt\b|\bbounce\b|\bmicro[- ]?shake\b/.test(lower))
    return 'handheld';
  if (/\bstatic\b|\block[- ]?off\b|\blocked[- ]?off\b|\bzero camera shake\b|\btripod\b/.test(lower))
    return 'static';
  if (/\btilt\b/.test(lower)) return 'tilt';
  if (/\btrack|\blateral\b|\bfollow\b|\bdolly\b/.test(lower)) return 'track';
  if (/\bshake\b/.test(lower) && !/\b(no|zero|without)\s+(camera\s+)?shake\b/.test(lower))
    return 'handheld';
  return 'static';
}

export function detectActionAnimType(text: string): ActionAnimType {
  const lower = text.toLowerCase();
  if (/dissolve|dust|particle|ember|ash|sparkle|steam|smoke/.test(lower)) return 'particles';
  if (/spark|flash|burst|zap|explosion|shockwave|light beam/.test(lower)) return 'spark';
  if (/pour|liquid|splash|rain|drip|coffee|stream/.test(lower)) return 'liquid';
  if (/sprint|run|chase|acceler|burnout|bolt|car|rush/.test(lower)) return 'sprint';
  if (/squash|stretch|wobble|sway|chew|slide|slap/.test(lower)) return 'squash_stretch';
  return 'reveal';
}

const MOTION_META: Record<
  MotionAnimType,
  { label: string; hint: string; animClass: string }
> = {
  static: {
    label: 'Static Lock-Off',
    hint: 'Tripod holds frame steady',
    animClass: 'anim-cam-static',
  },
  push_in: {
    label: 'Dolly Push-In',
    hint: 'Camera glides smoothly forward',
    animClass: 'anim-cam-push',
  },
  track: {
    label: 'Lateral Tracking',
    hint: 'Camera slides sideways with action',
    animClass: 'anim-cam-track',
  },
  tilt: {
    label: 'Vertical Tilt',
    hint: 'Lens pivots smoothly up/down',
    animClass: 'anim-cam-tilt',
  },
  whip_pan: {
    label: 'Whip Pan / Snap',
    hint: 'Ultra-fast horizontal swing',
    animClass: 'anim-cam-whip',
  },
  crane: {
    label: 'Crane / Jib Rise',
    hint: 'Camera lifts upward over scene',
    animClass: 'anim-cam-crane',
  },
  orbit: {
    label: '360° Arc Orbit',
    hint: 'Camera circles around hero',
    animClass: 'anim-cam-orbit',
  },
  handheld: {
    label: 'Handheld Sway',
    hint: 'Organic breathing & jolt',
    animClass: 'anim-cam-handheld',
  },
};

const ACTION_META: Record<
  ActionAnimType,
  { label: string; hint: string }
> = {
  squash_stretch: {
    label: 'Squash & Wobble',
    hint: 'Expressive physical elasticity',
  },
  particles: {
    label: 'Particle Dissolve',
    hint: 'Embers, dust or steam drift',
  },
  spark: {
    label: 'Energy Burst',
    hint: 'Sudden flash & shockwave',
  },
  liquid: {
    label: 'Fluid Stream',
    hint: 'Arcing liquid & ripple physics',
  },
  sprint: {
    label: 'High-Speed Chase',
    hint: 'Forward kinetic velocity',
  },
  reveal: {
    label: 'Hero Reveal',
    hint: 'Controlled pose & framing beat',
  },
};

interface MotionVisualBadgeProps {
  mode: 'camera_motion' | 'subject_action' | 'framing_lens';
  text: string;
  compact?: boolean;
}

export const MotionVisualBadge: React.FC<MotionVisualBadgeProps> = ({
  mode,
  text,
  compact = false,
}) => {
  if (mode === 'framing_lens') {
    const mmMatch = text.match(/\b(\d{2,3})\s*mm\b/i);
    const focal = mmMatch ? `${mmMatch[1]}mm` : '35mm';
    const isWide = /\b(wide|24mm|28mm|establishing)\b/i.test(text);
    const isTight = /\b(ecu|macro|close-up|85mm|100mm)\b/i.test(text);
    const fovAngle = isWide ? 42 : isTight ? 16 : 28;
    const framingLabel = isTight ? 'Tight / Shallow DOF' : isWide ? 'Wide / Deep DOF' : 'Balanced Cinema FOV';

    return (
      <div
        className={`flex items-center gap-2.5 rounded-lg border border-slate-700/80 bg-[#080d18] ${
          compact ? 'px-2 py-1.5' : 'px-3 py-2'
        }`}
      >
        <div className="relative flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-800 bg-[#0c1424]">
          <svg viewBox="0 0 64 42" className="h-full w-full" aria-hidden="true">
            {/* Lens cone */}
            <polygon
              points={`10,21 56,${21 - fovAngle * 0.42} 56,${21 + fovAngle * 0.42}`}
              fill="rgba(245, 158, 11, 0.16)"
              stroke="#f59e0b"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
            {/* Camera body */}
            <rect x="4" y="16" width="9" height="10" rx="1.5" fill="#e2e8f0" />
            <circle cx="44" cy="21" r={isTight ? 6.5 : isWide ? 3.5 : 5} fill="#38bdf8" />
          </svg>
          <span className="absolute bottom-0.5 right-1 font-mono text-[8px] font-bold text-amber-300">
            {focal}
          </span>
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-amber-300">
            {focal} · {framingLabel}
          </div>
          <div className="truncate text-[10px] text-slate-400">
            {isWide ? 'Expands room depth & speed' : isTight ? 'Melts background into bokeh' : 'Natural human eye geometry'}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'camera_motion') {
    const type = detectMotionAnimType(text);
    const meta = MOTION_META[type];

    return (
      <div
        className={`flex items-center gap-2.5 rounded-lg border border-slate-700/80 bg-[#080d18] ${
          compact ? 'px-2 py-1.5' : 'px-3 py-2'
        }`}
      >
        <div className="relative flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-800 bg-[#0c1424]">
          <svg viewBox="0 0 64 42" className="h-full w-full" aria-hidden="true">
            {/* Guide grid */}
            <line x1="0" y1="21" x2="64" y2="21" stroke="#1e293b" strokeWidth="1" />
            <line x1="32" y1="0" x2="32" y2="42" stroke="#1e293b" strokeWidth="1" />
            {/* Subject silhouette */}
            <circle cx="32" cy="17" r="4.5" fill="#64748b" />
            <path d="M24 31 C24 24 40 24 40 31" fill="#475569" />
            {/* Animated viewfinder frame */}
            <g className={meta.animClass} style={{ transformOrigin: '32px 21px' }}>
              <rect
                x="14"
                y="7"
                width="36"
                height="28"
                rx="2"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="1.8"
              />
              <circle cx="18" cy="11" r="1.4" fill="#ef4444" />
            </g>
          </svg>
          <span className="absolute bottom-0.5 right-1 font-mono text-[7px] font-bold uppercase tracking-wider text-amber-300/90">
            LIVE
          </span>
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-amber-300">{meta.label}</div>
          <div className="truncate text-[10px] text-slate-400">{meta.hint}</div>
        </div>
      </div>
    );
  }

  // Subject action & physics animated loop
  const actionType = detectActionAnimType(text);
  const meta = ACTION_META[actionType];

  return (
    <div
      className={`flex items-center gap-2.5 rounded-lg border border-slate-700/80 bg-[#080d18] ${
        compact ? 'px-2 py-1.5' : 'px-3 py-2'
      }`}
    >
      <div className="relative flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-800 bg-[#0c1424]">
        <svg viewBox="0 0 64 42" className="h-full w-full" aria-hidden="true">
          <line x1="6" y1="35" x2="58" y2="35" stroke="#1e293b" strokeWidth="1.5" />
          {actionType === 'particles' && (
            <g>
              <circle cx="22" cy="26" r="2.2" fill="#f59e0b" className="anim-act-particle-1" />
              <circle cx="32" cy="22" r="2.6" fill="#fbbf24" className="anim-act-particle-2" />
              <circle cx="42" cy="28" r="2.0" fill="#38bdf8" className="anim-act-particle-3" />
              <circle cx="28" cy="30" r="1.8" fill="#f472b6" className="anim-act-particle-2" />
            </g>
          )}
          {actionType === 'spark' && (
            <g className="anim-act-spark" style={{ transformOrigin: '32px 21px' }}>
              <polygon
                points="32,6 35,17 47,21 35,25 32,36 29,25 17,21 29,17"
                fill="#fbbf24"
                stroke="#f472b6"
                strokeWidth="1"
              />
            </g>
          )}
          {actionType === 'liquid' && (
            <g>
              <path
                d="M16 10 Q32 10 34 32"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3"
                strokeDasharray="6 4"
                className="anim-act-liquid"
              />
              <ellipse cx="35" cy="33" rx="10" ry="3" fill="rgba(56,189,248,0.35)" />
            </g>
          )}
          {actionType === 'sprint' && (
            <g className="anim-act-sprint">
              <line x1="6" y1="15" x2="18" y2="15" stroke="#38bdf8" strokeWidth="1.5" />
              <line x1="4" y1="22" x2="15" y2="22" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="32" cy="14" r="4" fill="#e2e8f0" />
              <path d="M27 29 L33 19 L40 27" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
            </g>
          )}
          {actionType === 'squash_stretch' && (
            <g className="anim-act-squash" style={{ transformOrigin: '32px 35px' }}>
              <rect x="23" y="13" width="18" height="20" rx="5" fill="#f59e0b" />
            </g>
          )}
          {actionType === 'reveal' && (
            <g className="anim-act-reveal" style={{ transformOrigin: '32px 21px' }}>
              <circle cx="32" cy="21" r="10" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
              <circle cx="32" cy="21" r="4.5" fill="#f59e0b" />
            </g>
          )}
        </svg>
        <span className="absolute bottom-0.5 right-1 font-mono text-[7px] font-bold uppercase text-sky-300">
          LOOP
        </span>
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold text-sky-300">{meta.label}</div>
        <div className="truncate text-[10px] text-slate-400">{meta.hint}</div>
      </div>
    </div>
  );
};
