import { Check } from "lucide-react";
import type { useFootballFilter } from "@/hooks/useFootballFilter";
import { isLive, pickMatches, type MatchInfo } from "@/lib/football";
import { BUTTON, FOCUS_WITHIN, MUTED, ROW } from "./styles";

function matchStatus(match: MatchInfo): string {
  const score = match.homeScore === null || match.awayScore === null ? "" : ` ${match.homeScore}-${match.awayScore}`;
  if (isLive(match)) return `Spilles nå${score}`;
  if (match.status === "FINISHED") return `Ferdig${score}`;
  if (match.status === "POSTPONED") return "Utsatt";
  if (match.status === "CANCELLED") return "Avlyst";
  const start = new Date(match.utcDate);
  return Number.isNaN(start.getTime())
    ? "Ikke startet"
    : `Starter ${start.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" })}`;
}

interface Props {
  matches: MatchInfo[];
  football: ReturnType<typeof useFootballFilter>;
  error?: string | null;
}

const FootballOptions = ({ matches, football, error }: Props) => {
  const { excluded, setIncluded, includeAll } = football;
  return (
    <>
      {error && <p className="font-bold">Fikk ikke hentet kamper. Prøver igjen av seg selv.</p>}
      {matches.length === 0 ? (
        !error && <p>Ingen kamper i dag.</p>
      ) : (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2">Mål i kampene som er krysset av, gir spinn.</legend>
          {pickMatches(matches, matches.length).map((match) => (
            <label key={match.id} className={`relative flex min-h-[max(48px,3rem)] items-center gap-3 px-3 py-2 ${ROW} ${FOCUS_WITHIN}`}>
              <input
                type="checkbox"
                checked={!excluded.includes(match.id)}
                onChange={(e) => setIncluded(match.id, e.target.checked)}
                className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <span
                aria-hidden
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded border-2 border-current [&>svg]:invisible peer-checked:[&>svg]:visible"
              >
                <Check className="h-5 w-5" strokeWidth={4} />
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="font-bold">
                  {match.homeTeam} mot {match.awayTeam}
                </span>{" "}
                <span className={`block text-sm ${MUTED}`}>{matchStatus(match)}</span>
              </span>
            </label>
          ))}
          <button type="button" onClick={includeAll} className={`${BUTTON} self-start`}>
            Velg alle
          </button>
        </fieldset>
      )}
    </>
  );
};

export default FootballOptions;
