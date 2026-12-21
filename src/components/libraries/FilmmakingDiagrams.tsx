import { useState } from 'react';
import { STUDIO_PLATES } from '../../data/cinemaVisuals';

export function LightingDiagramSvg({
  diagramType,
  label,
}: {
  diagramType: string;
  label: string;
}) {
  return (
    <svg
      viewBox="0 0 320 156"
      className="w-full h-auto rounded-lg bg-[#080D19] border border-slate-800/90"
      role="img"
      aria-label={`Overhead lighting diagram for ${label}`}
    >
      {/* Subtle studio grid */}
      <defs>
        <pattern id={`grid-${diagramType}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="320" height="156" fill={`url(#grid-${diagramType})`} />

      {/* Subject center */}
      <circle cx="160" cy="72" r="14" fill="#1E293B" stroke="#F8FAFC" strokeWidth="1.5" />
      <text x="160" y="75" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontFamily="monospace">
        SUBJ
      </text>

      {/* Camera bottom center */}
      <rect x="146" y="124" width="28" height="16" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.4" />
      <polygon points="154,124 166,124 160,116" fill="#38BDF8" />
      <text x="160" y="135" textAnchor="middle" fill="#38BDF8" fontSize="7" fontFamily="monospace">
        CAM
      </text>

      {/* Key Light (left 45° default) */}
      {['three_point', 'key_only', 'rembrandt', 'negative_fill', 'soft_panel', 'hard_spot', 'low_key'].includes(
        diagramType,
      ) && (
        <>
          <polygon
            points="66,94 146,72 146,60"
            fill="#F59E0B"
            fillOpacity={diagramType === 'hard_spot' ? 0.25 : 0.16}
          />
          <circle cx="62" cy="96" r="11" fill="#F59E0B" fillOpacity="0.22" stroke="#F59E0B" strokeWidth="1.6" />
          <text x="62" y="99" textAnchor="middle" fill="#FCD34D" fontSize="7" fontWeight="bold" fontFamily="monospace">
            KEY
          </text>
        </>
      )}

      {/* Fill Light (right 45°) */}
      {['three_point', 'fill_bounce', 'high_key'].includes(diagramType) && (
        <>
          <polygon points="254,96 174,74 174,64" fill="#38BDF8" fillOpacity="0.14" />
          <rect x="242" y="85" width="24" height="20" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.4" />
          <text x="254" y="98" textAnchor="middle" fill="#7DD3FC" fontSize="7" fontFamily="monospace">
            FILL
          </text>
        </>
      )}

      {/* Negative Fill flag */}
      {diagramType === 'negative_fill' && (
        <>
          <rect x="232" y="54" width="8" height="46" rx="2" fill="#020617" stroke="#94A3B8" strokeWidth="1.4" />
          <text x="266" y="80" textAnchor="middle" fill="#94A3B8" fontSize="7" fontFamily="monospace">
            NEG FILL
          </text>
        </>
      )}

      {/* Back / Rim / Silhouette */}
      {['three_point', 'rim_back', 'silhouette', 'volumetric'].includes(diagramType) && (
        <>
          <polygon
            points={diagramType === 'silhouette' ? '160,22 120,66 200,66' : '226,28 172,62 162,56'}
            fill={diagramType === 'volumetric' ? '#FBBF24' : '#A78BFA'}
            fillOpacity="0.22"
          />
          <circle
            cx={diagramType === 'silhouette' ? 160 : 228}
            cy={diagramType === 'silhouette' ? 22 : 28}
            r="10"
            fill="#A78BFA"
            fillOpacity="0.25"
            stroke="#C4B5FD"
            strokeWidth="1.5"
          />
          <text
            x={diagramType === 'silhouette' ? 160 : 228}
            y={diagramType === 'silhouette' ? 25 : 31}
            textAnchor="middle"
            fill="#EDE9FE"
            fontSize="7"
            fontFamily="monospace"
          >
            {diagramType === 'silhouette' ? 'BG' : 'RIM'}
          </text>
        </>
      )}

      {/* Split 90° */}
      {diagramType === 'split' && (
        <>
          <polygon points="56,72 146,56 146,88" fill="#F59E0B" fillOpacity="0.24" />
          <circle cx="52" cy="72" r="11" fill="#F59E0B" fillOpacity="0.25" stroke="#F59E0B" strokeWidth="1.6" />
          <text x="52" y="75" textAnchor="middle" fill="#FCD34D" fontSize="7" fontFamily="monospace">
            90°
          </text>
          <path d="M 160 58 A 14 14 0 0 1 160 86 Z" fill="#020617" fillOpacity="0.82" />
        </>
      )}

      {/* Butterfly front-top */}
      {diagramType === 'butterfly' && (
        <>
          <polygon points="160,104 146,72 174,72" fill="#F59E0B" fillOpacity="0.24" />
          <circle cx="160" cy="102" r="9" fill="#F59E0B" fillOpacity="0.25" stroke="#F59E0B" strokeWidth="1.5" />
          <text x="160" y="105" textAnchor="middle" fill="#FCD34D" fontSize="6.5" fontFamily="monospace">
            TOP
          </text>
        </>
      )}

      {/* Window / Practical / Overhead / Kelvin split */}
      {diagramType === 'window' && (
        <>
          <rect x="26" y="34" width="10" height="76" rx="2" fill="#38BDF8" fillOpacity="0.35" stroke="#7DD3FC" strokeWidth="1.5" />
          <polygon points="36,38 146,58 146,86 36,106" fill="#38BDF8" fillOpacity="0.14" />
          <text x="56" y="26" fill="#7DD3FC" fontSize="7.5" fontFamily="monospace">
            WINDOW DAYLIGHT
          </text>
        </>
      )}

      {diagramType === 'practical' && (
        <>
          <circle cx="108" cy="54" r="10" fill="#F59E0B" fillOpacity="0.35" stroke="#FCD34D" strokeWidth="1.5" />
          <circle cx="108" cy="54" r="24" fill="#F59E0B" fillOpacity="0.1" />
          <text x="108" y="36" textAnchor="middle" fill="#FCD34D" fontSize="7" fontFamily="monospace">
            PRACTICAL 2700K
          </text>
        </>
      )}

      {diagramType === 'overhead' && (
        <>
          <rect x="110" y="24" width="100" height="10" rx="4" fill="#2DD4BF" fillOpacity="0.3" stroke="#5EEAD4" strokeWidth="1.4" />
          <polygon points="115,34 205,34 190,72 130,72" fill="#2DD4BF" fillOpacity="0.14" />
          <text x="160" y="18" textAnchor="middle" fill="#5EEAD4" fontSize="7" fontFamily="monospace">
            OVERHEAD 4800K TUBE
          </text>
        </>
      )}

      {diagramType === 'kelvin_split' && (
        <>
          <circle cx="64" cy="80" r="12" fill="#F59E0B" fillOpacity="0.3" stroke="#F59E0B" strokeWidth="1.5" />
          <text x="64" y="83" textAnchor="middle" fill="#FDE68A" fontSize="7" fontFamily="monospace">
            2700K
          </text>
          <circle cx="256" cy="46" r="12" fill="#38BDF8" fillOpacity="0.3" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="256" y="49" textAnchor="middle" fill="#BAE6FD" fontSize="7" fontFamily="monospace">
            6500K
          </text>
        </>
      )}
    </svg>
  );
}

export function ColorBeforeAfterCard({
  beforeFilterCss,
  afterFilterCss,
  paletteHexes,
  title,
}: {
  beforeFilterCss: string;
  afterFilterCss: string;
  paletteHexes: string[];
  title: string;
}) {
  const [splitPct, setSplitPct] = useState(52);

  return (
    <div className="space-y-2.5">
      <div className="relative aspect-[16/9] w-full rounded-lg overflow-hidden border border-slate-800 bg-slate-950 select-none">
        {/* Graded (After) Base */}
        <img
          src={STUDIO_PLATES.lockerStudyImg}
          alt={`${title} graded demonstration`}
          style={{ filter: afterFilterCss }}
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Neutral (Before) Clipped Left */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          <img
            src={STUDIO_PLATES.lockerStudyImg}
            alt={`${title} neutral ungraded baseline`}
            style={{ filter: beforeFilterCss }}
            className="w-full h-full object-cover"
          />
        </div>
        {/* Divider */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow"
          style={{ left: `${splitPct}%` }}
        />
        <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-slate-950/85 text-[10px] font-mono text-slate-300 border border-slate-700">
          BEFORE (NEUTRAL)
        </span>
        <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-amber-500/90 text-[10px] font-mono font-bold text-slate-950">
          AFTER (GRADED)
        </span>
        <input
          type="range"
          min={5}
          max={95}
          value={splitPct}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          aria-label={`Compare before and after color grading for ${title}`}
          className="absolute bottom-2 left-3 right-3 accent-amber-400 cursor-ew-resize"
        />
      </div>

      {/* Swatch Strip */}
      <div className="flex items-center gap-1.5">
        {paletteHexes.map((hex) => (
          <div
            key={hex}
            className="flex-1 rounded border border-slate-800 overflow-hidden bg-[#0B1120]"
          >
            <div className="h-4 w-full" style={{ backgroundColor: hex }} />
            <p className="text-[9px] font-mono text-center text-slate-400 py-0.5">{hex}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CameraMotionDiagramSvg({
  motionType,
  label,
}: {
  motionType: string;
  label: string;
}) {
  return (
    <svg
      viewBox="0 0 320 144"
      className="w-full h-auto rounded-lg bg-[#080D19] border border-slate-800/90"
      role="img"
      aria-label={`Camera movement path diagram for ${label}`}
    >
      <rect width="320" height="144" fill="#080D19" />
      <line x1="16" y1="72" x2="304" y2="72" stroke="#1E293B" strokeDasharray="3 4" />
      {/* Subject */}
      <circle cx="160" cy="44" r="12" fill="#F59E0B" fillOpacity="0.2" stroke="#F59E0B" strokeWidth="1.5" />
      <text x="160" y="47" textAnchor="middle" fill="#FDE68A" fontSize="7" fontFamily="monospace">
        SUBJ
      </text>

      {motionType === 'static' && (
        <>
          <rect x="146" y="102" width="28" height="16" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="160" y="113" textAnchor="middle" fill="#38BDF8" fontSize="7" fontFamily="monospace">
            LOCK
          </text>
          <polygon points="154,102 166,102 178,56 142,56" fill="#38BDF8" fillOpacity="0.12" />
        </>
      )}

      {motionType === 'dolly_in' && (
        <>
          <line x1="160" y1="126" x2="160" y2="74" stroke="#2DD4BF" strokeWidth="2.2" />
          <polygon points="160,68 154,78 166,78" fill="#2DD4BF" />
          <rect x="146" y="114" width="28" height="16" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="218" y="104" fill="#2DD4BF" fontSize="8" fontFamily="monospace">
            PUSH IN →
          </text>
        </>
      )}

      {motionType === 'dolly_out' && (
        <>
          <line x1="160" y1="74" x2="160" y2="124" stroke="#F472B6" strokeWidth="2.2" />
          <polygon points="160,130 154,120 166,120" fill="#F472B6" />
          <rect x="146" y="72" width="28" height="16" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="218" y="104" fill="#F472B6" fontSize="8" fontFamily="monospace">
            PULL OUT ↓
          </text>
        </>
      )}

      {motionType === 'tracking' && (
        <>
          <line x1="56" y1="108" x2="264" y2="108" stroke="#38BDF8" strokeWidth="2.2" />
          <polygon points="270,108 260,102 260,114" fill="#38BDF8" />
          <rect x="52" y="100" width="24" height="16" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.4" />
          <rect x="234" y="100" width="24" height="16" rx="3" fill="#0F172A" stroke="#2DD4BF" strokeWidth="1.4" />
          <line x1="88" y1="44" x2="232" y2="44" stroke="#F59E0B" strokeDasharray="4 3" strokeWidth="1.4" />
        </>
      )}

      {motionType === 'orbit' && (
        <>
          <path
            d="M 74 96 A 92 52 0 0 0 246 96"
            fill="none"
            stroke="#A78BFA"
            strokeWidth="2.2"
            strokeDasharray="5 3"
          />
          <polygon points="249,92 238,94 245,103" fill="#A78BFA" />
          <rect x="64" y="88" width="24" height="14" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.4" />
          <text x="160" y="132" textAnchor="middle" fill="#C4B5FD" fontSize="8" fontFamily="monospace">
            180° / 360° CURVED ORBIT ARC
          </text>
        </>
      )}

      {(motionType === 'pan' || motionType === 'whip_pan') && (
        <>
          <rect x="148" y="106" width="24" height="14" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          <path
            d="M 110 88 Q 160 66 210 88"
            fill="none"
            stroke={motionType === 'whip_pan' ? '#F43F5E' : '#38BDF8'}
            strokeWidth={motionType === 'whip_pan' ? 3 : 2}
          />
          <polygon
            points="216,90 205,82 206,93"
            fill={motionType === 'whip_pan' ? '#F43F5E' : '#38BDF8'}
          />
          <text x="160" y="134" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace">
            {motionType === 'whip_pan' ? 'HIGH-SPEED WHIP BLUR' : 'FIXED-PIVOT HORIZONTAL SWEEP'}
          </text>
        </>
      )}

      {(motionType === 'tilt' || motionType === 'crane') && (
        <>
          <path d="M 88 118 Q 112 72 224 28" fill="none" stroke="#34D399" strokeWidth="2.2" />
          <polygon points="230,26 219,25 223,35" fill="#34D399" />
          <rect x="74" y="110" width="24" height="14" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.4" />
          <text x="176" y="128" textAnchor="middle" fill="#6EE7B7" fontSize="8" fontFamily="monospace">
            {motionType === 'crane' ? 'ELEVATED CRANE / AERIAL SWEEP' : 'VERTICAL AXIS TILT'}
          </text>
        </>
      )}

      {motionType === 'handheld' && (
        <>
          <path
            d="M 56 106 Q 82 94 108 112 T 162 100 T 218 110 T 264 98"
            fill="none"
            stroke="#FB923C"
            strokeWidth="2.2"
          />
          <text x="160" y="132" textAnchor="middle" fill="#FDBA74" fontSize="8" fontFamily="monospace">
            ORGANIC HUMAN BREATHING / MICRO-SWAY
          </text>
        </>
      )}

      {motionType === 'reveal' && (
        <>
          <rect x="112" y="64" width="38" height="16" rx="2" fill="#334155" stroke="#94A3B8" strokeWidth="1.2" />
          <text x="131" y="75" textAnchor="middle" fill="#E2E8F0" fontSize="6.5" fontFamily="monospace">
            FG WALL
          </text>
          <line x1="76" y1="112" x2="226" y2="112" stroke="#2DD4BF" strokeWidth="2.2" />
          <polygon points="232,112 222,106 222,118" fill="#2DD4BF" />
          <text x="160" y="134" textAnchor="middle" fill="#5EEAD4" fontSize="8" fontFamily="monospace">
            LATERAL SLIDE PAST FOREGROUND → REVEAL
          </text>
        </>
      )}

      {motionType === 'rack_focus' && (
        <>
          <circle cx="110" cy="86" r="9" fill="#38BDF8" fillOpacity="0.3" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="110" y="106" textAnchor="middle" fill="#7DD3FC" fontSize="7" fontFamily="monospace">
            NEAR (BLUR)
          </text>
          <line x1="124" y1="78" x2="148" y2="54" stroke="#F59E0B" strokeWidth="2" strokeDasharray="3 2" />
          <text x="218" y="48" fill="#FCD34D" fontSize="7.5" fontFamily="monospace">
            FAR (SHARP)
          </text>
        </>
      )}
    </svg>
  );
}

export function EditingTimelineDiagramSvg({
  diagramType,
  label,
}: {
  diagramType: string;
  label: string;
}) {
  return (
    <svg
      viewBox="0 0 320 120"
      className="w-full h-auto rounded-lg bg-[#080D19] border border-slate-800/90"
      role="img"
      aria-label={`Timeline edit diagram for ${label}`}
    >
      <rect width="320" height="120" fill="#080D19" />
      <text x="12" y="38" fill="#94A3B8" fontSize="8" fontFamily="monospace">
        V1
      </text>
      <text x="12" y="84" fill="#94A3B8" fontSize="8" fontFamily="monospace">
        A1
      </text>

      {diagramType === 'j_cut' ? (
        <>
          <rect x="34" y="20" width="132" height="28" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.4" />
          <text x="100" y="38" textAnchor="middle" fill="#BAE6FD" fontSize="9" fontFamily="monospace">
            SHOT A (VIDEO)
          </text>
          <rect x="168" y="20" width="136" height="28" rx="4" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.4" />
          <text x="236" y="38" textAnchor="middle" fill="#FDE68A" fontSize="9" fontFamily="monospace">
            SHOT B (VIDEO)
          </text>
          <rect x="34" y="66" width="84" height="28" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
          <rect x="120" y="66" width="184" height="28" rx="4" fill="#134E4A" stroke="#2DD4BF" strokeWidth="1.6" />
          <text x="212" y="84" textAnchor="middle" fill="#99F6E4" fontSize="8.5" fontFamily="monospace">
            ← SHOT B AUDIO STARTS EARLY
          </text>
        </>
      ) : diagramType === 'l_cut' ? (
        <>
          <rect x="34" y="20" width="108" height="28" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.4" />
          <text x="88" y="38" textAnchor="middle" fill="#BAE6FD" fontSize="9" fontFamily="monospace">
            SHOT A
          </text>
          <rect x="144" y="20" width="160" height="28" rx="4" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.4" />
          <text x="224" y="38" textAnchor="middle" fill="#FDE68A" fontSize="9" fontFamily="monospace">
            SHOT B (REACTION)
          </text>
          <rect x="34" y="66" width="176" height="28" rx="4" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.6" />
          <text x="122" y="84" textAnchor="middle" fill="#BAE6FD" fontSize="8.5" fontFamily="monospace">
            SHOT A AUDIO CARRIES OVER →
          </text>
          <rect x="212" y="66" width="92" height="28" rx="4" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.2" />
        </>
      ) : diagramType === 'dissolve' ? (
        <>
          <rect x="34" y="20" width="144" height="28" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.4" />
          <rect x="146" y="20" width="158" height="28" rx="4" fill="#F59E0B" fillOpacity="0.22" stroke="#F59E0B" strokeWidth="1.4" />
          <line x1="146" y1="20" x2="178" y2="48" stroke="#FDE68A" strokeWidth="1.5" />
          <line x1="178" y1="20" x2="146" y2="48" stroke="#7DD3FC" strokeWidth="1.5" />
          <text x="162" y="84" textAnchor="middle" fill="#FCD34D" fontSize="8.5" fontFamily="monospace">
            GRADUAL OPACITY CROSS-DISSOLVE
          </text>
        </>
      ) : diagramType === 'cross_cut' || diagramType === 'montage' ? (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={34 + i * 45}
              y="20"
              width="42"
              height="28"
              rx="3"
              fill={i % 2 === 0 ? '#0C4A6E' : '#78350F'}
              stroke={i % 2 === 0 ? '#38BDF8' : '#F59E0B'}
              strokeWidth="1.3"
            />
          ))}
          <rect x="34" y="66" width="268" height="24" rx="4" fill="#064E3B" stroke="#34D399" strokeWidth="1.3" />
          <text x="168" y="82" textAnchor="middle" fill="#A7F3D0" fontSize="8.5" fontFamily="monospace">
            {diagramType === 'cross_cut'
              ? 'ALTERNATING THREADS A ↔ B · ESCALATING TENSION'
              : 'RHYTHMIC SHORT CUTS LOCKED TO MUSIC BEATS'}
          </text>
        </>
      ) : (
        <>
          <rect x="34" y="20" width="128" height="28" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.4" />
          <text x="98" y="38" textAnchor="middle" fill="#BAE6FD" fontSize="9" fontFamily="monospace">
            SHOT A
          </text>
          <rect x="166" y="20" width="138" height="28" rx="4" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.4" />
          <text x="235" y="38" textAnchor="middle" fill="#FDE68A" fontSize="9" fontFamily="monospace">
            SHOT B
          </text>
          <line x1="164" y1="14" x2="164" y2="100" stroke="#F43F5E" strokeWidth="1.8" strokeDasharray="3 2" />
          <rect x="34" y="66" width="270" height="24" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1.2" />
          <text x="168" y="82" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="monospace">
            CONTINUOUS ROOM TONE / AUDIO BED UNDER SPLICE
          </text>
        </>
      )}
    </svg>
  );
}
