import React from "react";

// Shared props for all SVG icons
interface IconProps {
  size?: number;
  className?: string;
}

const s = (size = 48) => ({ width: size, height: size, viewBox: "0 0 48 48", fill: "none", xmlns: "http://www.w3.org/2000/svg" });

// ===== 17. MAI =====
export const NorskFlagg: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    {/* Red background */}
    <rect x="4" y="10" width="40" height="28" rx="2" fill="#BA0C2F" />
    {/* White cross */}
    <rect x="4" y="21" width="40" height="6" fill="#FFFFFF" />
    <rect x="15" y="10" width="6" height="28" fill="#FFFFFF" />
    {/* Blue cross (thinner, inside white) */}
    <rect x="4" y="22.5" width="40" height="3" fill="#00205B" />
    <rect x="16.5" y="10" width="3" height="28" fill="#00205B" />
  </svg>
);

export const Polse: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="30" rx="8" ry="4" fill="#F5DEB3" />
    <rect x="16" y="18" width="16" height="14" rx="8" fill="#F5DEB3" />
    <rect x="18" y="20" width="12" height="10" rx="5" fill="#C0392B" />
    <path d="M20 20 Q24 16 28 20" stroke="#E5C100" strokeWidth="2" fill="none" />
    <path d="M19 22 Q24 18 29 22" stroke="#C0392B" strokeWidth="1" fill="none" opacity="0.5" />
  </svg>
);

export const KroneIs: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <polygon points="20,40 28,40 30,22 18,22" fill="#D4A843" />
    <circle cx="24" cy="18" r="8" fill="#8B4513" />
    <circle cx="24" cy="14" r="6" fill="#F5F5DC" />
    <rect x="21" y="8" width="6" height="4" rx="1" fill="#FFD700" />
  </svg>
);

export const Ballong: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="18" rx="10" ry="14" fill="#E74C3C" />
    <polygon points="22,32 26,32 24,36" fill="#E74C3C" />
    <line x1="24" y1="36" x2="24" y2="46" stroke="#555" strokeWidth="1" />
    <ellipse cx="20" cy="14" rx="3" ry="4" fill="#fff" opacity="0.3" />
  </svg>
);

export const Vimpel: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <line x1="10" y1="4" x2="10" y2="44" stroke="#666" strokeWidth="2" />
    <polygon points="12,6 38,14 12,22" fill="#BA0C2F" />
    <polygon points="14,10 34,14 14,18" fill="#00205B" />
  </svg>
);

export const Slofe: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M24 24 Q14 14 8 20 Q2 26 14 28 Z" fill="#BA0C2F" />
    <path d="M24 24 Q34 14 40 20 Q46 26 34 28 Z" fill="#BA0C2F" />
    <circle cx="24" cy="24" r="3" fill="#00205B" />
    <path d="M22 27 L20 40" stroke="#BA0C2F" strokeWidth="2" />
    <path d="M26 27 L28 40" stroke="#BA0C2F" strokeWidth="2" />
  </svg>
);

// ===== SOMMER =====
export const Sol: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <circle cx="24" cy="24" r="10" fill="#FFD700" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <line key={a} x1="24" y1="24" x2={24 + 16 * Math.cos((a * Math.PI) / 180)} y2={24 + 16 * Math.sin((a * Math.PI) / 180)} stroke="#FFA500" strokeWidth="3" strokeLinecap="round" />
    ))}
  </svg>
);

export const Solbriller: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="16" cy="24" rx="8" ry="7" fill="#1a1a2e" />
    <ellipse cx="32" cy="24" rx="8" ry="7" fill="#1a1a2e" />
    <path d="M24 24 Q24 20 24 24" stroke="#333" strokeWidth="2" />
    <line x1="24" y1="22" x2="24" y2="22" stroke="#333" strokeWidth="3" />
    <path d="M24 21 Q24 19 24 21" stroke="#333" strokeWidth="2" />
    <line x1="8" y1="20" x2="4" y2="16" stroke="#333" strokeWidth="2" />
    <line x1="40" y1="20" x2="44" y2="16" stroke="#333" strokeWidth="2" />
    <ellipse cx="14" cy="22" rx="3" ry="2" fill="#3498DB" opacity="0.3" />
  </svg>
);

export const Vannmelon: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M8 28 A20 20 0 0 1 40 28 Z" fill="#27AE60" />
    <path d="M10 28 A18 18 0 0 1 38 28 Z" fill="#E74C3C" />
    <circle cx="18" cy="24" r="1.5" fill="#2C3E50" />
    <circle cx="24" cy="22" r="1.5" fill="#2C3E50" />
    <circle cx="30" cy="24" r="1.5" fill="#2C3E50" />
    <circle cx="21" cy="26" r="1" fill="#2C3E50" />
    <circle cx="27" cy="26" r="1" fill="#2C3E50" />
  </svg>
);

export const Surfebrett: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="24" rx="6" ry="20" fill="#3498DB" />
    <ellipse cx="24" cy="24" rx="4" ry="16" fill="#E74C3C" />
    <line x1="24" y1="6" x2="24" y2="42" stroke="#F39C12" strokeWidth="1.5" />
  </svg>
);

export const Parasoll: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M8 22 A16 16 0 0 1 40 22" fill="#E74C3C" />
    <path d="M8 22 A16 16 0 0 1 18 8" fill="#FFD700" />
    <path d="M18 8 A16 16 0 0 1 30 8" fill="#E74C3C" />
    <path d="M30 8 A16 16 0 0 1 40 22" fill="#FFD700" />
    <line x1="24" y1="8" x2="24" y2="42" stroke="#8B4513" strokeWidth="2" />
    <path d="M24 42 Q28 42 28 38" stroke="#8B4513" strokeWidth="2" fill="none" />
  </svg>
);

