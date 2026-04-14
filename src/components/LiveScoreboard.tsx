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

  return (
    <div
      className="w-full max-w-lg rounded-2xl p-4 text-sm space-y-3 shadow-xl border"
      style={{
        background: theme.cardBg,
        color: theme.text,
        backdropFilter: "blur(12px)",
        borderColor: `${theme.accent}33`,
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 pb-1 border-b" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
        <span className="text-lg">⚽</span>
        <span className="font-bold text-base tracking-wide uppercase" style={{ color: theme.accent }}>
          Kamper i dag
        </span>
        {liveMatches.length > 0 && (
          <span className="ml-auto flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: "rgba(34,197,94,0.2)", color: "#22c55e" }}>
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            {liveMatches.length} LIVE
          </span>
        )}
      </div>

      {!hasContent && (
        <div className="text-center py-2 opacity-50 text-sm">
          Ingen kamper funnet
        </div>
      )}

      {/* Live matches */}
      {liveMatches.length > 0 && (
        <div className="space-y-1.5">
          {liveMatches.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border"
              style={{ background: "rgba(34,197,94,0.08)", borderColor: "rgba(34,197,94,0.25)" }}
            >
              <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse shrink-0" />
              <span className="font-bold truncate flex-1 text-right">{m.homeTeam}</span>
              <span className="font-black text-lg min-w-[4rem] text-center" style={{ color: theme.accent }}>
                {m.homeScore ?? 0} – {m.awayScore ?? 0}
              </span>
              <span className="font-bold truncate flex-1">{m.awayTeam}</span>
              {m.minute != null && (
                <span className="text-xs font-bold px-1.5 py-0.5 rounded-md shrink-0" style={{ background: "rgba(34,197,94,0.2)", color: "#22c55e" }}>
                  {m.minute}'
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Scheduled matches */}
      {scheduledMatches.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wide opacity-50 flex items-center gap-1">
            🕐 Kommende
          </div>
          {scheduledMatches.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <span className="font-semibold truncate flex-1 text-right">{m.homeTeam}</span>
              <span className="font-bold text-xs min-w-[4rem] text-center opacity-50">
                vs
              </span>
              <span className="font-semibold truncate flex-1">{m.awayTeam}</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-md shrink-0" style={{ background: `${theme.accent}22`, color: theme.accent }}>
                {formatTime(m.utcDate)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Finished matches */}
      {finishedMatches.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wide opacity-50 flex items-center gap-1">
            ✅ Ferdigspilte
          </div>
          {finishedMatches.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-2 px-3 py-2 rounded-xl opacity-60"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <span className="font-semibold truncate flex-1 text-right">{m.homeTeam}</span>
              <span className="font-bold min-w-[4rem] text-center">
                {m.homeScore ?? 0} – {m.awayScore ?? 0}
              </span>
              <span className="font-semibold truncate flex-1">{m.awayTeam}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LiveScoreboard;
