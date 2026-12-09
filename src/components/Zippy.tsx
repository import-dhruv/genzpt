import { useId } from 'react';
import { motion } from 'framer-motion';

export type ZippyMood =
  | 'happy'
  | 'thinking'
  | 'laughing'
  | 'shocked'
  | 'crying'
  | 'typing'
  | 'sleepy'
  | 'celebrating'
  | 'wave';

interface ZippyProps {
  mood?: ZippyMood;
  size?: number;
  className?: string;
  float?: boolean;
  speech?: string | null;
}

const INK = '#2E2A3D';

/**
 * Zippy — minimal, realistic mascot.
 * A single soft egg-form with studio-light shading: matte pastel material,
 * gentle top-left highlight, faint rim light, and a grounded contact shadow.
 * Expression changes are intentionally subtle (eyes + mouth only).
 */
export default function Zippy({ mood = 'happy', size = 220, className = '', float = true, speech = null }: ZippyProps) {
  // Unique gradient/filter IDs per instance (pages render many Zippies)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bodyId = `zippyBody${uid}`;
  const lightId = `zippyLight${uid}`;
  const rimId = `zippyRim${uid}`;
  const shadowId = `zippyShadow${uid}`;
  const blurId = `zippyBlur${uid}`;

  const isCelebrating = mood === 'celebrating';
  const isLaughing = mood === 'laughing';

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`} style={{ width: size }}>
      {speech && (
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 -translate-y-full"
        >
          <div className="whitespace-nowrap rounded-full border border-purple-100 bg-white/95 px-4 py-2 text-sm font-medium text-ink shadow-soft backdrop-blur">
            {speech}
          </div>
          <div className="mx-auto -mt-[5px] h-2.5 w-2.5 rotate-45 border-b border-r border-purple-100 bg-white/95" />
        </motion.div>
      )}

      {/* Float + breathing wrapper */}
      <motion.div
        animate={
          float
            ? isCelebrating
              ? { y: [0, -12, 0, -5, 0] }
              : { y: [0, -6, 0] }
            : { y: 0 }
        }
        transition={
          float
            ? isCelebrating
              ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 5, repeat: Infinity, ease: 'easeInOut' }
            : undefined
        }
        className="relative select-none"
        style={{ transformOrigin: '50% 100%' }}
        aria-label={`Zippy is ${mood}`}
        role="img"
      >
        <motion.div
          animate={
            isLaughing
              ? { rotate: [-1.5, 1.5, -1.5] }
              : { scaleY: [1, 1.018, 1] }
          }
          transition={
            isLaughing
              ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ transformOrigin: '50% 100%' }}
        >
          <svg viewBox="0 0 200 200" width={size} height={size} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              {/* Matte pastel material with soft top-to-bottom falloff */}
              <linearGradient id={bodyId} x1="0%" y1="0%" x2="35%" y2="100%">
                <stop offset="0%" stopColor="#E4DBFB" />
                <stop offset="45%" stopColor="#CDBCF6" />
                <stop offset="100%" stopColor="#E3A9D5" />
              </linearGradient>
              {/* Studio key light, top-left */}
              <radialGradient id={lightId} cx="32%" cy="24%" r="55%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
                <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
              {/* Faint warm rim light, bottom-right */}
              <radialGradient id={rimId} cx="82%" cy="88%" r="55%">
                <stop offset="0%" stopColor="#FBCFE8" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#FBCFE8" stopOpacity="0" />
              </radialGradient>
              <filter id={shadowId} x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#7C5CE6" floodOpacity="0.18" />
              </filter>
              <filter id={blurId} x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4" />
              </filter>
            </defs>

            {/* Grounded contact shadow */}
            <motion.ellipse
              cx="100"
              cy="184"
              rx="46"
              ry="7"
              fill="#25213A"
              opacity="0.10"
              filter={`url(#${blurId})`}
              animate={float ? { rx: [46, 40, 46], opacity: [0.10, 0.07, 0.10] } : {}}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Waving nub (wave mood only — everything else stays limb-free) */}
            {mood === 'wave' && (
              <motion.g
                animate={{ rotate: [-8, 16, -8] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                style={{ originX: '158px', originY: '108px' }}
              >
                <ellipse cx="166" cy="102" rx="11" ry="7" fill="#C9B4F5" transform="rotate(-38 166 102)" />
              </motion.g>
            )}

            {/* Body */}
            <g filter={`url(#${shadowId})`}>
              <path
                d="M100 30 C 141 30 167 63 167 103 C 167 147 139 171 100 171 C 61 171 33 147 33 103 C 33 63 59 30 100 30 Z"
                fill={`url(#${bodyId})`}
              />
              <path
                d="M100 30 C 141 30 167 63 167 103 C 167 147 139 171 100 171 C 61 171 33 147 33 103 C 33 63 59 30 100 30 Z"
                fill={`url(#${lightId})`}
              />
              <path
                d="M100 30 C 141 30 167 63 167 103 C 167 147 139 171 100 171 C 61 171 33 147 33 103 C 33 63 59 30 100 30 Z"
                fill={`url(#${rimId})`}
              />
            </g>

            {/* Soft specular highlight */}
            <ellipse cx="72" cy="62" rx="20" ry="11" fill="#FFFFFF" opacity="0.45" filter={`url(#${blurId})`} transform="rotate(-24 72 62)" />

            {/* Blush — very subtle */}
            {mood !== 'shocked' && (
              <g fill="#F49AC1">
                <ellipse cx="66" cy="114" rx="8" ry="4.5" opacity="0.32" />
                <ellipse cx="134" cy="114" rx="8" ry="4.5" opacity="0.32" />
              </g>
            )}

            <Face mood={mood} />

            {/* Typing dots — the only decoration, and only while streaming */}
            {mood === 'typing' && (
              <g fill="#8B6AE8">
                <motion.circle cx="150" cy="150" r="3" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: 0 }} />
                <motion.circle cx="160" cy="150" r="3" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: 0.18 }} />
                <motion.circle cx="170" cy="150" r="3" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: 0.36 }} />
              </g>
            )}
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}

