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

export default function Zippy({ mood = 'happy', size = 220, className = '', float = true, speech = null }: ZippyProps) {
  // Unique gradient/filter IDs per instance — pages render many Zippies,
  // and duplicate IDs break gradient resolution (notably in Safari).
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bodyId = `zBody${uid}`;
  const bodyDarkId = `zBodyDark${uid}`;
  const glowId = `zGlow${uid}`;
  const shadowId = `shadow${uid}`;
  const bodyRef = `url(#${bodyId})`;
  const bodyDarkRef = `url(#${bodyDarkId})`;
  const glowRef = `url(#${glowId})`;
  const shadowRef = `url(#${shadowId})`;
  const bob = float ? { y: [0, -10, 0] } : undefined;
  const bobTransition = float ? { duration: 4.5, repeat: Infinity, ease: 'easeInOut' } : undefined;

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`} style={{ width: size }}>
      {speech && (
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="absolute -top-4 left-1/2 z-20 w-[min(260px,85vw)] -translate-x-1/2 -translate-y-full rounded-2xl border border-purple-100 bg-white px-4 py-3 text-center text-sm font-medium text-ink shadow-soft"
        >
          <span>{speech}</span>
          <span className="absolute left-1/2 top-full -translate-x-1/2 border-[8px] border-transparent border-t-white" />
          <span className="absolute left-1/2 top-full -translate-x-1/2 mt-[1px] border-[9px] border-transparent border-t-purple-100 -z-10" />
        </motion.div>
      )}
      <motion.div
        animate={bob}
        transition={bobTransition}
        className="relative select-none"
        aria-label={`Zippy is ${mood}`}
        role="img"
      >
        <svg viewBox="0 0 200 210" width={size} height={size * 1.05} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id={bodyId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D7CBFF" />
              <stop offset="55%" stopColor="#D0B9FF" />
              <stop offset="100%" stopColor="#F0ABFC" />
            </linearGradient>
            <linearGradient id={bodyDarkId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C4B5FD" />
              <stop offset="100%" stopColor="#E9A8F0" />
            </linearGradient>
            <radialGradient id={glowId} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
            <filter id={shadowId} x="-10%" y="0%" width="120%" height="140%">
              <feDropShadow dx="0" dy="10" stdDeviation="6" floodColor="#A78BFA" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* sparkles */}
          <g className="zippy-sparkles">
            <motion.g animate={{ opacity: [0.4, 1, 0.4], scale: [0.8, 1.2, 0.8] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} style={{ originX: '28px', originY: '42px' }}>
              <path d="M28 34 L31 41 L38 44 L31 47 L28 54 L25 47 L18 44 L25 41 Z" fill="#E9D5FF" />
            </motion.g>
            <motion.g animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.3, 1] }} transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }} style={{ originX: '168px', originY: '36px' }}>
              <path d="M168 30 L170 35 L175 37 L170 39 L168 44 L166 39 L161 37 L166 35 Z" fill="#F9D5FF" />
            </motion.g>
            <motion.circle cx="172" cy="128" r="3" fill="#F0ABFC" animate={{ opacity: [0.3, 0.9, 0.3], y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity }} />
            <motion.circle cx="24" cy="132" r="2.5" fill="#C4B5FD" animate={{ opacity: [0.3, 0.9, 0.3], y: [0, -3, 0] }} transition={{ duration: 2.6, repeat: Infinity, delay: 0.6 }} />
          </g>

          {/* shadow */}
          <motion.ellipse cx="100" cy="192" rx="42" ry="8" fill="#A78BFA" opacity="0.18"
            animate={float ? { rx: [42, 36, 42], opacity: [0.18, 0.12, 0.18] } : {}}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }} />

          {/* little feet */}
          <g>
            <ellipse cx="78" cy="170" rx="13" ry="7" fill={bodyDarkRef} />
            <ellipse cx="122" cy="170" rx="13" ry="7" fill={bodyDarkRef} />
          </g>

          {/* arms */}
          {mood === 'celebrating' ? (
            <g>
              <motion.g animate={{ rotate: [-8, 10, -8] }} transition={{ duration: 0.5, repeat: Infinity }} style={{ originX: '38px', originY: '115px' }}>
                <path d="M44 108 C 24 100 16 84 22 74" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
                <circle cx="22" cy="73" r="7" fill="#E6D9FF" />
              </motion.g>
              <motion.g animate={{ rotate: [8, -10, 8] }} transition={{ duration: 0.5, repeat: Infinity }} style={{ originX: '162px', originY: '115px' }}>
                <path d="M156 108 C 176 100 184 84 178 74" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
                <circle cx="178" cy="73" r="7" fill="#E6D9FF" />
              </motion.g>
            </g>
          ) : mood === 'wave' ? (
            <g>
              <path d="M44 118 C 28 124 20 136 24 146" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
              <circle cx="24" cy="147" r="7" fill="#E6D9FF" />
              <motion.g animate={{ rotate: [0, 18, -8, 18, 0] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }} style={{ originX: '156px', originY: '115px' }}>
                <path d="M156 110 C 176 98 188 86 184 72" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
                <circle cx="184" cy="71" r="7" fill="#E6D9FF" />
              </motion.g>
            </g>
          ) : mood === 'typing' ? (
            <g>
              <motion.g animate={{ y: [0, 2, 0] }} transition={{ duration: 0.25, repeat: Infinity }} style={{ originX: '44px', originY: '130px' }}>
                <path d="M48 120 C 32 130 28 142 38 150" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
                <circle cx="39" cy="151" r="7" fill="#E6D9FF" />
              </motion.g>
              <motion.g animate={{ y: [0, 2, 0] }} transition={{ duration: 0.25, repeat: Infinity, delay: 0.12 }} style={{ originX: '156px', originY: '130px' }}>
                <path d="M152 120 C 168 130 172 142 162 150" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
                <circle cx="161" cy="151" r="7" fill="#E6D9FF" />
              </motion.g>
            </g>
          ) : mood === 'shocked' ? (
            <g>
              <path d="M44 112 C 24 118 18 132 24 142" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
              <circle cx="24" cy="143" r="7" fill="#E6D9FF" />
              <path d="M156 112 C 176 118 182 132 176 142" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
              <circle cx="176" cy="143" r="7" fill="#E6D9FF" />
            </g>
          ) : (
            <g>
              <path d="M46 118 C 28 126 20 138 26 148" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
              <circle cx="26" cy="149" r="7" fill="#E6D9FF" />
              <path d="M154 118 C 172 126 180 138 174 148" stroke={bodyDarkRef} strokeWidth="10" strokeLinecap="round" fill="none" />
              <circle cx="174" cy="149" r="7" fill="#E6D9FF" />
            </g>
          )}

          {/* body */}
          <g filter={shadowRef}>
            <path d="M100 28 C 145 28 170 58 170 98 C 170 145 145 170 100 170 C 55 170 30 145 30 98 C 30 58 55 28 100 28 Z" fill={bodyRef} />
            <path d="M100 28 C 145 28 170 58 170 98 C 170 145 145 170 100 170 C 55 170 30 145 30 98 C 30 58 55 28 100 28 Z" fill={glowRef} />
            {/* subtle outline */}
            <path d="M100 28 C 145 28 170 58 170 98 C 170 145 145 170 100 170 C 55 170 30 145 30 98 C 30 58 55 28 100 28 Z" fill="none" stroke="#E9D5FF" strokeWidth="2" opacity="0.9" />
          </g>

          {/* cheeks */}
          <ellipse cx="62" cy="112" rx="10" ry="6" fill="#F9A8D4" opacity={mood === 'shocked' ? 0.25 : 0.55} />
          <ellipse cx="138" cy="112" rx="10" ry="6" fill="#F9A8D4" opacity={mood === 'shocked' ? 0.25 : 0.55} />

          {/* face */}
          <Face mood={mood} />

          {/* celebrating confetti */}
          {mood === 'celebrating' && (
            <g>
              <motion.rect x="30" y="18" width="6" height="10" rx="2" fill="#F9A8D4" animate={{ y: [0, 12, 0], rotate: [0, 30, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />
              <motion.circle cx="160" cy="24" r="4" fill="#A78BFA" animate={{ y: [0, 10, 0] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }} />
              <motion.rect x="152" y="150" width="5" height="9" rx="2" fill="#FDE68A" animate={{ y: [0, -10, 0], rotate: [0, -25, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
              <motion.circle cx="42" cy="158" r="3.5" fill="#86EFAC" animate={{ y: [0, -8, 0] }} transition={{ duration: 1.3, repeat: Infinity, delay: 0.3 }} />
            </g>
          )}

          {/* sleepy zzz */}
          {mood === 'sleepy' && (
            <g fill="#A78BFA" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800">
              <motion.text x="148" y="48" fontSize="16" animate={{ opacity: [0, 1, 0], y: [0, -8, -14], x: [0, 4, 8] }} transition={{ duration: 2.2, repeat: Infinity }}>z</motion.text>
              <motion.text x="162" y="34" fontSize="12" animate={{ opacity: [0, 1, 0], y: [0, -8, -14], x: [0, 4, 8] }} transition={{ duration: 2.2, repeat: Infinity, delay: 0.6 }}>z</motion.text>
              <motion.text x="172" y="24" fontSize="9" animate={{ opacity: [0, 1, 0], y: [0, -8, -14], x: [0, 4, 8] }} transition={{ duration: 2.2, repeat: Infinity, delay: 1.1 }}>z</motion.text>
            </g>
          )}
        </svg>
      </motion.div>
    </div>
  );
}

function Face({ mood }: { mood: ZippyMood }) {
  // EYE POSITIONS
  const lx = 78;
  const rx = 122;
  const ey = 96;

  if (mood === 'happy' || mood === 'wave') {
    return (
      <g>
        <Eyes lx={lx} rx={rx} ey={ey} />
        <MouthHappy />
      </g>
    );
  }
  if (mood === 'thinking') {
    return (
      <g>
        {/* looking up */}
        <g fill="#2D2445">
          <ellipse cx={lx} cy={ey - 2} rx="7" ry="8" />
          <ellipse cx={rx} cy={ey - 2} rx="7" ry="8" />
        </g>
        <g fill="white">
          <circle cx={lx + 2} cy={ey - 6} r="2.8" />
          <circle cx={lx - 2} cy={ey} r="1.3" />
          <circle cx={rx + 2} cy={ey - 6} r="2.8" />
          <circle cx={rx - 2} cy={ey} r="1.3" />
        </g>
        <path d="M92 126 Q100 123 108 126" stroke="#2D2445" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        {/* thought bubble dots */}
        <circle cx="148" cy="72" r="3" fill="#D8CCFF" />
        <circle cx="158" cy="60" r="4.5" fill="#E9E3FF" />
      </g>
    );
  }
  if (mood === 'laughing') {
    return (
      <g>
        {/* closed happy eyes */}
        <path d="M68 96 Q78 88 88 96" stroke="#2D2445" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M112 96 Q122 88 132 96" stroke="#2D2445" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* open laughing mouth */}
        <path d="M84 118 Q100 138 116 118 Q100 122 84 118 Z" fill="#2D2445" />
        <path d="M90 128 Q100 136 110 128 Q100 132 90 128 Z" fill="#F9A8D4" />
      </g>
    );
  }
  if (mood === 'shocked') {
    return (
      <g>
        <g fill="#2D2445">
          <circle cx={lx} cy={ey} r="9" />
          <circle cx={rx} cy={ey} r="9" />
        </g>
        <g fill="white">
          <circle cx={lx + 2} cy={ey - 3} r="3.2" />
          <circle cx={lx - 2} cy={ey + 3} r="1.5" />
          <circle cx={rx + 2} cy={ey - 3} r="3.2" />
          <circle cx={rx - 2} cy={ey + 3} r="1.5" />
        </g>
        {/* little eyebrows up */}
        <path d="M66 82 Q78 76 88 82" stroke="#2D2445" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M112 82 Q122 76 134 82" stroke="#2D2445" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <ellipse cx="100" cy="126" rx="7" ry="9" fill="#2D2445" />
        <ellipse cx="100" cy="128" rx="4" ry="5" fill="#F9A8D4" opacity="0.6" />
      </g>
    );
  }
  if (mood === 'crying') {
    return (
      <g>
        {/* sad eyes */}
        <path d="M68 98 Q78 106 88 98" stroke="#2D2445" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M112 98 Q122 106 132 98" stroke="#2D2445" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* tears */}
        <motion.path d="M70 104 Q66 114 70 120 Q74 114 70 104 Z" fill="#93C5FD" animate={{ y: [0, 3, 0], opacity: [0.8, 1, 0.8] }} transition={{ duration: 1.2, repeat: Infinity }} />
        <motion.path d="M130 104 Q126 114 130 120 Q134 114 130 104 Z" fill="#93C5FD" animate={{ y: [0, 3, 0], opacity: [0.8, 1, 0.8] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0.3 }} />
        {/* wobbly mouth */}
        <path d="M90 128 Q95 122 100 126 Q105 130 110 124" stroke="#2D2445" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (mood === 'typing') {
    return (
      <g>
        <Eyes lx={lx} rx={rx} ey={ey} />
        <path d="M92 124 Q100 128 108 124" stroke="#2D2445" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        {/* little typing dots */}
        <motion.circle cx="148" cy="152" r="3" fill="#A78BFA" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0 }} />
        <motion.circle cx="158" cy="152" r="3" fill="#A78BFA" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.2 }} />
        <motion.circle cx="168" cy="152" r="3" fill="#A78BFA" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 0.9, repeat: Infinity, delay: 0.4 }} />
      </g>
    );
  }
  if (mood === 'sleepy') {
    return (
      <g>
        {/* sleepy half-closed eyes */}
        <path d="M68 96 Q78 102 88 96" stroke="#2D2445" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M112 96 Q122 102 132 96" stroke="#2D2445" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M74 93 Q78 91 82 93" stroke="#2D2445" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <path d="M118 93 Q122 91 126 93" stroke="#2D2445" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        {/* small o mouth */}
        <ellipse cx="100" cy="124" rx="5" ry="4" fill="#2D2445" />
      </g>
    );
  }
  if (mood === 'celebrating') {
    return (
      <g>
        {/* star eyes */}
        <path d="M78 88 L80.5 93 L86 93.5 L81.5 97.5 L83 103 L78 99.5 L73 103 L74.5 97.5 L70 93.5 L75.5 93 Z" fill="#2D2445" />
        <path d="M122 88 L124.5 93 L130 93.5 L125.5 97.5 L127 103 L122 99.5 L117 103 L118.5 97.5 L114 93.5 L119.5 93 Z" fill="#2D2445" />
        <MouthHappy />
      </g>
    );
  }

  // default happy
  return (
    <g>
      <Eyes lx={lx} rx={rx} ey={ey} />
      <MouthHappy />
    </g>
  );
}

function Eyes({ lx, rx, ey }: { lx: number; rx: number; ey: number }) {
  return (
    <g>
      <g fill="#2D2445">
        <motion.ellipse cx={lx} cy={ey} rx="7.5" ry="8.5" animate={{ ry: [8.5, 8.5, 8.5, 0.8, 8.5] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.92, 0.95, 0.97, 1] }} />
        <motion.ellipse cx={rx} cy={ey} rx="7.5" ry="8.5" animate={{ ry: [8.5, 8.5, 8.5, 0.8, 8.5] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.92, 0.95, 0.97, 1] }} />
      </g>
      <g fill="white">
        <circle cx={lx + 2.5} cy={ey - 3} r="3" />
        <circle cx={lx - 2} cy={ey + 2.5} r="1.4" />
        <circle cx={rx + 2.5} cy={ey - 3} r="3" />
        <circle cx={rx - 2} cy={ey + 2.5} r="1.4" />
      </g>
    </g>
  );
}

function MouthHappy() {
  return <path d="M88 120 Q100 132 112 120" stroke="#2D2445" strokeWidth="3" strokeLinecap="round" fill="none" />;
}
