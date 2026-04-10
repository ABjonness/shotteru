import { Theme } from "./themes";

export interface Team {
  id: string;
  name: string;
  flag: string;
  primary: string;
  secondary: string;
  accent: string;
  starPlayer: string;
}

export const teams: Team[] = [
  { id: "norge", name: "Norge", flag: "🇳🇴", primary: "#BA0C2F", secondary: "#00205B", accent: "#FFFFFF", starPlayer: "Erling Haaland" },
  { id: "brasil", name: "Brasil", flag: "🇧🇷", primary: "#009739", secondary: "#FEDD00", accent: "#002776", starPlayer: "Neymar Jr" },
  { id: "argentina", name: "Argentina", flag: "🇦🇷", primary: "#75AADB", secondary: "#FFFFFF", accent: "#F6B40E", starPlayer: "Lionel Messi" },
  { id: "tyskland", name: "Tyskland", flag: "🇩🇪", primary: "#000000", secondary: "#DD0000", accent: "#FFCC00", starPlayer: "Toni Kroos" },
  { id: "frankrike", name: "Frankrike", flag: "🇫🇷", primary: "#002395", secondary: "#FFFFFF", accent: "#ED2939", starPlayer: "Kylian Mbappé" },
  { id: "spania", name: "Spania", flag: "🇪🇸", primary: "#AA151B", secondary: "#F1BF00", accent: "#FFFFFF", starPlayer: "Lamine Yamal" },
  { id: "england", name: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", primary: "#FFFFFF", secondary: "#CF081F", accent: "#002366", starPlayer: "Jude Bellingham" },
  { id: "italia", name: "Italia", flag: "🇮🇹", primary: "#0066B3", secondary: "#FFFFFF", accent: "#009246", starPlayer: "Gianluigi Donnarumma" },
  { id: "portugal", name: "Portugal", flag: "🇵🇹", primary: "#006600", secondary: "#FF0000", accent: "#FFD700", starPlayer: "Cristiano Ronaldo" },
  { id: "nederland", name: "Nederland", flag: "🇳🇱", primary: "#FF6600", secondary: "#FFFFFF", accent: "#21468B", starPlayer: "Virgil van Dijk" },
  { id: "mexico", name: "Mexico", flag: "🇲🇽", primary: "#006847", secondary: "#FFFFFF", accent: "#CE1126", starPlayer: "Hirving Lozano" },
  { id: "japan", name: "Japan", flag: "🇯🇵", primary: "#002366", secondary: "#FFFFFF", accent: "#BC002D", starPlayer: "Takefusa Kubo" },
  { id: "sorkorea", name: "Sør-Korea", flag: "🇰🇷", primary: "#CD2E3A", secondary: "#FFFFFF", accent: "#003478", starPlayer: "Son Heung-min" },
  { id: "usa", name: "USA", flag: "🇺🇸", primary: "#002868", secondary: "#FFFFFF", accent: "#BF0A30", starPlayer: "Christian Pulisic" },
  { id: "kroatia", name: "Kroatia", flag: "🇭🇷", primary: "#FF0000", secondary: "#FFFFFF", accent: "#171796", starPlayer: "Luka Modrić" },
  { id: "marokko", name: "Marokko", flag: "🇲🇦", primary: "#006233", secondary: "#C1272D", accent: "#FFFFFF", starPlayer: "Achraf Hakimi" },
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
