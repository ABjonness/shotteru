import React from "react";
import { useTheme } from "./ThemeProvider";
import { themeBanners } from "@/lib/themeBanners";

const ThemeBanner: React.FC = () => {
  const { theme } = useTheme();
  const config = themeBanners[theme.id];

  if (!config) return null;

  return (
    <div className="relative left-1/2 w-screen -translate-x-1/2 mb-4 md:mb-6" style={{ zIndex: 1 }}>
      <img
        src={config.src}
        alt={config.alt}
        className="block w-full h-24 md:h-36 object-cover object-center"
        loading="lazy"
        width={1920}
        height={512}
      />
    </div>
  );
};

export default ThemeBanner;