// ===== STRAND =====
export const Palme: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M24 44 Q22 30 24 14" stroke="#8B4513" strokeWidth="3" fill="none" />
    <path d="M24 14 Q14 8 6 12" stroke="#27AE60" strokeWidth="3" fill="none" />
    <path d="M24 14 Q34 8 42 12" stroke="#27AE60" strokeWidth="3" fill="none" />
    <path d="M24 14 Q20 4 12 6" stroke="#2ECC71" strokeWidth="3" fill="none" />
    <path d="M24 14 Q28 4 36 6" stroke="#2ECC71" strokeWidth="3" fill="none" />
    <path d="M24 14 Q24 2 24 2" stroke="#27AE60" strokeWidth="2" fill="none" />
  </svg>
);

export const Sjostjerne: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <polygon points="24,4 28,18 42,18 30,26 34,40 24,32 14,40 18,26 6,18 20,18" fill="#E67E22" />
    <polygon points="24,10 26,18 34,18 28,24 30,34 24,28 18,34 20,24 14,18 22,18" fill="#F39C12" />
  </svg>
);

export const Bolge: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M2 24 Q8 16 14 24 Q20 32 26 24 Q32 16 38 24 Q44 32 48 24" stroke="#3498DB" strokeWidth="3" fill="none" />
    <path d="M2 30 Q8 22 14 30 Q20 38 26 30 Q32 22 38 30 Q44 38 48 30" stroke="#2980B9" strokeWidth="2" fill="none" opacity="0.6" />
  </svg>
);

export const Sandslott: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="12" y="24" width="24" height="16" fill="#DEB887" />
    <rect x="16" y="16" width="6" height="8" fill="#DEB887" />
    <rect x="26" y="16" width="6" height="8" fill="#DEB887" />
    <rect x="20" y="20" width="8" height="4" fill="#DEB887" />
    <path d="M16 16 L19 12 L22 16" fill="#DEB887" />
    <path d="M26 16 L29 12 L32 16" fill="#DEB887" />
    <rect x="22" y="32" width="4" height="8" fill="#C4A065" />
  </svg>
);

export const Musling: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M24 40 Q4 26 12 12 Q18 4 24 8 Q30 4 36 12 Q44 26 24 40Z" fill="#F5DEB3" />
    <path d="M24 40 L24 10" stroke="#DEB887" strokeWidth="1" />
    <path d="M24 40 L16 14" stroke="#DEB887" strokeWidth="1" />
    <path d="M24 40 L32 14" stroke="#DEB887" strokeWidth="1" />
    <path d="M24 40 L12 20" stroke="#DEB887" strokeWidth="1" />
    <path d="M24 40 L36 20" stroke="#DEB887" strokeWidth="1" />
  </svg>
);

// ===== VINTER =====
export const Snofnugg1: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    {[0, 60, 120].map((a) => (
      <React.Fragment key={a}>
        <line x1={24 - 14 * Math.cos((a * Math.PI) / 180)} y1={24 - 14 * Math.sin((a * Math.PI) / 180)} x2={24 + 14 * Math.cos((a * Math.PI) / 180)} y2={24 + 14 * Math.sin((a * Math.PI) / 180)} stroke="#B0E0E6" strokeWidth="2" />
      </React.Fragment>
    ))}
    <circle cx="24" cy="24" r="3" fill="#B0E0E6" />
  </svg>
);

export const Snofnugg2: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    {[0, 45, 90, 135].map((a) => (
      <line key={a} x1={24 - 12 * Math.cos((a * Math.PI) / 180)} y1={24 - 12 * Math.sin((a * Math.PI) / 180)} x2={24 + 12 * Math.cos((a * Math.PI) / 180)} y2={24 + 12 * Math.sin((a * Math.PI) / 180)} stroke="#E0F0FF" strokeWidth="1.5" />
    ))}
    <circle cx="24" cy="24" r="4" fill="none" stroke="#E0F0FF" strokeWidth="1.5" />
  </svg>
);

export const Iskrystall: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <polygon points="24,4 28,20 44,24 28,28 24,44 20,28 4,24 20,20" fill="#ADD8E6" opacity="0.8" />
    <polygon points="24,10 26,20 36,24 26,28 24,38 22,28 12,24 22,20" fill="#E0F7FF" />
  </svg>
);

export const Votter: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M16 14 Q16 8 24 8 Q32 8 32 14 L32 34 Q32 40 24 40 Q16 40 16 34 Z" fill="#E74C3C" />
    <path d="M16 20 Q10 18 8 22 Q6 26 12 26 L16 24" fill="#E74C3C" />
    <rect x="16" y="30" width="16" height="4" rx="1" fill="#C0392B" />
    <rect x="16" y="26" width="16" height="4" rx="1" fill="#fff" opacity="0.3" />
  </svg>
);

// ===== HØST =====
export const Lonneblad: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M24 44 L24 24 M24 24 L14 8 M24 24 L34 8 M24 24 L6 18 M24 24 L42 18 M24 24 L10 30 M24 24 L38 30" stroke="#8B4513" strokeWidth="1.5" fill="none" />
    <path d="M24 6 L20 14 L12 12 L16 20 L6 20 L14 26 L10 32 L20 28 L24 36 L28 28 L38 32 L34 26 L42 20 L32 20 L36 12 L28 14 Z" fill="#E67E22" />
  </svg>
);

