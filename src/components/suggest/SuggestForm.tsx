import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { textLength } from "@/lib/realtime/text";
import {
  checkText, cleanText, copyText, issueLink, loadDraft, MAX_SENDER, MAX_TEXT, MIN_TEXT, openTab, saveDraft,
  shareOrCopy, shareText, SUGGEST_TYPES, TYPE_LABEL, type SuggestMeta, type Suggestion,
} from "@/lib/suggest";
import { APP_VERSION } from "@/lib/version";
import { ui } from "@/components/room/styles";

interface Props {
  /** Navnet på temaet, legges ved forslaget. */
  themeName: string;
}

interface Notice {
  text: string;
  /** Vises når brukeren må åpne GitHub selv. */
  link?: string;
  /** Vises når teksten må kopieres for hånd. */
  manual?: string;
}

const screenSize = () => `${window.innerWidth} × ${window.innerHeight}`;

/** Skjemaet for forslag. Brukes i dialogen på TV-en og på /forslag. Fargene kommer fra tokensToCss(). */
const SuggestForm = ({ themeName }: Props) => {
  const id = useId();
  const root = useRef<HTMLFormElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const busy = useRef(false);
  const [draft, setDraft] = useState(loadDraft);
  const [screen, setScreen] = useState(screenSize);
  const [touched, setTouched] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => saveDraft(draft), [draft]);
  useEffect(() => {
    const update = () => setScreen(screenSize());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const meta: SuggestMeta = { version: APP_VERSION, theme: themeName, screen };
  const length = textLength(cleanText(draft.text));
  const error = checkText(draft.text);
  const showError = error === "lang" || (touched && error === "kort");

  const change = (part: Partial<Suggestion>) => {
    setDraft((d) => ({ ...d, ...part }));
    setNotice(null);
  };

  /** Kjører én handling om gangen, og bare når teksten er gyldig. */
  const act = async (action: (container: HTMLElement) => Promise<Notice | null>) => {
    setTouched(true);
    if (error) return field.current?.focus();
    if (busy.current || !root.current) return;
    busy.current = true;
    try {
      setNotice(await action(root.current));
    } finally {
      busy.current = false;
    }
  };

  const openGitHub = (e: FormEvent) => {
    e.preventDefault();
    void act(async (container) => {
      const { url, paste } = issueLink(draft, meta);
      if (paste) {
        if (!(await copyText(paste, container))) {
          return {
            text: "Teksten er for lang for lenken, og den lot seg ikke kopiere. Kopier den herfra, åpne GitHub og lim den inn.",
            manual: paste,
            link: url,
          };
        }
        return openTab(url)
          ? { text: "Teksten var for lang for lenken og er kopiert. Lim den inn på GitHub, og fullfør der.", link: url }
          : { text: "Teksten er kopiert. Nettleseren stoppet den nye fanen. Åpne GitHub her og lim den inn.", link: url };
      }
      return openTab(url)
        ? { text: "Fullfør på GitHub. Forslaget ligger klart i den nye fanen." }
        : { text: "Nettleseren stoppet den nye fanen. Åpne GitHub her.", link: url };
    });
  };

  const share = () =>
    void act(async (container) => {
      const text = shareText(draft, meta);
      switch (await shareOrCopy(text, container)) {
        case "delt":
          return { text: "Fullfør i appen du valgte." };
        case "avbrutt":
          return null;
        case "kopiert":
          return { text: "Teksten er kopiert. Lim den inn i en melding til den som eier Shotteru." };
        case "feilet":
          return { text: "Teksten lot seg ikke kopiere. Kopier den herfra.", manual: text };
      }
    });

  return (
    <form ref={root} onSubmit={openGitHub} noValidate className="flex flex-col gap-4 text-[max(16px,1rem)] leading-snug">
      <fieldset>
        <legend className="mb-2 font-semibold">Hva gjelder det?</legend>
        <div className="grid grid-cols-3 gap-2">
          {SUGGEST_TYPES.map((type) => (
            <label
              key={type}
              className="flex min-h-[max(48px,3rem)] cursor-pointer items-center justify-center rounded-xl border-2 border-[var(--panel-muted)] font-bold has-[:checked]:border-[var(--btn-text)] has-[:checked]:bg-[var(--accent-bg)] has-[:checked]:text-[var(--accent-text)] has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]"
            >
              <input
                type="radio"
                name={`${id}-type`}
                value={type}
                checked={draft.type === type}
                onChange={() => change({ type })}
                className="sr-only"
              />
              {TYPE_LABEL[type]}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <label htmlFor={`${id}-tekst`} className="font-semibold">
            Forslag
          </label>
          <span id={`${id}-teller`} className="tabular-nums text-[var(--panel-muted)]">
            {length} av {MAX_TEXT} tegn
          </span>
        </div>
        <textarea
          ref={field}
          id={`${id}-tekst`}
          rows={6}
          value={draft.text}
          onChange={(e) => change({ text: e.target.value })}
          aria-invalid={showError}
          aria-describedby={`${id}-teller ${id}-feil`}
          className={`${ui.input} resize-y py-3`}
        />
        <p id={`${id}-feil`} role="alert" className="font-semibold">
          {showError && (error === "lang" ? `Teksten er for lang. Grensen er ${MAX_TEXT} tegn.` : `Skriv minst ${MIN_TEXT} tegn.`)}
        </p>
      </div>

      <div>
        <label htmlFor={`${id}-navn`} className="mb-2 block font-semibold">
          Navn (valgfritt)
        </label>
        <input
          id={`${id}-navn`}
          value={draft.name}
          onChange={(e) => change({ name: e.target.value })}
          maxLength={MAX_SENDER}
          autoComplete="nickname"
          className={ui.input}
        />
      </div>

      <div className="text-[var(--panel-muted)]">
        <p>
          Dette blir med: versjon {meta.version}, tema {meta.theme}, skjerm {meta.screen}. Deltakere og historikk blir ikke med.
        </p>
        <p className="mt-2 font-semibold text-[var(--panel-text)]">
          Forslag på GitHub er offentlige. Du trenger en GitHub-konto for å sende der.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" className={`${ui.primary} sm:flex-1`}>
          Send på GitHub
        </button>
        <button type="button" onClick={share} className={`${ui.secondary} sm:flex-1`}>
          Del teksten
        </button>
      </div>

      <div role="status" data-testid="forslag-melding">
        {notice && <NoticeBox notice={notice} />}
      </div>

      <p className="text-[var(--panel-muted)]">
        Har du ikke konto, eller får du ikke åpnet siden på GitHub? Bruk «Del teksten» og send den til eieren på melding.
      </p>

      {(draft.text || draft.name) && (
        <button
          type="button"
          onClick={() => {
            change({ text: "", name: "" });
            setTouched(false);
            field.current?.focus();
          }}
          className={`${ui.link} self-start`}
        >
          Tøm skjemaet
        </button>
      )}
    </form>
  );
};

const NoticeBox = ({ notice }: { notice: Notice }): ReactNode => (
  <div className={`${ui.card} flex flex-col gap-2`}>
    <p className="font-semibold">{notice.text}</p>
    {notice.manual && (
      <textarea
        readOnly
        rows={5}
        aria-label="Teksten som skal kopieres"
        value={notice.manual}
        onFocus={(e) => e.target.select()}
        className={ui.input}
      />
    )}
    {notice.link && (
      <a href={notice.link} target="_blank" rel="noopener noreferrer" className={`${ui.link} font-bold`}>
        Åpne GitHub
      </a>
    )}
  </div>
);

export default SuggestForm;
