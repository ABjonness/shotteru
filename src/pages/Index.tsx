import React, { useState, useCallback, useEffect } from "react";
import { ThemeProvider, useTheme } from "@/components/ThemeProvider";
import RouletteDisplay from "@/components/RouletteDisplay";
import HistoryList from "@/components/HistoryList";
import SettingsPanel from "@/components/SettingsPanel";
import { Settings, Play, Pause, Maximize, Minimize } from "lucide-react";
import ThemeBackground from "@/components/ThemeBackground";
import ThemeBanner from "@/components/ThemeBanner";
import TeamWatermark from "@/components/TeamWatermark";
import FlagSvg from "@/components/FlagSvg";

const ShotterudApp: React.FC = () => {
  const { theme, selectedTeam } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [liveGoalTrigger, setLiveGoalTrigger] = useState(() => localStorage.getItem("shotterud-liveGoal") === "true");
  const [running, setRunning] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  // Persisted settings
  const [names, setNames] = useState<string[]>(() => {
    const saved = localStorage.getItem("shotterud-names");
    return saved ? JSON.parse(saved) : [];
  });
  const [minTime, setMinTime] = useState(() => Number(localStorage.getItem("shotterud-minTime") || "180"));
  const [maxTime, setMaxTime] = useState(() => Number(localStorage.getItem("shotterud-maxTime") || "600"));
  const [maxWheels, setMaxWheels] = useState(() => Number(localStorage.getItem("shotterud-maxWheels") || "3"));

  useEffect(() => localStorage.setItem("shotterud-names", JSON.stringify(names)), [names]);
  useEffect(() => localStorage.setItem("shotterud-minTime", String(minTime)), [minTime]);
  useEffect(() => localStorage.setItem("shotterud-maxTime", String(maxTime)), [maxTime]);
  useEffect(() => localStorage.setItem("shotterud-maxWheels", String(maxWheels)), [maxWheels]);
  useEffect(() => localStorage.setItem("shotterud-liveGoal", String(liveGoalTrigger)), [liveGoalTrigger]);

  const handleResults = useCallback((results: string[]) => {
    setHistory((prev) => [...results, ...prev]);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center p-4 md:p-8 transition-all duration-500 relative"
      style={{ background: theme.bg, color: theme.text, minHeight: "100dvh" }}
    >
      <ThemeBackground />
      <TeamWatermark />
      {/* Theme Banner */}
      <div className="w-full" style={{ position: "relative", zIndex: 1 }}>
        <ThemeBanner />
      </div>

      {/* Header */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-6" style={{ position: "relative", zIndex: 1 }}>
        <div className="flex items-center gap-3">
          {selectedTeam && theme.id === "fotballvm" && (
            <div className="rounded-lg overflow-hidden shadow-lg border border-white/20">
              <FlagSvg teamId={selectedTeam.id} size={56} />
            </div>
          )}
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">
            {selectedTeam && theme.id === "fotballvm" ? `${selectedTeam.flag} Shotteru` : "🥃 Shotteru"}
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setRunning(!running)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-lg transition-all shadow-lg"
            style={{
              background: running ? "rgba(255,255,255,0.2)" : theme.accent,
              color: running ? theme.text : "#FFFFFF",
            }}
          >
            {running ? <Pause size={20} /> : <Play size={20} />}
            {running ? "Stopp" : "Start"}
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-3 rounded-xl transition-all"
            style={{ background: "rgba(255,255,255,0.1)" }}
          >
            {fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-3 rounded-xl transition-all"
            style={{ background: "rgba(255,255,255,0.1)" }}
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* History */}
      <div className="w-full max-w-4xl mb-6" style={{ position: "relative", zIndex: 1 }}>
        <HistoryList history={history} onClear={() => setHistory([])} />
      </div>

      {/* Roulette */}
      <div className="w-full max-w-4xl flex-1 flex items-center justify-center" style={{ position: "relative", zIndex: 1 }}>
        <RouletteDisplay
          names={names}
          maxWheels={maxWheels}
          minTime={minTime}
          maxTime={maxTime}
          running={running}
          onResults={handleResults}
          liveGoalTrigger={liveGoalTrigger}
        />
      </div>

      {/* Settings */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        names={names}
        onNamesChange={setNames}
        minTime={minTime}
        maxTime={maxTime}
        onTimeChange={(min, max) => {
          setMinTime(min);
          setMaxTime(max);
        }}
        maxWheels={maxWheels}
        onMaxWheelsChange={setMaxWheels}
        liveGoalTrigger={liveGoalTrigger}
        onLiveGoalTriggerChange={setLiveGoalTrigger}
      />
    </div>
  );
};

const Index: React.FC = () => (
  <ThemeProvider>
    <ShotterudApp />
  </ThemeProvider>
);

export default Index;
