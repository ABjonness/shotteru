import React from "react";
import { useTheme } from "./ThemeProvider";
import {
  NorskFlagg, Ballong, Vimpel,
  Sol, Parasoll,
  Palme, Bolge,
  Snofnugg1, Iskrystall,
  Lonneblad, Sopp,
  Juletre, Nisselue, Julekule,
  Gresskar, Spokelse, Flaggermus,
  Kirsebærblomst, Sommerfugl,
  Diskokule, Musikknoter,
  Olkrus, Pretzel,
  Fjell, Ski,
  Russelue, RusseBuss,
  Rakett, Fyrverkeri,
  Piratflagg, Skattekiste,
  Regnbue, PrideFlagg,
  Gitar, Mikrofon,
  Trollmannshatt, Drage,
} from "@/lib/themeImages";

interface BannerConfig {
  left: React.FC<{ size?: number }>[];
  right: React.FC<{ size?: number }>[];
  label: string;
  labelEmoji?: string;
}

const bannerConfigs: Record<string, BannerConfig> = {
  "17mai": {
    left: [NorskFlagg, Ballong],
    right: [Vimpel, NorskFlagg],
    label: "Gratulerer med dagen!",
    labelEmoji: "🇳🇴",
  },
  sommer: {
    left: [Sol],
    right: [Parasoll],
    label: "Sommerfest!",
    labelEmoji: "☀️",
  },
  strand: {
    left: [Palme],
    right: [Bolge],
    label: "Strandparty!",
    labelEmoji: "🏖️",
  },
  vinter: {
    left: [Snofnugg1, Iskrystall],
    right: [Iskrystall, Snofnugg1],
    label: "Vinterkos",
    labelEmoji: "❄️",
  },
  host: {
    left: [Lonneblad],
    right: [Sopp],
    label: "Høstfest",
    labelEmoji: "🍂",
  },
  jul: {
    left: [Juletre, Julekule],
    right: [Nisselue, Julekule],
    label: "God Jul!",
    labelEmoji: "🎄",
  },
  halloween: {
    left: [Gresskar, Flaggermus],
    right: [Spokelse, Flaggermus],
    label: "Trick or Treat!",
    labelEmoji: "🎃",
  },
  var: {
    left: [Kirsebærblomst],
    right: [Sommerfugl],
    label: "Vårfest!",
    labelEmoji: "🌸",
  },
  disco: {
    left: [Diskokule],
    right: [Musikknoter],
    label: "Disco Fever!",
    labelEmoji: "🪩",
  },
  oktoberfest: {
    left: [Olkrus],
    right: [Pretzel],
    label: "Prost!",
    labelEmoji: "🍺",
  },
  afterski: {
    left: [Fjell],
    right: [Ski],
    label: "Afterski!",
    labelEmoji: "⛷️",
  },
  russetid: {
    left: [Russelue],
    right: [RusseBuss],
    label: "Russetid!",
    labelEmoji: "🎓",
  },
  nyttarsaften: {
    left: [Rakett],
    right: [Fyrverkeri],
    label: "Godt Nyttår!",
    labelEmoji: "🎆",
  },
  pirat: {
    left: [Piratflagg],
    right: [Skattekiste],
    label: "Arrr!",
    labelEmoji: "🏴‍☠️",
  },
  pride: {
    left: [Regnbue],
    right: [PrideFlagg],
    label: "Happy Pride!",
    labelEmoji: "🏳️‍🌈",
  },
  festival: {
    left: [Gitar],
    right: [Mikrofon],
    label: "Festival!",
    labelEmoji: "🎸",
  },
  fantasy: {
    left: [Trollmannshatt],
    right: [Drage],
    label: "Quest Time!",
    labelEmoji: "🧙",
  },
};

const ThemeBanner: React.FC = () => {
  const { theme } = useTheme();
  const config = bannerConfigs[theme.id];

  if (!config) return null;

  return (
    <div
      className="w-full max-w-4xl rounded-2xl px-4 py-3 mb-4 flex items-center justify-between gap-3 backdrop-blur-md overflow-hidden"
      style={{
        background: `${theme.accent}22`,
        borderBottom: `2px solid ${theme.accent}44`,
      }}
    >
      {/* Left icons */}
      <div className="flex items-center gap-1 shrink-0">
        {config.left.map((Icon, i) => (
          <Icon key={i} size={32} />
        ))}
      </div>

      {/* Center label */}
      <div
        className="text-center font-extrabold text-base md:text-lg tracking-wide whitespace-nowrap"
        style={{ color: theme.text }}
      >
        {config.labelEmoji && <span className="mr-1">{config.labelEmoji}</span>}
        {config.label}
        {config.labelEmoji && <span className="ml-1">{config.labelEmoji}</span>}
      </div>

      {/* Right icons */}
      <div className="flex items-center gap-1 shrink-0">
        {config.right.map((Icon, i) => (
          <Icon key={i} size={32} />
        ))}
      </div>
    </div>
  );
};

export default ThemeBanner;
