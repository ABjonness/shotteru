import { useId, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LinkStatus from "@/components/room/LinkStatus";
import MobileShell from "@/components/room/MobileShell";
import { ui } from "@/components/room/styles";
import type { RequestResult } from "@/lib/realtime/client";
import { guestTopic, newRequestId, parseCode } from "@/lib/realtime/codes";
import { forgetJoined, loadGuest, saveGuest } from "@/lib/realtime/guestMemory";
import { parseGuestStatus } from "@/lib/realtime/protocol";
import { checkName, cleanName } from "@/lib/realtime/text";
import { useRoomClient } from "@/lib/realtime/useRoomClient";

const REASON: Record<string, string> = {
  duplikat: "Navnet er tatt",
  fullt: "For mange deltakere",
  "for langt": "Navnet er for langt",
  tomt: "Skriv navnet ditt",
  "for ofte": "Vent litt og prøv igjen",
  "ikke svar": "Fikk ikke svar fra TV-en. Prøv igjen.",
};

const CodeForm = ({ wrong }: { wrong?: string }) => {
  const id = useId();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [error, setError] = useState(wrong ? "Romkoden er ikke gyldig" : "");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const code = parseCode(text);
    if (code) navigate(`/bli-med/${code}`);
    else setError("Romkoden er seks tegn og står under QR-koden på TV-en");
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <label htmlFor={id} className="font-semibold">
        Romkode
      </label>
      <input
        id={id}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setError("");
        }}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={12}
        aria-describedby={`${id}-feil`}
        className={`${ui.input} uppercase tracking-[0.2em]`}
      />
      <p id={`${id}-feil`} role="alert" className={error ? ui.error : "hidden"}>
        {error}
      </p>
      <button type="submit" className={ui.primary}>
        Finn rommet
      </button>
    </form>
  );
};

const SuggestLink = ({ themeId, from }: { themeId?: string | null; from: string }) => (
  <Link
    to={`/forslag${themeId ? `?${new URLSearchParams({ tema: themeId })}` : ""}`}
    state={{ from }}
    className={`${ui.link} self-start`}
  >
    Foreslå forbedring
  </Link>
);

const Room = ({ code }: { code: string }) => {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const { client, link, status } = useRoomClient(guestTopic(code), parseGuestStatus);
  const [name, setName] = useState(() => loadGuest(code).name);
  const [joined, setJoined] = useState(() => loadGuest(code).joined);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  // Et nytt forsøk med samme navn bruker samme id, så TV-en ikke legger til personen to ganger.
  const attempt = useRef<{ name: string; reqId: string } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending || !client) return;
    const clean = cleanName(name);
    const problem = checkName(clean);
    if (problem) {
      setError(REASON[problem]);
      input.current?.focus();
      return;
    }
    if (attempt.current?.name !== clean) attempt.current = { name: clean, reqId: newRequestId() };
    const { reqId } = attempt.current;
    setSending(true);
    setError("");
    const result: RequestResult = await client.request((ids) => ({ type: "bli-med", ...ids, name: clean }), {
      tries: 4,
      everyMs: 2_500,
      reqId,
    });
    setSending(false);
    if (result.reason !== "ikke svar" && result.reason !== "for ofte") attempt.current = null;
    if (result.ok) {
      setJoined(clean);
      saveGuest(code, clean);
    } else {
      setError(REASON[result.reason ?? ""] ?? "Det gikk ikke. Prøv igjen.");
    }
  };

  return (
    <MobileShell title="Bli med" themeId={status?.themeId} teamId={status?.teamId}>
      <p>
        Romkode <strong className="tracking-[0.12em]">{code}</strong>
      </p>
      <LinkStatus link={link} />

      {link === "ikke-funnet" ? (
        <>
          <p>Sjekk at koden er lik den på TV-en, og at Shotteru er åpen der.</p>
          <CodeForm />
        </>
      ) : joined ? (
        <section className={`${ui.card} flex flex-col gap-4`} role="status">
          <div>
            <h2 className="text-2xl font-black">Du er med</h2>
            <p className="text-lg">{joined}</p>
          </div>
          <p>Følg med på TV-en.</p>
          <button
            type="button"
            className={`${ui.secondary} !border-[var(--btn-text)]`}
            onClick={() => {
              forgetJoined();
              setJoined(null);
              setName("");
            }}
          >
            Legg til en til
          </button>
        </section>
      ) : (
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          <label htmlFor={id} className="font-semibold">
            Navnet ditt
          </label>
          <input
            ref={input}
            id={id}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            readOnly={sending}
            autoComplete="nickname"
            enterKeyHint="send"
            maxLength={200}
            aria-invalid={error !== ""}
            aria-describedby={`${id}-feil`}
            className={ui.input}
          />
          <p id={`${id}-feil`} role="alert" className={error ? ui.error : "hidden"}>
            {error}
          </p>
          <button type="submit" className={ui.primary} disabled={sending || link !== "tilkoblet"}>
            {sending ? "Venter på svar" : "Bli med"}
          </button>
        </form>
      )}
      <SuggestLink themeId={status?.themeId} from={`/bli-med/${code}`} />
    </MobileShell>
  );
};

const Join = () => {
  const { romkode } = useParams();
  const code = parseCode(romkode);
  if (code) return <Room key={code} code={code} />;
  return (
    <MobileShell title="Bli med">
      <CodeForm wrong={romkode} />
      <SuggestLink from="/bli-med" />
    </MobileShell>
  );
};

export default Join;
