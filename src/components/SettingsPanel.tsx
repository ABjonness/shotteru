import React, { useState } from "react";
import { useTheme } from "./ThemeProvider";
import { themes } from "@/lib/themes";
import { teams } from "@/lib/teams";
import { X, Plus, Trash2 } from "lucide-react";
import FlagSvg from "./FlagSvg";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  names: string[];
  onNamesChange: (names: string[]) => void;
  minTime: number;
  maxTime: number;
  onTimeChange: (min: number, max: number) => void;
  maxWheels: number;
  onMaxWheelsChange: (n: number) => void;
  liveGoalTrigger: boolean;
  onLiveGoalTriggerChange: (v: boolean) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  open,
  onClose,
  names,
  onNamesChange,
  minTime,
  maxTime,
  onTimeChange,
  maxWheels,
  onMaxWheelsChange,
  liveGoalTrigger,
  onLiveGoalTriggerChange,
}) => {
  const { theme, setThemeById, selectedTeam, setTeam } = useTheme();
  const [newName, setNewName] = useState("");

  if (!open) return null;

  const addName = () => {
    const trimmed = newName.trim();
    if (trimmed) {
      onNamesChange([...names, trimmed]);
      setNewName("");
    }
  };

  const removeName = (index: number) => {
    onNamesChange(names.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      {/* Panel */}
      <div
        className="relative ml-auto w-full max-w-md h-full overflow-y-auto animate-slide-in-right"
        style={{ background: theme.wheelBg, color: theme.wheelText }}
      >
        <div className="p-6 flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">⚙️ Innstillinger</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:opacity-70">
              <X size={24} />
            </button>
          </div>

          {/* Names */}
          <div>
            <h3 className="font-bold mb-2">👥 Deltakere</h3>
            <div className="flex gap-2 mb-3">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addName()}
                placeholder="Legg til navn..."
                className="flex-1 px-3 py-2 rounded-lg bg-black/20 border-none outline-none placeholder:opacity-50"
                style={{ color: theme.wheelText }}
              />
              <button
                onClick={addName}
                className="px-3 py-2 rounded-lg font-bold"
                style={{ background: theme.wheelAccent, color: theme.wheelSelectedText }}
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="flex flex-col gap-1">
              {names.map((name, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between px-3 py-2 rounded-lg"
                  style={{ background: "rgba(255,255,255,0.05)" }}
                >
                  <span>{name}</span>
                  <button onClick={() => removeName(i)} className="opacity-50 hover:opacity-100">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {names.length === 0 && (
                <p className="opacity-50 text-sm">Ingen deltakere lagt til ennå</p>
              )}
            </div>
          </div>

          {/* Time interval */}
          <div>
            <h3 className="font-bold mb-2">⏱️ Tidsintervall</h3>
            <p className="text-sm opacity-70 mb-3">
              Spinner tilfeldig mellom {formatTime(minTime)} og {formatTime(maxTime)}
            </p>
            <div className="flex flex-col gap-3">
              <label className="text-sm">
                Min: {formatTime(minTime)}
                <input
                  type="range"
                  min={0}
                  max={1800}
                  step={10}
                  value={minTime}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    onTimeChange(v, Math.max(v + 10, maxTime));
                  }}
                  className="w-full mt-1 accent-current"
                  style={{ accentColor: theme.wheelAccent }}
                />
              </label>
              <label className="text-sm">
                Maks: {formatTime(maxTime)}
                <input
                  type="range"
                  min={10}
                  max={1800}
                  step={10}
                  value={maxTime}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    onTimeChange(Math.min(minTime, v - 10), v);
                  }}
                  className="w-full mt-1"
                  style={{ accentColor: theme.wheelAccent }}
                />
              </label>
            </div>
          </div>

          {/* Max wheels */}
          <div>
            <h3 className="font-bold mb-2">🎰 Maks antall hjul</h3>
            <div className="flex gap-2">
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  onClick={() => onMaxWheelsChange(n)}
                  className="flex-1 py-3 rounded-xl font-bold text-lg transition-all"
                  style={{
                    background: maxWheels === n ? theme.wheelAccent : "rgba(255,255,255,0.1)",
                    color: maxWheels === n ? theme.wheelSelectedText : theme.wheelText,
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Themes */}
          <div>
            <h3 className="font-bold mb-2">🎨 Tema</h3>
            <div className="grid grid-cols-2 gap-2">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setThemeById(t.id)}
                  className="flex items-center gap-2 px-3 py-3 rounded-xl text-left transition-all border-2"
                  style={{
                    background: t.wheelBg,
                    color: t.wheelText,
                    borderColor: theme.id === t.id ? t.wheelAccent : "transparent",
                  }}
                >
                  <span className="text-xl">{t.emoji}</span>
                  <span className="font-medium text-sm">{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Live goal trigger – only for Fotball-VM */}
          {theme.id === "fotballvm" && (
            <div>
              <h3 className="font-bold mb-2">📡 Live mål-trigger</h3>
              <p className="text-sm opacity-70 mb-3">
                Spinner automatisk når det scores mål i ekte kamper (krever API-nøkkel fra football-data.org)
              </p>
              <button
                onClick={() => onLiveGoalTriggerChange(!liveGoalTrigger)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all"
                style={{
                  background: liveGoalTrigger ? theme.wheelAccent : "rgba(255,255,255,0.1)",
                  color: liveGoalTrigger ? theme.wheelSelectedText : theme.wheelText,
                }}
              >
                <span className="font-medium">{liveGoalTrigger ? "✅ Aktivert" : "Av"}</span>
              </button>
            </div>
          )}


          {theme.id === "fotballvm" && (
            <div>
              <h3 className="font-bold mb-3">⚽ Velg lag</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setTeam(null)}
                  className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl transition-all border-2"
                  style={{
                    background: "rgba(255,255,255,0.1)",
                    color: theme.wheelText,
                    borderColor: !selectedTeam ? theme.wheelAccent : "transparent",
                  }}
                >
                  <span className="text-4xl">🏆</span>
                  <span className="font-bold text-sm">Standard</span>
                </button>
                {teams.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTeam(t.id)}
                    className="relative flex items-center gap-2 p-2 rounded-xl transition-all border-2 overflow-hidden group"
                    style={{
                      background: `linear-gradient(135deg, ${t.primary} 0%, ${t.secondary} 100%)`,
                      borderColor: selectedTeam?.id === t.id ? t.accent : "transparent",
                      boxShadow: selectedTeam?.id === t.id ? `0 0 12px ${t.accent}66` : "none",
                    }}
                  >
                    {/* SVG flag */}
                    <div className="rounded overflow-hidden shadow-sm border border-white/20 flex-shrink-0">
                      <FlagSvg teamId={t.id} size={48} />
                    </div>
                    {/* Country name */}
                    <span
                      className="font-bold text-xs drop-shadow-md"
                      style={{ color: t.accent }}
                    >
                      {t.name}
                    </span>
                    {/* Selected indicator */}
                    {selectedTeam?.id === t.id && (
                      <div
                        className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shadow"
                        style={{ background: t.accent, color: t.primary }}
                      >
                        ✓
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}min`;
  return `${m}min ${s}s`;
}

export default SettingsPanel;
