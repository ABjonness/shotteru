import React from "react";
import { useTheme } from "./ThemeProvider";
import { themeBanners } from "@/lib/themeBanners";

const ThemeBanner: React.FC = () => {
  const { theme } = useTheme();
  const config = themeBanners[theme.id];

  if (!config) return null;

  return (
    <div className="w-full max-w-4xl mb-4" style={{ position: "relative", zIndex: 1 }}>
      <div
        className="relative overflow-hidden rounded-3xl backdrop-blur-md"
        style={{
          background: `${theme.cardBg}`,
          boxShadow: `0 10px 30px ${theme.accent}33`,
          border: `1px solid ${theme.accent}44`,
        }}
      >
        <img
          src={config.src}
          alt={config.alt}
          className="w-full h-24 md:h-32 object-cover object-center"
          loading="lazy"
          width={1920}
          height={512}
        />
        <div
          className="absolute inset-0 flex items-center justify-center px-4"
          style={{
            background: "linear-gradient(to bottom, rgba(0,0,0,0.12), rgba(0,0,0,0.28))",
          }}
        >
          <div
            className="rounded-full px-4 py-2 text-sm md:text-lg font-black tracking-wide text-center backdrop-blur-md"
            style={{
              color: theme.text,
              background: `${theme.cardBg}`,
              border: `1px solid ${theme.accent}55`,
              textShadow: "0 2px 10px rgba(0,0,0,0.35)",
            }}
          >
            {config.label}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeBanner;
