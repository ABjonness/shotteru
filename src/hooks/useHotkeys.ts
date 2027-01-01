import { useEffect, useRef } from "react";

export interface HotkeyHandlers {
  toggle?: () => void;
  spinNow?: () => void;
  fullscreen?: () => void;
  mute?: () => void;
  settings?: () => void;
}

/** Listen som vises i innstillingene. Esc håndteres av dialogen selv. */
export const HOTKEYS: { key: string; text: string }[] = [
  { key: "Mellomrom", text: "Start eller stopp" },
  { key: "S", text: "Spinn nå" },
  { key: "F", text: "Fullskjerm av eller på" },
  { key: "M", text: "Lyd av eller på" },
  { key: "I", text: "Innstillinger" },
  { key: "Esc", text: "Lukk panelet" },
];

const ACTIONS: Record<string, keyof HotkeyHandlers> = {
  " ": "toggle",
  s: "spinNow",
  f: "fullscreen",
  m: "mute",
  i: "settings",
};

const roles = (...names: string[]) => names.map((r) => `[role="${r}"]`).join(",");

const CHOICES = ['[type="range"]', '[type="radio"]', '[type="checkbox"]'];
/** Felter der bokstaver er tekst eller søk. Glidebrytere og avkrysning er ikke det. */
const TYPING = `input:not(${CHOICES.join(",")}),textarea,select,[contenteditable]:not([contenteditable="false"]),${roles(
  "textbox", "searchbox", "combobox", "listbox", "option",
)}`;
/** Elementer som selv bruker mellomrom. */
const USES_SPACE = `${CHOICES.map((c) => `input${c}`).join(",")},button,a[href],summary,audio,video,${roles(
  "button", "link", "switch", "slider", "checkbox", "radio", "tab", "spinbutton",
  "menuitem", "menuitemcheckbox", "menuitemradio",
)}`;

export function useHotkeys(handlers: HotkeyHandlers) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      const action = ACTIONS[e.key?.toLowerCase()];
      const handler = action && latest.current[action];
      if (!handler) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest(TYPING)) return;
      if (action === "toggle" && target?.closest(USES_SPACE)) return;
      e.preventDefault(); // Mellomrom ruller ellers siden.
      if (!e.repeat) handler();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
