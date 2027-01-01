import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Check, Pause, Pencil, Trash2, X } from "lucide-react";
import { MAX_NAME, type Player, type RenameError } from "@/lib/game";
import { FIELD, ICON_BUTTON, MUTED, ROW } from "./styles";

const ERRORS: Record<RenameError, string> = {
  tomt: "Skriv et navn.",
  "for langt": `For langt navn, maks ${MAX_NAME} tegn.`,
  duplikat: "Navnet er allerede med.",
};

interface Props {
  player: Player;
  onRename: (name: string) => RenameError | null;
  onPause: (paused: boolean) => void;
  /** byKeyboard er sant når knappen ble trykket med tastaturet. */
  onRemove: (byKeyboard: boolean) => void;
}

const PlayerRow = ({ player: { name, paused }, onRename, onPause, onRemove }: Props) => {
  const errorId = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<RenameError | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);

  useEffect(() => {
    if (editing) {
      input.current?.focus();
      input.current?.select();
    } else if (wasEditing.current) editButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  const edit = () => {
    setDraft(name);
    setError(null);
    setEditing(true);
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    const problem = onRename(draft);
    setError(problem);
    if (problem) input.current?.focus();
    else setEditing(false);
  };

  if (editing) {
    return (
      <li className={`${ROW} p-1`}>
        {/* data-rediger: panelet lar Esc være i fred her. */}
        <form data-rediger onSubmit={save} onKeyDown={(e) => e.key === "Escape" && setEditing(false)}>
          <div className="flex items-center gap-2">
            <input
              ref={input}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label={`Nytt navn for ${name}`}
              aria-invalid={error !== null}
              aria-describedby={error ? errorId : undefined}
              autoComplete="off"
              className={FIELD}
            />
            <button type="submit" aria-label="Lagre navnet" className={ICON_BUTTON}>
              <Check aria-hidden className="h-6 w-6" />
            </button>
            <button type="button" aria-label="Avbryt endringen" onClick={() => setEditing(false)} className={ICON_BUTTON}>
              <X aria-hidden className="h-6 w-6" />
            </button>
          </div>
          {error && (
            <p id={errorId} role="alert" className="px-2 py-1 font-bold">
              {ERRORS[error]}
            </p>
          )}
        </form>
      </li>
    );
  }

  return (
    <li className={`flex items-center p-1 pl-3 ${ROW}`}>
      <span className="min-w-0 flex-1 text-lg leading-tight [overflow-wrap:anywhere]">
        {name}
        {paused && <span className={`block text-sm ${MUTED}`}>På pause</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={paused}
        aria-label={`Pause ${name}`}
        title="Pause"
        onClick={() => onPause(!paused)}
        className={ICON_BUTTON}
      >
        <Pause aria-hidden className="h-5 w-5" />
      </button>
      <button ref={editButton} type="button" aria-label={`Rediger ${name}`} title="Rediger" onClick={edit} className={ICON_BUTTON}>
        <Pencil aria-hidden className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label={`Slett ${name}`}
        title="Slett"
        onClick={(e) => onRemove(e.detail === 0)}
        className={ICON_BUTTON}
      >
        <Trash2 aria-hidden className="h-5 w-5" />
      </button>
    </li>
  );
};

export default PlayerRow;
