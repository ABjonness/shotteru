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
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      <img
        src={config.src}
        alt={config.alt}
        className="block w-full h-auto object-contain opacity-80"
        loading="lazy"
        width={1920}
        height={512}
      />
    </div>
  );
};

export default ThemeBanner;
