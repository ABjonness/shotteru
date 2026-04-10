import React from "react";
import { useTheme } from "./ThemeProvider";
import FlagSvg from "./FlagSvg";

import norgePlayer from "@/assets/players/norge.png";
import brasilPlayer from "@/assets/players/brasil.png";
import argentinaPlayer from "@/assets/players/argentina.png";
import tysklandPlayer from "@/assets/players/tyskland.png";
import frankrikePlayer from "@/assets/players/frankrike.png";
import spaniaPlayer from "@/assets/players/spania.png";
import englandPlayer from "@/assets/players/england.png";
import italiaPlayer from "@/assets/players/italia.png";
import portugalPlayer from "@/assets/players/portugal.png";
import nederlandPlayer from "@/assets/players/nederland.png";
import mexicoPlayer from "@/assets/players/mexico.png";
import japanPlayer from "@/assets/players/japan.png";
import sorkoreaPlayer from "@/assets/players/sorkorea.png";
import usaPlayer from "@/assets/players/usa.png";
import kroatiaPlayer from "@/assets/players/kroatia.png";
import marokkoPlayer from "@/assets/players/marokko.png";

const playerImages: Record<string, string> = {
  norge: norgePlayer,
  brasil: brasilPlayer,
  argentina: argentinaPlayer,
  tyskland: tysklandPlayer,
  frankrike: frankrikePlayer,
  spania: spaniaPlayer,
  england: englandPlayer,
  italia: italiaPlayer,
  portugal: portugalPlayer,
  nederland: nederlandPlayer,
  mexico: mexicoPlayer,
  japan: japanPlayer,
  sorkorea: sorkoreaPlayer,
  usa: usaPlayer,
  kroatia: kroatiaPlayer,
  marokko: marokkoPlayer,
};

const TeamWatermark: React.FC = () => {
  const { theme, selectedTeam } = useTheme();

  if (theme.id !== "fotballvm" || !selectedTeam) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 2 }}>
      {/* Large flag watermark - center */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.08]" style={{ zIndex: 0 }}>
        <FlagSvg teamId={selectedTeam.id} size={500} />
      </div>

      {/* Player image - right side, above banner */}
      <div className="absolute bottom-0 right-4 opacity-60" style={{ zIndex: 3, filter: `drop-shadow(0 0 30px ${selectedTeam.accent}) drop-shadow(0 0 60px ${selectedTeam.accent}80)` }}>
        <img
          src={playerImages[selectedTeam.id]}
          alt={selectedTeam.starPlayer}
          loading="lazy"
          width={350}
          height={500}
          className="object-contain max-h-[80vh]"
        />
      </div>

      {/* Player name label */}
      <div
        className="absolute bottom-4 right-8 text-sm font-bold opacity-40 uppercase tracking-widest"
        style={{ color: selectedTeam.accent, zIndex: 4 }}
      >
        {selectedTeam.starPlayer}
      </div>
    </div>
  );
};

export default TeamWatermark;
