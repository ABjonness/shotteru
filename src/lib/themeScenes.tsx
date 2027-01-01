/* eslint-disable react-refresh/only-export-components -- tegninger, ikke komponenter med tilstand */
import type { FC, ReactNode } from "react";
import * as I from "./themeImages";

/**
 * Et tegnet landskap til hvert tema, på 1600 x 900. Himmelen er gjennomsiktig, så fargene til temaet
 * (og laget i fotballtemaet) skinner gjennom. Det viktigste ligger mellom x = 420 og 1180, for mobilen
 * viser bare midten. Hjulet dekker omtrent y = 420 til 690 når det er ett hjul.
 */
export const SCENE = { width: 1600, height: 900 };

type Icon = FC<{ size?: number }>;
interface Placed {
  i: Icon;
  x: number;
  y: number;
  s: number;
  r?: number;
}

/** Tegning med midten i (x, y). */
const At = ({ i: Drawing, x, y, s, r = 0 }: Placed) => (
  <g transform={`translate(${x - s / 2} ${y - s / 2}) rotate(${r} ${s / 2} ${s / 2})`}>
    <Drawing size={s} />
  </g>
);
/** Tegning som står på bakken i (x, y). */
const On = ({ y, s, ...rest }: Placed) => <At {...rest} s={s} y={y - s * 0.44} />;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Ser tilfeldig ut, men gir det samme hver gang. Fra 0 til 1. */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Myke bakker fra kant til kant, fylt ned til bunnen. */
const Hills = ({ y, h, n, fill, shift = 0 }: { y: number; h: number; n: number; fill: string; shift?: number }) => {
  const w = SCENE.width / n;
  const d = range(n + 1).map((i) => `q${w / 2} ${i % 2 ? h : -h} ${w} 0`).join(" ");
  return <path d={`M${-shift * w} ${y} ${d} V900 H${-shift * w} Z`} fill={fill} />;
};

const Waves = ({ y, fill, size = 80 }: { y: number; fill: string; size?: number }) => (
  <path d={`M-${size} ${y} ${range(Math.ceil(1760 / size)).map(() => `q${size / 2} ${size / 3} ${size} 0`).join(" ")} V900 H-${size} Z`} fill={fill} />
);

const Cloud = ({ x, y, s = 1, fill = "#fff", o = 0.85 }: { x: number; y: number; s?: number; fill?: string; o?: number }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M-90 30 a34 34 0 0 1 8 -67 a52 52 0 0 1 98 -14 a40 40 0 0 1 62 26 a28 28 0 0 1 8 55 Z"
    fill={fill}
    opacity={o}
  />
);

