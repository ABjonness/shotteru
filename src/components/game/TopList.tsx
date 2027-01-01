import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Pause, Trash2 } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { displayName, topList, type GameHistory, type Player } from "@/lib/game";
import FitText from "./FitText";
import { OUTCOME_TEXT } from "./texts";
import { press } from "./press";
import { listLayout, MAX_LATEST, type ListLayout, type Stage } from "./stage";

interface Props {
  history: GameHistory;
  players: Player[];
  stage: Stage;
  confirmOpen: boolean;
  onConfirmOpen: (open: boolean) => void;
  onClear: () => void;
}

const TopList: React.FC<Props> = ({ history, players, stage, confirmOpen, onConfirmOpen, onClear }) => {
  const rows = useMemo(() => topList(history, players), [history, players]);
  const body = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const { wide, u } = stage;

  useLayoutEffect(() => {
    const el = body.current!;
    const measure = () => setHeight(el.clientHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [wide]);
  // QR-kortet tar plass idet spillet stopper. Måles før skjermen tegnes, så listen aldri ligger under kortet.
  // Samme høyde gir ikke ny tegning, så den kan kjøre hver gang.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => setHeight(body.current!.clientHeight));

  // Overskriften «Siste trekninger» tar 2,4 u.
  const layout: ListLayout = wide
    ? listLayout(height / u - 2.4, rows.length)
    : { columns: 1, shown: rows.length, latest: MAX_LATEST, row: 3.4 };
  // Skriften følger radhøyden. Lange navn krympes, men ikke under minstemålet på TV.
  const font = Math.min(2.2, Math.max(1.5, layout.row * 0.72));
  const full = wide ? 26.6 : stage.wheelWidth / u - 2.4;
  const column = full / layout.columns - (layout.columns - 1) * 0.75;
  const fit = (width: number, taken: number) => ({ maxWidth: (width - taken) * u, base: font * u, min: 1.5 * u, weight: 600 });
  const most = rows[0]?.shots ?? 0;
  // Deler mange førsteplassen, sier ikke merket noe.
  const marked = most > 0 && rows.filter((r) => r.shots === most).length <= 3;
  const hidden = rows.length - layout.shown;
  const latest = history.entries.slice(0, layout.latest);

  return (
    <section className="s-panel s-liste" aria-label="Toppliste" style={{ "--rad": layout.row, "--skrift": font } as React.CSSProperties}>
      <div className="s-listetopp">
        <h2>Toppliste</h2>
        {history.entries.length > 0 && (
          <button
            type="button"
            className="s-knapp s-liten s-skjules"
            aria-label="Tøm historikk"
            title="Tøm historikk"
            onClick={press(() => onConfirmOpen(true))}
          >
            <Trash2 />
          </button>
        )}
      </div>
      <div ref={body} className="s-listekropp">
        <ol
          className="s-rader"
          data-testid="toppliste"
          data-kolonner={layout.columns}
          style={layout.columns === 2 ? { gridTemplateRows: `repeat(${Math.ceil((layout.shown + (hidden ? 1 : 0)) / 2)}, auto)` } : undefined}
        >
          {rows.slice(0, layout.shown).map((r) => (
            <li
              key={r.id}
              className="s-rad"
              data-testid="toppliste-rad"
              data-navn={r.name}
              data-antall={r.shots}
              data-dempet={r.paused || !r.inGame}
              data-flest={marked && r.shots === most}
            >
              <FitText text={r.name} {...fit(column, font * (r.paused ? 3.4 : 2.2))} />
              {r.paused && <Pause aria-label="På pause" />}
              <b>{r.shots}</b>
            </li>
          ))}
          {hidden > 0 && <li className="s-rad" data-dempet="true"><span>og {hidden} til</span></li>}
        </ol>
        <div className="s-siste">
          <h3>Siste trekninger</h3>
          {latest.length === 0 && <p className="s-rad" data-dempet="true">Ingen ennå</p>}
          <ol>
            {latest.map((e) => {
              const name = displayName(e.playerId, players, history);
              const { short } = OUTCOME_TEXT[e.outcome];
              return (
                <li key={e.id} className="s-rad" data-testid="siste-trekning" data-navn={name}>
                  <FitText text={name} {...fit(full, font * (short.length * 0.56 + 0.7))} />
                  <small>{short}</small>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={onConfirmOpen}>
        <AlertDialogContent className="s-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Tømme historikken?</AlertDialogTitle>
            <AlertDialogDescription>
              Topplisten nullstilles og trekningene slettes. Deltakerne beholdes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction onClick={onClear}>Tøm historikk</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

export default TopList;
