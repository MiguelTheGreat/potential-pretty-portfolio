import { useEffect, useRef, useState } from 'react';
import { flightStore, triggerBarrelRoll } from '../choreography/flightStore';

export type CostarId =
  | 'marshaller'
  | 'strategist'
  | 'celebrant'
  | 'director'
  | 'chef'
  | 'perched-analyst'
  | 'aviator';

interface CostarProps {
  variant: CostarId;
  active?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Live 60fps plane-tracking + slipstream-brace hook for SVG editorial co-stars.
 * Smoothly rotates the character's head & shifts pupils toward the 2.5D biplane
 * (or cursor on hover), leans into the plane's slipstream during Follow-Cam/Wipes,
 * and pauses automatically when off-screen or under prefers-reduced-motion.
 */
function useCostarMotion(
  rootRef: React.RefObject<HTMLButtonElement>,
  isHovered: boolean,
  active: boolean
) {
  const headRef = useRef<SVGGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);
  const waveArmRef = useRef<SVGGElement>(null);
  const scarfRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let curHeadRot = 0;
    let curPx = 0;
    let curPy = 0;
    let lastTs = performance.now();

    let anchorX = 0;
    let anchorY = 0;
    let hasAnchor = false;

    const measure = () => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        anchorX = rect.left + rect.width * 0.5;
        anchorY = rect.top + rect.height * 0.36;
        hasAnchor = true;
      }
    };

    measure();
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('scroll', measure, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const t = now * 0.001;

      if (!hasAnchor) measure();

      if (hasAnchor) {
        const targetX = isHovered
          ? (flightStore.pointerX * 0.5 + 0.5) * window.innerWidth
          : flightStore.planeScreenX;
        const targetY = isHovered
          ? (flightStore.pointerY * 0.5 + 0.5) * window.innerHeight
          : flightStore.planeScreenY;

        const dx = targetX - anchorX;
        const dy = targetY - anchorY;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const nx = dx / dist;
        const ny = dy / dist;

        const windBoost = flightStore.isWiping ? 1.45 : 1 + flightStore.followIntensity * 0.9;
        const targetHeadRot = Math.max(-14, Math.min(14, nx * 10 + ny * 5));
        const targetPx = nx * 3.1;
        const targetPy = ny * 2.4;

        const headAlpha = 1 - Math.exp(-9 * dt);
        const pupilAlpha = 1 - Math.exp(-12 * dt);

        curHeadRot += (targetHeadRot - curHeadRot) * headAlpha;
        curPx += (targetPx - curPx) * pupilAlpha;
        curPy += (targetPy - curPy) * pupilAlpha;

        if (headRef.current) {
          headRef.current.style.transform = `rotate(${curHeadRot.toFixed(2)}deg)`;
        }
        if (pupilsRef.current) {
          pupilsRef.current.style.transform = `translate(${curPx.toFixed(2)}px, ${curPy.toFixed(2)}px)`;
        }
        if (waveArmRef.current) {
          const amp = flightStore.isWiping || flightStore.followIntensity > 0.15 ? 16 : 7;
          const freq = flightStore.isWiping ? 10 : 3.2;
          const deg = Math.sin(t * freq) * amp;
          waveArmRef.current.style.transform = `rotate(${deg.toFixed(2)}deg)`;
        }
        if (scarfRef.current) {
          const flutter = Math.sin(t * (5.2 * windBoost)) * (5 * windBoost);
          scarfRef.current.style.transform = `rotate(${flutter.toFixed(2)}deg)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
    };
  }, [rootRef, isHovered, active]);

  return { headRef, pupilsRef, waveArmRef, scarfRef };
}

/**
 * Shared expressive PonPon / Notion-meets-Ghibli flat ink-and-pastel face
 * with live plane-tracking pupils, rosy cheeks, and crisp #181413 outlines.
 */
function CharacterHead({
  cx,
  cy,
  headRef,
  pupilsRef,
  hairStyle,
  hairColor = '#231b19',
  skin = '#fde4cf',
  darkBg = false,
  goggles = false,
  headphones = false
}: {
  cx: number;
  cy: number;
  headRef: React.RefObject<SVGGElement>;
  pupilsRef: React.RefObject<SVGGElement>;
  hairStyle: 'bob' | 'bun' | 'cap' | 'wavy' | 'short';
  hairColor?: string;
  skin?: string;
  darkBg?: boolean;
  goggles?: boolean;
  headphones?: boolean;
}) {
  const ink = darkBg ? '#181413' : '#181413';
  return (
    <g
      ref={headRef}
      style={{ transformOrigin: `${cx}px ${cy + 14}px` }}
    >
      {/* Back hair volume for wavy/bob/bun */}
      {hairStyle === 'wavy' && (
        <path
          d={`M ${cx - 21} ${cy - 4} C ${cx - 26} ${cy + 10}, ${cx - 22} ${cy + 22}, ${cx - 12} ${cy + 20} L ${cx + 12} ${cy + 20} C ${cx + 22} ${cy + 22}, ${cx + 26} ${cy + 10}, ${cx + 21} ${cy - 4} Z`}
          fill={hairColor}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'bun' && (
        <circle cx={cx + 14} cy={cy - 18} r="8.5" fill={hairColor} stroke={ink} strokeWidth="2.4" />
      )}
      {hairStyle === 'bob' && (
        <path
          d={`M ${cx - 20} ${cy - 2} Q ${cx - 22} ${cy + 15} ${cx - 11} ${cy + 16} L ${cx + 11} ${cy + 16} Q ${cx + 22} ${cy + 15} ${cx + 20} ${cy - 2} Z`}
          fill={hairColor}
          stroke={ink}
          strokeWidth="2.4"
        />
      )}

      {/* Ears */}
      <circle cx={cx - 17} cy={cy + 2} r="4" fill={skin} stroke={ink} strokeWidth="2.2" />
      <circle cx={cx + 17} cy={cy + 2} r="4" fill={skin} stroke={ink} strokeWidth="2.2" />

      {/* Face */}
      <circle cx={cx} cy={cy} r="17" fill={skin} stroke={ink} strokeWidth="2.4" />

      {/* Rosy editorial cheeks */}
      <ellipse cx={cx - 10} cy={cy + 5} rx="3.4" ry="2" fill="#f29b8f" opacity="0.65" />
      <ellipse cx={cx + 10} cy={cy + 5} rx="3.4" ry="2" fill="#f29b8f" opacity="0.65" />

      {/* Hair bangs / cap */}
      {hairStyle === 'cap' ? (
        <g>
          <path
            d={`M ${cx - 17} ${cy - 4} C ${cx - 16} ${cy - 22}, ${cx + 16} ${cy - 22}, ${cx + 17} ${cy - 4} Z`}
            fill="#c23932"
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 18} ${cy - 4} L ${cx + 25} ${cy - 4} Q ${cx + 23} ${cy + 1} ${cx + 12} ${cy - 1} L ${cx - 18} ${cy - 2} Z`}
            fill="#9e2a24"
            stroke={ink}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <path
          d={`M ${cx - 17} ${cy - 3} C ${cx - 15} ${cy - 21}, ${cx + 15} ${cy - 21}, ${cx + 17} ${cy - 3} C ${cx + 10} ${cy - 10}, ${cx + 2} ${cy - 7}, ${cx - 3} ${cy - 11} C ${cx - 9} ${cy - 6}, ${cx - 14} ${cy - 8}, ${cx - 17} ${cy - 3} Z`}
          fill={hairColor}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}

      {/* Optional Aviator Goggles on forehead */}
      {goggles && (
        <g>
          <line x1={cx - 17} y1={cy - 10} x2={cx + 17} y2={cy - 10} stroke={ink} strokeWidth="3.2" />
          <circle cx={cx - 6.5} cy={cy - 10.5} r="5.5" fill="#e8f3fc" stroke={ink} strokeWidth="2.2" />
          <circle cx={cx + 6.5} cy={cy - 10.5} r="5.5" fill="#e8f3fc" stroke={ink} strokeWidth="2.2" />
          <circle cx={cx - 8} cy={cy - 12} r="1.4" fill="#ffffff" />
          <circle cx={cx + 5} cy={cy - 12} r="1.4" fill="#ffffff" />
        </g>
      )}

      {/* Optional Runway Marshaller Headphones */}
      {headphones && (
        <g>
          <path
            d={`M ${cx - 19} ${cy + 1} C ${cx - 21} ${cy - 24}, ${cx + 21} ${cy - 24}, ${cx + 19} ${cy + 1}`}
            fill="none"
            stroke={ink}
            strokeWidth="2.6"
          />
          <rect x={cx - 23} y={cy - 5} width="6" height="13" rx="3" fill="#e5a93c" stroke={ink} strokeWidth="2.2" />
          <rect x={cx + 17} y={cy - 5} width="6" height="13" rx="3" fill="#e5a93c" stroke={ink} strokeWidth="2.2" />
        </g>
      )}

      {/* Expressive Eyebrows */}
      <path d={`M ${cx - 9} ${cy - 3.5} Q ${cx - 6} ${cy - 5.5} ${cx - 3} ${cy - 3.5}`} fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
      <path d={`M ${cx + 3} ${cy - 3.5} Q ${cx + 6} ${cy - 5.5} ${cx + 9} ${cy - 3.5}`} fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />

      {/* Live Plane-Tracking Eyes */}
      <g ref={pupilsRef}>
        <circle cx={cx - 6} cy={cy + 1.2} r="2.2" fill={ink} />
        <circle cx={cx + 6} cy={cy + 1.2} r="2.2" fill={ink} />
        <circle cx={cx - 6.7} cy={cy + 0.4} r="0.7" fill="#ffffff" />
        <circle cx={cx + 5.3} cy={cy + 0.4} r="0.7" fill="#ffffff" />
      </g>

      {/* Warm Smile */}
      <path
        d={`M ${cx - 4.5} ${cy + 7.5} Q ${cx} ${cy + 11.5} ${cx + 4.5} ${cy + 7.5}`}
        fill="none"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Expressive Interactive Flat Editorial Co-Stars (PonPon x Notion-meets-Ghibli).
 * Mounted directly inside signature chapters so they perch on cards, stand on clouds,
 * lean beside metrics, track the 2.5D biplane in real time, and fire prop bursts on click!
 */
export function StoryCostar({ variant, active = true, className = '', style }: CostarProps) {
  const rootRef = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const [burstCount, setBurstCount] = useState(0);

  const { headRef, pupilsRef, waveArmRef, scarfRef } = useCostarMotion(rootRef, hovered, active);

  const handleClick = () => {
    setBurstCount((c) => c + 1);
    if (variant === 'aviator' || variant === 'marshaller') {
      triggerBarrelRoll();
    }
  };

  const labelMap: Record<CostarId, string> = {
    marshaller: 'Signal the runway marshaller',
    strategist: 'Pop strategy chart sparkles',
    celebrant: 'Pop celebration confetti',
    director: 'Snap broadcast camera flash',
    chef: 'Stir steaming Maggi pot',
    'perched-analyst': 'Boost ROI chart',
    aviator: 'Salute the aviator and trigger a barrel roll'
  };

  return (
    <button
      ref={rootRef}
      type="button"
      className={`story-costar ${burstCount > 0 ? 'has-burst' : ''} ${className}`}
      style={style}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleClick}
      aria-label={labelMap[variant]}
    >
      {/* =====================================================================
          1. COVER — RUNWAY MARSHALLER (Standing on cloud bank, glowing wands)
      ====================================================================== */}
      {variant === 'marshaller' && (
        <svg width="150" height="148" viewBox="0 0 150 148" overflow="visible">
          {/* Click Spark Burst */}
          {burstCount > 0 && (
            <g key={burstCount} className="costar-burst">
              <circle cx="32" cy="40" r="5" fill="#f5b83d" stroke="#181413" strokeWidth="1.8" />
              <circle cx="118" cy="36" r="5" fill="#c23932" stroke="#181413" strokeWidth="1.8" />
              <path d="M 74 16 L 77 24 L 85 24 L 79 29 L 81 37 L 74 32 L 67 37 L 69 29 L 63 24 L 71 24 Z" fill="#f5b83d" stroke="#181413" strokeWidth="1.8" />
            </g>
          )}
          {/* Striped Vintage Suitcase beside marshaller */}
          <g transform="translate(102, 98)">
            <path d="M 10 0 L 10 -6 Q 18 -10 26 -6 L 26 0" fill="none" stroke="#181413" strokeWidth="2.4" />
            <rect x="0" y="0" width="36" height="28" rx="6" fill="#d99457" stroke="#181413" strokeWidth="2.4" />
            <rect x="8" y="1" width="5" height="26" fill="#c23932" />
            <rect x="23" y="1" width="5" height="26" fill="#c23932" />
            <rect x="13" y="10" width="10" height="7" rx="2" fill="#fffdf8" stroke="#181413" strokeWidth="1.6" />
          </g>
          {/* Legs & Boots */}
          <path d="M 54 114 L 52 134 M 72 114 L 74 134" stroke="#181413" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="49" cy="136" rx="8" ry="4.5" fill="#231b19" stroke="#181413" strokeWidth="2" />
          <ellipse cx="77" cy="136" rx="8" ry="4.5" fill="#231b19" stroke="#181413" strokeWidth="2" />
          {/* Torso with High-Vis Coral/Gold Vest */}
          <path d="M 45 76 C 45 66, 81 66, 81 76 L 84 116 C 84 120, 42 120, 42 116 Z" fill="#e87a4d" stroke="#181413" strokeWidth="2.4" />
          <rect x="47" y="92" width="32" height="6" fill="#fde9a2" stroke="#181413" strokeWidth="1.8" />
          {/* Fluttering Scarf */}
          <path
            ref={scarfRef}
            style={{ transformOrigin: '52px 72px' }}
            d="M 52 72 Q 30 74 22 64 Q 30 82 48 80 Z"
            fill="#c23932"
            stroke="#181413"
            strokeWidth="2.2"
          />
          {/* Left Arm + Glowing Marshaller Wand */}
          <g style={{ transformOrigin: '46px 80px' }}>
            <path d="M 46 80 L 28 58" stroke="#181413" strokeWidth="5" strokeLinecap="round" />
            <rect x="14" y="34" width="7" height="24" rx="3.5" transform="rotate(-24 18 46)" fill="#f5b83d" stroke="#181413" strokeWidth="2.2" />
          </g>
          {/* Right Animated Waving Arm + Wand */}
          <g ref={waveArmRef} style={{ transformOrigin: '80px 80px' }}>
            <path d="M 80 80 L 98 56" stroke="#181413" strokeWidth="5" strokeLinecap="round" />
            <rect x="97" y="32" width="7" height="24" rx="3.5" transform="rotate(24 100 44)" fill="#f5b83d" stroke="#181413" strokeWidth="2.2" />
          </g>
          <CharacterHead cx={63} cy={51} headRef={headRef} pupilsRef={pupilsRef} hairStyle="short" headphones />
        </svg>
      )}

      {/* =====================================================================
          2. ABOUT — CREATIVE STRATEGIST (Perched beside portrait/pillars with chart pad)
      ====================================================================== */}
      {variant === 'strategist' && (
        <svg width="136" height="136" viewBox="0 0 136 136" overflow="visible">
          {burstCount > 0 && (
            <g key={burstCount} className="costar-burst">
              <rect x="88" y="22" width="7" height="14" rx="2" fill="#c23932" stroke="#181413" strokeWidth="1.8" />
              <rect x="99" y="14" width="7" height="22" rx="2" fill="#e5a93c" stroke="#181413" strokeWidth="1.8" />
              <rect x="110" y="6" width="7" height="30" rx="2" fill="#4aa17d" stroke="#181413" strokeWidth="1.8" />
            </g>
          )}
          {/* Sitting legs dangling cleanly */}
          <path d="M 52 104 L 46 124 M 70 104 L 76 124" stroke="#181413" strokeWidth="5.2" strokeLinecap="round" />
          <ellipse cx="44" cy="126" rx="7" ry="4" fill="#c23932" stroke="#181413" strokeWidth="2" />
          <ellipse cx="78" cy="126" rx="7" ry="4" fill="#c23932" stroke="#181413" strokeWidth="2" />
          {/* Warm Sky Sweater */}
          <path d="M 43 70 C 43 60, 79 60, 79 70 L 82 106 L 40 106 Z" fill="#5d92c9" stroke="#181413" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M 55 64 L 61 72 L 67 64" fill="#fffdf8" stroke="#181413" strokeWidth="2" strokeLinejoin="round" />
          {/* Left arm holding editorial strategy clipboard */}
          <path d="M 44 74 L 30 88" stroke="#181413" strokeWidth="4.8" strokeLinecap="round" />
          <g transform="translate(8, 66) rotate(-10)">
            <rect x="0" y="0" width="28" height="34" rx="4" fill="#fffdf8" stroke="#181413" strokeWidth="2.2" />
            <rect x="8" y="-3" width="12" height="5" rx="2" fill="#e5a93c" stroke="#181413" strokeWidth="1.8" />
            <rect x="5" y="18" width="4" height="10" fill="#c23932" />
            <rect x="12" y="13" width="4" height="15" fill="#e5a93c" />
            <rect x="19" y="8" width="4" height="20" fill="#4aa17d" />
          </g>
          {/* Right waving/pointing stylus arm */}
          <g ref={waveArmRef} style={{ transformOrigin: '78px 74px' }}>
            <path d="M 78 74 L 96 58" stroke="#181413" strokeWidth="4.8" strokeLinecap="round" />
            <line x1="94" y1="60" x2="105" y2="47" stroke="#c23932" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <CharacterHead cx={61} cy={46} headRef={headRef} pupilsRef={pupilsRef} hairStyle="bun" />
        </svg>
      )}

      {/* =====================================================================
          3. AWARDS — TROPHY CELEBRANT (Hoisting gold trophy + confetti burst)
      ====================================================================== */}
      {variant === 'celebrant' && (
        <svg width="140" height="142" viewBox="0 0 140 142" overflow="visible">
          {burstCount > 0 && (
            <g key={burstCount} className="costar-burst">
              <circle cx="28" cy="28" r="4.5" fill="#c23932" stroke="#181413" strokeWidth="1.6" />
              <circle cx="58" cy="12" r="4.5" fill="#e5a93c" stroke="#181413" strokeWidth="1.6" />
              <circle cx="104" cy="18" r="4.5" fill="#4aa17d" stroke="#181413" strokeWidth="1.6" />
              <circle cx="118" cy="42" r="4.5" fill="#5d92c9" stroke="#181413" strokeWidth="1.6" />
              <rect x="82" y="8" width="7" height="7" transform="rotate(24 85 11)" fill="#c23932" stroke="#181413" strokeWidth="1.5" />
            </g>
          )}
          {/* Joyful stance */}
          <path d="M 56 108 L 50 130 M 74 108 L 80 130" stroke="#181413" strokeWidth="5.2" strokeLinecap="round" />
          <ellipse cx="47" cy="132" rx="7.5" ry="4" fill="#231b19" stroke="#181413" strokeWidth="2" />
          <ellipse cx="83" cy="132" rx="7.5" ry="4" fill="#231b19" stroke="#181413" strokeWidth="2" />
          {/* Crimson Celebration Blazer */}
          <path d="M 46 72 C 46 62, 84 62, 84 72 L 86 110 L 44 110 Z" fill="#c23932" stroke="#181413" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M 59 64 L 65 82 L 71 64" fill="#fffdf8" stroke="#181413" strokeWidth="2" />
          {/* Left cheering arm */}
          <path d="M 46 75 L 28 54" stroke="#181413" strokeWidth="5" strokeLinecap="round" />
          {/* Right arm hoisting gleaming gold trophy */}
          <g ref={waveArmRef} style={{ transformOrigin: '84px 75px' }}>
            <path d="M 84 75 L 100 50" stroke="#181413" strokeWidth="5" strokeLinecap="round" />
            <g transform="translate(88, 22)">
              <path d="M 4 2 L 24 2 L 20 18 C 19 23, 9 23, 8 18 Z" fill="#f5b83d" stroke="#181413" strokeWidth="2.2" />
              <path d="M 4 5 C -2 5, -2 14, 6 14 M 24 5 C 30 5, 30 14, 22 14" fill="none" stroke="#181413" strokeWidth="2" />
              <line x1="14" y1="22" x2="14" y2="28" stroke="#181413" strokeWidth="2.6" />
              <rect x="7" y="27" width="14" height="4" rx="1.5" fill="#231b19" />
            </g>
          </g>
          <CharacterHead cx={65} cy={48} headRef={headRef} pupilsRef={pupilsRef} hairStyle="wavy" />
        </svg>
      )}

      {/* =====================================================================
          4. PANTENE — BANGKOK BROADCAST DIRECTOR (Camera on tripod + flash & hearts)
      ====================================================================== */}
      {variant === 'director' && (
        <svg width="168" height="132" viewBox="0 0 168 132" overflow="visible">
          {burstCount > 0 && (
            <g key={burstCount} className="costar-burst">
              <polygon points="24,62 -6,40 -6,84" fill="#fffdf8" opacity="0.85" />
              <path d="M 16 32 C 16 26, 24 26, 24 32 C 24 26, 32 26, 32 32 C 32 39, 24 44, 24 44 C 24 44, 16 39, 16 32 Z" fill="#c23932" stroke="#181413" strokeWidth="1.8" />
              <path d="M 44 18 C 44 14, 50 14, 50 18 C 50 14, 56 14, 56 18 C 56 23, 50 27, 50 27 C 50 27, 44 23, 44 18 Z" fill="#f29b8f" stroke="#181413" strokeWidth="1.6" />
            </g>
          )}
          {/* Broadcast Camera on Tripod */}
          <g transform="translate(26, 54)">
            <line x1="22" y1="30" x2="6" y2="74" stroke="#181413" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="22" y1="30" x2="22" y2="75" stroke="#181413" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="22" y1="30" x2="38" y2="74" stroke="#181413" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="6" y="6" width="32" height="24" rx="5" fill="#242529" stroke="#181413" strokeWidth="2.4" />
            <polygon points="6,12 -6,6 -6,30 6,24" fill="#5d92c9" stroke="#181413" strokeWidth="2.2" />
            <circle cx="14" cy="0" r="6" fill="#242529" stroke="#181413" strokeWidth="2.2" />
            <circle cx="29" cy="0" r="6" fill="#242529" stroke="#181413" strokeWidth="2.2" />
            {/* Pulsing REC dot */}
            <circle cx="31" cy="13" r="3" fill="#e63946" />
          </g>
          {/* Director Standing behind camera */}
          <path d="M 96 102 L 92 124 M 114 102 L 118 124" stroke="#181413" strokeWidth="5.2" strokeLinecap="round" />
          <ellipse cx="89" cy="126" rx="7.5" ry="4" fill="#231b19" stroke="#181413" strokeWidth="2" />
          <ellipse cx="121" cy="126" rx="7.5" ry="4" fill="#231b19" stroke="#181413" strokeWidth="2" />
          <path d="M 86 68 C 86 58, 124 58, 124 68 L 126 104 L 84 104 Z" fill="#e5a93c" stroke="#181413" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Left arm guiding camera */}
          <path d="M 86 74 L 64 74" stroke="#181413" strokeWidth="4.8" strokeLinecap="round" />
          {/* Right waving/directing arm */}
          <g ref={waveArmRef} style={{ transformOrigin: '124px 74px' }}>
            <path d="M 124 74 L 142 54" stroke="#181413" strokeWidth="4.8" strokeLinecap="round" />
          </g>
          <CharacterHead cx={105} cy={44} headRef={headRef} pupilsRef={pupilsRef} hairStyle="cap" />
        </svg>
      )}

      {/* =====================================================================
          5. MAGGI PASKO — CREATOR CHEF (Steaming crimson pot + ring-light)
      ====================================================================== */}
      {variant === 'chef' && (
        <svg width="166" height="134" viewBox="0 0 166 134" overflow="visible">
          {burstCount > 0 && (
            <g key={burstCount} className="costar-burst">
              <path d="M 94 54 Q 88 44 96 36" fill="none" stroke="#c23932" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M 108 50 Q 114 40 106 30" fill="none" stroke="#e5a93c" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M 122 54 Q 128 44 120 36" fill="none" stroke="#c23932" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M 106 16 L 109 22 L 116 22 L 110 26 L 112 33 L 106 29 L 100 33 L 102 26 L 96 22 L 103 22 Z" fill="#f5b83d" stroke="#181413" strokeWidth="1.6" />
            </g>
          )}
          {/* Creator Chef behind kitchen counter */}
          <path d="M 38 68 C 38 58, 76 58, 76 68 L 78 104 L 36 104 Z" fill="#f5c338" stroke="#181413" strokeWidth="2.4" />
          {/* Apron bib */}
          <rect x="46" y="72" width="22" height="30" rx="3" fill="#fffdf8" stroke="#181413" strokeWidth="2" />
          {/* Stirring arm */}
          <g ref={waveArmRef} style={{ transformOrigin: '76px 74px' }}>
            <path d="M 76 74 L 98 84" stroke="#181413" strokeWidth="4.8" strokeLinecap="round" />
            <line x1="94" y1="86" x2="106" y2="66" stroke="#b5743c" strokeWidth="3.4" strokeLinecap="round" />
          </g>
          <CharacterHead cx={57} cy={44} headRef={headRef} pupilsRef={pupilsRef} hairStyle="bob" />

          {/* Crimson Steaming Noche Buena Pot */}
          <g transform="translate(88, 78)">
            <rect x="0" y="4" width="38" height="22" rx="6" fill="#c23932" stroke="#181413" strokeWidth="2.4" />
            <line x1="-5" y1="10" x2="0" y2="10" stroke="#181413" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="38" y1="10" x2="43" y2="10" stroke="#181413" strokeWidth="2.6" strokeLinecap="round" />
            {/* Ambient subtle steam curls */}
            <path d="M 12 -4 Q 9 -10 13 -16" fill="none" stroke="#c23932" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
            <path d="M 24 -6 Q 27 -12 23 -18" fill="none" stroke="#e5a93c" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          </g>

          {/* Creator Ring-Light Stand */}
          <line x1="142" y1="48" x2="142" y2="104" stroke="#181413" strokeWidth="2.8" />
          <circle cx="142" cy="36" r="13" fill="none" stroke="#181413" strokeWidth="5.5" />
          <circle cx="142" cy="36" r="13" fill="none" stroke="#fff6d6" strokeWidth="2.6" />

          {/* Warm Oak Kitchen Counter */}
          <rect x="14" y="102" width="140" height="22" rx="7" fill="#f7e7d4" stroke="#181413" strokeWidth="2.4" />
        </svg>
      )}

      {/* =====================================================================
          6. TOP WINS — PERCHED WAR-ROOM ANALYST (Sitting on top of Card 02!)
      ====================================================================== */}
      {variant === 'perched-analyst' && (
        <svg width="138" height="128" viewBox="0 0 138 128" overflow="visible">
          {burstCount > 0 && (
            <g key={burstCount} className="costar-burst">
              <path d="M 88 46 L 106 24 L 114 30 L 128 10" fill="none" stroke="#c23932" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              <polygon points="130,7 120,10 127,17" fill="#c23932" />
              <circle cx="96" cy="14" r="4" fill="#e5a93c" stroke="#181413" strokeWidth="1.6" />
            </g>
          )}
          {/* Torso sitting perched right on the card's top border */}
          <path d="M 46 66 C 46 56, 82 56, 82 66 L 84 98 L 44 98 Z" fill="#4aa17d" stroke="#181413" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Dangling legs hanging over the card edge! */}
          <path d="M 54 96 L 49 118 M 72 96 L 77 118" stroke="#181413" strokeWidth="5.4" strokeLinecap="round" />
          <ellipse cx="47" cy="120" rx="7.5" ry="4" fill="#231b19" stroke="#181413" strokeWidth="2" />
          <ellipse cx="79" cy="120" rx="7.5" ry="4" fill="#231b19" stroke="#181413" strokeWidth="2" />
          {/* Mini ROI chart card held in left hand */}
          <g transform="translate(10, 62) rotate(-8)">
            <rect x="0" y="0" width="32" height="26" rx="4" fill="#fffdf8" stroke="#181413" strokeWidth="2.2" />
            <path d="M 5 20 L 12 13 L 18 16 L 27 6" fill="none" stroke="#c23932" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path d="M 46 72 L 36 80" stroke="#181413" strokeWidth="4.6" strokeLinecap="round" />
          {/* Right arm pointing up at the biplane in the upper-right sky! */}
          <g ref={waveArmRef} style={{ transformOrigin: '82px 70px' }}>
            <path d="M 82 70 L 102 48" stroke="#181413" strokeWidth="4.8" strokeLinecap="round" />
          </g>
          <CharacterHead cx={64} cy={42} headRef={headRef} pupilsRef={pupilsRef} hairStyle="short" />
        </svg>
      )}

      {/* =====================================================================
          7. CONNECT (FINALE) — GOGGLED AVIATOR (Starry runway wave + barrel roll!)
      ====================================================================== */}
      {variant === 'aviator' && (
        <svg width="144" height="142" viewBox="0 0 144 142" overflow="visible">
          {burstCount > 0 && (
            <g key={burstCount} className="costar-burst">
              <path d="M 30 24 L 33 31 L 40 31 L 34 35 L 36 42 L 30 38 L 24 42 L 26 35 L 20 31 L 27 31 Z" fill="#f5b83d" stroke="#181413" strokeWidth="1.5" />
              <path d="M 110 18 L 113 25 L 120 25 L 114 29 L 116 36 L 110 32 L 104 36 L 106 29 L 100 25 L 107 25 Z" fill="#f29b8f" stroke="#181413" strokeWidth="1.5" />
            </g>
          )}
          {/* Starry Runway Strip */}
          <rect x="16" y="130" width="112" height="8" rx="4" fill="#2c2e35" stroke="#fff6f0" strokeWidth="1.5" opacity="0.8" />
          <line x1="30" y1="134" x2="46" y2="134" stroke="#f5b83d" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="64" y1="134" x2="80" y2="134" stroke="#f5b83d" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="98" y1="134" x2="114" y2="134" stroke="#f5b83d" strokeWidth="2.2" strokeLinecap="round" />

          {/* Legs */}
          <path d="M 62 106 L 58 128 M 80 106 L 84 128" stroke="#fff6f0" strokeWidth="5.2" strokeLinecap="round" />
          <ellipse cx="55" cy="130" rx="7.5" ry="4" fill="#c23932" stroke="#181413" strokeWidth="2" />
          <ellipse cx="87" cy="130" rx="7.5" ry="4" fill="#c23932" stroke="#181413" strokeWidth="2" />

          {/* Vintage Aviator Leather Jacket */}
          <path d="M 52 70 C 52 60, 90 60, 90 70 L 92 108 L 50 108 Z" fill="#b5673b" stroke="#181413" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Shearling collar */}
          <path d="M 58 64 Q 71 74 84 64" fill="none" stroke="#fff6f0" strokeWidth="5.5" strokeLinecap="round" />
          {/* Long Fluttering Crimson Aviator Scarf */}
          <path
            ref={scarfRef}
            style={{ transformOrigin: '58px 70px' }}
            d="M 58 70 Q 32 72 16 60 Q 26 84 54 80 Z"
            fill="#c23932"
            stroke="#181413"
            strokeWidth="2.2"
          />
          {/* Left arm on hip */}
          <path d="M 52 76 L 40 90 L 50 96" fill="none" stroke="#fff6f0" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Right waving goodbye arm */}
          <g ref={waveArmRef} style={{ transformOrigin: '90px 74px' }}>
            <path d="M 90 74 L 110 50" stroke="#fff6f0" strokeWidth="5" strokeLinecap="round" />
            <circle cx="112" cy="48" r="4.5" fill="#fde4cf" stroke="#181413" strokeWidth="2" />
          </g>
          <CharacterHead cx={71} cy={46} headRef={headRef} pupilsRef={pupilsRef} hairStyle="wavy" goggles darkBg />
        </svg>
      )}
    </button>
  );
}