export const Eikenott: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="30" rx="8" ry="12" fill="#8B4513" />
    <path d="M14 22 Q24 16 34 22 Q34 28 24 26 Q14 28 14 22Z" fill="#A0522D" />
    <line x1="24" y1="16" x2="24" y2="8" stroke="#556B2F" strokeWidth="2" />
  </svg>
);

export const Sopp: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="20" y="26" width="8" height="14" rx="2" fill="#F5DEB3" />
    <path d="M8 26 Q24 2 40 26 Z" fill="#E74C3C" />
    <circle cx="18" cy="18" r="2.5" fill="#fff" />
    <circle cx="28" cy="14" r="2" fill="#fff" />
    <circle cx="24" cy="22" r="1.5" fill="#fff" />
    <circle cx="34" cy="20" r="2" fill="#fff" />
  </svg>
);

export const Paraply: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M6 24 A18 18 0 0 1 42 24" fill="#9B59B6" />
    <line x1="24" y1="10" x2="24" y2="40" stroke="#555" strokeWidth="2" />
    <path d="M24 40 Q28 42 28 38" stroke="#555" strokeWidth="2" fill="none" />
  </svg>
);

// ===== JUL =====
export const Juletre: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="20" y="38" width="8" height="6" fill="#8B4513" />
    <polygon points="24,4 10,20 38,20" fill="#228B22" />
    <polygon points="24,12 8,28 40,28" fill="#228B22" />
    <polygon points="24,20 6,36 42,36" fill="#228B22" />
    <polygon points="22,2 24,0 26,2 24,6" fill="#FFD700" />
    <circle cx="20" cy="22" r="1.5" fill="#E74C3C" />
    <circle cx="28" cy="26" r="1.5" fill="#FFD700" />
    <circle cx="18" cy="30" r="1.5" fill="#3498DB" />
    <circle cx="30" cy="32" r="1.5" fill="#E74C3C" />
  </svg>
);

export const Nisselue: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M10 36 Q24 4 38 36 Z" fill="#E74C3C" />
    <rect x="8" y="34" width="32" height="6" rx="3" fill="#fff" />
    <circle cx="36" cy="8" r="4" fill="#fff" />
  </svg>
);

export const Stjerne: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <polygon points="24,2 28,18 44,18 32,28 36,44 24,34 12,44 16,28 4,18 20,18" fill="#FFD700" />
    <polygon points="24,8 26,18 36,18 28,24 30,36 24,30 18,36 20,24 12,18 22,18" fill="#FFF176" />
  </svg>
);

export const Gave: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="8" y="18" width="32" height="24" rx="2" fill="#E74C3C" />
    <rect x="8" y="14" width="32" height="6" rx="2" fill="#C0392B" />
    <rect x="22" y="14" width="4" height="28" fill="#FFD700" />
    <rect x="8" y="15" width="32" height="4" fill="none" />
    <path d="M22 14 Q18 6 12 10" stroke="#FFD700" strokeWidth="2" fill="none" />
    <path d="M26 14 Q30 6 36 10" stroke="#FFD700" strokeWidth="2" fill="none" />
  </svg>
);

export const Julekule: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <circle cx="24" cy="28" r="14" fill="#E74C3C" />
    <rect x="21" y="12" width="6" height="4" rx="1" fill="#C0392B" />
    <rect x="22" y="8" width="4" height="4" rx="2" fill="#FFD700" />
    <path d="M14 22 Q24 30 34 22" stroke="#fff" strokeWidth="1" fill="none" opacity="0.3" />
    <ellipse cx="20" cy="22" rx="3" ry="4" fill="#fff" opacity="0.2" />
  </svg>
);

// ===== HALLOWEEN =====
export const Gresskar: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="28" rx="16" ry="14" fill="#E67E22" />
    <ellipse cx="24" cy="28" rx="8" ry="14" fill="#F39C12" opacity="0.5" />
    <rect x="22" y="8" width="4" height="8" rx="2" fill="#27AE60" />
    <path d="M16 24 L20 22 L18 28Z" fill="#2C3E50" />
    <path d="M32 24 L28 22 L30 28Z" fill="#2C3E50" />
    <path d="M18 32 Q24 38 30 32 Q27 34 24 34 Q21 34 18 32Z" fill="#2C3E50" />
  </svg>
);

export const Spokelse: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M14 44 L14 20 Q14 6 24 6 Q34 6 34 20 L34 44 L30 38 L26 44 L22 38 L18 44 L14 38 Z" fill="#ECF0F1" />
    <circle cx="20" cy="20" r="3" fill="#2C3E50" />
    <circle cx="28" cy="20" r="3" fill="#2C3E50" />
    <ellipse cx="24" cy="28" rx="3" ry="4" fill="#2C3E50" />
  </svg>
);

export const Flaggermus: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="24" rx="4" ry="5" fill="#2C3E50" />
    <path d="M20 24 Q10 12 4 20 Q8 18 12 22 Q14 16 20 20" fill="#2C3E50" />
    <path d="M28 24 Q38 12 44 20 Q40 18 36 22 Q34 16 28 20" fill="#2C3E50" />
    <circle cx="22" cy="22" r="1.5" fill="#E74C3C" />
    <circle cx="26" cy="22" r="1.5" fill="#E74C3C" />
    <polygon points="22,20 24,16 26,20" fill="#2C3E50" />
  </svg>
);

