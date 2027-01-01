import { useEffect, useState } from "react";
import { Pause, Play, Square, Volume2, VolumeX, Zap } from "lucide-react";
import LinkStatus from "@/components/room/LinkStatus";
import MobileShell from "@/components/room/MobileShell";
import { ui } from "@/components/room/styles";
import { isKey, remoteTopic } from "@/lib/realtime/codes";
import { parseRemoteStatus, type Command, type RemoteStatus } from "@/lib/realtime/protocol";
import { useRoomClient } from "@/lib/realtime/useRoomClient";

const REASON: Record<string, string> = {
  opptatt: "Det går ikke å spinne akkurat nå",
  "for ofte": "For mange trykk. Vent litt.",
  gammel: "Trykket kom for sent fram. Prøv igjen.",
  ukjent: "Det gikk ikke. Prøv igjen.",
  "ikke svar": "Fikk ikke svar fra TV-en. Prøv igjen.",
};

function phaseText({ phase, running }: RemoteStatus): string {
  switch (phase) {
    case "stoppet":
      return "Stoppet";
    case "venter":
      return "Venter på neste spinn";
    case "varsler":
      return "Snart spinn";
    case "spinner":
      return running ? "Spinner" : "Spinner, stopper etterpå";
    case "viser":
      return running ? "Viser resultatet" : "Viser resultatet, stopper etterpå";
  }
}

const useHashKey = () => {
  const [hash, setHash] = useState(() => window.location.hash.slice(1));
  useEffect(() => {
    const update = () => setHash(window.location.hash.slice(1));
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return isKey(hash) ? hash : null;
};

/** Knappen er av litt etter svaret. Et dobbelttrykk ville ellers truffet «Stopp» rett etter «Start». */
const AFTER_REPLY = 600;

const Remote = () => {
  const key = useHashKey();
  const { client, link, status } = useRoomClient(key ? remoteTopic(key) : null, parseRemoteStatus);
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState("");

  const send = async (control: string, command: Command) => {
    const at = client?.tvNow();
    if (!client || at == null || pending.has(control)) return;
    setPending((p) => new Set(p).add(control));
    setError("");
    // Høyst tre forsøk på under fem sekunder. TV-en utfører samme reqId bare én gang.
    const result = await client.request((ids) => ({ type: "kommando", ...ids, at, command }), {
      tries: 3,
      everyMs: 1_500,
      dropOnDisconnect: true,
    });
    if (!result.ok) setError(REASON[result.reason ?? "ukjent"] ?? REASON.ukjent);
    await new Promise((done) => setTimeout(done, AFTER_REPLY));
    setPending((p) => new Set([...p].filter((c) => c !== control)));
  };

  if (!key) {
    return (
      <MobileShell title="Fjernkontroll">
        <p className={ui.error} role="alert">
          Lenken er ikke gyldig.
        </p>
        <p>Åpne innstillingene på TV-en og skann QR-koden for fjernkontrollen.</p>
      </MobileShell>
    );
  }

  const off = link !== "tilkoblet";
  const active = status?.players.filter((p) => !p.paused).length ?? 0;

  return (
    <MobileShell title="Fjernkontroll" themeId={status?.themeId} teamId={status?.teamId}>
      <LinkStatus link={link} notFound="Fant ikke TV-en" />
      {link === "ikke-funnet" && (
        <p>Sjekk at Shotteru er åpen på TV-en. Er koden byttet, må du skanne den nye i innstillingene.</p>
      )}

      {status && (
        <>
          <section aria-label="Spillet" className="flex flex-col gap-3">
            <p data-testid="fase" data-fase={status.phase} className="text-xl font-bold" role="status">
              {phaseText(status)}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={off || pending.has("spill")}
                onClick={() => send("spill", { name: status.running ? "stopp" : "start" })}
                className={`${status.running ? ui.secondary : ui.primary} !min-h-[5rem] !text-xl`}
              >
                {status.running ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
                {status.running ? "Stopp" : "Start"}
              </button>
              <button
                type="button"
                disabled={off || !status.canSpin || pending.has("spinn")}
                onClick={() => send("spinn", { name: "spinn" })}
                className={`${ui.secondary} !min-h-[5rem] !text-xl`}
              >
                <Zap aria-hidden="true" />
                Spinn nå
              </button>
            </div>
            <button
              type="button"
              disabled={off || pending.has("lyd")}
              onClick={() => send("lyd", { name: "lyd", muted: !status.muted })}
              className={ui.secondary}
            >
              {status.muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              {status.muted ? "Slå på lyden" : "Slå av lyden"}
            </button>
            <p role="alert" className={error ? ui.error : "hidden"}>
              {error}
            </p>
          </section>

          <section aria-labelledby="deltakere" className="flex flex-col gap-2">
            <h2 id="deltakere" className="text-xl font-bold">
              Deltakere ({active} av {status.players.length} er med)
            </h2>
            {status.players.length === 0 && <p>Ingen deltakere ennå.</p>}
            <ul className="flex flex-col gap-2">
              {status.players.map((p) => (
                <li
                  key={p.id}
                  data-testid="deltaker"
                  data-navn={p.name}
                  className="flex items-center gap-3 rounded-xl bg-[var(--btn-bg)] py-1 pl-4 pr-1 text-[var(--btn-text)]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold">{p.name}</span>
                    {p.paused && <span className="block text-[var(--panel-muted)]">Har pause</span>}
                  </span>
                  <button
                    type="button"
                    disabled={off || pending.has(`pause:${p.id}`)}
                    onClick={() => send(`pause:${p.id}`, { name: "pause", playerId: p.id, paused: !p.paused })}
                    aria-label={p.paused ? `La ${p.name} være med igjen` : `Sett ${p.name} på pause`}
                    className={`${ui.secondary} shrink-0`}
                  >
                    {p.paused ? <Play aria-hidden="true" size={20} /> : <Pause aria-hidden="true" size={20} />}
                    {p.paused ? "Fortsett" : "Pause"}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </MobileShell>
  );
};

export default Remote;