const Mountain = ({ x, y, w, h, fill, snow = "#fff" }: { x: number; y: number; w: number; h: number; fill: string; snow?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-w / 2} 0 L0 ${-h} L${w / 2} 0 Z`} fill={fill} />
    <path d={`M0 ${-h} L${w / 2} 0 H${w * 0.12} Z`} fill="#000" opacity="0.12" />
    <path
      d={`M0 ${-h} L${w * 0.15} ${-h * 0.7} L${w * 0.07} ${-h * 0.75} L${w * 0.01} ${-h * 0.63} L${-w * 0.06} ${-h * 0.74} L${-w * 0.15} ${-h * 0.7} Z`}
      fill={snow}
    />
  </g>
);

const Spruce = ({ x, y, h, fill = "#14532D", snow }: { x: number; y: number; h: number; fill?: string; snow?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${h / 100})`}>
    <rect x="-5" y="-14" width="10" height="16" fill="#5B3A1E" />
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(0 ${-12 - k * 24}) scale(${1 - k * 0.2})`}>
        <path d="M-36 0 L0 -50 L36 0 Z" fill={fill} />
        {snow && <path d="M0 -50 L18 -25 L8 -29 L0 -20 L-8 -29 L-18 -25 Z" fill="#fff" />}
      </g>
    ))}
  </g>
);

const LeafTree = ({ x, y, h, fill, light }: { x: number; y: number; h: number; fill: string; light: string }) => (
  <g transform={`translate(${x} ${y}) scale(${h / 100})`}>
    <path d="M-5 0 L-3 -50 L3 -50 L5 0 Z M0 -30 L20 -52 L23 -49 L2 -22 Z" fill="#6B4226" />
    <g fill={fill}>
      <circle cx="0" cy="-74" r="26" />
      <circle cx="-22" cy="-58" r="19" />
      <circle cx="23" cy="-58" r="20" />
    </g>
    <g fill={light}>
      <circle cx="-7" cy="-82" r="13" />
      <circle cx="-25" cy="-63" r="8" />
      <circle cx="20" cy="-65" r="10" />
    </g>
  </g>
);

const Palm = ({ x, y, h, flip = 1 }: { x: number; y: number; h: number; flip?: 1 | -1 }) => (
  <g transform={`translate(${x} ${y}) scale(${(h / 100) * flip} ${h / 100})`}>
    <path d="M-5 0 Q-4 -45 12 -82 L17 -80 Q5 -45 5 0 Z" fill="#8A5A2B" />
    {[-165, -130, -90, -48, -12, 22].map((a) => (
      <path key={a} transform={`translate(14 -82) rotate(${a})`} d="M0 0 Q22 -16 48 6 Q24 2 0 5 Z" fill={a % 4 ? "#15803D" : "#22A04B"} />
    ))}
    <circle cx="11" cy="-78" r="4" fill="#5B3A1E" />
    <circle cx="18" cy="-77" r="4" fill="#6B4226" />
  </g>
);

const Cabin = ({ x, y, s, wall = "#7C2D12", roof = "#fff", light = "#FDE68A" }: { x: number; y: number; s: number; wall?: string; roof?: string; light?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="26" y="-112" width="16" height="36" fill="#57534E" />
    <rect x="-60" y="-58" width="120" height="58" fill={wall} />
    <path d="M-60 -44 H60 M-60 -30 H60 M-60 -16 H60" stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
    <path d="M-78 -52 L0 -110 L78 -52 Z" fill={roof} />
    <path d="M-50 -54 L0 -91 L50 -54 Z" fill={wall} />
    <rect x="-44" y="-44" width="26" height="24" fill={light} />
    <rect x="20" y="-44" width="26" height="24" fill={light} />
    <path d="M-31 -44 V-20 M33 -44 V-20" stroke={wall} strokeWidth="3" />
    <rect x="-10" y="-38" width="22" height="38" fill="#3B1D0E" />
  </g>
);

const Stars = ({ n = 45, fill = "#fff", to = 480 }: { n?: number; fill?: string; to?: number }) => (
  <g fill={fill}>
    {range(n).map((i) => (
      <circle key={i} cx={noise(i) * 1600} cy={noise(i + 300) * to} r={1.5 + noise(i + 600) * 3} opacity={0.4 + noise(i + 900) * 0.6} />
    ))}
  </g>
);

/** Snor med vimpler. */
const Bunting = ({ y, colors, n = 20, drop = 50 }: { y: number; colors: string[]; n?: number; drop?: number }) => (
  <g>
    <path d={`M0 ${y} Q400 ${y + drop * 2} 800 ${y} T1600 ${y}`} fill="none" />
    {[0, 800].map((left) => (
      <g key={left} transform={`translate(${left} ${y})`}>
        <path d={`M0 0 Q400 ${drop * 2} 800 0`} fill="none" stroke="#fff" strokeWidth="4" opacity="0.8" />
        {range(n / 2).map((i) => {
          const t = (i + 0.5) / (n / 2);
          return <path key={i} transform={`translate(${t * 800} ${4 * drop * t * (1 - t)})`} d="M-24 0 H24 L0 52 Z" fill={colors[i % colors.length]} />;
        })}
      </g>
    ))}
  </g>
);

const SKIN = ["#F2C9A1", "#D9A06B", "#8D5A36", "#F6D7B8", "#B97A4B"];
/** Folk sett bakfra. Med skin = null blir de en silhuett. */
const Crowd = ({ y, s = 1, colors, silhouette, arms, n = 24 }: { y: number; s?: number; colors: string[]; silhouette?: boolean; arms?: boolean; n?: number }) => (
  <g>
    {range(n).map((i) => {
      const color = colors[i % colors.length];
      const up = arms && noise(i + 40) > 0.45;
      return (
        <g key={i} transform={`translate(${((i + 0.2 + noise(i + 70) * 0.6) / n) * 1600} ${y + noise(i) * 26}) scale(${s})`}>
          {up && <path d="M-26 32 L-34 -34 M26 32 L36 -30" stroke={color} strokeWidth="11" strokeLinecap="round" />}
          <path d="M-34 130 V52 Q-34 22 0 22 Q34 22 34 52 V130 Z" fill={color} />
          <circle r="21" fill={silhouette ? color : SKIN[i % SKIN.length]} />
          {!silhouette && <path d="M-21 0 a21 21 0 0 1 42 0 Q0 -12 -21 0" fill={["#3B2314", "#D9A441", "#1F1410", "#8A4B22"][i % 4]} />}
        </g>
      );
    })}
  </g>
);

const Beams = ({ y = 0, colors, o = 0.28 }: { y?: number; colors: string[]; o?: number }) => (
  <g opacity={o}>
    {colors.map((c, i) => {
      const x = ((i + 0.5) / colors.length) * 1600;
      const lean = (noise(i + 5) - 0.5) * 700;
      return <path key={i} d={`M${x - 8} ${y} H${x + 8} L${x + lean + 130} 900 H${x + lean - 130} Z`} fill={c} />;
    })}
  </g>
);

/** Byen mot himmelen, med lys i vinduene. */
const City = ({ y, fill, light, o = 1 }: { y: number; fill: string; light: string; o?: number }) => (
  <g opacity={o}>
    {range(17).map((i) => {
      const h = 90 + noise(i + 21) * 190;
      return (
        <g key={i} transform={`translate(${i * 98 - 30} ${y - h})`}>
          <rect width="92" height={h + 300} fill={fill} />
          {range(6).map((k) => noise(i * 7 + k) > 0.35 && (
            <rect key={k} x={14 + (k % 3) * 25} y={18 + Math.floor(k / 3) * 34} width="14" height="18" fill={light} />
          ))}
        </g>
      );
    })}
  </g>
);

const Burst = ({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) => (
  <g transform={`translate(${x} ${y})`} stroke={fill} strokeWidth={r / 18} strokeLinecap="round" fill={fill}>
    {range(14).map((i) => (
      <g key={i} transform={`rotate(${(i * 360) / 14})`}>
        <path d={`M0 ${-r * 0.3} V${-r * 0.82}`} />
        <circle cy={-r} r={r / 26} />
      </g>
    ))}
  </g>
);

const Confetti = ({ colors, n = 60, to = 900 }: { colors: string[]; n?: number; to?: number }) => (
  <g>
    {range(n).map((i) => (
      <rect
        key={i}
        width="16"
        height="9"
        rx="2"
        fill={colors[i % colors.length]}
        transform={`translate(${noise(i + 11) * 1600} ${noise(i + 222) * to}) rotate(${noise(i + 33) * 180})`}
      />
    ))}
  </g>
);

const Flag = ({ x, y, h, r = 0 }: { x: number; y: number; h: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${h / 100})`}>
    <rect x="-2" y="-100" width="4" height="100" fill="#F1F5F9" />
    <circle cy="-101" r="4" fill="#FACC15" />
    <g transform="translate(2 -96)">
      <path d="M0 0 H62 V44 H0 Z" fill="#BA0C2F" />
      <path d="M0 17 H62 V28 H0 Z M17 0 H28 V44 H17 Z" fill="#fff" />
      <path d="M0 20 H62 V25 H0 Z M20 0 H25 V44 H20 Z" fill="#00205B" />
    </g>
  </g>
);

