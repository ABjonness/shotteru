import React, { useCallback, useEffect, useRef, useState } from "react";
import RouletteWheel from "./RouletteWheel";
import { useTheme } from "./ThemeProvider";
import { playSpinStart, playSpinStop } from "@/lib/sounds";
import confetti from "canvas-confetti";
import FootballEvents from "./FootballEvents";

interface RouletteDisplayProps {
  names: string[];
  maxWheels: number;
  minTime: number;
  maxTime: number;
  running: boolean;
  onResults: (results: string[]) => void;
}

const RouletteDisplay: React.FC<RouletteDisplayProps> = ({
  names,
  maxWheels,
  minTime,
  maxTime,
  running,
  onResults,
}) => {
  const { theme } = useTheme();
  const [spinning, setSpinning] = useState(false);
  const [wheelCount, setWheelCount] = useState(1);
  const [results, setResults] = useState<(string | null)[]>([]);
  const [spinCount, setSpinCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const resultsRef = useRef<(string | null)[]>([]);

  const scheduleNext = useCallback(() => {
    if (!running || names.length === 0) return;
    const delay = (minTime + Math.random() * (maxTime - minTime)) * 1000;
    timerRef.current = setTimeout(() => {
      const count = Math.floor(Math.random() * maxWheels) + 1;
      setWheelCount(count);
      resultsRef.current = new Array(count).fill(null);
      setResults(new Array(count).fill(null));
      setSpinning(true);
      setSpinCount((c) => c + 1);
      playSpinStart(theme.id);
    }, delay);
  }, [running, names, minTime, maxTime, maxWheels, theme.id]);

  useEffect(() => {
    if (running && names.length > 0) {
      scheduleNext();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [running, scheduleNext, names.length]);

  const handleResult = useCallback(
    (index: number, name: string) => {
      resultsRef.current[index] = name;
      setResults([...resultsRef.current]);

      if (resultsRef.current.every((r) => r !== null)) {
        setSpinning(false);
        playSpinStop(theme.id);
        onResults(resultsRef.current as string[]);
        confetti({
          particleCount: 150,
          spread: 90,
          origin: { y: 0.6 },
          colors: [theme.accent, theme.wheelAccent, theme.text],
        });
        setTimeout(() => scheduleNext(), 2000);
      }
    },
    [onResults, scheduleNext, theme]
  );

  return (
    <div className="w-full flex flex-col items-center gap-6">
      {theme.id === "fotballvm" && <FootballEvents names={names} spinCount={spinCount} />}
      <div
        className="text-center text-lg font-semibold px-4 py-2 rounded-full"
        style={{
          color: theme.text,
          background: theme.cardBg,
          backdropFilter: "blur(8px)",
        }}
      >
        {!running
          ? "⏸️ Trykk Start for å begynne"
          : spinning
          ? "🎰 Spinner..."
          : names.length === 0
          ? "Legg til navn først!"
          : "⏳ Venter på neste spin..."}
      </div>

      {/* Wheels — stacked vertically, each full width */}
      <div className="w-full flex flex-col gap-4">
        {Array.from({ length: spinning ? wheelCount : Math.min(maxWheels, 1) }).map((_, i) => (
          <RouletteWheel
            key={i}
            names={names}
            spinning={spinning}
            onResult={(name) => handleResult(i, name)}
            spinDuration={5500 + i * 1000}
          />
        ))}
      </div>

      {/* Show last results */}
      {!spinning && results.some((r) => r !== null) && (
        <div className="flex gap-3 flex-wrap justify-center animate-scale-in">
          {results
            .filter((r): r is string => r !== null)
            .map((name, i) => (
              <div
                key={i}
                className="text-3xl font-black px-6 py-3 rounded-2xl shadow-lg"
                style={{
                  background: theme.wheelSelectedBg,
                  color: theme.wheelSelectedText,
                }}
              >
                🥃 {name}
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default RouletteDisplay;
