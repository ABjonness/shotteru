import { Theme } from "./themes";

export interface Team {
  id: string;
  name: string;
  flag: string;
  primary: string;
  secondary: string;
  accent: string;
}

export const teams: Team[] = [
  { id: "norge", name: "Norge", flag: "🇳🇴", primary: "#BA0C2F", secondary: "#00205B", accent: "#FFFFFF" },
  { id: "brasil", name: "Brasil", flag: "🇧🇷", primary: "#009739", secondary: "#FEDD00", accent: "#002776" },
  { id: "argentina", name: "Argentina", flag: "🇦🇷", primary: "#75AADB", secondary: "#FFFFFF", accent: "#F6B40E" },
  { id: "tyskland", name: "Tyskland", flag: "🇩🇪", primary: "#000000", secondary: "#DD0000", accent: "#FFCC00" },
  { id: "frankrike", name: "Frankrike", flag: "🇫🇷", primary: "#002395", secondary: "#FFFFFF", accent: "#ED2939" },
  { id: "spania", name: "Spania", flag: "🇪🇸", primary: "#AA151B", secondary: "#F1BF00", accent: "#FFFFFF" },
  { id: "england", name: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", primary: "#FFFFFF", secondary: "#CF081F", accent: "#002366" },
  { id: "italia", name: "Italia", flag: "🇮🇹", primary: "#0066B3", secondary: "#FFFFFF", accent: "#009246" },
  { id: "portugal", name: "Portugal", flag: "🇵🇹", primary: "#006600", secondary: "#FF0000", accent: "#FFD700" },
  { id: "nederland", name: "Nederland", flag: "🇳🇱", primary: "#FF6600", secondary: "#FFFFFF", accent: "#21468B" },
  { id: "mexico", name: "Mexico", flag: "🇲🇽", primary: "#006847", secondary: "#FFFFFF", accent: "#CE1126" },
  { id: "japan", name: "Japan", flag: "🇯🇵", primary: "#002366", secondary: "#FFFFFF", accent: "#BC002D" },
  { id: "sorkorea", name: "Sør-Korea", flag: "🇰🇷", primary: "#CD2E3A", secondary: "#FFFFFF", accent: "#003478" },
  { id: "usa", name: "USA", flag: "🇺🇸", primary: "#002868", secondary: "#FFFFFF", accent: "#BF0A30" },
  { id: "kroatia", name: "Kroatia", flag: "🇭🇷", primary: "#FF0000", secondary: "#FFFFFF", accent: "#171796" },
  { id: "marokko", name: "Marokko", flag: "🇲🇦", primary: "#006233", secondary: "#C1272D", accent: "#FFFFFF" },
];

export function applyTeamColors(theme: Theme, team: Team): Theme {
  return {
    ...theme,
    bg: `linear-gradient(135deg, ${team.primary} 0%, ${team.secondary} 100%)`,
    accent: team.accent,
    wheelBg: team.primary,
    wheelText: team.accent,
    wheelAccent: team.secondary,
    wheelSelectedBg: team.secondary,
    wheelSelectedText: team.primary,
  };
}
