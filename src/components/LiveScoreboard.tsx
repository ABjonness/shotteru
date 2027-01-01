import { isLive, pickMatches, type MatchInfo } from "@/lib/football";
import FitText from "./game/FitText";
import type { Stage } from "./game/stage";

interface Props {
  matches: MatchInfo[];
  /** Kamper som ikke utløser spinn. */
  excluded: number[];
  error: string | null;
  loading: boolean;
  stage: Stage;
  children?: React.ReactNode;
}

const MAX_MATCHES = 5;

const clockTime = (utcDate: string) => {
  const date = new Date(utcDate);
  return Number.isNaN(date.getTime())
    ? "Kommer"
    : date.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo" });
};

function matchStatus(m: MatchInfo): string {
  if (m.status === "PAUSED") return "Pause";
  if (isLive(m)) return m.minute ? `${m.minute}. min` : "Nå";
  if (m.status === "FINISHED" || m.status === "AWARDED") return "Ferdig";
  if (m.status === "SCHEDULED" || m.status === "TIMED") return clockTime(m.utcDate);
  if (m.status === "SUSPENDED") return "Avbrutt";
  return m.status === "POSTPONED" ? "Utsatt" : "Avlyst";
}

/** Inntil fem kamper under hjulene. Feltet er like høyt med og uten kamper. */
const LiveScoreboard: React.FC<Props> = ({ matches, excluded, error, loading, stage, children }) => {
  const shown = pickMatches(matches, MAX_MATCHES);
  const { u, wide, wheelWidth } = stage;
  const cardWidth = wide ? (wheelWidth - (MAX_MATCHES - 1) * 0.8 * u) / MAX_MATCHES : wheelWidth;
  const message = error ?? (shown.length ? null : loading ? "Henter kamper" : "Ingen kamper i dag");

  return (
    <section className="s-kamper" aria-label="Kamper" data-testid="kamper">
      <div className="s-kampmelding">
        {message && <p role="status">{message}</p>}
        {children}
      </div>
      <ul>
        {shown.map((m) => {
          const notStarted = m.homeScore === null && m.awayScore === null && !isLive(m);
          return (
            <li key={m.id} className="s-kamp" data-testid="kamp" data-live={isLive(m)}>
              {([[m.homeTeam, m.homeScore], [m.awayTeam, m.awayScore]] as const).map(([team, score], i) => (
                <span key={i} className="s-lag">
                  <FitText text={team} maxWidth={cardWidth - (notStarted ? 2 : 3.7) * u} base={(wide ? 1.7 : 2) * u} min={(wide ? 1.1 : 1.4) * u} weight={700} />
                  {!notStarted && <b>{score ?? 0}</b>}
                </span>
              ))}
              <span className="s-kampstatus">
                {matchStatus(m)}
                {excluded.includes(m.id) && ", uten spinn"}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default LiveScoreboard;
