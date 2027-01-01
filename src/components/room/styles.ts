import type { CSSProperties } from "react";
import { autoTheme } from "@/lib/autoTheme";
import { teams, applyTeamColors } from "@/lib/teams";
import { themes, type Theme } from "@/lib/themes";
import { themeTokens, tokensToCss } from "@/lib/themeTokens";

const focus = "outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]";

/** Minst 44 px høyt, også når rem er liten. */
const button = `inline-flex items-center justify-center gap-2 rounded-xl px-4 min-h-[max(48px,3rem)] min-w-[max(48px,3rem)] font-bold text-[max(16px,1.0625rem)] leading-tight touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed ${focus}`;

export const ui = {
  focus,
  primary: `${button} bg-[var(--accent-bg)] text-[var(--accent-text)] border-2 border-[var(--btn-text)]`,
  secondary: `${button} bg-[var(--btn-bg)] text-[var(--btn-text)] border-2 border-transparent`,
  link: `inline-flex items-center min-h-[max(44px,2.75rem)] underline underline-offset-4 rounded ${focus}`,
  // 16 px er grensen der iPhone slutter å zoome inn på felt.
  input: `w-full rounded-xl border-2 border-[var(--panel-muted)] bg-[var(--panel)] text-[var(--panel-text)] placeholder:text-[var(--panel-muted)] px-4 min-h-[max(48px,3rem)] text-[max(16px,1.125rem)] ${focus}`,
  card: "rounded-2xl bg-[var(--btn-bg)] text-[var(--btn-text)] p-4",
  error: "rounded-xl border-2 border-[var(--danger)] p-3 font-semibold",
};

export function findTheme(themeId?: string | null, teamId?: string | null): Theme {
  const theme = themes.find((t) => t.id === themeId) ?? autoTheme();
  const team = theme.id === "fotballvm" ? teams.find((t) => t.id === teamId) : undefined;
  return team ? applyTeamColors(theme, team) : theme;
}

export const themeStyle = (theme: Theme) => tokensToCss(themeTokens(theme)) as CSSProperties;
