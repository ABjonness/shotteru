import React from "react";
import { useTheme } from "./ThemeProvider";
import { themeBanners } from "@/lib/themeBanners";

const ThemeBanner: React.FC = () => {
  const { theme } = useTheme();
  const config = themeBanners[theme.id];

  if (!config) return null;

  return (
    <div
      className="fixed inset-x-0 top-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 0, height: "180px" }}
      aria-hidden="true"
    >
      <img
        src={config.src}
        alt={config.alt}
        className="block w-full h-full object-contain object-top"
        loading="lazy"
        width={1920}
        height={180}
      />
      {/* Fade out at bottom */}
      <div
        className="absolute inset-x-0 bottom-0 h-16"
        style={{
          background: `linear-gradient(to top, var(--banner-fade, rgba(0,0,0,0.8)), transparent)`,
        }}
      />
    </div>
  );
};

export default ThemeBanner;
