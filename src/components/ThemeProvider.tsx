import React, { createContext, useContext, useState } from "react";
import { Theme, themes } from "@/lib/themes";

interface ThemeContextType {
  theme: Theme;
  setThemeById: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: themes[0],
  setThemeById: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("shotterud-theme");
    return themes.find((t) => t.id === saved) || themes[0];
  });

  const setThemeById = (id: string) => {
    const t = themes.find((th) => th.id === id);
    if (t) {
      setTheme(t);
      localStorage.setItem("shotterud-theme", id);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setThemeById }}>
      {children}
    </ThemeContext.Provider>
  );
};
