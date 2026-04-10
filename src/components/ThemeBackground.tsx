import React, { useMemo } from "react";
import { useTheme } from "./ThemeProvider";

const ThemeBackground: React.FC = () => {
  const { theme } = useTheme();

  const decorations = theme.decorations || ["✨"];

  const elements = useMemo(() => {
    const count = 20;
    return Array.from({ length: count }, (_, i) => {
      const emoji = theme.decorations[i % theme.decorations.length];
      const left = Math.random() * 100;
      const duration = 8 + Math.random() * 14;
      const delay = Math.random() * -20;
      const size = 1.2 + Math.random() * 1.8;
      const startY = -10;
      const drift = (Math.random() - 0.5) * 40;

      return { emoji, left, duration, delay, size, startY, drift, key: `${theme.id}-${i}` };
    });
  }, [theme.id, theme.decorations]);

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 0 }}
    >
      {elements.map((el) => (
        <span
          key={el.key}
          className="absolute select-none"
          style={{
            left: `${el.left}%`,
            top: `${el.startY}%`,
            fontSize: `${el.size}rem`,
            opacity: 0.25,
            animation: `themeFloat ${el.duration}s linear ${el.delay}s infinite`,
            ["--drift" as string]: `${el.drift}px`,
          }}
        >
          {el.emoji}
        </span>
      ))}

      <style>{`
        @keyframes themeFloat {
          0% {
            transform: translateY(0) translateX(0) rotate(0deg);
            opacity: 0;
          }
          5% {
            opacity: 0.25;
          }
          90% {
            opacity: 0.25;
          }
          100% {
            transform: translateY(110vh) translateX(var(--drift)) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default ThemeBackground;