export const Spindelvev: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <line key={a} x1="24" y1="24" x2={24 + 20 * Math.cos((a * Math.PI) / 180)} y2={24 + 20 * Math.sin((a * Math.PI) / 180)} stroke="#95A5A6" strokeWidth="0.8" />
    ))}
    {[8, 14, 20].map((r) => (
      <circle key={r} cx="24" cy="24" r={r} fill="none" stroke="#95A5A6" strokeWidth="0.6" />
    ))}
  </svg>
);

// ===== VÅR =====
export const Kirsebærblomst: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx={24 + 8 * Math.cos((a * Math.PI) / 180)} cy={24 + 8 * Math.sin((a * Math.PI) / 180)} rx="5" ry="7" fill="#FFB6C1" transform={`rotate(${a} ${24 + 8 * Math.cos((a * Math.PI) / 180)} ${24 + 8 * Math.sin((a * Math.PI) / 180)})`} />
    ))}
    <circle cx="24" cy="24" r="4" fill="#FF69B4" />
  </svg>
);

export const Tulipan: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <line x1="24" y1="24" x2="24" y2="44" stroke="#27AE60" strokeWidth="2.5" />
    <path d="M24 44 Q16 38 14 36" stroke="#27AE60" strokeWidth="2" fill="none" />
    <path d="M16 12 Q24 2 32 12 Q32 24 24 26 Q16 24 16 12Z" fill="#E74C3C" />
    <path d="M20 14 Q24 6 28 14 Q28 22 24 24 Q20 22 20 14Z" fill="#C0392B" opacity="0.5" />
  </svg>
);

export const Sommerfugl: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="24" rx="2" ry="10" fill="#2C3E50" />
    <ellipse cx="16" cy="18" rx="8" ry="10" fill="#9B59B6" opacity="0.8" />
    <ellipse cx="32" cy="18" rx="8" ry="10" fill="#9B59B6" opacity="0.8" />
    <ellipse cx="16" cy="30" rx="6" ry="7" fill="#8E44AD" opacity="0.7" />
    <ellipse cx="32" cy="30" rx="6" ry="7" fill="#8E44AD" opacity="0.7" />
    <circle cx="14" cy="16" r="2" fill="#F1C40F" />
    <circle cx="34" cy="16" r="2" fill="#F1C40F" />
    <path d="M22 14 Q24 6 26 14" stroke="#2C3E50" strokeWidth="1" fill="none" />
  </svg>
);

export const Marihone: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="28" rx="12" ry="14" fill="#E74C3C" />
    <line x1="24" y1="14" x2="24" y2="42" stroke="#2C3E50" strokeWidth="1.5" />
    <circle cx="24" cy="16" r="6" fill="#2C3E50" />
    <circle cx="18" cy="24" r="2.5" fill="#2C3E50" />
    <circle cx="30" cy="24" r="2.5" fill="#2C3E50" />
    <circle cx="20" cy="32" r="2" fill="#2C3E50" />
    <circle cx="28" cy="32" r="2" fill="#2C3E50" />
    <circle cx="22" cy="14" r="1" fill="#fff" />
    <circle cx="26" cy="14" r="1" fill="#fff" />
  </svg>
);

// ===== DISCO =====
export const Diskokule: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <line x1="24" y1="0" x2="24" y2="10" stroke="#888" strokeWidth="1" />
    <circle cx="24" cy="24" r="14" fill="#C0C0C0" />
    {[0, 1, 2, 3, 4].map((row) =>
      [0, 1, 2, 3, 4, 5].map((col) => (
        <rect key={`${row}-${col}`} x={12 + col * 4.5} y={12 + row * 5} width="3.5" height="4" rx="0.5" fill={["#E0E0E0", "#B0B0B0", "#D4D4D4", "#A0A0A0"][(row + col) % 4]} opacity="0.7" />
      ))
    )}
    <circle cx="24" cy="24" r="14" fill="none" stroke="#999" strokeWidth="1" />
  </svg>
);

export const Musikknoter: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="14" cy="36" rx="5" ry="4" fill="#9B59B6" />
    <line x1="19" y1="36" x2="19" y2="10" stroke="#9B59B6" strokeWidth="2" />
    <ellipse cx="34" cy="32" rx="5" ry="4" fill="#E91E63" />
    <line x1="39" y1="32" x2="39" y2="8" stroke="#E91E63" strokeWidth="2" />
    <line x1="19" y1="10" x2="39" y2="8" stroke="#F39C12" strokeWidth="3" />
  </svg>
);

// ===== OKTOBERFEST =====
export const Olkrus: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="10" y="12" width="22" height="28" rx="3" fill="#F39C12" />
    <rect x="10" y="12" width="22" height="8" rx="3" fill="#FDEBD0" />
    <path d="M32 18 Q40 18 40 26 Q40 34 32 34" stroke="#8B4513" strokeWidth="3" fill="none" />
    <rect x="12" y="20" width="4" height="18" rx="1" fill="#E67E22" opacity="0.3" />
    <rect x="20" y="20" width="4" height="18" rx="1" fill="#E67E22" opacity="0.3" />
    <ellipse cx="18" cy="10" rx="6" ry="3" fill="#fff" opacity="0.6" />
  </svg>
);

export const Pretzel: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M24 40 Q8 32 8 20 Q8 8 18 8 Q24 8 24 16 Q24 8 30 8 Q40 8 40 20 Q40 32 24 40Z" fill="none" stroke="#D4A843" strokeWidth="4" strokeLinecap="round" />
    <circle cx="14" cy="14" r="1.5" fill="#fff" />
    <circle cx="34" cy="14" r="1.5" fill="#fff" />
    <circle cx="24" cy="36" r="1.5" fill="#fff" />
  </svg>
);

