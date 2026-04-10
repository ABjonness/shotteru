import React from "react";
import { useTheme } from "./ThemeProvider";

import { X } from "lucide-react";

interface HistoryListProps {
  history: string[];
  onClear?: () => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ history, onClear }) => {
  const { theme } = useTheme();

  if (history.length === 0) return null;

  // Count occurrences
  const counts: Record<string, number> = {};
  history.forEach((n) => {
    counts[n] = (counts[n] || 0) + 1;
  });

  return (
    <div
      className="w-full rounded-2xl p-4 backdrop-blur-md relative"
      style={{ background: theme.cardBg }}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold opacity-70" style={{ color: theme.text }}>
          📋 Historikk ({history.length} shots)
        </h3>
        {onClear && (
          <button
            onClick={onClear}
            className="p-1 rounded-lg transition-all hover:scale-110"
            style={{ background: "rgba(255,255,255,0.1)", color: theme.text }}
            title="Tøm historikk"
          >
            <X size={16} />
          </button>
        )}
      </div>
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
