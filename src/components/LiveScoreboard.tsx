import React from "react";
import { useTheme } from "./ThemeProvider";
import type { MatchInfo } from "@/hooks/useFootballGoals";

interface LiveScoreboardProps {
  matches: MatchInfo[];
}

const LiveScoreboard: React.FC<LiveScoreboardProps> = ({ matches }) => {
  const { theme } = useTheme();

  const liveStatuses = ["IN_PLAY", "LIVE", "PAUSED"];
  const liveMatches = matches.filter((m) => liveStatuses.includes(m.status));
  const scheduledMatches = matches.filter(
    (m) => m.status === "SCHEDULED" || m.status === "TIMED"
  );
  const finishedMatches = matches.filter((m) => m.status === "FINISHED");

  const hasContent = liveMatches.length > 0 || scheduledMatches.length > 0 || finishedMatches.length > 0;

  const formatTime = (utcDate: string) => {
    try {
      const d = new Date(utcDate);
      return d.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "??:??";
    }
  };

  if (!hasContent) {
    return (
      <div
        className="w-full max-w-md rounded-xl p-3 text-sm text-center opacity-60"
        style={{ background: theme.cardBg, color: theme.text, backdropFilter: "blur(8px)" }}
      >
        ⚽ Ingen kamper i dag
      </div>
    );
  }

  return (
    <div
      className="w-full max-w-md rounded-xl p-3 text-sm space-y-2"
      style={{
        background: theme.cardBg,
        color: theme.text,
        backdropFilter: "blur(8px)",
      }}
    >
      {liveMatches.length > 0 && (
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wide opacity-70 flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Live
          </div>
          {liveMatches.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg" style={{ background: "rgba(255,255,255,0.05)" }}>
              <span className="font-semibold truncate flex-1 text-right">{m.homeTeam}</span>
              <span className="font-black text-base min-w-[3rem] text-center" style={{ color: theme.accent }}>
                {m.homeScore ?? 0} – {m.awayScore ?? 0}
              </span>
              <span className="font-semibold truncate flex-1">{m.awayTeam}</span>
              {m.minute != null && (
                <span className="text-xs opacity-60 ml-1">{m.minute}'</span>
              )}
            </div>
          ))}
        </div>
      )}

      {scheduledMatches.length > 0 && (
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wide opacity-70 flex items-center gap-1">
            🕐 Kommende
          </div>
          {scheduledMatches.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg" style={{ background: "rgba(255,255,255,0.03)" }}>
              <span className="truncate flex-1 text-right">{m.homeTeam}</span>
              <span className="text-xs opacity-60 min-w-[3rem] text-center">
                vs
              </span>
              <span className="truncate flex-1">{m.awayTeam}</span>
              <span className="text-xs font-medium opacity-80 ml-1">
                {formatTime(m.utcDate)}
              </span>
            </div>
          ))}
        </div>
      )}

      {finishedMatches.length > 0 && (
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wide opacity-70 flex items-center gap-1">
            ✅ Ferdigspilte
          </div>
          {finishedMatches.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg opacity-60" style={{ background: "rgba(255,255,255,0.03)" }}>
              <span className="truncate flex-1 text-right">{m.homeTeam}</span>
              <span className="font-bold min-w-[3rem] text-center">
                {m.homeScore ?? 0} – {m.awayScore ?? 0}
              </span>
              <span className="truncate flex-1">{m.awayTeam}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LiveScoreboard;
