import React, { useEffect, useRef, useState, useCallback } from "react";
import { useTheme } from "./ThemeProvider";
import { playTickSound } from "@/lib/sounds";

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
  const containerRef = useRef<HTMLDivElement>(null);
  const [displayNames, setDisplayNames] = useState<string[]>([]);
  const [offset, setOffset] = useState(0);
  const animRef = useRef<number>(0);
  const startTimeRef = useRef(0);
  const resultReported = useRef(false);
  const lastTickIndex = useRef(-1);
  const itemWidth = 180;

  // Build a long repeating list for the scroll
  useEffect(() => {
    if (names.length === 0) return;
    const repeated: string[] = [];
    for (let i = 0; i < 300; i++) {
      repeated.push(names[i % names.length]);
    }
    setDisplayNames(repeated);
  }, [names]);

  const onResultStable = useCallback(onResult, [onResult]);

  useEffect(() => {
    if (!spinning || names.length === 0) return;
    resultReported.current = false;
    lastTickIndex.current = -1;

    // Pick random winner
    const winnerIndex = Math.floor(Math.random() * names.length);
    const targetIndex = 250 + winnerIndex;
    const targetOffset = targetIndex * itemWidth;

    startTimeRef.current = performance.now();
    setOffset(0);

    const animate = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(elapsed / spinDuration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentOffset = eased * targetOffset;
      setOffset(currentOffset);

      // Tick sound on each name pass
      const currentIndex = Math.floor(currentOffset / itemWidth);
      if (currentIndex !== lastTickIndex.current && progress < 0.9) {
        lastTickIndex.current = currentIndex;
        if (currentIndex % 3 === 0) playTickSound(); // every 3rd for less spam
      }

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        if (!resultReported.current) {
          resultReported.current = true;
          onResultStable(names[winnerIndex]);
        }
      }
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [spinning, names, spinDuration, onResultStable]);

  if (names.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl h-24 w-full text-lg font-medium opacity-50"
        style={{ background: theme.wheelBg, color: theme.wheelText }}
      >
        Legg til navn i innstillinger
      </div>
    );
  }

  // Find center item based on container width
  const containerWidth = containerRef.current?.clientWidth || 800;
  const centerOffset = offset - containerWidth / 2 + itemWidth / 2;
  const centerIndex = Math.round(offset / itemWidth);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl h-24 w-full"
      style={{ background: theme.wheelBg }}
    >
      {/* Gradient overlays left/right */}
      <div
        className="absolute inset-y-0 left-0 w-24 z-10 pointer-events-none"
        style={{
          background: `linear-gradient(to right, ${theme.wheelBg}, transparent)`,
        }}
      />
      <div
        className="absolute inset-y-0 right-0 w-24 z-10 pointer-events-none"
        style={{
          background: `linear-gradient(to left, ${theme.wheelBg}, transparent)`,
        }}
      />

      {/* Center indicator — vertical line */}
      <div
        className="absolute top-1 bottom-1 z-20 rounded-xl pointer-events-none border-2"
        style={{
          left: "50%",
          width: `${itemWidth}px`,
          transform: "translateX(-50%)",
          borderColor: theme.wheelAccent,
          background: `${theme.wheelSelectedBg}33`,
        }}
      />

      {/* Pointer triangle top */}
      <div
        className="absolute top-0 z-30 pointer-events-none"
        style={{
          left: "50%",
          transform: "translateX(-50%)",
          width: 0,
          height: 0,
          borderLeft: "10px solid transparent",
          borderRight: "10px solid transparent",
          borderTop: `14px solid ${theme.wheelAccent}`,
        }}
      />

      {/* Scrolling names horizontally */}
      <div
        className="absolute inset-y-0 flex"
        style={{
          transform: `translateX(${-offset + containerWidth / 2 - itemWidth / 2}px)`,
        }}
      >
        {displayNames.map((name, i) => {
          const isCenter = i === centerIndex;
          return (
            <div
              key={i}
              className="flex items-center justify-center font-bold text-xl shrink-0 transition-colors duration-75"
              style={{
                width: `${itemWidth}px`,
                height: "100%",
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
