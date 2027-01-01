import { Fragment, useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { useGame } from "@/hooks/useGame";
import { MAX_PLAYERS, type Player } from "@/lib/game";
import { addMessage } from "./format";
import PlayerRow from "./PlayerRow";
import { FIELD, MUTED, PRIMARY, ROW } from "./styles";

const UNDO_MS = 8000;

interface Removed {
  player: Player;
  index: number;
  focus: boolean;
}

const Players = ({ game }: { game: ReturnType<typeof useGame> }) => {
  const id = useId();
  const { players } = game.state;
  const [text, setText] = useState("");
  const [message, setMessage] = useState({ text: "", nr: 0 });
  const [removed, setRemoved] = useState<Removed | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  // Nytt nummer gir ny node, så samme melding blir lest opp igjen.
  const say = (next: string) => setMessage(({ nr }) => ({ text: next, nr: nr + 1 }));

  useEffect(() => {
    if (!removed) return;
    if (removed.focus) undoButton.current?.focus();
    // Står fokus på Angre, venter vi til det er flyttet.
    const timer = setInterval(() => {
      if (document.activeElement !== undoButton.current) setRemoved(null);
    }, UNDO_MS);
    return () => clearInterval(timer);
  }, [removed]);

  const add = (e?: FormEvent) => {
    e?.preventDefault();
    const result = game.addNames(text);
    say(addMessage(result));
    // Navn som kan rettes eller prøves igjen, blir stående.
    setText(result.rejected.filter((r) => r.reason !== "duplikat").map((r) => r.name).join("\n"));
    field.current?.focus();
  };

  const undo = () => {
    if (!removed) return;
    const { player, index } = removed;
    say(
      game.restorePlayer(player, index)
        ? `${player.name} er med igjen.`
        : `Fikk ikke lagt tilbake ${player.name}. Navnet er i bruk, eller listen er full.`,
    );
    setRemoved(null);
    field.current?.focus();
  };

  const undoRow = removed && (
    <li className={`flex items-center justify-between gap-3 p-1 pl-3 ${ROW}`}>
      <span className="min-w-0 [overflow-wrap:anywhere]">{removed.player.name} er slettet</span>
      <button ref={undoButton} type="button" onClick={undo} className={`${PRIMARY} shrink-0`}>
        Angre
      </button>
    </li>
  );
  const undoIndex = removed ? Math.min(removed.index, players.length) : -1;
  const paused = players.filter((p) => p.paused).length;

  return (
    <>
      <form onSubmit={add} className="flex flex-col gap-2">
        <label htmlFor={id}>Legg til navn</label>
        <div className="flex items-start gap-2">
          <textarea
            ref={field}
            id={id}
            rows={Math.min(6, text.split("\n").length)}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              add();
            }}
            aria-describedby={`${id}-hint`}
            autoComplete="off"
            enterKeyHint="done"
            className={`${FIELD} resize-none`}
          />
          <button type="submit" className={`${PRIMARY} shrink-0`}>
            Legg til
          </button>
        </div>
        <p id={`${id}-hint`} className={`text-sm ${MUTED}`}>
          Flere navn skilles med komma eller linjeskift. Du kan lime inn en liste.
        </p>
      </form>
      <p role="status" className="font-bold [overflow-wrap:anywhere]">
        {message.text && <span key={message.nr}>{message.text}</span>}
      </p>
      <p>
        {players.length} av maks {MAX_PLAYERS} deltakere{paused > 0 && `, ${paused} på pause`}
      </p>
      <ul className="flex flex-col gap-1" aria-label="Deltakere">
        {players.map((player, i) => (
          <Fragment key={player.id}>
            {i === undoIndex && undoRow}
            <PlayerRow
              player={player}
              onRename={(name) => game.renamePlayer(player.id, name)}
              onPause={(value) => game.setPaused(player.id, value)}
              onRemove={(focus) => {
                game.removePlayer(player.id);
                setRemoved({ player, index: i, focus });
                setMessage(({ nr }) => ({ text: "", nr }));
              }}
            />
          </Fragment>
        ))}
        {undoIndex === players.length && undoRow}
      </ul>
      <p role="status" className="sr-only">
        {removed && `${removed.player.name} er slettet. Knappen Angre legger tilbake.`}
      </p>
    </>
  );
};

export default Players;
