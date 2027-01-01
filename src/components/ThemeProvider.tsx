import React, { createContext, useContext, useLayoutEffect, useMemo, useState } from "react";
import { applyTeamColors, teams, type Team } from "@/lib/teams";
import { themes, type Theme } from "@/lib/themes";
import { themeTokens, tokensToCss, type ThemeTokens } from "@/lib/themeTokens";

interface ThemeContextType {
  theme: Theme;
  /** Lesbare farger for temaet. Ligger også som CSS-variabler på <html>. */
  tokens: ThemeTokens;
  setThemeById: (id: string) => void;
  selectedTeam: Team | null;
  setTeam: (teamId: string | null) => void;
}

const THEME_KEY = "shotterud-theme";
const TEAM_KEY = "shotterud-team";

// localStorage kan være sperret eller full. Da gjelder valget til siden lukkes.
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Se over.
  }
}

const ThemeContext = createContext<ThemeContextType>({
  theme: themes[0],
  tokens: themeTokens(themes[0]),
  setThemeById: () => {},
  selectedTeam: null,
  setTeam: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [baseTheme, setBaseTheme] = useState(() => themes.find((t) => t.id === read(THEME_KEY)) ?? themes[0]);
  const [selectedTeam, setSelectedTeam] = useState(() => (baseTheme.id === "fotballvm" && teams.find((t) => t.id === read(TEAM_KEY))) || null);

  const value = useMemo(() => {
    const theme =
      baseTheme.id === "fotballvm" && selectedTeam ? applyTeamColors(baseTheme, selectedTeam) : baseTheme;
    const setTeam = (teamId: string | null) => {
      const team = teams.find((t) => t.id === teamId) ?? null;
      setSelectedTeam(team);
      write(TEAM_KEY, team?.id ?? null);
    };
    const setThemeById = (id: string) => {
      const next = themes.find((t) => t.id === id);
      if (!next) return;
      setBaseTheme(next);
      write(THEME_KEY, id);
      if (id !== "fotballvm") setTeam(null);
    };
    return { theme, tokens: themeTokens(theme), setThemeById, selectedTeam, setTeam };
  }, [baseTheme, selectedTeam]);

  // På <html>, slik at dialogene som ligger utenfor appens rot, også får fargene.
  useLayoutEffect(() => {
    for (const [name, color] of Object.entries(tokensToCss(value.tokens))) {
      document.documentElement.style.setProperty(name, color);
    }
  }, [value.tokens]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
