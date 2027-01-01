import type { Goal, OutcomeId } from "@/lib/game";

/** text står under navnet i resultatet, short i listen over siste trekninger. */
export const OUTCOME_TEXT: Record<OutcomeId, { emoji: string; text: string; short: string }> = {
  shot: { emoji: "🥃", text: "tar en shot", short: "shot" },
  del: { emoji: "👉", text: "deler ut en shot", short: "delte ut" },
  vann: { emoji: "💧", text: "drikker vann", short: "vann" },
  slipp: { emoji: "😅", text: "slipper unna", short: "slapp unna" },
  alle: { emoji: "🍻", text: "alle drikker", short: "alle drakk" },
};

export const scoreLine = (g: Goal) => `${g.homeTeam} ${g.homeScore}–${g.awayScore} ${g.awayTeam}`;
