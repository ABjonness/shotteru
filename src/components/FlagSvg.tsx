import React from "react";

interface FlagSvgProps {
  teamId: string;
  className?: string;
  size?: number;
}

const FlagSvg: React.FC<FlagSvgProps> = ({ teamId, className, size = 80 }) => {
  const w = size;
  const h = Math.round(size * 0.67);

  const flags: Record<string, React.ReactNode> = {
    norge: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="80" fill="#BA0C2F" />
        <rect x="0" y="32" width="120" height="16" fill="#FFFFFF" />
        <rect x="36" y="0" width="16" height="80" fill="#FFFFFF" />
        <rect x="0" y="34" width="120" height="12" fill="#00205B" />
        <rect x="38" y="0" width="12" height="80" fill="#00205B" />
      </svg>
    ),
    brasil: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="80" fill="#009739" />
        <polygon points="60,8 112,40 60,72 8,40" fill="#FEDD00" />
        <circle cx="60" cy="40" r="16" fill="#002776" />
        <path d="M44,40 Q60,30 76,40" stroke="#FFFFFF" strokeWidth="2" fill="none" />
      </svg>
    ),
    argentina: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="27" fill="#75AADB" />
        <rect y="27" width="120" height="26" fill="#FFFFFF" />
        <rect y="53" width="120" height="27" fill="#75AADB" />
        <circle cx="60" cy="40" r="8" fill="#F6B40E" />
        {/* Sun rays */}
        {Array.from({ length: 16 }).map((_, i) => {
          const angle = (i * 360) / 16;
          const rad = (angle * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={60 + Math.cos(rad) * 9}
              y1={40 + Math.sin(rad) * 9}
              x2={60 + Math.cos(rad) * 14}
              y2={40 + Math.sin(rad) * 14}
              stroke="#F6B40E"
              strokeWidth={i % 2 === 0 ? "1.5" : "1"}
            />
          );
        })}
      </svg>
    ),
    tyskland: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="27" fill="#000000" />
        <rect y="27" width="120" height="26" fill="#DD0000" />
        <rect y="53" width="120" height="27" fill="#FFCC00" />
      </svg>
    ),
    frankrike: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="40" height="80" fill="#002395" />
        <rect x="40" width="40" height="80" fill="#FFFFFF" />
        <rect x="80" width="40" height="80" fill="#ED2939" />
      </svg>
    ),
    spania: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="20" fill="#AA151B" />
        <rect y="20" width="120" height="40" fill="#F1BF00" />
        <rect y="60" width="120" height="20" fill="#AA151B" />
        <rect x="24" y="28" width="12" height="24" rx="2" fill="#AA151B" stroke="#F1BF00" strokeWidth="1" />
        <circle cx="30" cy="32" r="4" fill="#AA151B" stroke="#F1BF00" strokeWidth="1" />
      </svg>
    ),
    england: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="80" fill="#FFFFFF" />
        <rect x="0" y="34" width="120" height="12" fill="#CF081F" />
        <rect x="54" y="0" width="12" height="80" fill="#CF081F" />
      </svg>
    ),
    italia: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="40" height="80" fill="#009246" />
        <rect x="40" width="40" height="80" fill="#FFFFFF" />
        <rect x="80" width="40" height="80" fill="#CE2B37" />
      </svg>
    ),
    portugal: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="48" height="80" fill="#006600" />
        <rect x="48" width="72" height="80" fill="#FF0000" />
        <circle cx="48" cy="40" r="12" fill="#FFD700" />
        <circle cx="48" cy="40" r="9" fill="#006600" />
        <circle cx="48" cy="40" r="6" fill="#FF0000" />
      </svg>
    ),
    nederland: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="27" fill="#AE1C28" />
        <rect y="27" width="120" height="26" fill="#FFFFFF" />
        <rect y="53" width="120" height="27" fill="#21468B" />
      </svg>
    ),
    mexico: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="40" height="80" fill="#006847" />
        <rect x="40" width="40" height="80" fill="#FFFFFF" />
        <rect x="80" width="40" height="80" fill="#CE1126" />
        <circle cx="60" cy="40" r="8" fill="#006847" />
        <path d="M56,40 L60,34 L64,40 L60,46 Z" fill="#8B4513" />
      </svg>
    ),
    japan: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="80" fill="#FFFFFF" />
        <circle cx="60" cy="40" r="18" fill="#BC002D" />
      </svg>
    ),
    sorkorea: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="80" fill="#FFFFFF" />
        <circle cx="60" cy="40" r="16" fill="#CD2E3A" />
        <path d="M60,24 A16,16 0 0,1 60,40 A8,8 0 0,0 60,56 A16,16 0 0,1 60,24" fill="#003478" />
        {/* Trigrams simplified */}
        <g stroke="#000" strokeWidth="2.5">
          <line x1="28" y1="18" x2="40" y2="26" />
          <line x1="26" y1="22" x2="38" y2="30" />
          <line x1="80" y1="26" x2="92" y2="18" />
          <line x1="82" y1="30" x2="94" y2="22" />
          <line x1="28" y1="62" x2="40" y2="54" />
          <line x1="26" y1="58" x2="38" y2="50" />
          <line x1="80" y1="54" x2="92" y2="62" />
          <line x1="82" y1="50" x2="94" y2="58" />
        </g>
      </svg>
    ),
    usa: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        {/* Stripes */}
        {Array.from({ length: 13 }).map((_, i) => (
          <rect key={i} y={i * 6.15} width="120" height="6.15" fill={i % 2 === 0 ? "#BF0A30" : "#FFFFFF"} />
        ))}
        {/* Canton */}
        <rect width="48" height="43" fill="#002868" />
        {/* Stars simplified */}
        {[
          [8, 7], [18, 7], [28, 7], [38, 7],
          [13, 14], [23, 14], [33, 14], [43, 14],
          [8, 21], [18, 21], [28, 21], [38, 21],
          [13, 28], [23, 28], [33, 28], [43, 28],
          [8, 35], [18, 35], [28, 35], [38, 35],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2" fill="#FFFFFF" />
        ))}
      </svg>
    ),
    kroatia: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="27" fill="#FF0000" />
        <rect y="27" width="120" height="26" fill="#FFFFFF" />
        <rect y="53" width="120" height="27" fill="#171796" />
        {/* Checkerboard shield */}
        {Array.from({ length: 5 }).map((_, row) =>
          Array.from({ length: 5 }).map((_, col) => (
            <rect
              key={`${row}-${col}`}
              x={48 + col * 5}
              y={20 + row * 5}
              width="5"
              height="5"
              fill={(row + col) % 2 === 0 ? "#FF0000" : "#FFFFFF"}
            />
          ))
        )}
      </svg>
    ),
    marokko: (
      <svg viewBox="0 0 120 80" width={w} height={h} className={className}>
        <rect width="120" height="80" fill="#C1272D" />
        {/* Pentagram star */}
        <polygon
          points="60,20 65,35 82,35 68,44 74,60 60,50 46,60 52,44 38,35 55,35"
          fill="none"
          stroke="#006233"
          strokeWidth="3"
        />
      </svg>
    ),
  };

  return <>{flags[teamId] || null}</>;
};

export default FlagSvg;
