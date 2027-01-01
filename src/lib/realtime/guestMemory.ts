import { cleanName } from "./text";

const STORAGE = "shotterud-gjest";
/** Etter så lang tid er det trolig en ny fest. */
const KEEP = 18 * 60 * 60 * 1000;

interface Saved {
  name: string;
  code?: string;
  at?: number;
}

const write = (value: Saved) => {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(value));
  } catch {
    // Da må gjesten skrive navnet på nytt.
  }
};

/** Navnet gjesten brukte sist, og om gjesten alt er med i dette rommet. */
export function loadGuest(code: string, now = Date.now()): { name: string; joined: string | null } {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) ?? "null") as Saved | null;
    const name = typeof saved?.name === "string" ? cleanName(saved.name.slice(0, 200)) : "";
    const joined = name && saved?.code === code && typeof saved.at === "number" && now - saved.at < KEEP;
    return { name, joined: joined ? name : null };
  } catch {
    return { name: "", joined: null };
  }
}

export const saveGuest = (code: string, name: string, now = Date.now()) => write({ name, code, at: now });

/** Beholder navnet, men glemmer at gjesten er med. */
export const forgetJoined = () => write({ name: loadGuest("").name });
