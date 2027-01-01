import React from "react";
import { themeBanners } from "@/lib/themeBanners";
import { useTheme } from "./ThemeProvider";

interface Crop {
  /** Øvre og nedre kant av pynten, i prosent av et bilde på 1920x1080. */
  from: number;
  to: number;
  /** Bredden på bildet i forhold til skjermen. 0,5 gir to bilder ved siden av hverandre. */
  width: number;
}

// Bildene har mye tomrom over og under pynten, og flere har to motiver. Her vises bare det øverste
// motivet, slik at pynten henger fra kanten av skjermen.
const crops: Record<string, Crop> = {
  "17mai": { from: 26.7, to: 68, width: 0.5 },
  sommer: { from: 23, to: 66, width: 0.5 },
  strand: { from: 7, to: 58, width: 0.5 },
  vinter: { from: 8, to: 41, width: 0.5 },
  host: { from: 0, to: 47, width: 0.5 },
  jul: { from: 0, to: 17, width: 1 },
  halloween: { from: 0, to: 42, width: 0.5 },
  var: { from: 3, to: 30, width: 1 },
  disco: { from: 6.5, to: 47, width: 0.5 },
  oktoberfest: { from: 0, to: 37, width: 0.5 },
  afterski: { from: 52, to: 91, width: 0.5 },
  russetid: { from: 1, to: 28, width: 0.5 },
  nyttarsaften: { from: 13, to: 72, width: 0.5 },
  pirat: { from: 17, to: 69, width: 0.5 },
  pride: { from: 29.5, to: 74, width: 0.5 },
  festival: { from: 0, to: 39, width: 0.5 },
  fantasy: { from: 0, to: 68, width: 0.5 },
  fotballvm: { from: 19.3, to: 56, width: 0.5 },
};

/** Pynt øverst på skjermen, bak alt annet. Tar ikke plass og toner ut nedover. */
const ThemeBanner: React.FC = () => {
  const { theme } = useTheme();
  const banner = themeBanners[theme.id];
  const crop = crops[theme.id];
  if (!banner || !crop) return null;

  // Bildehøyden er 9/16 av bredden. På smale skjermer får bildet en minstebredde.
  const scale = crop.width * 0.5625;
  const height = (percent: number) =>
    `max(${((percent / 100) * scale * 100).toFixed(2)}vw, ${((percent / 100) * 0.5625 * 420).toFixed(0)}px)`;
  const fade = "linear-gradient(to bottom, #000 65%, transparent)";

  return (
    <div
      className="fixed inset-x-0 top-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 0, height: height(crop.to - crop.from), maskImage: fade, WebkitMaskImage: fade }}
      aria-hidden="true"
      data-testid="temabanner"
    >
      <div
        className="absolute inset-x-0 bottom-0 opacity-80"
        style={{
          top: `calc(-1 * ${height(crop.from)})`,
          backgroundImage: `url("${banner.src}")`,
          backgroundRepeat: "repeat-x",
          backgroundSize: `max(${crop.width * 100}vw, 420px) auto`,
        }}
      />
    </div>
  );
};

export default ThemeBanner;
