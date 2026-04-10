import React, { createContext, useContext, useState, useMemo } from "react";
import { Theme, themes } from "@/lib/themes";
import { Team, teams, applyTeamColors } from "@/lib/teams";

interface ThemeContextType {
  theme: Theme;
  setThemeById: (id: string) => void;
  selectedTeam: Team | null;
  setTeam: (teamId: string | null) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: themes[0],
  setThemeById: () => {},
  selectedTeam: null,
  setTeam: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [baseTheme, setBaseTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("shotterud-theme");
    return themes.find((t) => t.id === saved) || themes[0];
  });

  const [selectedTeam, setSelectedTeam] = useState<Team | null>(() => {
    const saved = localStorage.getItem("shotterud-team");
    return teams.find((t) => t.id === saved) || null;
  });

  const setThemeById = (id: string) => {
    const t = themes.find((th) => th.id === id);
    if (t) {
      setBaseTheme(t);
      localStorage.setItem("shotterud-theme", id);
      if (id !== "fotballvm") {
        setSelectedTeam(null);
        localStorage.removeItem("shotterud-team");
      }
    }
  };

  const setTeam = (teamId: string | null) => {
    if (teamId) {
      const t = teams.find((tm) => tm.id === teamId) || null;
      setSelectedTeam(t);
      localStorage.setItem("shotterud-team", teamId);
    } else {
      setSelectedTeam(null);
      localStorage.removeItem("shotterud-team");
    }
  };

  const theme = useMemo(() => {
    if (baseTheme.id === "fotballvm" && selectedTeam) {
      return applyTeamColors(baseTheme, selectedTeam);
    }
    return baseTheme;
  }, [baseTheme, selectedTeam]);

  return (
    <ThemeContext.Provider value={{ theme, setThemeById, selectedTeam, setTeam }}>
      {children}
    </ThemeContext.Provider>
  );
};
