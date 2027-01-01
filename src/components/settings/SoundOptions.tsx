import { Volume2 } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import type { useSound } from "@/hooks/useSound";
import { playSpinStop, unlockAudio } from "@/lib/sounds";
import { Slider, Toggle } from "./controls";
import { BUTTON } from "./styles";

const SoundOptions = ({ sound }: { sound: ReturnType<typeof useSound> }) => {
  const { theme } = useTheme();
  const { volume, muted, setVolume, setMuted } = sound;
  const percent = Math.round(volume * 100);
  return (
    <>
      <Toggle label="Lyd" checked={!muted} onChange={(on) => setMuted(!on)} />
      <Slider
        label="Volum"
        text={`${percent} %`}
        valueText={`${percent} prosent`}
        value={percent}
        min={0}
        max={100}
        step={5}
        onChange={(value) => setVolume(value / 100)}
      />
      <button
        type="button"
        className={`${BUTTON} self-start`}
        disabled={muted || volume === 0}
        onClick={() => {
          unlockAudio();
          playSpinStop(theme.id);
        }}
      >
        <Volume2 aria-hidden className="h-5 w-5" />
        Prøv lyden
      </button>
    </>
  );
};

export default SoundOptions;
