import React from "react";
import { useTheme } from "./ThemeProvider";

interface HistoryListProps {
  history: string[];
}

const HistoryList: React.FC<HistoryListProps> = ({ history }) => {
  const { theme } = useTheme();

  if (history.length === 0) return null;

  // Count occurrences
  const counts: Record<string, number> = {};
  history.forEach((n) => {
    counts[n] = (counts[n] || 0) + 1;
  });

  return (
    <div
      className="w-full rounded-2xl p-4 backdrop-blur-md"
      style={{ background: theme.cardBg }}
    >
      <h3 className="text-sm font-bold mb-2 opacity-70" style={{ color: theme.text }}>
        📋 Historikk ({history.length} shots)
      </h3>
      <div className="flex flex-wrap gap-2">
        {history.map((name, i) => (
          <span
            key={i}
            className="px-3 py-1 rounded-full text-sm font-medium"
            style={{
              background: `${theme.wheelAccent}33`,
              color: theme.text,
            }}
          >
            {name} {counts[name] > 1 && `(${counts[name]})`}
          </span>
        ))}
      </div>
    </div>
  );
};

export default HistoryList;
