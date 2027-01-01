import { cardWidths, GAP, MAX_MATCHES } from "@/lib/cardWidths";
import { canvasMeasure } from "@/lib/fitText";
import { isLive, matchStatus, pickMatches, shortTeam, type MatchInfo } from "@/lib/football";
import FitText from "./game/FitText";
import { fontFamily, type Stage } from "./game/stage";

interface Props {
  matches: MatchInfo[];
  /** Kamper som ikke utløser spinn. */
  excluded: number[];
  error: string | null;
  loading: boolean;
  stage: Stage;
  children?: React.ReactNode;
}

/** Inntil fem kamper under hjulene. Feltet er like høyt med og uten kamper. */
const LiveScoreboard: React.FC<Props> = ({ matches, excluded, error, loading, stage, children }) => {
  const shown = pickMatches(matches, MAX_MATCHES);
  const { u, wide, wheelWidth } = stage;
  const cards = shown.map((m) => {
    const notStarted = m.homeScore === null && m.awayScore === null && !isLive(m);
    return { m, taken: (notStarted ? 2 : 3.7) * u, notStarted, status: matchStatus(m) + (excluded.includes(m.id) ? ", uten spinn" : "") };
  });
  const base = (wide ? 1.7 : 2) * u;
  const family = fontFamily();
  const min = (wide ? 1.25 : 1.4) * u;
  const need = ({ m, taken, status }: (typeof cards)[number], size: number, small: number) =>
    Math.max(
      ...[m.homeTeam, m.awayTeam].map((team) => canvasMeasure(shortTeam(team), `700 ${size}px ${family}`) * 1.03 + taken),
      canvasMeasure(status, `700 ${small}px ${family}`) * 1.03 + 2 * u,
    );
  const widths = wide
    ? cardWidths(cards.map((c) => ({ min: need(c, min, 1.2 * u), full: need(c, base, 1.5 * u) })), wheelWidth, GAP * u)
    : cards.map(() => wheelWidth);
  const message = error ?? (shown.length ? null : loading ? "Henter kamper" : "Ingen kamper i dag");

  return (
    <section className="s-kamper" aria-label="Kamper" data-testid="kamper">
      <div className="s-kampmelding">
        {message && <p role="status">{message}</p>}
        {children}
      </div>
      <ul>
        {cards.slice(0, widths.length).map(({ m, taken, notStarted, status }, n) => {
          return (
            <li key={m.id} style={wide ? { width: widths[n] } : undefined} className="s-kamp" data-testid="kamp" data-live={isLive(m)}>
              {([[m.homeTeam, m.homeScore], [m.awayTeam, m.awayScore]] as const).map(([team, score], i) => (
                <span key={i} className="s-lag">
                  <FitText text={shortTeam(team)} maxWidth={widths[n] - taken} base={base} min={min} weight={700} />
                  {!notStarted && <b>{score ?? 0}</b>}
                </span>
              ))}
              <span className="s-kampstatus">
                <FitText text={status} maxWidth={widths[n] - 2 * u} base={1.5 * u} min={1.2 * u} weight={isLive(m) ? 700 : 400} />
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default LiveScoreboard;
