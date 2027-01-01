import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { useFootballFilter } from "@/hooks/useFootballFilter";
import type { useGame } from "@/hooks/useGame";
import { HOTKEYS } from "@/hooks/useHotkeys";
import type { useSound } from "@/hooks/useSound";
import type { MatchInfo } from "@/lib/football";
import ConfirmDialog from "./settings/ConfirmDialog";
import { Section } from "./settings/controls";
import FootballOptions from "./settings/FootballOptions";
import GameOptions from "./settings/GameOptions";
import Players from "./settings/Players";
import SoundOptions from "./settings/SoundOptions";
import { BUTTON, ICON_BUTTON, PRIMARY } from "./settings/styles";
import ThemeOptions from "./settings/ThemeOptions";
import { useReturnFocus } from "./settings/useReturnFocus";
import { useTheme } from "./ThemeProvider";

interface SettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  game: ReturnType<typeof useGame>;
  sound: ReturnType<typeof useSound>;
  matches: MatchInfo[];
  football: ReturnType<typeof useFootballFilter>;
  /** Feilen fra useFootballGoals, hvis kampene ikke kunne hentes. */
  footballError?: string | null;
  roomSection?: ReactNode;
  onSuggest: () => void;
  onEndNight: () => void;
}

const headingId = (title: string) => `innstilling-${title.toLowerCase().replace(/[^a-zæøå]+/g, "-")}`;

const jumpTo = (title: string) => {
  const heading = document.getElementById(headingId(title));
  heading?.scrollIntoView?.({ block: "start" });
  heading?.focus({ preventScroll: true });
};

const HotkeyList = () => (
  <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
    {HOTKEYS.map(({ key, text }) => (
      <div key={key} className="contents">
        <dt>
          <kbd className="inline-block min-w-10 rounded border-2 border-[color:var(--panel-muted)] px-2 py-0.5 text-center font-sans font-bold">
            {key}
          </kbd>
        </dt>
        <dd>{text}</dd>
      </div>
    ))}
  </dl>
);

const SettingsPanel = ({
  open, onOpenChange, game, sound, matches, football, footballError, roomSection, onSuggest, onEndNight,
}: SettingsPanelProps) => {
  const { theme } = useTheme();
  const returnFocus = useReturnFocus();

  const sections: [title: string, content: ReactNode][] = [
    ["Deltakere", <Players game={game} />],
    ["Bli med på mobil", roomSection],
    ["Spill", <GameOptions game={game} />],
    ["Lyd", <SoundOptions sound={sound} />],
    ["Tema", <ThemeOptions />],
    ["Fotball", theme.id === "fotballvm" && <FootballOptions {...{ matches, football }} error={footballError} />],
    ["Hurtigtaster", <HotkeyList />],
  ];
  const shown = sections.filter(([, content]) => content);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content
          {...returnFocus}
          aria-describedby={undefined}
          onEscapeKeyDown={(e) => {
            // Esc avbryter først navnet som redigeres.
            if (e.target instanceof Element && e.target.closest("[data-rediger]")) e.preventDefault();
          }}
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[32rem] flex-col bg-[var(--panel)] text-base text-[color:var(--panel-text)] shadow-2xl outline-none animate-in slide-in-from-right duration-200 motion-reduce:animate-none"
        >
          <header className="flex items-center justify-between py-2 pl-5 pr-3">
            <Dialog.Title className="text-2xl font-bold">Innstillinger</Dialog.Title>
            <Dialog.Close aria-label="Lukk" className={ICON_BUTTON}>
              <X aria-hidden className="h-7 w-7" />
            </Dialog.Close>
          </header>
          <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto overscroll-contain px-5 pb-8 pt-1">
            <nav aria-label="Hopp til" className="flex flex-wrap gap-2">
              {[...shown.map(([title]) => title), "Kvelden"].map((title) => (
                <button key={title} type="button" onClick={() => jumpTo(title)} className={`${BUTTON} !px-3`}>
                  {title}
                </button>
              ))}
            </nav>
            {shown.map(([title, content]) => (
              <Section key={title} id={headingId(title)} title={title}>
                {content}
              </Section>
            ))}
            <Section id={headingId("Kvelden")} title="Kvelden">
              <button
                type="button"
                className={PRIMARY}
                onClick={() => {
                  onOpenChange(false);
                  onEndNight();
                }}
              >
                Avslutt kvelden
              </button>
              <ConfirmDialog
                title="Tømme historikken?"
                text="Topplisten og alle trekningene slettes. Deltakerne blir stående."
                confirm="Tøm"
                onConfirm={game.clearHistory}
              >
                <button type="button" className={BUTTON}>
                  Tøm historikk
                </button>
              </ConfirmDialog>
              <button
                type="button"
                className={BUTTON}
                onClick={() => {
                  onOpenChange(false);
                  onSuggest();
                }}
              >
                Foreslå forbedring
              </button>
            </Section>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default SettingsPanel;
