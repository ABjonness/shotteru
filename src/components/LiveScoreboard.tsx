import { canvasMeasure } from "@/lib/fitText";
import { isLive, matchStatus, pickMatches, type MatchInfo } from "@/lib/football";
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

const MAX_MATCHES = 5;

/** Fordeler bredden etter hva kortene trenger, så ett langt lagnavn kan låne plass av de korte. */
function cardWidths(needs: number[], total: number): number[] {
  const sum = needs.reduce((a, b) => a + b, 0);
  return needs.map((need) => (sum > total ? (need / sum) * total : need + (total - sum) / needs.length));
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
  const slot = (wheelWidth - (MAX_MATCHES - 1) * 0.8 * u) / MAX_MATCHES;
  const widths = wide
    ? cardWidths(
        cards.map(({ m, taken, status }) =>
          Math.max(
            ...[m.homeTeam, m.awayTeam].map((team) => canvasMeasure(team, `700 ${base}px ${family}`) * 1.03 + taken),
            canvasMeasure(status, `700 ${1.5 * u}px ${family}`) * 1.03 + 2 * u,
          ),
        ),
        slot * cards.length,
      )
    : cards.map(() => wheelWidth);
  const message = error ?? (shown.length ? null : loading ? "Henter kamper" : "Ingen kamper i dag");

  return (
    <section className="s-kamper" aria-label="Kamper" data-testid="kamper">
      <div className="s-kampmelding">
        {message && <p role="status">{message}</p>}
        {children}
      </div>
      <ul>
        {cards.map(({ m, taken, notStarted, status }, n) => {
          return (
            <li key={m.id} style={wide ? { width: widths[n] } : undefined} className="s-kamp" data-testid="kamp" data-live={isLive(m)}>
              {([[m.homeTeam, m.homeScore], [m.awayTeam, m.awayScore]] as const).map(([team, score], i) => (
                <span key={i} className="s-lag">
                  <FitText text={team} maxWidth={widths[n] - taken} base={base} min={(wide ? 1.1 : 1.4) * u} weight={700} />
                  {!notStarted && <b>{score ?? 0}</b>}
                </span>
              ))}
              <span className="s-kampstatus">
                <FitText text={status} maxWidth={widths[n] - 2 * u} base={1.5 * u} min={1.1 * u} weight={isLive(m) ? 700 : 400} />
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default LiveScoreboard;
