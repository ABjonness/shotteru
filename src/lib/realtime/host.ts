import { MAX_PLAYERS_ONLINE } from "./limits";
import { parseGuestMessage, parseRemoteMessage, type Command, type GuestStatus, type Reason, type RemoteStatus, type Reply } from "./protocol";
import { RateLimiter } from "./rateLimiter";
import { checkName, cleanName, nameKey } from "./text";
import type { Phase, Player } from "../game/types";

/** Det TV-en viser nå. */
export interface HostSnapshot {
  phase: Phase;
  running: boolean;
  muted: boolean;
  players: readonly Player[];
  themeId: string | null;
  teamId: string | null;
}

export interface AddGuestResult {
  ok: boolean;
  /** «duplikat», «for langt» eller «fullt». Annet vises som en ukjent feil. */
  reason?: string;
}

export interface HostActions {
  addGuest(name: string): AddGuestResult;
  setPaused(playerId: string, paused: boolean): void;
  start(): void;
  stop(): void;
  spinNow(): void;
  setMuted(muted: boolean): void;
}

export interface HostOptions {
  now(): number;
  snapshot(): HostSnapshot;
  actions: HostActions;
}

/** Hva som skal sendes tilbake. wantsStatus betyr at avsenderen trenger fersk status. */
export interface HostAnswer {
  reply?: Reply;
  wantsStatus?: boolean;
}

/** Lengste tid fra noen trykker på fjernkontrollen til TV-en kan utføre det. */
export const COMMAND_TTL = 8_000;
const REPLIES_KEPT = 300;
const MINUTE = 60_000;
const ALL = "alle";

/**
 * Reglene for hva TV-en godtar fra mobilene. Ingen nettverk, timere eller React her.
 * Det finnes én metode per kanal, slik at en gjest aldri kan nå koden som styrer spillet.
 */
export class RoomHost {
  private replies = new Map<string, Reply>();
  // Nye navn: rom for et helt selskap på ett minutt, og noen forsøk hver når navnet er tatt.
  private joinPerSender = new RateLimiter(6, 30_000);
  private joinTotal = new RateLimiter(80, MINUTE, 1);
  private commandPerSender = new RateLimiter(20, 10_000);
  private commandTotal = new RateLimiter(60, 10_000, 1);
  // Alt som gir svar, også gjentatte forsøk.
  private answers = new RateLimiter(400, MINUTE, 2);

  constructor(private readonly options: HostOptions) {}

  guest(raw: unknown): HostAnswer {
    const msg = parseGuestMessage(raw);
    if (!msg) return {};
    if (msg.type === "hei") return { wantsStatus: true };
    return this.answer("gjest", msg, () => {
      const now = this.options.now();
      if (!this.joinPerSender.allow(msg.from, now) || !this.joinTotal.allow(ALL, now)) return "for ofte";
      return this.join(msg.name);
    });
  }

  remote(raw: unknown): HostAnswer {
    const msg = parseRemoteMessage(raw);
    if (!msg) return {};
    if (msg.type === "hei") return { wantsStatus: true };
    const answer = this.answer("fjern", msg, () => {
      const now = this.options.now();
      if (Math.abs(now - msg.at) > COMMAND_TTL) return "gammel";
      if (!this.commandPerSender.allow(msg.from, now) || !this.commandTotal.allow(ALL, now)) return "for ofte";
      return this.run(msg.command);
    });
    // Da får en mobil med feil klokke rettet den.
    return answer.reply?.reason === "gammel" ? { ...answer, wantsStatus: true } : answer;
  }

  guestStatus(): GuestStatus {
    const { themeId, teamId, players } = this.options.snapshot();
    return { type: "status", full: players.length >= MAX_PLAYERS_ONLINE, themeId, teamId };
  }

  remoteStatus(): RemoteStatus {
    const { phase, running, muted, players, themeId, teamId } = this.options.snapshot();
    return {
      type: "status",
      at: this.options.now(),
      themeId,
      teamId,
      phase,
      running,
      muted,
      canSpin: this.canSpin(),
      players: players.slice(0, 200).map((p) => ({ id: p.id, name: p.name.slice(0, 200), paused: p.paused })),
    };
  }

  /** Antall svar som huskes. Brukes i tester. */
  get remembered() {
    return this.replies.size;
  }

  /** Samme avsender og reqId gir samme svar, uten at noe gjøres på nytt. */
  private answer(
    channel: "gjest" | "fjern",
    { from, reqId }: { from: string; reqId: string },
    act: () => Reason | null,
  ): HostAnswer {
    if (!this.answers.allow(channel, this.options.now())) return {};
    const key = `${channel}:${from}:${reqId}`;
    const earlier = this.replies.get(key);
    if (earlier) return { reply: earlier };

    const reason = act();
    const reply: Reply = { type: "svar", to: from, reqId, ok: reason === null, ...(reason && { reason }) };
    // «for ofte» huskes ikke, slik at samme forsøk kan lykkes litt senere.
    if (reason !== "for ofte") {
      this.replies.set(key, reply);
      if (this.replies.size > REPLIES_KEPT) this.replies.delete(this.replies.keys().next().value!);
    }
    return { reply };
  }

  private join(raw: string): Reason | null {
    const name = cleanName(raw);
    const error = checkName(name);
    if (error) return error;
    const { players } = this.options.snapshot();
    const key = nameKey(name);
    if (players.some((p) => nameKey(p.name) === key)) return "duplikat";
    if (players.length >= MAX_PLAYERS_ONLINE) return "fullt";
    try {
      // Spillet har siste ord, siden skjermbildet over kan være noen millisekunder gammelt.
      const result = this.options.actions.addGuest(name);
      if (result.ok) return null;
      return result.reason === "duplikat" || result.reason === "for langt" || result.reason === "fullt"
        ? result.reason
        : "ukjent";
    } catch {
      return "ukjent";
    }
  }

  private canSpin() {
    const { phase, players } = this.options.snapshot();
    return (phase === "stoppet" || phase === "venter" || phase === "varsler") && players.some((p) => !p.paused);
  }

  private run(command: Command): Reason | null {
    const { actions } = this.options;
    try {
      switch (command.name) {
        case "start":
          actions.start();
          return null;
        case "stopp":
          actions.stop();
          return null;
        case "spinn":
          if (!this.canSpin()) return "opptatt";
          actions.spinNow();
          return null;
        case "lyd":
          actions.setMuted(command.muted);
          return null;
        case "pause":
          if (!this.options.snapshot().players.some((p) => p.id === command.playerId)) return "ukjent";
          actions.setPaused(command.playerId, command.paused);
          return null;
      }
    } catch {
      return "ukjent";
    }
  }
}
