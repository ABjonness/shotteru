// Felles typer for spillmotoren. Motoren er ren TypeScript uten React.
// Alle tidspunkter er klokketid i millisekunder (samme skala som Date.now()).

export type Phase =
  | "stoppet" // ingenting er planlagt
  | "venter" // neste spinn er planlagt, tidspunktet er skjult for spillerne
  | "varsler" // nedtelling eller målvarsel rett før spinn
  | "spinner" // hjulene går, vinnerne er allerede bestemt
  | "viser"; // resultatet står på skjermen

export interface Player {
  id: string;
  name: string;
  paused: boolean;
}

export type OutcomeId = "shot" | "del" | "vann" | "slipp" | "alle";

export interface OutcomeSetting {
  on: boolean;
  /** Heltall 1 til 10. */
  weight: number;
}

export interface GameSettings {
  /** Sekunder, 0 til 1800, minTime <= maxTime. */
  minTime: number;
  maxTime: number;
  /** 1 til 3. */
  maxWheels: number;
  /** Nedtelling siste 10 sekunder. */
  warning: boolean;
  /** Hvor lenge resultatet står, i sekunder. 4 til 20, standard 8. */
  showSeconds: number;
  outcomes: Record<OutcomeId, OutcomeSetting>;
  /** null = ingen grense. */
  maxShots: number | null;
  /** Minste tid mellom to treff for samme person, i sekunder. 0 = av. */
  minGap: number;
}

export interface Goal {
  /** Unik per mål, brukes som nøkkel i visningen. */
  id: string;
  matchId: number;
  team: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  player: string | null;
  minute: number | null;
}

export interface Candidate {
  id: string;
  name: string;
}

export interface WheelDraw {
  playerId: string;
  /** Navnet slik det sto da runden ble låst. */
  name: string;
  /** Plassen i round.candidates. */
  candidateIndex: number;
  outcome: OutcomeId;
  /** Hvem som skal ta en shot på grunn av denne trekningen. */
  drinkers: string[];
  /** Hvor lenge dette hjulet går, i ms. */
  duration: number;
}

export interface Round {
  id: string;
  trigger: "tid" | "manuell" | "mål";
  goal: Goal | null;
  startedAt: number;
  /** Når siste hjul står stille. */
  endsAt: number;
  /** Låst liste over dem som kunne trekkes da spinnet startet. */
  candidates: Candidate[];
  /** Tom liste betyr «Ingen å trekke nå». */
  wheels: WheelDraw[];
}

export interface HistoryEntry {
  id: string;
  roundId: string;
  at: number;
  playerId: string;
  /** Navnet da trekningen skjedde. Bruk displayName() for navnet som skal vises. */
  name: string;
  outcome: OutcomeId;
  drinkers: string[];
}

export interface GameHistory {
  /** Når kvelden startet (første Start), eller null. */
  startedAt: number | null;
  /** Antall fullførte spinn med minst ett hjul. */
  spins: number;
  /** Nyeste først. */
  entries: HistoryEntry[];
  /** Siste kjente navn for alle id-er i historikken, også slettede personer. */
  roster: Record<string, string>;
}

export interface GameState {
  /** Sant fra Start til Stopp. Kan være usant mens et spinn som alt går, fullføres. */
  running: boolean;
  phase: Phase;
  /** Når motoren neste gang må vekkes. null = ingen timer. */
  deadline: number | null;
  /** Når neste spinn starter (i «venter» og «varsler»). */
  spinAt: number | null;
  /** Når ventingen som gjelder nå, startet. */
  waitFrom: number | null;
  /** Målet som utløste varselet som vises nå, ellers null. */
  activeGoal: Goal | null;
  goalQueue: Goal[];
  /** Runden som spinner eller vises. Beholdes til neste spinn starter, så hjulene kan bli stående. */
  round: Round | null;
  players: Player[];
  settings: GameSettings;
  history: GameHistory;
}

export type GameEvent =
  | { type: "START" }
  | { type: "STOP" }
  | { type: "SPIN_NOW" }
  | { type: "TICK" }
  | { type: "GOALS"; goals: Goal[] }
  | { type: "SET_PLAYERS"; players: Player[] }
  | { type: "SET_SETTINGS"; settings: Partial<GameSettings> }
  | { type: "CLEAR_HISTORY" }
  | { type: "NEW_NIGHT" };

export type Rng = () => number;

export interface Clock {
  now(): number;
  setTimeout(fn: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
}
