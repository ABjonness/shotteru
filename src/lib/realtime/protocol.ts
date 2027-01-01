import { z } from "zod";
import type { Phase } from "../game/types";

// Gjestekanalen har bare «hei» og «bli med». Styring finnes bare på kanalen til fjernkontrollen.

const id = z.string().regex(/^[A-Za-z0-9_-]{8,40}$/);

const hello = z.object({ type: z.literal("hei"), from: id }).strict();

const guestMessage = z.discriminatedUnion("type", [
  hello,
  z.object({ type: z.literal("bli-med"), from: id, reqId: id, name: z.string().max(1000) }).strict(),
]);

const command = z.discriminatedUnion("name", [
  z.object({ name: z.literal("start") }).strict(),
  z.object({ name: z.literal("stopp") }).strict(),
  z.object({ name: z.literal("spinn") }).strict(),
  z.object({ name: z.literal("lyd"), muted: z.boolean() }).strict(),
  z.object({ name: z.literal("pause"), playerId: z.string().min(1).max(100), paused: z.boolean() }).strict(),
]);

const remoteMessage = z.discriminatedUnion("type", [
  hello,
  z
    .object({
      type: z.literal("kommando"),
      from: id,
      reqId: id,
      /** TV-ens klokke slik mobilen anslår den. Gamle kommandoer forkastes. */
      at: z.number().finite(),
      command,
    })
    .strict(),
]);

const REASONS = [
  "duplikat", "for langt", "fullt", "tomt", "for ofte", "gammel", "opptatt", "ukjent",
] as const;
export type Reason = (typeof REASONS)[number];

const themeFields = {
  themeId: z.string().max(40).nullable(),
  teamId: z.string().max(40).nullable(),
};

const reply = z.object({
  type: z.literal("svar"),
  to: id,
  reqId: id,
  ok: z.boolean(),
  reason: z.enum(REASONS).optional(),
});

/** Ingen deltakernavn her: alle med romkoden kan lese den. */
const guestStatus = z.object({ type: z.literal("status"), full: z.boolean(), ...themeFields });

const PHASES = ["stoppet", "venter", "varsler", "spinner", "viser"] as const satisfies readonly Phase[];

const remoteStatus = z.object({
  type: z.literal("status"),
  /** TV-ens klokke. */
  at: z.number().finite(),
  ...themeFields,
  phase: z.enum(PHASES),
  running: z.boolean(),
  muted: z.boolean(),
  canSpin: z.boolean(),
  players: z
    .array(z.object({ id: z.string().min(1).max(100), name: z.string().max(200), paused: z.boolean() }))
    .max(200),
});

// Prosjektet har strict av, og da gjør z.infer alle felter valgfrie. Typene skrives derfor ut.
type Hello = { type: "hei"; from: string };
export type GuestMessage = Hello | { type: "bli-med"; from: string; reqId: string; name: string };
export type Command =
  | { name: "start" }
  | { name: "stopp" }
  | { name: "spinn" }
  | { name: "lyd"; muted: boolean }
  | { name: "pause"; playerId: string; paused: boolean };
export type RemoteMessage = Hello | { type: "kommando"; from: string; reqId: string; at: number; command: Command };

export interface Reply {
  type: "svar";
  to: string;
  reqId: string;
  ok: boolean;
  reason?: Reason;
}

export interface GuestStatus {
  type: "status";
  full: boolean;
  themeId: string | null;
  teamId: string | null;
}

export interface RemoteStatus {
  type: "status";
  at: number;
  themeId: string | null;
  teamId: string | null;
  phase: Phase;
  running: boolean;
  muted: boolean;
  canSpin: boolean;
  players: { id: string; name: string; paused: boolean }[];
}

/** Gir null når meldingen ikke følger skjemaet. */
export type Parser<T> = (raw: unknown) => T | null;
const parser =
  <T>(schema: z.ZodTypeAny): Parser<T> =>
  (raw) => {
    const result = schema.safeParse(raw);
    return result.success ? (result.data as T) : null;
  };

export const parseGuestMessage = parser<GuestMessage>(guestMessage);
export const parseRemoteMessage = parser<RemoteMessage>(remoteMessage);
export const parseReply = parser<Reply>(reply);
export const parseGuestStatus = parser<GuestStatus>(guestStatus);
export const parseRemoteStatus = parser<RemoteStatus>(remoteStatus);
