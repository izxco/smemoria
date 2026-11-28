import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Wordmark ufficiale Smemoria (docs/branding.md):
 * - Rigorosamente SENZA puntino
 * - DM Sans Bold (700)
 * - "ia" finale in corsivo (italic)
 * - Nessun altro logo differente va usato.
 */
interface WordmarkProps {
  variant?: 'blue' | 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTricolor?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-3xl',
  xl: 'text-4xl',
};

export const SmemoriaWordmark: React.FC<WordmarkProps> = ({
  variant = 'blue',
  size = 'md',
  showTricolor = false,
  className,
}) => {
  const colorClass =
    variant === 'white' || variant === 'dark'
      ? 'text-white'
      : 'text-[#006dff]';

  return (
    <span className={cn('inline-flex flex-col items-start select-none', className)}>
      <span
        className={cn(
          'font-bold leading-none tracking-[-0.045em]',
          sizeMap[size],
          colorClass
        )}
        style={{ fontFamily: '"DM Sans", sans-serif' }}
      >
        <span>Smemor</span>
        <span className="italic font-bold">ia</span>
      </span>
      {showTricolor && (
        <span className="mt-1.5 flex h-1 w-full overflow-hidden rounded-full">
          <span className="flex-1 bg-[#fdbd21]" />
          <span className="flex-1 bg-[#006dff]" />
          <span className="flex-1 bg-[#ee4239]" />
        </span>
      )}
    </span>
  );
};

/**
 * Pittogramma ufficiale: Lampadina con la "S" dentro
 * (fedele a branding/utile/loghi/sistema-loghi-icone.png e copy-01..06).
 */
interface BulbIconProps {
  className?: string;
  color?: string;
  boxed?: boolean;
}

export const SmemoriaBulbIcon: React.FC<BulbIconProps> = ({
  className = 'w-8 h-8',
  color = '#006dff',
  boxed = false,
}) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Smemoria icona lampadina"
  >
    {boxed && (
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        rx="22"
        stroke={color}
        strokeWidth="4.5"
        fill="none"
      />
    )}
    {/* Raggi */}
    <g stroke={color} strokeWidth="5" strokeLinecap="round">
      <line x1="50" y1="10" x2="50" y2="17" />
      <line x1="25" y1="20" x2="30" y2="25" />
      <line x1="75" y1="20" x2="70" y2="25" />
      <line x1="15" y1="45" x2="22" y2="45" />
      <line x1="85" y1="45" x2="78" y2="45" />
    </g>
    {/* Bulbo */}
    <path
      d="M50 24C36.8 24 27 33.8 27 46.5C27 54.8 31.8 61.5 37 66.2C38.8 67.8 39.7 69.8 40 72H60C60.3 69.8 61.2 67.8 63 66.2C68.2 61.5 73 54.8 73 46.5C73 33.8 63.2 24 50 24Z"
      stroke={color}
      strokeWidth="5.2"
      strokeLinejoin="round"
    />
    {/* Base filettata */}
    <path d="M40.5 79H59.5" stroke={color} strokeWidth="5" strokeLinecap="round" />
    <path d="M43.5 86H56.5" stroke={color} strokeWidth="5" strokeLinecap="round" />
    {/* Lettera S centrale */}
    <text
      x="50"
      y="56"
      textAnchor="middle"
      fill={color}
      fontFamily="'Archivo Black', 'DM Sans', sans-serif"
      fontWeight="900"
      fontSize="28"
    >
      S
    </text>
  </svg>
);

/**
 * I 3 simboli geometrici ufficiali (branding/utile/identita/simboli-geometrici.png):
 * - yellow (#fdbd21): stella morbida 10 punte
 * - blue (#006dff): stella media 12 punte
 * - red (#ee4239): starburst acuto 12 punte
 */
function buildStarPoints(
  spikes: number,
  outerRadius: number,
  innerRadius: number,
  cx = 50,
  cy = 50
): string {
  const pts: string[] = [];
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

const YELLOW_POINTS = buildStarPoints(10, 46, 39);
const BLUE_POINTS = buildStarPoints(12, 47, 34);
const RED_POINTS = buildStarPoints(12, 48, 22);

export const BrandBurst: React.FC<{
  variant: 'yellow' | 'blue' | 'red';
  className?: string;
}> = ({ variant, className = 'w-5 h-5' }) => {
  const config = {
    yellow: { fill: '#fdbd21', points: YELLOW_POINTS },
    blue: { fill: '#006dff', points: BLUE_POINTS },
    red: { fill: '#ee4239', points: RED_POINTS },
  }[variant];

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon points={config.points} fill={config.fill} />
    </svg>
  );
};

export const BrandBurstTrio: React.FC<{ className?: string; iconClassName?: string }> = ({
  className,
  iconClassName = 'w-4 h-4',
}) => (
  <span className={cn('inline-flex items-center gap-0.5', className)}>
    <BrandBurst variant="yellow" className={iconClassName} />
    <BrandBurst variant="blue" className={iconClassName} />
    <BrandBurst variant="red" className={iconClassName} />
  </span>
);

/**
 * Barra tricolore ufficiale (#fdbd21 | #006dff | #ee4239)
 */
export const TricolorBar: React.FC<{ className?: string }> = ({ className = 'h-1.5' }) => (
  <div className={cn('flex w-full shrink-0', className)} aria-hidden="true">
    <div className="flex-1 bg-[#fdbd21]" />
    <div className="flex-1 bg-[#006dff]" />
    <div className="flex-1 bg-[#ee4239]" />
  </div>
);
