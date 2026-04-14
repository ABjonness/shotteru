import React, { useCallback, useEffect, useRef, useState } from "react";
import RouletteWheel from "./RouletteWheel";
import { useTheme } from "./ThemeProvider";
import { playSpinStart, playSpinStop } from "@/lib/sounds";
import confetti from "canvas-confetti";
import FootballEvents from "./FootballEvents";
import GoalAnimation from "./GoalAnimation";
import LiveScoreboard from "./LiveScoreboard";
import { useFootballGoals, type GoalEvent } from "@/hooks/useFootballGoals";

interface RouletteDisplayProps {
  names: string[];
  maxWheels: number;
  minTime: number;
  maxTime: number;
  running: boolean;
  onResults: (results: string[]) => void;
  liveGoalTrigger?: boolean;
}

const RouletteDisplay: React.FC<RouletteDisplayProps> = ({
  names,
  maxWheels,
  minTime,
  maxTime,
  running,
  onResults,
  liveGoalTrigger = false,
}) => {
  const { theme } = useTheme();
  const [spinning, setSpinning] = useState(false);
  const [wheelCount, setWheelCount] = useState(1);
  const [results, setResults] = useState<(string | null)[]>([]);
  const [spinCount, setSpinCount] = useState(0);
  const [activeGoal, setActiveGoal] = useState<GoalEvent | null>(null);
  const [goalStatusText, setGoalStatusText] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const resultsRef = useRef<(string | null)[]>([]);

  const isFootball = theme.id === "fotballvm";

  const { latestGoal, clearLatestGoal, matches, error: goalError } = useFootballGoals({
    enabled: isFootball && liveGoalTrigger,
    running,
  });

  const triggerSpin = useCallback(() => {
    if (names.length === 0) return;
    const count = Math.floor(Math.random() * maxWheels) + 1;
    setWheelCount(count);
    resultsRef.current = new Array(count).fill(null);
    setResults(new Array(count).fill(null));
    setSpinning(true);
    setSpinCount((c) => c + 1);
    playSpinStart(theme.id);
  }, [names, maxWheels, theme.id]);

  const scheduleNext = useCallback(() => {
    if (!running || names.length === 0) return;
    // If live goal trigger is on, don't schedule timer-based spins
    if (isFootball && liveGoalTrigger) return;

    const delay = (minTime + Math.random() * (maxTime - minTime)) * 1000;
    timerRef.current = setTimeout(() => {
      triggerSpin();
    }, delay);
  }, [running, names, minTime, maxTime, isFootball, liveGoalTrigger, triggerSpin]);

  // Handle live goal triggers
  useEffect(() => {
    if (latestGoal && running && !spinning && names.length > 0) {
      setActiveGoal(latestGoal);
      setGoalStatusText(`⚽ MÅL! ${latestGoal.team} scorer!`);
      clearLatestGoal();

      // Trigger spin after a short delay to let animation show
      setTimeout(() => {
        triggerSpin();
      }, 2000);

      // Clear status text after a while
      setTimeout(() => {
        setGoalStatusText(null);
      }, 8000);
    }
  }, [latestGoal, running, spinning, names.length, clearLatestGoal, triggerSpin]);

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

  const getStatusText = () => {
    if (goalStatusText) return goalStatusText;
    if (!running) return "⏸️ Trykk Start for å begynne";
    if (spinning) return "🎰 Spinner...";
    if (names.length === 0) return "Legg til navn først!";
    if (isFootball && liveGoalTrigger) return "📡 Venter på mål i live kamper...";
    return "⏳ Venter på neste spin...";
  };

  return (
    <div className="w-full flex flex-col items-center gap-6">
      {isFootball && <FootballEvents names={names} spinCount={spinCount} />}
      {isFootball && liveGoalTrigger && matches.length > 0 && (
        <LiveScoreboard matches={matches} />
      )}
      {activeGoal && (
        <GoalAnimation goal={activeGoal} onDone={() => setActiveGoal(null)} />
      )}

      <div
        className="text-center text-lg font-semibold px-4 py-2 rounded-full"
        style={{
          color: theme.text,
          background: theme.cardBg,
          backdropFilter: "blur(8px)",
        }}
      >
        {getStatusText()}
      </div>

      {/* Live goal error indicator */}
      {isFootball && liveGoalTrigger && goalError && (
        <div className="text-xs px-3 py-1 rounded-full bg-red-500/20 text-red-300">
          ⚠️ {goalError} — faller tilbake til vanlig modus
        </div>
      )}

      {/* Wheels */}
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

      {/* Results */}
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
