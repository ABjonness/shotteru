import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AUTO, autoTheme, msToNextDay } from "@/lib/autoTheme";
import { applyTeamColors, teams, type Team } from "@/lib/teams";
import { themes, type Theme } from "@/lib/themes";
import { themeTokens, tokensToCss, type ThemeTokens } from "@/lib/themeTokens";

interface ThemeContextType {
  theme: Theme;
  /** Lesbare farger for temaet. Ligger også som CSS-variabler på <html>. */
  tokens: ThemeTokens;
  /** Sant når temaet følger kalenderen. */
  auto: boolean;
  /** Id-en til et tema, eller AUTO. */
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
  auto: true,
  setThemeById: () => {},
  selectedTeam: null,
  setTeam: () => {},
});

export const useTheme = () => useContext(ThemeContext);

/** Temaet fra kalenderen. Følger med når siden står åpen til neste dag. */
function useCalendarTheme(): Theme {
  const [theme, setTheme] = useState(() => autoTheme());
  useEffect(() => {
    let timer = 0;
    const update = () => setTheme(autoTheme());
    const wait = () => {
      timer = window.setTimeout(() => {
        update();
        wait();
      }, msToNextDay(new Date()));
    };
    wait();
    // Timeren kan stå stille mens PC-en sover.
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return theme;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // null betyr automatisk. Det gjelder til noen velger et tema, og når det lagrede ikke finnes.
  const [chosen, setChosen] = useState(() => themes.find((t) => t.id === read(THEME_KEY)) ?? null);
  const calendarTheme = useCalendarTheme();
  const baseTheme = chosen ?? calendarTheme;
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
      const next = themes.find((t) => t.id === id) ?? null;
      if (!next && id !== AUTO) return;
      setChosen(next);
      write(THEME_KEY, next?.id ?? null);
      if (id !== "fotballvm") setTeam(null);
    };
    return { theme, tokens: themeTokens(theme), auto: !chosen, setThemeById, selectedTeam, setTeam };
  }, [baseTheme, chosen, selectedTeam]);

  // På <html>, slik at dialogene som ligger utenfor appens rot, også får fargene.
  useLayoutEffect(() => {
    for (const [name, color] of Object.entries(tokensToCss(value.tokens))) {
      document.documentElement.style.setProperty(name, color);
    }
  }, [value.tokens]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
