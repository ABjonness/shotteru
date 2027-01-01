import { useTheme } from "./ThemeProvider";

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

/** Stjernespilleren i et fast felt ved siden av statusteksten, aldri bak tekst. */
const TeamWatermark: React.FC = () => {
  const { selectedTeam } = useTheme();
  const src = selectedTeam && playerImages[selectedTeam.id];
  return src ? <img src={src} alt="" className="s-spiller" /> : null;
};

export default TeamWatermark;
