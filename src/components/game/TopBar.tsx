import { forwardRef } from "react";
import { Maximize, Minimize, Pause, Play, Settings, Shuffle, Volume2, VolumeX } from "lucide-react";
import FlagSvg from "@/components/FlagSvg";
import { useTheme } from "@/components/ThemeProvider";
import { press } from "./press";

interface Props {
  running: boolean;
  /** Spinn nå virker ikke mens hjulet går eller resultatet vises. */
  busy: boolean;
  muted: boolean;
  fullscreen: { supported: boolean; active: boolean };
  onToggle: () => void;
  onSpinNow: () => void;
  onMute: () => void;
  onFullscreen: () => void;
  onSettings: () => void;
}

/** ref peker på knappene. De skjules når skjermen er i ro, men beholder plassen. */
const TopBar = forwardRef<HTMLDivElement, Props>((props, ref) => {
  const { selectedTeam } = useTheme();
  const { running, busy, muted, fullscreen } = props;
  const start = running ? "Stopp" : "Start";
  const sound = muted ? "Lyd på" : "Lyd av";
  const screen = fullscreen.active ? "Avslutt fullskjerm" : "Fullskjerm";

  return (
    <header className="s-topp">
      <h1 className="s-logo">
        {selectedTeam ? <FlagSvg teamId={selectedTeam.id} className="s-flagg" /> : <span aria-hidden="true">🥃</span>}
        Shotteru
      </h1>
      <div ref={ref} className="s-knapper s-skjules">
        <button type="button" className={`s-knapp ${running ? "" : "s-viktig"}`} aria-label={start} onClick={press(props.onToggle)}>
          {running ? <Pause /> : <Play />}
          <span>{start}</span>
        </button>
        <button type="button" className="s-knapp" aria-label="Spinn nå" aria-disabled={busy} onClick={press(props.onSpinNow)}>
          <Shuffle />
          <span>Spinn nå</span>
        </button>
        <button type="button" className="s-knapp" aria-label={sound} title={sound} onClick={press(props.onMute)}>
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
        {fullscreen.supported && (
          <button type="button" className="s-knapp" aria-label={screen} title={screen} onClick={press(props.onFullscreen)}>
            {fullscreen.active ? <Minimize /> : <Maximize />}
          </button>
        )}
        <button type="button" className="s-knapp" aria-label="Innstillinger" title="Innstillinger" onClick={press(props.onSettings)}>
          <Settings />
        </button>
      </div>
    </header>
  );
});

export default TopBar;