function Face({ mood }: { mood: ZippyMood }) {
  const lx = 82;
  const rx = 118;
  const ey = 100;

  switch (mood) {
    case 'thinking':
      return (
        <g>
          <Eye cx={lx} cy={ey - 3} />
          <Eye cx={rx} cy={ey - 3} />
          <path d="M93 124 Q100 121 107 124" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'laughing':
    case 'celebrating':
      return (
        <g>
          <path d="M74 100 Q82 93 90 100" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M110 100 Q118 93 126 100" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M90 118 Q100 128 110 118" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'shocked':
      return (
        <g>
          <circle cx={lx} cy={ey} r="8" fill={INK} />
          <circle cx={rx} cy={ey} r="8" fill={INK} />
          <circle cx={lx + 2.5} cy={ey - 2.5} r="2.6" fill="#fff" />
          <circle cx={rx + 2.5} cy={ey - 2.5} r="2.6" fill="#fff" />
          <ellipse cx="100" cy="126" rx="5" ry="6.5" fill={INK} />
        </g>
      );
    case 'crying':
      return (
        <g>
          <path d="M74 102 Q82 108 90 102" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M110 102 Q118 108 126 102" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <motion.path
            d="M72 108 Q68 116 72 121 Q76 116 72 108 Z"
            fill="#7FB3E8"
            animate={{ y: [0, 3, 0], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path d="M91 127 Q96 122 100 125.5 Q104 129 109 124" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'typing':
      return (
        <g>
          <Eye cx={lx} cy={ey + 3} />
          <Eye cx={rx} cy={ey + 3} />
          <path d="M94 122 Q100 126 106 122" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'sleepy':
      return (
        <g>
          <path d="M74 100 Q82 104 90 100" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M110 100 Q118 104 126 100" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <ellipse cx="100" cy="124" rx="4" ry="3.2" fill={INK} opacity="0.85" />
        </g>
      );
    case 'wave':
    case 'happy':
    default:
      return (
        <g>
          <Eye cx={lx} cy={ey} />
          <Eye cx={rx} cy={ey} />
          <path d="M92 119 Q100 126 108 119" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </g>
      );
  }
}

function Eye({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <motion.ellipse
        cx={cx}
        cy={cy}
        rx="6.2"
        ry="7.6"
        fill={INK}
        animate={{ ry: [7.6, 7.6, 7.6, 0.9, 7.6] }}
        transition={{ duration: 4.6, repeat: Infinity, times: [0, 0.93, 0.95, 0.97, 1], ease: 'easeInOut' }}
      />
      <circle cx={cx + 2.2} cy={cy - 2.6} r="2.1" fill="#fff" />
      <circle cx={cx - 1.6} cy={cy + 2.2} r="1" fill="#fff" opacity="0.8" />
    </g>
  );
}
