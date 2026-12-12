export type ShieldTone = 'hero' | 'even' | 'low' | 'high' | 'skull';

interface LevelShieldBadgeProps {
  level: number;
  tone?: ShieldTone;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const TONE_PALETTE: Record<
  ShieldTone,
  { rim: string; rimHi: string; fill: string; text: string }
> = {
  hero: {
    rim: '#e0ab3e',
    rimHi: '#ffe38a',
    fill: '#3c2514',
    text: '#fff6d6',
  },
  even: {
    rim: '#d6a03b',
    rimHi: '#f8d778',
    fill: '#352214',
    text: '#f5ebd6',
  },
  low: {
    rim: '#828d9e',
    rimHi: '#c4cede',
    fill: '#20242c',
    text: '#d6dde8',
  },
  high: {
    rim: '#e25343',
    rimHi: '#ff9688',
    fill: '#451212',
    text: '#ffe8e4',
  },
  skull: {
    rim: '#ff4838',
    rimHi: '#f2c14e',
    fill: '#2e080c',
    text: '#ff7062',
  },
};

const SIZE_PX: Record<'sm' | 'md' | 'lg', number> = {
  sm: 24,
  md: 30,
  lg: 38,
};

export function LevelShieldBadge({
  level,
  tone = 'hero',
  size = 'md',
  label,
}: LevelShieldBadgeProps) {
  const pal = TONE_PALETTE[tone];
  const px = SIZE_PX[size];

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 select-none"
      style={{ width: px, height: Math.round(px * (16 / 15)) }}
      title={label || `Level ${level}`}
      aria-label={label || `Level ${level}`}
    >
      <svg
        viewBox="0 0 15 16"
        width={px}
        height={Math.round(px * (16 / 15))}
        shapeRendering="crispEdges"
        className="block w-full h-full pixelated"
        aria-hidden="true"
      >
        {/* Outer dark pixel outline */}
        <path
          fill="#0d0a0c"
          d="M2,0 H13 V1 H14 V2 H15 V9 H14 V11 H13 V12 H12 V13 H11 V14 H9 V15 H8 V16 H7 V15 H6 V14 H4 V13 H3 V12 H2 V11 H1 V9 H0 V2 H1 V1 H2 Z"
        />
        {/* Metallic / threat rim */}
        <path
          fill={pal.rim}
          d="M2,1 H13 V2 H14 V9 H13 V11 H12 V12 H11 V13 H9 V14 H8 V15 H7 V14 H6 V13 H4 V12 H3 V11 H2 V9 H1 V2 H2 Z"
        />
        {/* Top bevel highlight */}
        <rect x="2" y="1" width="11" height="1" fill={pal.rimHi} />
        <rect x="1" y="2" width="1" height="4" fill={pal.rimHi} />
        {/* Recessed dark interior crest */}
        <path
          fill={pal.fill}
          d="M3,3 H12 V9 H11 V11 H10 V12 H8 V13 H7 V12 H5 V11 H4 V9 H3 Z"
        />
        {tone === 'skull' && (
          <g>
            {/* Pixel skull centered inside deadly crest */}
            <rect x="5" y="4" width="5" height="4" fill={pal.text} />
            <rect x="4" y="5" width="7" height="2" fill={pal.text} />
            <rect x="5" y="5" width="1" height="1" fill="#0d0a0c" />
            <rect x="9" y="5" width="1" height="1" fill="#0d0a0c" />
            <rect x="6" y="8" width="3" height="2" fill={pal.text} />
            <rect x="7" y="9" width="1" height="1" fill="#0d0a0c" />
          </g>
        )}
      </svg>
      {tone !== 'skull' && (
        <span
          className="absolute inset-0 flex items-center justify-center font-pixel leading-none pointer-events-none"
          style={{
            color: pal.text,
            fontSize: size === 'lg' ? '10px' : size === 'md' ? '8px' : '7px',
            paddingBottom: '2px',
            textShadow: '0 1px 0 #0d0a0c',
          }}
        >
          {level}
        </span>
      )}
    </div>
  );
}
