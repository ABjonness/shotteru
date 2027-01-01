// Romkode for gjester og hemmelig nøkkel for fjernkontrollen.

/** 32 tegn uten 0, O, 1 og I. Nøyaktig 32 gjør at 5 tilfeldige biter gir hvert tegn like ofte. */
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const CODE = new RegExp(`^[${ALPHABET}]{6}$`);
const KEY = /^[A-Za-z0-9_-]{24}$/;
const STORAGE = "shotterud-room";

export interface Room {
  code: string;
  key: string;
}

const randomBytes = (count: number) => crypto.getRandomValues(new Uint8Array(count));

export const newCode = (): string => Array.from(randomBytes(6), (b) => ALPHABET[b & 31]).join("");

/** 144 tilfeldige biter som base64url. */
export const newKey = (): string =>
  btoa(String.fromCharCode(...randomBytes(18))).replace(/\+/g, "-").replace(/\//g, "_");

/** Id for avsender eller forespørsel. */
export const newRequestId = (): string =>
  Array.from(randomBytes(12), (b) => b.toString(16).padStart(2, "0")).join("");

export const isKey = (value: unknown): value is string => typeof value === "string" && KEY.test(value);
export const isCode = (value: unknown): value is string => typeof value === "string" && CODE.test(value);

/** Retter små bokstaver, mellomrom og bindestrek. Gir null når det ikke kan være en romkode. */
export function parseCode(text: string | undefined): string | null {
  const code = (text ?? "").replace(/[\s-]/g, "").toUpperCase();
  return isCode(code) ? code : null;
}

export const newRoom = (): Room => ({ code: newCode(), key: newKey() });

export function saveRoom(room: Room) {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(room));
  } catch {
    // Uten lagring gjelder koden til siden lastes på nytt.
  }
}

export function loadRoom(): Room {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) ?? "null");
    if (isCode(saved?.code) && isKey(saved?.key)) return { code: saved.code, key: saved.key };
  } catch {
    // Ødelagt eller utilgjengelig lagring gir et nytt rom.
  }
  const room = newRoom();
  saveRoom(room);
  return room;
}

export const guestTopic = (code: string) => `shotteru-v1-gjest-${code}`;
export const remoteTopic = (key: string) => `shotteru-v1-fjern-${key}`;

const base = () => window.location.origin;

export const joinUrl = (code: string) => `${base()}/bli-med/${code}`;
/** Nøkkelen ligger i fragmentet, som nettleseren aldri sender til serveren. */
export const remoteUrl = (key: string) => `${base()}/fjernkontroll#${key}`;
export const suggestUrl = (themeId?: string) =>
  `${base()}/forslag${themeId ? `?${new URLSearchParams({ tema: themeId })}` : ""}`;
