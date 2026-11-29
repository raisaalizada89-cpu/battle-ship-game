import React from 'react';

export const NavalMascotLogo: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="16" fill="#0EA5E9" />
    <circle cx="48" cy="16" r="7" fill="#FACC15" />
    {/* Sail / Cabin */}
    <path d="M24 14L42 28H24V14Z" fill="#FFFFFF" />
    <path d="M22 18L14 28H22V18Z" fill="#BAE6FD" />
    <rect x="22" y="13" width="2.5" height="17" rx="1.25" fill="#FDE047" />
    {/* Hull */}
    <path d="M10 31H54L47 44H17L10 31Z" fill="#FB923C" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx="24" cy="37" r="2.2" fill="#FEF08A" />
    <circle cx="32" cy="37" r="2.2" fill="#FEF08A" />
    <circle cx="40" cy="37" r="2.2" fill="#FEF08A" />
    {/* Playful waves */}
    <path
      d="M8 49C12 46 16 46 20 49C24 52 28 52 32 49C36 46 40 46 44 49C48 52 52 52 56 49"
      stroke="#E0F2FE"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  </svg>
);

export const ExplosionStarSvg: React.FC<{ sunk?: boolean; className?: string }> = ({
  sunk = false,
  className = 'w-7 h-7 sm:w-8 sm:h-8',
}) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M24 3L29.2 13.8L41 9.5L36.2 21.2L46 26L34.5 30.8L38 42.5L26.5 36.8L21 46L18 34.8L6 37.5L13 27L4 20.5L15.8 17.5L12.5 6L22.2 13.5L24 3Z"
      fill={sunk ? '#FF4D6D' : '#FB7185'}
      stroke="#FFFBEB"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M24 12L27 19L34 17.5L30 24L35 28.5L27.5 29.5L26 36L21.5 30.5L14.5 31.5L18.5 25L14 20.5L21 19.5L24 12Z"
      fill="#FACC15"
    />
    <circle cx="24" cy="24" r="4" fill="#FFFFFF" />
  </svg>
);

export const WaterSplashSvg: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6 sm:w-7 sm:h-7',
}) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="24" cy="34" rx="15" ry="5.5" stroke="#BAE6FD" strokeWidth="2.8" />
    <ellipse cx="24" cy="34" rx="8" ry="2.8" fill="#E0F2FE" fillOpacity="0.65" />
    <path
      d="M24 11C24 11 18 19.5 18 23.5C18 26.8 20.7 29.5 24 29.5C27.3 29.5 30 26.8 30 23.5C30 19.5 24 11 24 11Z"
      fill="#67E8F9"
      stroke="#FFFFFF"
      strokeWidth="2"
    />
    <circle cx="13" cy="20" r="2.6" fill="#BAE6FD" />
    <circle cx="35" cy="19" r="2.6" fill="#BAE6FD" />
  </svg>
);

interface ShipSegmentGraphicProps {
  part: 'single' | 'bow' | 'mid' | 'stern';
  horizontal: boolean;
  teamId: 0 | 1;
  sunk: boolean;
  hit: boolean;
}

export const ShipSegmentGraphic: React.FC<ShipSegmentGraphicProps> = ({
  part,
  horizontal,
  teamId,
  sunk,
  hit,
}) => {
  const hullColor = sunk ? '#E11D48' : teamId === 0 ? '#06B6D4' : '#F59E0B';
  const deckColor = sunk ? '#FB7185' : teamId === 0 ? '#67E8F9' : '#FDE047';
  const trimColor = '#FFFFFF';

  const rotationClass = horizontal ? '' : 'rotate-90';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full p-0.5 ${rotationClass}`}
      aria-hidden="true"
    >
      {part === 'single' && (
        <>
          <path
            d="M5 24C5 14 14 9 25 9H36C40.5 9 43 13 43 18V30C43 35 40.5 39 36 39H25C14 39 5 34 5 24Z"
            fill={hullColor}
            stroke={trimColor}
            strokeWidth="2.5"
          />
          <path
            d="M12 24C12 18 18 14 26 14H35C37.5 14 39 16.5 39 20V28C39 31.5 37.5 34 35 34H26C18 34 12 30 12 24Z"
            fill={deckColor}
            fillOpacity="0.45"
          />
          <circle cx="25" cy="24" r="5" fill="#FFFFFF" fillOpacity="0.92" />
          <circle cx="25" cy="24" r="2.5" fill={hullColor} />
        </>
      )}

      {part === 'bow' && (
        <>
          <path
            d="M4 24C4 14 14 8 28 8H48V40H28C14 40 4 34 4 24Z"
            fill={hullColor}
            stroke={trimColor}
            strokeWidth="2.5"
          />
          <path d="M12 24C12 18 19 14 29 14H46V34H29C19 34 12 30 12 24Z" fill={deckColor} fillOpacity="0.45" />
          <circle cx="24" cy="24" r="4" fill="#FEF08A" stroke={trimColor} strokeWidth="1.5" />
        </>
      )}

      {part === 'mid' && (
        <>
          <rect
            x="0"
            y="8"
            width="48"
            height="32"
            fill={hullColor}
            stroke={trimColor}
            strokeWidth="2.5"
          />
          <rect x="2" y="14" width="44" height="20" rx="3" fill={deckColor} fillOpacity="0.45" />
          <rect x="14" y="16" width="20" height="16" rx="5" fill="#FFFFFF" fillOpacity="0.88" />
          <circle cx="24" cy="24" r="3.5" fill={hullColor} />
        </>
      )}

      {part === 'stern' && (
        <>
          <path
            d="M0 8H36C41.5 8 45 12.5 45 18V30C45 35.5 41.5 40 36 40H0V8Z"
            fill={hullColor}
            stroke={trimColor}
            strokeWidth="2.5"
          />
          <path d="M2 14H34C37.5 14 40 16.5 40 20V28C40 31.5 37.5 34 34 34H2V14Z" fill={deckColor} fillOpacity="0.45" />
          <circle cx="22" cy="24" r="4" fill="#FEF08A" stroke={trimColor} strokeWidth="1.5" />
          {!hit && (
            <path d="M46 19L48 16M46 29L48 32" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" />
          )}
        </>
      )}
    </svg>
  );
};

export const FleetMiniShipSvg: React.FC<{
  length: number;
  teamId: 0 | 1;
  sunk: boolean;
}> = ({ length, teamId, sunk }) => {
  const hull = sunk ? '#FB7185' : teamId === 0 ? '#22D3EE' : '#FBBF24';
  const deck = sunk ? '#FECDD3' : teamId === 0 ? '#CFFAFE' : '#FEF3C7';
  const width = length === 1 ? 26 : length * 14 + 10;

  return (
    <svg
      width={width}
      height={18}
      viewBox={`0 0 ${width} 18`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d={`M2 9C2 4.5 7 2 14 2H${width - 6}C${width - 3} 2 ${width - 2} 4 ${width - 2} 7V11C${width - 2} 14 ${width - 3} 16 ${width - 6} 16H14C7 16 2 13.5 2 9Z`}
        fill={hull}
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
      {Array.from({ length }, (_, idx) => (
        <circle
          key={idx}
          cx={length === 1 ? 14 : 12 + idx * 14}
          cy={9}
          r={2.5}
          fill={deck}
        />
      ))}
    </svg>
  );
};
