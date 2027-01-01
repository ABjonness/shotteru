import { stripHidden, textLength } from "./realtime/text";
import { REPO_URL } from "./repo";

export const SUGGEST_TYPES = ["feil", "ønske", "annet"] as const;
export type SuggestType = (typeof SUGGEST_TYPES)[number];
export const TYPE_LABEL: Record<SuggestType, string> = { feil: "Feil", ønske: "Ønske", annet: "Annet" };

export const MIN_TEXT = 5;
export const MAX_TEXT = 1000;
export const MAX_SENDER = 40;

export interface Suggestion {
  type: SuggestType;
  text: string;
  name: string;
}

/** Det som legges ved. Aldri deltakere eller historikk. */
export interface SuggestMeta {
  version: string;
  theme: string;
  screen: string;
}

export const cleanText = (text: string) => stripHidden(text.replace(/\r\n?/g, "\n"), "\n\t").trim();

const cleanSender = (name: string) => [...stripHidden(name, "\t\n\r").replace(/\s+/g, " ").trim()].slice(0, MAX_SENDER).join("");

export type TextError = "kort" | "lang";

export function checkText(text: string): TextError | null {
  const length = textLength(cleanText(text));
  return length < MIN_TEXT ? "kort" : length > MAX_TEXT ? "lang" : null;
}

/**
 * Hindrer at teksten varsler fremmede. Et usynlig tegn etter @ bryter omtalen, og HTML-koder som
 * &#64; vises som de er skrevet i stedet for å bli til @.
 */
const defuse = (text: string) => text.replace(/&(?=[#a-z])/gi, "&amp;").replace(/@(?=\S)/g, "@\u200B");

export function issueTitle({ type, text }: Suggestion): string {
  const line = cleanText(text).split("\n")[0].replace(/\s+/g, " ");
  const short = textLength(line) > 60 ? `${[...line].slice(0, 59).join("").trimEnd()}…` : line;
  return `${TYPE_LABEL[type]}: ${short}`;
}

/**
 * Opplysningene fra appen står først. Alt brukeren skrev, står i sitat etterpå. Da kan ikke teksten
 * utgi seg for å være opplysninger fra appen, uansett hvilken markdown den inneholder.
 */
export function issueBody(suggestion: Suggestion, meta: SuggestMeta): string {
  const name = cleanSender(suggestion.name).replace(/`/g, "'");
  return [
    "Fra appen:",
    "",
    `- Type: ${TYPE_LABEL[suggestion.type]}`,
    ...(name ? [`- Navn: \`${name}\``] : []),
    `- Versjon: ${meta.version}`,
    `- Tema: ${meta.theme}`,
    `- Skjerm: ${meta.screen}`,
    "",
    "Forslaget, slik brukeren skrev det:",
    "",
    ...defuse(cleanText(suggestion.text)).split("\n").map((line) => `> ${line}`.trimEnd()),
  ].join("\n");
}

/** Teksten for dem som sender på melding. */
export function shareText(suggestion: Suggestion, meta: SuggestMeta): string {
  const name = cleanSender(suggestion.name);
  return [
    `Forslag til Shotteru (${TYPE_LABEL[suggestion.type].toLowerCase()})`,
    "",
    cleanText(suggestion.text),
    "",
    ...(name ? [`Fra: ${name}`] : []),
    `Versjon ${meta.version}, tema ${meta.theme}, skjerm ${meta.screen}`,
  ].join("\n");
}

/**
 * GitHub avviser adresser på rundt 8 kB (feil 414). Den som ikke er logget inn, sendes først til
 * /login?return_to=<hele adressen>, og der kodes den en gang til: «å» går fra 6 til 10 tegn.
 * Derfor måles lengden slik den blir på innloggingssiden, med litt å gå på.
 */
export const MAX_URL = 7_500;

export const urlLengthAtLogin = (url: string) =>
  `${new URL(url).origin}/login?return_to=`.length + encodeURIComponent(url).length;

export interface IssueLink {
  url: string;
  /** Satt når teksten ikke fikk plass i adressen. Da må den kopieres og limes inn. */
  paste: string | null;
}

export function issueLink(suggestion: Suggestion, meta: SuggestMeta): IssueLink {
  const title = issueTitle(suggestion);
  const body = issueBody(suggestion, meta);
  const template = suggestion.type === "feil" ? "feil.md" : "forslag.md";
  // Malen setter etiketten. En labels-parameter krever skrivetilgang til repoet.
  const build = (params: Record<string, string>) =>
    `${REPO_URL}/issues/new?${new URLSearchParams({ template, ...params })}`;
  const url = build({ title, body });
  return urlLengthAtLogin(url) <= MAX_URL ? { url, paste: null } : { url: build({ title }), paste: body };
}

// ---------- Utkast ----------

const DRAFT = "shotterud-forslag";
export const EMPTY: Suggestion = { type: "ønske", text: "", name: "" };

export function loadDraft(): Suggestion {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT) ?? "null");
    return {
      type: SUGGEST_TYPES.includes(saved?.type) ? saved.type : EMPTY.type,
      text: typeof saved?.text === "string" ? saved.text.slice(0, 20_000) : "",
      name: typeof saved?.name === "string" ? saved.name.slice(0, 200) : "",
    };
  } catch {
    return EMPTY;
  }
}

export function saveDraft(draft: Suggestion) {
  try {
    if (draft.text || draft.name) localStorage.setItem(DRAFT, JSON.stringify(draft));
    else localStorage.removeItem(DRAFT);
  } catch {
    // Uten lagring lever teksten så lenge siden er åpen.
  }
}

// ---------- Nettleser ----------

/**
 * Åpner en ny fane og sier om det gikk. Med «noopener» gir window.open alltid null, så vi kunne ikke
 * sett forskjell på blokkert og åpnet. I stedet kuttes opener rett etterpå, før den nye siden er lastet.
 */
export function openTab(url: string): boolean {
  try {
    const tab = window.open(url, "_blank");
    if (!tab) return false;
    tab.opener = null;
    return true;
  } catch {
    return false;
  }
}

/** Kopierer med én gang, mens trykket fra brukeren fortsatt gjelder. container må ligge i dialogen som er åpen. */
function copyNow(text: string, container: HTMLElement): boolean {
  if (typeof document.execCommand !== "function") return false;
  const previous = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.setAttribute("aria-hidden", "true");
  field.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px";
  container.appendChild(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
  }
}

/** Den gamle metoden først: den er ferdig før en ny fane tar fokus, og virker også uten https. */
export async function copyText(text: string, container: HTMLElement): Promise<boolean> {
  if (copyNow(text, container)) return true;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export type ShareResult = "delt" | "avbrutt" | "kopiert" | "feilet";

export async function shareOrCopy(text: string, container: HTMLElement): Promise<ShareResult> {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "Forslag til Shotteru", text });
      return "delt";
    } catch (error) {
      if ((error as Error | null)?.name === "AbortError") return "avbrutt";
    }
  }
  return (await copyText(text, container)) ? "kopiert" : "feilet";
}
