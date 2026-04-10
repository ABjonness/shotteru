import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "./ThemeProvider";

interface RouletteWheelProps {
  names: string[];
  spinning: boolean;
  onResult: (name: string) => void;
  spinDuration?: number;
}

const RouletteWheel: React.FC<RouletteWheelProps> = ({
  names,
  spinning,
  onResult,
  spinDuration = 4000,
}) => {
  const { theme } = useTheme();
  const [displayNames, setDisplayNames] = useState<string[]>([]);
  const [offset, setOffset] = useState(0);
  const animRef = useRef<number>(0);
  const startTimeRef = useRef(0);
  const resultReported = useRef(false);
  const itemHeight = 72;

  // Build a long repeating list for the scroll
  useEffect(() => {
    if (names.length === 0) return;
    const repeated: string[] = [];
    for (let i = 0; i < 200; i++) {
      repeated.push(names[i % names.length]);
    }
    setDisplayNames(repeated);
  }, [names]);

  useEffect(() => {
    if (!spinning || names.length === 0) return;
    resultReported.current = false;

    // Pick random winner
    const winnerIndex = Math.floor(Math.random() * names.length);
    const targetIndex = 150 + winnerIndex; // land somewhere in the middle-end
    const targetOffset = targetIndex * itemHeight;

    startTimeRef.current = performance.now();
    setOffset(0);

    const animate = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(elapsed / spinDuration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setOffset(eased * targetOffset);

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        if (!resultReported.current) {
          resultReported.current = true;
          onResult(names[winnerIndex]);
        }
      }
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [spinning, names, spinDuration, onResult]);

  if (names.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl h-[216px] w-full text-lg font-medium opacity-50"
        style={{ background: theme.wheelBg, color: theme.wheelText }}
      >
        Legg til navn i innstillinger
      </div>
    );
  }

  const centerIndex = Math.floor(offset / itemHeight);

  return (
    <div
      className="relative overflow-hidden rounded-2xl h-[216px] w-full"
      style={{ background: theme.wheelBg }}
    >
      {/* Gradient overlays */}
      <div
        className="absolute inset-x-0 top-0 h-16 z-10 pointer-events-none"
        style={{
          background: `linear-gradient(to bottom, ${theme.wheelBg}, transparent)`,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-16 z-10 pointer-events-none"
        style={{
          background: `linear-gradient(to top, ${theme.wheelBg}, transparent)`,
        }}
      />

      {/* Center indicator */}
      <div
        className="absolute inset-x-2 z-20 rounded-xl pointer-events-none border-2"
        style={{
          top: `${itemHeight}px`,
          height: `${itemHeight}px`,
          borderColor: theme.wheelAccent,
          background: `${theme.wheelSelectedBg}33`,
        }}
      />

      {/* Scrolling names */}
      <div
        className="absolute inset-x-0"
        style={{
          transform: `translateY(${-offset % (displayNames.length * itemHeight) + itemHeight}px)`,
        }}
      >
        {displayNames.map((name, i) => {
          const isCenter = i === centerIndex;
          return (
            <div
              key={i}
              className="flex items-center justify-center font-bold text-2xl transition-colors duration-100"
              style={{
                height: `${itemHeight}px`,
                color: isCenter ? theme.wheelSelectedText : theme.wheelText,
                background: isCenter ? theme.wheelSelectedBg : "transparent",
              }}
            >
              {name}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RouletteWheel;