const Rainbow = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g fill="none" strokeWidth={r * 0.07}>
    {["#E11D48", "#F97316", "#FACC15", "#22C55E", "#2563EB", "#7C3AED"].map((c, i) => {
      const k = r * (1 - i * 0.07);
      return <path key={c} d={`M${x - k} ${y} A${k} ${k} 0 0 1 ${x + k} ${y}`} stroke={c} />;
    })}
  </g>
);

const Crystal = ({ x, y, h, fill }: { x: number; y: number; h: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) scale(${h / 100})`}>
    <path d="M-20 0 L-24 -66 L0 -100 L24 -66 L20 0 Z" fill={fill} />
    <path d="M0 0 L2 -60 L0 -100 L24 -66 L20 0 Z" fill="#000" opacity="0.2" />
    <path d="M-24 -66 L2 -60 L24 -66 L0 -100 Z" fill="#fff" opacity="0.35" />
  </g>
);

const Moon = ({ x, y, r, fill = "#FEF3C7" }: { x: number; y: number; r: number; fill?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.35} fill={fill} opacity="0.14" />
    <circle r={r} fill={fill} />
    <g fill="#000" opacity="0.08">
      <circle cx={-r * 0.35} cy={-r * 0.2} r={r * 0.2} />
      <circle cx={r * 0.3} cy={r * 0.3} r={r * 0.26} />
      <circle cx={r * 0.25} cy={-r * 0.45} r={r * 0.13} />
    </g>
  </g>
);

const Sun = ({ x, y, r, fill = "#FDE047" }: { x: number; y: number; r: number; fill?: string }) => (
  <g transform={`translate(${x} ${y})`} fill={fill}>
    {range(12).map((i) => <path key={i} transform={`rotate(${i * 30})`} d={`M${-r * 0.16} ${-r * 1.2} L0 ${-r * 1.75} L${r * 0.16} ${-r * 1.2} Z`} />)}
    <circle r={r} />
    <circle r={r * 0.8} fill="#fff" opacity="0.25" />
  </g>
);

const Flower = ({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 V-46 M0 -14 Q14 -18 18 -30" stroke="#15803D" strokeWidth="5" fill="none" />
    {range(8).map((i) => <ellipse key={i} transform={`translate(0 -56) rotate(${i * 45})`} cy="-15" rx="7" ry="12" fill={fill} />)}
    <circle cy="-56" r="10" fill="#78350F" />
  </g>
);

const FLAG_COLORS = ["#BA0C2F", "#fff", "#1D4ED8"];
const PRIDE = ["#E11D48", "#F97316", "#FACC15", "#22C55E", "#2563EB", "#7C3AED"];

export const themeScenes: Record<string, ReactNode> = {
  "17mai": (
    <>
      <Cloud x={260} y={330} s={1.1} o={0.3} />
      <Cloud x={760} y={310} o={0.3} />
      <Cloud x={1330} y={350} s={1.2} o={0.3} />
      <At i={I.Ballong} x={520} y={330} s={130} />
      <At i={I.Ballong} x={610} y={375} s={110} r={8} />
      <At i={I.Ballong} x={1060} y={335} s={130} r={-6} />
      <At i={I.Ballong} x={170} y={350} s={120} />
      <Hills y={690} h={70} n={3} fill="#3F7D4E" />
      <g transform="translate(800 740)">
        <rect x="-230" y="-130" width="460" height="130" fill="#F3E3C3" />
        <path d="M-90 -130 L0 -180 L90 -130 Z" fill="#E6D0A5" />
        <rect x="-240" y="-138" width="480" height="12" fill="#FFF7E6" />
        {range(11).map((i) => <rect key={i} x={-212 + i * 39} y="-104" width="18" height="34" fill="#6B7FA3" />)}
        {range(6).map((i) => <rect key={i} x={-82 + i * 31} y="-126" width="9" height="126" fill="#FFF7E6" />)}
      </g>
      {[90, 250, 420, 1180, 1340, 1500].map((x, i) => <LeafTree key={x} x={x} y={750} h={170 + (i % 2) * 30} fill="#4F9D55" light="#86C76B" />)}
      <Hills y={760} h={24} n={4} fill="#2F6B3F" />
      {range(13).map((i) => <Flag key={i} x={50 + i * 125} y={860} h={130 + (i % 3) * 16} r={(i % 3) * 7 - 7} />)}
      <Crowd y={815} s={0.85} colors={["#BA0C2F", "#1E3A8A", "#F8FAFC", "#7F1D1D", "#334155"]} n={26} />
    </>
  ),
  sommer: (
    <>
      <Sun x={800} y={330} r={95} />
      <Cloud x={480} y={330} s={1.1} />
      <Cloud x={1120} y={370} />
      <Cloud x={160} y={360} s={1.2} />
      <Cloud x={1440} y={320} s={1.1} />
      <rect y="610" width="1600" height="300" fill="#0E8FB8" />
      <Waves y={650} fill="#22A7C9" />
      <path d="M560 660 h110 l-18 30 h-76 Z" fill="#fff" />
      <path d="M612 655 V560 L672 645 Z M604 655 V580 L566 645 Z" fill="#F97316" />
      <Hills y={730} h={36} n={3} fill="#65A30D" />
      <Hills y={785} h={26} n={4} fill="#4D7C0F" shift={0.4} />
      <On i={I.Parasoll} x={970} y={850} s={230} />
      <On i={I.Vannmelon} x={840} y={880} s={170} />
      <On i={I.Surfebrett} x={1130} y={850} s={200} r={12} />
      <On i={I.KroneIs} x={720} y={850} s={130} r={-10} />
      {[40, 130, 230, 330, 430, 530, 620, 1240, 1340, 1440, 1550].map((x, i) => (
        <Flower key={x} x={x} y={890 - (i % 3) * 14} s={1.5 + (i % 2) * 0.4} fill={["#FACC15", "#FB923C", "#FDE047"][i % 3]} />
      ))}
    </>
  ),
  strand: (
    <>
      <Sun x={620} y={340} r={75} fill="#FDE68A" />
      <Cloud x={960} y={330} s={1.1} />
      <Cloud x={200} y={330} s={1.2} />
      <Cloud x={1350} y={360} />
      <rect y="580" width="1600" height="320" fill="#0284C7" />
      <Waves y={620} fill="#0EA5E9" />
      <Waves y={680} fill="#38BDF8" size={110} />
      <path d="M840 660 h120 l-20 32 h-82 Z" fill="#9A3412" />
      <path d="M896 655 V540 L968 640 Z M888 655 V565 L842 640 Z" fill="#fff" />
      <Waves y={725} fill="#E0F2FE" size={160} />
      <Hills y={760} h={26} n={2} fill="#EBCB8B" />
      <Hills y={815} h={18} n={3} fill="#DDB56C" />
      <Palm x={490} y={830} h={480} />
      <Palm x={110} y={850} h={520} />
      <Palm x={1120} y={830} h={470} flip={-1} />
      <Palm x={1490} y={850} h={520} flip={-1} />
      <On i={I.Sandslott} x={800} y={868} s={170} />
      <On i={I.Sjostjerne} x={640} y={870} s={90} r={14} />
      <On i={I.Musling} x={960} y={870} s={90} r={-12} />
      <On i={I.Surfebrett} x={300} y={870} s={210} r={10} />
      <On i={I.Parasoll} x={1290} y={860} s={220} />
    </>
  ),
  vinter: (
    <>
      <Stars />
      <Moon x={980} y={330} r={62} fill="#F8FAFC" />
      <Mountain x={250} y={720} w={700} h={440} fill="#6B8DB5" />
      <Mountain x={700} y={720} w={640} h={420} fill="#547AA5" />
      <Mountain x={1380} y={720} w={760} h={430} fill="#6B8DB5" />
      <Mountain x={1040} y={720} w={520} h={270} fill="#46698F" />
      <Hills y={725} h={40} n={3} fill="#DCEAF7" />
      {[40, 130, 360, 455, 1080, 1180, 1390, 1500].map((x, i) => <Spruce key={x} x={x} y={790} h={150 + (i % 3) * 35} fill="#1F5A4A" snow />)}
      <Cabin x={620} y={800} s={1.25} />
      <Hills y={815} h={24} n={4} fill="#fff" />
      <g transform="translate(900 850)">
        <circle cy="-30" r="52" fill="#fff" stroke="#CBD9E8" strokeWidth="4" />
        <circle cy="-100" r="36" fill="#fff" stroke="#CBD9E8" strokeWidth="4" />
        <path d="M-34 -78 H34 V-66 H-34 Z M16 -70 h14 v36 h-14 Z" fill="#DC2626" />
        <path d="M-32 -128 H32 V-120 H-32 Z M-20 -165 H20 V-126 H-20 Z" fill="#1E293B" />
        <path d="M0 -102 L34 -96 L0 -92 Z" fill="#F97316" />
        <g fill="#1E293B"><circle cx="-12" cy="-108" r="4" /><circle cx="12" cy="-108" r="4" /><circle cy="-40" r="4" /><circle cy="-20" r="4" /></g>
      </g>
    </>
  ),
  host: (
    <>
      <circle cx="800" cy="360" r="110" fill="#FCD34D" opacity="0.7" />
      <Cloud x={480} y={320} o={0.35} fill="#FEF3C7" />
      <Cloud x={1180} y={350} s={1.1} o={0.35} fill="#FEF3C7" />
      <Hills y={640} h={90} n={3} fill="#C2570C" />
      {range(16).map((i) => <LeafTree key={i} x={30 + i * 103} y={690 + noise(i) * 20} h={120 + noise(i + 9) * 60} fill={["#B91C1C", "#EA8A0C", "#CA8A04"][i % 3]} light={["#EF4444", "#FDBA4D", "#FACC15"][i % 3]} />)}
      <Hills y={720} h={46} n={4} fill="#92400E" shift={0.3} />
      {[120, 480, 1110, 1450].map((x, i) => <LeafTree key={x} x={x} y={830} h={300 + (i % 2) * 40} fill={["#DC5A0C", "#D97706"][i % 2]} light={["#FB923C", "#FBBF24"][i % 2]} />)}
      <Hills y={815} h={28} n={3} fill="#6B2F0B" />
      <On i={I.Sopp} x={690} y={880} s={170} />
      <On i={I.Sopp} x={780} y={888} s={110} />
      <On i={I.Eikenott} x={930} y={880} s={130} r={16} />
      <On i={I.Sopp} x={290} y={885} s={150} />
      <On i={I.Eikenott} x={1290} y={885} s={130} r={-14} />
      {range(16).map((i) => <At key={i} i={I.Lonneblad} x={60 + i * 100} y={i % 2 ? 270 + noise(i) * 150 : 850 + noise(i) * 40} s={60 + noise(i + 3) * 40} r={noise(i) * 360} />)}
    </>
  ),
  jul: (
    <>
      <Stars fill="#FEF3C7" />
      <At i={I.Stjerne} x={800} y={320} s={140} />
      <Hills y={660} h={80} n={3} fill="#9DB7C9" />
      {range(14).map((i) => <Spruce key={i} x={20 + i * 120} y={710 + noise(i) * 20} h={130 + noise(i + 5) * 70} fill="#14532D" snow />)}
      <Hills y={725} h={44} n={4} fill="#DCE8F0" shift={0.5} />
      <Cabin x={640} y={800} s={1.5} wall="#8B1E1E" />
      <Cabin x={240} y={800} s={1.3} wall="#92400E" />
      <Cabin x={1370} y={800} s={1.4} wall="#8B1E1E" />
      <Hills y={820} h={22} n={3} fill="#fff" />
      <On i={I.Juletre} x={930} y={865} s={300} />
      <On i={I.Gave} x={1060} y={878} s={120} />
      <On i={I.Gave} x={815} y={882} s={95} />
      <On i={I.Juletre} x={60} y={865} s={270} />
      <On i={I.Juletre} x={1180} y={855} s={230} />
      <On i={I.Gave} x={430} y={880} s={110} />
      {range(40).map((i) => <circle key={i} cx={noise(i) * 1600} cy={230 + noise(i + 50) * 480} r={3 + noise(i + 90) * 5} fill="#fff" opacity="0.8" />)}
    </>
  ),
  halloween: (
    <>
      <Moon x={800} y={345} r={110} fill="#FDE68A" />
      <Cloud x={560} y={400} s={1.1} fill="#292524" o={0.5} />
      <Cloud x={1040} y={350} fill="#292524" o={0.5} />
      <At i={I.Flaggermus} x={700} y={300} s={150} r={-8} />
      <At i={I.Flaggermus} x={920} y={390} s={110} r={10} />
      <At i={I.Flaggermus} x={260} y={320} s={150} />
      <At i={I.Flaggermus} x={1360} y={330} s={140} r={12} />
      <Hills y={700} h={80} n={3} fill="#44291C" />
      <g transform="translate(560 745)" fill="#1C1210">
        <path d="M-110 0 V-170 L-60 -230 L-10 -170 V-130 H50 V-210 L85 -290 L120 -210 V0 Z" />
        <g fill="#FBBF24">
          <path d="M-76 -150 h32 v40 h-32 Z M-76 -80 h32 v40 h-32 Z M70 -190 h30 v40 h-30 Z M70 -90 h30 v40 h-30 Z M0 -95 h36 v36 h-36 Z" />
        </g>
      </g>
      {[180, 1180].map((x, i) => (
        <g key={x} transform={`translate(${x} 800) scale(${i ? -1.1 : 1.2} 1.2)`} stroke="#17100D" strokeLinecap="round" fill="none">
          <path d="M0 0 Q10 -100 0 -190" strokeWidth="26" />
          <path d="M4 -110 Q60 -150 110 -140 M60 -142 Q80 -180 110 -190 M2 -160 Q-40 -200 -90 -190 M-40 -192 Q-60 -230 -50 -260 M0 -185 Q20 -240 60 -260" strokeWidth="11" />
        </g>
      ))}
      <Hills y={775} h={40} n={4} fill="#1C1513" shift={0.5} />
      {[720, 1290, 350].map((x, i) => (
        <g key={x} transform={`translate(${x} 840) rotate(${i * 6 - 5})`}>
          <path d="M-36 0 V-72 a36 36 0 0 1 72 0 V0 Z" fill="#78716C" />
          <path d="M-5 -88 h10 v16 h14 v10 h-14 v28 h-10 v-28 h-14 v-10 h14 Z" fill="#44403C" />
        </g>
      ))}
      <On i={I.Gresskar} x={860} y={890} s={190} />
      <On i={I.Gresskar} x={990} y={890} s={130} />
      <On i={I.Gresskar} x={480} y={890} s={170} />
      <On i={I.Gresskar} x={90} y={890} s={190} />
      <On i={I.Gresskar} x={1480} y={890} s={200} />
      <On i={I.Spokelse} x={1090} y={830} s={170} />
      <On i={I.Spokelse} x={250} y={830} s={150} />
    </>
  ),
  var: (
    <>
      <Rainbow x={800} y={640} r={400} />
      <Cloud x={420} y={370} s={1.2} />
      <Cloud x={1160} y={360} s={1.2} />
      <Cloud x={110} y={320} />
      <Cloud x={1480} y={330} />
      <Hills y={650} h={80} n={3} fill="#A3D977" />
      <Hills y={720} h={50} n={4} fill="#7CC35A" shift={0.4} />
      {[130, 520, 1080, 1440].map((x, i) => <LeafTree key={x} x={x} y={810} h={290 + (i % 2) * 30} fill="#F48FB8" light="#FBC4DA" />)}
      <Hills y={800} h={28} n={3} fill="#56A63C" />
      {range(18).map((i) => i % 6 !== 3 && <On key={i} i={I.Tulipan} x={40 + i * 92} y={895 - noise(i) * 20} s={110 + noise(i + 8) * 40} />)}
      <At i={I.Sommerfugl} x={760} y={330} s={110} r={-14} />
      <At i={I.Sommerfugl} x={910} y={770} s={100} r={16} />
      <At i={I.Sommerfugl} x={300} y={350} s={110} r={12} />
      <On i={I.Marihone} x={690} y={885} s={90} r={30} />
    </>
  ),
  disco: (
    <>
      <Beams colors={["#FDE047", "#22D3EE", "#F472B6", "#A3E635", "#FB923C", "#22D3EE", "#FDE047"]} o={0.35} />
      {[[800, 330, 250], [500, 300, 170], [1110, 300, 170], [190, 330, 230], [1420, 330, 230]].map(([x, y, s]) => (
        <g key={x}>
          <path d={`M${x} 0 V${y - s / 3}`} stroke="#E5E7EB" strokeWidth="4" />
          <At i={I.Diskokule} x={x} y={y} s={s} />
        </g>
      ))}
      {[[660, 400], [960, 400], [340, 290], [1260, 290]].map(([x, y], i) => <At key={x} i={I.Musikknoter} x={x} y={y} s={90} r={i * 10 - 12} />)}
      <g stroke="#1E1033" strokeWidth="5">
        {range(4).flatMap((row) => range(16).map((i) => {
          const ys = [700, 735, 782, 838, 905];
          const at = (k: number, y: number) => 800 + (k - 8) * 105 * (1 + (y - 700) / 260);
          const [a, b] = [ys[row], ys[row + 1]];
          return <path key={`${row}-${i}`} d={`M${at(i, a)} ${a} H${at(i + 1, a)} L${at(i + 1, b)} ${b} H${at(i, b)} Z`} fill={["#DB2777", "#7C3AED", "#0891B2", "#FACC15", "#4C1D95"][Math.floor(noise(row * 16 + i) * 5)]} />;
        }))}
      </g>
      <Crowd y={770} s={1.1} colors={["#1E1033"]} silhouette arms n={15} />
    </>
  ),
  oktoberfest: (
    <>
      {range(20).map((i) => <path key={i} d={`M800 90 L${i * 84 - 40} 300 h84 Z`} fill={i % 2 ? "#F8FAFC" : "#2E86D1"} opacity="0.9" />)}
      {range(20).map((i) => <path key={i} d={`M${i * 84 - 40} 299 h84 v16 a42 34 0 0 1 -84 0 Z`} fill={i % 2 ? "#F8FAFC" : "#2E86D1"} />)}
      <Bunting y={375} colors={["#2E86D1", "#fff"]} drop={22} />
      <Hills y={690} h={40} n={3} fill="#6E8B2F" />
      <Crowd y={690} colors={["#166534", "#B91C1C", "#F8FAFC", "#1D4ED8", "#854D0E"]} n={17} s={1.1} />
      <rect y="815" width="1600" height="22" fill="#C98A3B" />
      <rect y="837" width="1600" height="63" fill="#8A5A20" />
      <path d="M0 858 H1600 M0 880 H1600" stroke="#5B3A0A" strokeWidth="5" opacity="0.5" />
      {[60, 260, 560, 750, 1010, 1220, 1420].map((x) => <On key={x} i={I.Olkrus} x={x} y={828} s={150} />)}
      {[160, 655, 880, 1330].map((x) => <At key={x} i={I.Pretzel} x={x} y={775} s={100} />)}
      <On i={I.Akkordeon} x={405} y={822} s={140} />
      <On i={I.Akkordeon} x={1530} y={822} s={140} />
    </>
  ),
  afterski: (
    <>
      <Sun x={960} y={320} r={60} fill="#FBBF24" />
      <Mountain x={180} y={740} w={760} h={460} fill="#5B7FA8" />
      <Mountain x={690} y={740} w={720} h={470} fill="#456C98" />
      <Mountain x={1420} y={740} w={800} h={470} fill="#5B7FA8" />
      <Mountain x={1110} y={740} w={480} h={290} fill="#3B5F88" />
      <path d="M0 250 L1600 420" stroke="#1E293B" strokeWidth="5" />
      {[260, 540, 820, 1100, 1380].map((x, i) => (
        <g key={x} transform={`translate(${x} ${250 + x * 0.10625})`}>
          <path d="M0 0 V34" stroke="#1E293B" strokeWidth="6" />
          <rect x="-44" y="32" width="88" height="66" rx="14" fill={i % 2 ? "#F59E0B" : "#DC2626"} />
          <rect x="-34" y="42" width="30" height="28" rx="4" fill="#DBEAFE" />
          <rect x="4" y="42" width="30" height="28" rx="4" fill="#DBEAFE" />
        </g>
      ))}
      <Hills y={730} h={50} n={3} fill="#E6F0FA" />
      {[30, 120, 400, 1120, 1210, 1560].map((x, i) => <Spruce key={x} x={x} y={800} h={150 + (i % 3) * 30} fill="#1F5A4A" snow />)}
      <Cabin x={580} y={815} s={1.6} />
      <Cabin x={1390} y={815} s={1.5} wall="#92400E" />
      <Hills y={830} h={18} n={3} fill="#fff" />
      <On i={I.Ski} x={770} y={870} s={190} />
      <On i={I.KakaoKopp} x={920} y={885} s={170} />
      <On i={I.Ski} x={250} y={870} s={200} />
      <On i={I.KakaoKopp} x={1050} y={885} s={130} />
    </>
  ),
  russetid: (
    <>
      <Beams colors={["#FDE047", "#fff", "#FCA5A5", "#fff", "#FDE047"]} o={0.16} />
      <Bunting y={285} colors={FLAG_COLORS} drop={35} />
      <City y={720} fill="#4C1D3D" light="#FDE68A" />
      {[130, 420, 1190, 1490].map((x) => <LeafTree key={x} x={x} y={790} h={210} fill="#4F9D55" light="#86C76B" />)}
      <rect y="770" width="1600" height="140" fill="#374151" />
      <path d="M0 850 H1600" stroke="#FDE047" strokeWidth="9" strokeDasharray="70 50" />
      <On i={I.RusseBuss} x={820} y={850} s={250} />
      <On i={I.RusseBuss} x={250} y={850} s={250} />
      <On i={I.RusseBuss} x={1400} y={850} s={250} />
      <On i={I.Russelue} x={560} y={890} s={170} />
      <On i={I.Russelue} x={1080} y={890} s={170} />
      <Confetti colors={["#EF4444", "#fff", "#FDE047", "#3B82F6"]} n={60} to={760} />
    </>
  ),
  nyttarsaften: (
    <>
      <Stars fill="#FEF3C7" />
      <Burst x={800} y={340} r={130} fill="#FDE047" />
      <Burst x={560} y={350} r={95} fill="#F472B6" />
      <Burst x={1060} y={330} r={105} fill="#22D3EE" />
      <Burst x={250} y={330} r={125} fill="#A3E635" />
      <Burst x={1380} y={340} r={125} fill="#FB923C" />
      <Burst x={420} y={470} r={70} fill="#FDE047" />
      <Burst x={930} y={480} r={70} fill="#C084FC" />
      <City y={760} fill="#334766" light="#FDE68A" />
      <Hills y={800} h={20} n={3} fill="#101A2E" />
      <Crowd y={825} colors={["#050A14"]} silhouette arms n={20} />
      {[640, 760, 900, 1010, 200, 330, 1300, 1450].map((x, i) => <On key={x} i={I.Champagne} x={x} y={850} s={160} r={i % 2 ? 12 : -12} />)}
    </>
  ),
  pirat: (
    <>
      <Stars />
      <Moon x={560} y={335} r={85} />
      <Cloud x={960} y={330} s={1.1} fill="#A8A29E" o={0.35} />
      <Cloud x={240} y={380} s={1.2} fill="#A8A29E" o={0.35} />
      <rect y="690" width="1600" height="210" fill="#155E75" />
      <g transform="translate(800 745)">
        <path d="M-60 -60 V-420 M70 -60 V-380" stroke="#6B4226" strokeWidth="14" />
        <path d="M-150 -380 H30 Q50 -290 30 -200 H-150 Q-120 -290 -150 -380 Z" fill="#E7E5E4" />
        <path d="M-10 -345 H160 Q180 -270 160 -190 H-10 Q20 -270 -10 -345 Z" fill="#D6D3D1" />
        <path d="M-60 -470 h80 l-14 24 l14 24 h-80 Z" fill="#0C0A09" />
        <circle cx="-26" cy="-448" r="10" fill="#fff" />
        <path d="M-230 -110 H-130 L-120 -70 H130 L160 -120 H230 Q210 20 120 40 H-130 Q-210 20 -230 -110 Z" fill="#7C4A21" />
        <path d="M-214 -50 H212 L204 -28 H-208 Z" fill="#D4A017" />
        <g fill="#1C1917">{[-130, -65, 0, 65, 130].map((x) => <circle key={x} cx={x} cy="-5" r="12" />)}</g>
      </g>
      <Waves y={755} fill="#0E7490" size={110} />
      <path d="M-40 900 Q180 720 520 900 Z" fill="#D9B36C" />
      <path d="M1020 900 Q1320 710 1660 900 Z" fill="#D9B36C" />
      <Palm x={190} y={820} h={400} />
      <Palm x={1330} y={815} h={420} flip={-1} />
      <Palm x={1120} y={870} h={250} flip={-1} />
      <On i={I.Skattekiste} x={320} y={865} s={150} />
      <On i={I.Skattekiste} x={1220} y={860} s={160} />
      <Waves y={830} fill="#164E63" size={90} />
      <On i={I.Skattekiste} x={960} y={895} s={130} />
      <On i={I.Papegøye} x={960} y={824} s={95} />
      <On i={I.Papegøye} x={320} y={790} s={110} />
    </>
  ),
  pride: (
    <>
      <Cloud x={470} y={390} s={1.5} />
      <Cloud x={1130} y={390} s={1.5} />
      <Cloud x={120} y={330} s={1.3} />
      <Cloud x={1480} y={330} s={1.3} />
      {[[640, 300, 110], [800, 350, 170], [960, 300, 110], [300, 320, 130], [1310, 320, 130]].map(([x, y, s], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s / 100})`}>
          <path d="M0 40 C-60 0 -48 -44 -22 -44 C-8 -44 0 -32 0 -24 C0 -32 8 -44 22 -44 C48 -44 60 0 0 40 Z" fill={["#fff", "#E11D48", "#fff", "#7C3AED", "#2563EB"][i]} stroke="#fff" strokeWidth="5" />
        </g>
      ))}
      <City y={740} fill="#312E81" light="#FDE68A" o={0.9} />
      {[90, 290, 510, 700, 900, 1090, 1300, 1510].map((x, i) => <On key={x} i={I.PrideFlagg} x={x} y={830} s={190} r={i % 2 ? 7 : -7} />)}
      <Crowd y={800} colors={PRIDE} arms n={20} />
      <Confetti colors={["#fff", ...PRIDE]} n={55} to={700} />
    </>
  ),
  festival: (
    <>
      <Beams y={230} colors={["#FDE047", "#F472B6", "#22D3EE", "#fff", "#22D3EE", "#F472B6", "#FDE047"]} o={0.38} />
      <g stroke="#1E1B2E" fill="none">
        <path d="M0 245 H1600 M0 295 H1600" strokeWidth="10" />
        <path d={`M0 295 ${range(32).map((i) => `L${(i + 1) * 50} ${i % 2 ? 295 : 245}`).join(" ")}`} strokeWidth="6" />
      </g>
      {[120, 340, 560, 800, 1040, 1260, 1480].map((x, i) => (
        <g key={x} transform={`translate(${x} 300) rotate(${i * 8 - 24})`}>
          <path d="M-20 0 H20 L30 50 H-30 Z" fill="#1E1B2E" />
          <ellipse cy="52" rx="30" ry="10" fill={["#FDE047", "#F472B6", "#22D3EE"][i % 3]} />
        </g>
      ))}
      <rect x="200" y="690" width="1200" height="100" fill="#1E1B2E" />
      {[460, 1140, 250, 1350].map((x) => (
        <g key={x}>
          <On i={I.Hoyttaler} x={x} y={735} s={220} />
          <On i={I.Hoyttaler} x={x} y={580} s={220} />
        </g>
      ))}
      <On i={I.Gitar} x={640} y={740} s={260} r={-14} />
      <On i={I.Mikrofon} x={800} y={730} s={220} />
      <On i={I.Gitar} x={960} y={740} s={260} r={14} />
      <Crowd y={745} colors={["#5B34A0"]} silhouette arms n={22} />
      <Crowd y={825} s={1.3} colors={["#120A24"]} silhouette arms n={16} />
      <Confetti colors={["#FDE047", "#F472B6", "#22D3EE", "#fff"]} n={40} to={700} />
    </>
  ),
  fantasy: (
    <>
      <Stars fill="#DDD6FE" n={70} />
      <Moon x={980} y={330} r={75} fill="#C4B5FD" />
      <Mountain x={200} y={760} w={700} h={430} fill="#4338A0" snow="#A5B4FC" />
      <Mountain x={1420} y={760} w={760} h={430} fill="#4338A0" snow="#A5B4FC" />
      <Mountain x={800} y={760} w={900} h={350} fill="#3B3290" snow="#A5B4FC" />
      <g transform="translate(680 740)">
        {[[-130, 190], [-60, 290], [20, 420], [95, 300], [165, 200]].map(([x, h], i) => (
          <g key={x}>
            <rect x={x - 30} y={-h} width="60" height={h} fill={i % 2 ? "#8B7FC7" : "#A79BDD"} />
            <path d={`M${x - 42} ${-h} L${x} ${-h - 95} L${x + 42} ${-h} Z`} fill={i % 2 ? "#BE185D" : "#D4A017"} />
            <rect x={x - 8} y={-h + 28} width="16" height="30" rx="8" fill="#FDE68A" />
          </g>
        ))}
        <rect x="-160" y="-110" width="355" height="110" fill="#7468B5" />
        <path d="M-15 0 V-50 a33 33 0 0 1 66 0 V0 Z" fill="#1E1B4B" />
      </g>
      <Hills y={735} h={44} n={4} fill="#1F5F5B" shift={0.5} />
      {[40, 130, 1130, 1230, 1560].map((x, i) => <Spruce key={x} x={x} y={800} h={190 + (i % 2) * 40} fill="#134E4A" />)}
      <Hills y={810} h={28} n={3} fill="#143F46" />
      {[[470, 120, "#22D3EE"], [520, 80, "#A78BFA"], [1040, 130, "#F472B6"], [1095, 85, "#22D3EE"], [300, 120, "#F472B6"], [1420, 130, "#A78BFA"]].map(([x, h, c]) => (
        <Crystal key={x} x={Number(x)} y={885} h={Number(h)} fill={String(c)} />
      ))}
      <On i={I.Drage} x={880} y={890} s={220} />
      <On i={I.Trollmannshatt} x={630} y={895} s={170} />
      <On i={I.Sverd} x={750} y={885} s={180} r={180} />
      <On i={I.Trollmannshatt} x={180} y={895} s={170} />
    </>
  ),
  fotballvm: (
    <>
      <Beams y={235} colors={["#fff", "#fff", "#fff", "#fff"]} o={0.14} />
      {[200, 600, 1000, 1400].map((x) => (
        <g key={x} transform={`translate(${x} 235)`}>
          <path d="M0 30 V330" stroke="#CBD5E1" strokeWidth="12" />
          <rect x="-75" y="-8" width="150" height="74" rx="8" fill="#334155" />
          {range(8).map((i) => <circle key={i} cx={-54 + (i % 4) * 36} cy={12 + Math.floor(i / 4) * 34} r="13" fill="#FEF9C3" />)}
        </g>
      ))}
      <path d="M0 400 Q800 480 1600 400 V760 H0 Z" fill="#1E293B" />
      <path d="M0 385 Q800 465 1600 385 V412 Q800 492 0 412 Z" fill="#E2E8F0" />
      {range(4).flatMap((row) => range(40).map((i) => (
        <circle
          key={`${row}-${i}`}
          cx={20 + i * 40 + (row % 2) * 20}
          cy={505 + row * 48 - Math.abs(i - 20) * 2.2}
          r="14"
          fill={["#F8FAFC", "#EF4444", "#FACC15", "#3B82F6", "#F2C9A1"][Math.floor(noise(row * 40 + i) * 5)]}
        />
      )))}
      <rect y="690" width="1600" height="26" fill="#F8FAFC" />
      <rect y="716" width="1600" height="190" fill="#2F9E44" />
      {range(8).map((i) => <path key={i} d={`M${i * 200} 716 h100 L${(i * 200 + 100 - 800) * 1.35 + 800} 900 H${(i * 200 - 800) * 1.35 + 800} Z`} fill="#37B24D" />)}
      <path d="M0 738 H1600 M430 738 L350 850 H1250 L1170 738" stroke="#fff" strokeWidth="6" fill="none" />
      <g stroke="#fff" fill="none">
        <path d="M640 745 V590 H960 V745" strokeWidth="12" />
        <path d={`${range(9).map((i) => `M${672 + i * 32} 594 V742`).join(" ")} ${range(4).map((i) => `M644 ${622 + i * 30} H956`).join(" ")}`} strokeWidth="2.5" opacity="0.75" />
      </g>
      <On i={I.Fotball} x={800} y={880} s={130} />
      <On i={I.Pokal} x={540} y={885} s={170} />
      <On i={I.Pokal} x={1080} y={885} s={170} />
      <On i={I.Fotball} x={240} y={880} s={120} />
      <On i={I.Fotballsko} x={350} y={890} s={120} />
      <On i={I.Fotball} x={1380} y={880} s={120} />
    </>
  ),
};