export const Akkordeon: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="6" y="10" width="12" height="28" rx="2" fill="#E74C3C" />
    <rect x="30" y="10" width="12" height="28" rx="2" fill="#E74C3C" />
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M18 ${12 + i * 5.5} L30 ${12 + i * 5.5}`} stroke="#F5DEB3" strokeWidth="4" />
    ))}
    <circle cx="10" cy="20" r="1.5" fill="#fff" />
    <circle cx="10" cy="26" r="1.5" fill="#fff" />
    <circle cx="10" cy="32" r="1.5" fill="#fff" />
  </svg>
);

// ===== AFTERSKI =====
export const Fjell: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <polygon points="4,40 20,10 36,40" fill="#607D8B" />
    <polygon points="20,10 24,18 16,18" fill="#fff" />
    <polygon points="18,40 34,14 48,40" fill="#78909C" />
    <polygon points="34,14 37,20 31,20" fill="#fff" />
  </svg>
);

export const Ski: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="16" y="4" width="3" height="38" rx="1.5" fill="#3498DB" />
    <rect x="29" y="4" width="3" height="38" rx="1.5" fill="#3498DB" />
    <path d="M16 42 Q14 44 12 42" stroke="#3498DB" strokeWidth="2" fill="none" />
    <path d="M29 42 Q27 44 25 42" stroke="#3498DB" strokeWidth="2" fill="none" />
    <line x1="10" y1="20" x2="22" y2="16" stroke="#8B4513" strokeWidth="1.5" />
    <line x1="26" y1="20" x2="38" y2="16" stroke="#8B4513" strokeWidth="1.5" />
    <circle cx="10" cy="20" r="2" fill="#8B4513" />
    <circle cx="38" cy="16" r="2" fill="#8B4513" />
  </svg>
);

export const KakaoKopp: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="10" y="16" width="22" height="22" rx="3" fill="#8B4513" />
    <path d="M32 22 Q38 22 38 28 Q38 34 32 34" stroke="#A0522D" strokeWidth="3" fill="none" />
    <ellipse cx="21" cy="16" rx="11" ry="3" fill="#6B3A1F" />
    <path d="M16 12 Q18 6 20 12" stroke="#ddd" strokeWidth="1.5" fill="none" opacity="0.6" />
    <path d="M21 10 Q23 4 25 10" stroke="#ddd" strokeWidth="1.5" fill="none" opacity="0.6" />
    <path d="M26 12 Q28 6 30 12" stroke="#ddd" strokeWidth="1.5" fill="none" opacity="0.6" />
    <circle cx="16" cy="22" r="2" fill="#fff" opacity="0.6" />
    <circle cx="21" cy="20" r="2.5" fill="#fff" opacity="0.6" />
    <circle cx="26" cy="22" r="2" fill="#fff" opacity="0.6" />
  </svg>
);

// ===== RUSSETID =====
export const Russelue: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M8 30 Q24 20 40 30" fill="#E74C3C" />
    <rect x="8" y="30" width="32" height="4" rx="1" fill="#C0392B" />
    <rect x="6" y="34" width="36" height="2" rx="1" fill="#2C3E50" />
    <line x1="36" y1="28" x2="42" y2="20" stroke="#FFD700" strokeWidth="1.5" />
    <circle cx="42" cy="18" r="3" fill="#FFD700" />
  </svg>
);

export const RusseBuss: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="4" y="18" width="40" height="16" rx="3" fill="#E74C3C" />
    <rect x="6" y="14" width="28" height="6" rx="2" fill="#C0392B" />
    <rect x="8" y="16" width="6" height="5" rx="1" fill="#AED6F1" />
    <rect x="16" y="16" width="6" height="5" rx="1" fill="#AED6F1" />
    <rect x="24" y="16" width="6" height="5" rx="1" fill="#AED6F1" />
    <circle cx="14" cy="36" r="4" fill="#2C3E50" />
    <circle cx="34" cy="36" r="4" fill="#2C3E50" />
    <circle cx="14" cy="36" r="2" fill="#888" />
    <circle cx="34" cy="36" r="2" fill="#888" />
  </svg>
);

export const RusseKnute: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <circle cx="24" cy="24" r="8" fill="none" stroke="#E74C3C" strokeWidth="3" />
    <path d="M18 18 Q24 12 30 18" stroke="#E74C3C" strokeWidth="3" fill="none" />
    <path d="M18 30 Q24 36 30 30" stroke="#E74C3C" strokeWidth="3" fill="none" />
    <line x1="24" y1="32" x2="24" y2="44" stroke="#FFD700" strokeWidth="2" />
  </svg>
);

// ===== NYTTÅRSAFTEN =====
export const Rakett: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <polygon points="24,2 18,18 30,18" fill="#E74C3C" />
    <rect x="18" y="18" width="12" height="18" rx="2" fill="#3498DB" />
    <polygon points="14,36 18,28 18,36" fill="#E67E22" />
    <polygon points="34,36 30,28 30,36" fill="#E67E22" />
    <polygon points="20,36 24,46 28,36" fill="#F39C12" />
    <polygon points="22,36 24,42 26,36" fill="#FFD700" />
    <circle cx="24" cy="24" r="3" fill="#ECF0F1" />
  </svg>
);

export const Fyrverkeri: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <circle cx="24" cy="24" r="3" fill="#FFD700" />
    {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
      <line key={a} x1={24 + 5 * Math.cos((a * Math.PI) / 180)} y1={24 + 5 * Math.sin((a * Math.PI) / 180)} x2={24 + 18 * Math.cos((a * Math.PI) / 180)} y2={24 + 18 * Math.sin((a * Math.PI) / 180)} stroke={["#E74C3C", "#F39C12", "#2ECC71", "#3498DB", "#9B59B6", "#E91E63"][a / 60 | 0]} strokeWidth="2" strokeLinecap="round" />
    ))}
  </svg>
);

export const Champagne: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M20 18 L18 4 L30 4 L28 18" fill="#F5F5DC" />
    <rect x="18" y="18" width="12" height="2" rx="1" fill="#C0C0C0" />
    <path d="M22 20 L21 34 Q21 36 24 36 Q27 36 27 34 L26 20" fill="#F5F5DC" />
    <ellipse cx="24" cy="38" rx="6" ry="2" fill="#C0C0C0" />
    <line x1="24" y1="36" x2="24" y2="38" stroke="#C0C0C0" strokeWidth="2" />
    <circle cx="22" cy="8" r="1" fill="#FFD700" opacity="0.5" />
    <circle cx="26" cy="12" r="1" fill="#FFD700" opacity="0.5" />
    <circle cx="24" cy="6" r="0.8" fill="#FFD700" opacity="0.5" />
  </svg>
);

export const Klokke: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <circle cx="24" cy="24" r="16" fill="#ECF0F1" stroke="#BDC3C7" strokeWidth="2" />
    <circle cx="24" cy="24" r="14" fill="#fff" />
    <line x1="24" y1="24" x2="24" y2="14" stroke="#2C3E50" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="24" y1="24" x2="32" y2="24" stroke="#2C3E50" strokeWidth="2" strokeLinecap="round" />
    <circle cx="24" cy="24" r="2" fill="#E74C3C" />
    {[12, 3, 6, 9].map((h, i) => {
      const a = (i * 90 - 90) * Math.PI / 180;
      return <text key={h} x={24 + 10 * Math.cos(a)} y={24 + 10 * Math.sin(a) + 2} textAnchor="middle" fontSize="5" fill="#2C3E50" fontWeight="bold">{h}</text>;
    })}
  </svg>
);

// ===== PIRAT =====
export const Piratflagg: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <line x1="8" y1="4" x2="8" y2="44" stroke="#8B4513" strokeWidth="2" />
    <rect x="10" y="6" width="32" height="22" rx="1" fill="#2C3E50" />
    <circle cx="26" cy="14" r="5" fill="#ECF0F1" />
    <circle cx="24" cy="13" r="1.5" fill="#2C3E50" />
    <circle cx="28" cy="13" r="1.5" fill="#2C3E50" />
    <path d="M18 24 L22 20 L26 24 L30 20 L34 24" stroke="#ECF0F1" strokeWidth="1.5" fill="none" />
  </svg>
);

export const Anker: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <circle cx="24" cy="10" r="4" fill="none" stroke="#607D8B" strokeWidth="2.5" />
    <line x1="24" y1="14" x2="24" y2="40" stroke="#607D8B" strokeWidth="2.5" />
    <path d="M12 34 Q24 46 36 34" stroke="#607D8B" strokeWidth="2.5" fill="none" />
    <line x1="16" y1="22" x2="32" y2="22" stroke="#607D8B" strokeWidth="2.5" />
  </svg>
);

export const Skattekiste: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="8" y="22" width="32" height="18" rx="2" fill="#8B4513" />
    <path d="M8 22 Q24 12 40 22" fill="#A0522D" />
    <rect x="20" y="24" width="8" height="6" rx="1" fill="#FFD700" />
    <circle cx="24" cy="28" r="2" fill="#F39C12" />
    <circle cx="14" cy="18" r="2" fill="#FFD700" />
    <circle cx="24" cy="16" r="2" fill="#FFD700" />
    <circle cx="34" cy="18" r="2" fill="#FFD700" />
  </svg>
);

export const Papegøye: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="24" rx="8" ry="12" fill="#2ECC71" />
    <circle cx="24" cy="14" r="7" fill="#E74C3C" />
    <circle cx="22" cy="12" r="2" fill="#fff" />
    <circle cx="22" cy="12" r="1" fill="#2C3E50" />
    <polygon points="18,14 12,16 18,18" fill="#F39C12" />
    <path d="M20 36 L18 44" stroke="#F39C12" strokeWidth="1.5" />
    <path d="M28 36 L30 44" stroke="#F39C12" strokeWidth="1.5" />
    <path d="M30 18 Q36 14 34 22" stroke="#2ECC71" strokeWidth="2" fill="none" />
  </svg>
);

// ===== PRIDE =====
export const Regnbue: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    {["#E74C3C", "#E67E22", "#F1C40F", "#2ECC71", "#3498DB", "#9B59B6"].map((c, i) => (
      <path key={i} d={`M${4 + i * 2} 40 A${20 - i * 2} ${20 - i * 2} 0 0 1 ${44 - i * 2} 40`} fill="none" stroke={c} strokeWidth="2.5" />
    ))}
  </svg>
);

export const PrideHjerte: React.FC<IconProps> = ({ size = 48, className }) => {
  const colors = ["#E74C3C", "#E67E22", "#F1C40F", "#2ECC71", "#3498DB", "#9B59B6"];
  const color = colors[Math.floor(Math.random() * colors.length)];
  return (
    <svg {...s(size)} className={className}>
      <path d="M24 42 Q4 28 4 16 Q4 6 14 6 Q24 6 24 16 Q24 6 34 6 Q44 6 44 16 Q44 28 24 42Z" fill={color} />
    </svg>
  );
};

export const PrideFlagg: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <line x1="8" y1="4" x2="8" y2="44" stroke="#666" strokeWidth="2" />
    {["#E74C3C", "#E67E22", "#F1C40F", "#2ECC71", "#3498DB", "#9B59B6"].map((c, i) => (
      <rect key={i} x="10" y={8 + i * 5} width="30" height="5" fill={c} />
    ))}
  </svg>
);

// ===== FESTIVAL =====
export const Gitar: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="22" y="4" width="4" height="24" rx="1" fill="#8B4513" />
    <ellipse cx="24" cy="34" rx="10" ry="8" fill="#D4A843" />
    <ellipse cx="24" cy="34" rx="8" ry="6" fill="#C4974E" />
    <circle cx="24" cy="34" r="3" fill="#2C3E50" />
    <rect x="23" y="4" width="2" height="3" fill="#C0C0C0" />
    <line x1="22" y1="6" x2="22" y2="28" stroke="#999" strokeWidth="0.5" />
    <line x1="24" y1="6" x2="24" y2="28" stroke="#999" strokeWidth="0.5" />
    <line x1="26" y1="6" x2="26" y2="28" stroke="#999" strokeWidth="0.5" />
  </svg>
);

export const Mikrofon: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <circle cx="24" cy="14" r="8" fill="#607D8B" />
    <rect x="22" y="22" width="4" height="14" fill="#455A64" />
    <ellipse cx="24" cy="38" rx="8" ry="3" fill="#455A64" />
    {[0, 1, 2, 3].map((i) => (
      <line key={i} x1="18" y1={8 + i * 4} x2="30" y2={8 + i * 4} stroke="#78909C" strokeWidth="0.8" />
    ))}
  </svg>
);

export const Hoyttaler: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="8" y="8" width="32" height="32" rx="4" fill="#2C3E50" />
    <circle cx="24" cy="24" r="10" fill="#34495E" />
    <circle cx="24" cy="24" r="6" fill="#2C3E50" />
    <circle cx="24" cy="24" r="2" fill="#455A64" />
    <circle cx="24" cy="12" r="3" fill="#34495E" />
  </svg>
);

// ===== FANTASY =====
export const Trollmannshatt: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <polygon points="24,2 12,36 36,36" fill="#5B2C6F" />
    <ellipse cx="24" cy="36" rx="16" ry="4" fill="#4A235A" />
    <path d="M28 8 Q34 12 30 18" stroke="#FFD700" strokeWidth="1.5" fill="none" />
    <circle cx="20" cy="24" r="2" fill="#FFD700" opacity="0.6" />
    <circle cx="26" cy="18" r="1.5" fill="#FFD700" opacity="0.4" />
    <circle cx="22" cy="30" r="1" fill="#FFD700" opacity="0.5" />
  </svg>
);

export const Sverd: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="22" y="4" width="4" height="28" rx="1" fill="#BDC3C7" />
    <polygon points="22,4 24,0 26,4" fill="#BDC3C7" />
    <rect x="16" y="32" width="16" height="3" rx="1" fill="#8B4513" />
    <rect x="21" y="35" width="6" height="8" rx="1" fill="#8B4513" />
    <circle cx="24" cy="39" r="1" fill="#FFD700" />
  </svg>
);

export const Drage: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <ellipse cx="24" cy="28" rx="12" ry="10" fill="#27AE60" />
    <ellipse cx="24" cy="18" rx="8" ry="7" fill="#2ECC71" />
    <circle cx="20" cy="16" r="2" fill="#F1C40F" />
    <circle cx="28" cy="16" r="2" fill="#F1C40F" />
    <circle cx="20" cy="16" r="1" fill="#2C3E50" />
    <circle cx="28" cy="16" r="1" fill="#2C3E50" />
    <path d="M16 18 Q12 10 18 12" stroke="#27AE60" strokeWidth="2" fill="#2ECC71" />
    <path d="M32 18 Q36 10 30 12" stroke="#27AE60" strokeWidth="2" fill="#2ECC71" />
    <path d="M12 28 Q4 24 6 32 Q2 28 8 34" stroke="#27AE60" strokeWidth="2" fill="none" />
    <path d="M36 28 Q44 24 42 32 Q46 28 40 34" stroke="#27AE60" strokeWidth="2" fill="none" />
    <polygon points="22,24 24,20 26,24" fill="#E74C3C" opacity="0.7" />
  </svg>
);

export const Slott: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="12" y="20" width="24" height="22" fill="#95A5A6" />
    <rect x="8" y="14" width="8" height="28" fill="#7F8C8D" />
    <rect x="32" y="14" width="8" height="28" fill="#7F8C8D" />
    <path d="M8 14 L9 10 L11 14 L13 10 L15 14 L16 10" stroke="#7F8C8D" strokeWidth="1" fill="none" />
    <path d="M32 14 L33 10 L35 14 L37 10 L39 14 L40 10" stroke="#7F8C8D" strokeWidth="1" fill="none" />
    <rect x="20" y="30" width="8" height="12" rx="4" fill="#5D4E37" />
    <rect x="18" y="18" width="4" height="5" rx="1" fill="#AED6F1" />
    <rect x="26" y="18" width="4" height="5" rx="1" fill="#AED6F1" />
    <polygon points="24,6 20,14 28,14" fill="#E74C3C" />
  </svg>
);

// ===== FOTBALL-VM =====
export const Fotball: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <circle cx="24" cy="24" r="16" fill="#fff" stroke="#222" strokeWidth="1.5" />
    <path d="M24 8 L20 14 L28 14 Z" fill="#222" />
    <path d="M10 20 L14 14 L14 22 Z" fill="#222" />
    <path d="M38 20 L34 14 L34 22 Z" fill="#222" />
    <path d="M16 36 L20 30 L14 28 Z" fill="#222" />
    <path d="M32 36 L28 30 L34 28 Z" fill="#222" />
    <polygon points="20,14 28,14 32,22 28,30 20,30 16,22" fill="#222" opacity="0.15" />
  </svg>
);

export const Pokal: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="18" y="36" width="12" height="4" rx="1" fill="#B8860B" />
    <rect x="20" y="32" width="8" height="5" fill="#D4A017" />
    <path d="M14 10 H34 V14 Q34 28 24 30 Q14 28 14 14 Z" fill="#D4A017" />
    <path d="M14 12 Q8 14 10 22 Q12 26 14 24" fill="#D4A017" />
    <path d="M34 12 Q40 14 38 22 Q36 26 34 24" fill="#D4A017" />
    <ellipse cx="24" cy="14" rx="6" ry="2" fill="#FFD700" opacity="0.4" />
  </svg>
);

export const Fotballmal: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <rect x="8" y="12" width="32" height="24" rx="1" fill="none" stroke="#ccc" strokeWidth="2" />
    <line x1="8" y1="18" x2="40" y2="18" stroke="#ddd" strokeWidth="0.5" />
    <line x1="8" y1="24" x2="40" y2="24" stroke="#ddd" strokeWidth="0.5" />
    <line x1="8" y1="30" x2="40" y2="30" stroke="#ddd" strokeWidth="0.5" />
    <line x1="16" y1="12" x2="16" y2="36" stroke="#ddd" strokeWidth="0.5" />
    <line x1="24" y1="12" x2="24" y2="36" stroke="#ddd" strokeWidth="0.5" />
    <line x1="32" y1="12" x2="32" y2="36" stroke="#ddd" strokeWidth="0.5" />
    <rect x="6" y="10" width="2" height="28" fill="#888" />
    <rect x="40" y="10" width="2" height="28" fill="#888" />
    <rect x="6" y="10" width="36" height="2" fill="#888" />
  </svg>
);

export const Vuvuzela: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M10 22 Q10 18 14 18 L30 14 Q36 12 38 16 L38 32 Q36 36 30 34 L14 30 Q10 30 10 26 Z" fill="#D4A017" />
    <ellipse cx="38" cy="24" rx="4" ry="10" fill="#B8860B" />
    <rect x="14" y="20" width="3" height="8" rx="1" fill="#B8860B" opacity="0.3" />
  </svg>
);

export const Fotballsko: React.FC<IconProps> = ({ size = 48 }) => (
  <svg {...s(size)}>
    <path d="M10 28 Q8 22 14 20 L32 18 Q40 16 42 22 L42 28 Q42 34 36 34 L14 34 Q8 34 10 28 Z" fill="#1a1a1a" />
    <rect x="12" y="26" width="4" height="6" rx="1" fill="#fff" opacity="0.6" />
    <rect x="18" y="25" width="4" height="6" rx="1" fill="#fff" opacity="0.6" />
    <rect x="24" y="24" width="4" height="6" rx="1" fill="#fff" opacity="0.6" />
    <path d="M36 20 Q42 18 44 24" stroke="#333" strokeWidth="1" fill="none" />
  </svg>
);

// ===== Theme image collections =====
export const themeImageMap: Record<string, React.FC<IconProps>[]> = {
  "17mai": [NorskFlagg, Polse, KroneIs, Ballong, Vimpel, Slofe],
  sommer: [Sol, Solbriller, Vannmelon, Surfebrett, Parasoll],
  strand: [Palme, Sjostjerne, Bolge, Sandslott, Musling],
  vinter: [Snofnugg1, Snofnugg2, Iskrystall, Votter, Snofnugg1, Snofnugg2],
  host: [Lonneblad, Eikenott, Sopp, Paraply, Lonneblad],
  jul: [Juletre, Nisselue, Stjerne, Gave, Julekule],
  halloween: [Gresskar, Spokelse, Flaggermus, Spindelvev],
  var: [Kirsebærblomst, Tulipan, Sommerfugl, Marihone],
  disco: [Diskokule, Musikknoter, Diskokule, Musikknoter],
  oktoberfest: [Olkrus, Pretzel, Akkordeon, Olkrus, Pretzel],
  afterski: [Fjell, Ski, KakaoKopp, Fjell, Ski],
  russetid: [Russelue, RusseBuss, RusseKnute, Russelue],
  nyttarsaften: [Rakett, Fyrverkeri, Champagne, Klokke, Fyrverkeri],
  pirat: [Piratflagg, Anker, Skattekiste, Papegøye],
  pride: [Regnbue, PrideHjerte, PrideFlagg, Regnbue, PrideHjerte],
  festival: [Gitar, Mikrofon, Hoyttaler, Gitar, Mikrofon],
  fantasy: [Trollmannshatt, Sverd, Drage, Slott],
  fotballvm: [Fotball, Pokal, Fotballmal, Vuvuzela, Fotballsko],
};
