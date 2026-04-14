import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { useTheme } from "./ThemeProvider";
import type { GoalEvent } from "@/hooks/useFootballGoals";

interface GoalAnimationProps {
  goal: GoalEvent;
  onDone: () => void;
}

const GoalAnimation: React.FC<GoalAnimationProps> = ({ goal, onDone }) => {
  const { theme } = useTheme();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Fire confetti
    confetti({
      particleCount: 200,
      spread: 120,
      origin: { y: 0.4 },
      colors: ["#FFD700", "#FF4500", "#00FF00", "#FFFFFF"],
    });

    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 500);
    }, 5000);

    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 0.5s ease-out",
      }}
    >
      <div
        className="flex flex-col items-center gap-4 p-8 rounded-3xl shadow-2xl"
        style={{
          background: "rgba(0,0,0,0.85)",
          backdropFilter: "blur(20px)",
          border: "3px solid #FFD700",
          animation: "goalPulse 0.6s ease-in-out infinite alternate",
        }}
      >
        <div className="text-6xl md:text-8xl font-black" style={{ color: "#FFD700" }}>
          ⚽ MÅL!
        </div>
        <div className="text-2xl md:text-4xl font-bold text-white">
          {goal.team}
        </div>
        <div className="text-xl md:text-2xl text-white/80">
          {goal.player !== "Ukjent spiller" && `${goal.player} `}
          {goal.minute > 0 && `(${goal.minute}')`}
        </div>
      </div>

      <style>{`
        @keyframes goalPulse {
          from { transform: scale(1); }
          to { transform: scale(1.05); }
        }
      `}</style>
    </div>
  );
};

export default GoalAnimation;
