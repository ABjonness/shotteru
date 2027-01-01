// MIDLERTIDIG STUBB. Erstattes av panelbyggerens versjon. Har bare det scenetestene trenger.
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { useFootballFilter } from "@/hooks/useFootballFilter";
import type { useGame } from "@/hooks/useGame";
import type { useSound } from "@/hooks/useSound";
import type { MatchInfo } from "@/lib/football";

export interface SettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  game: ReturnType<typeof useGame>;
  sound: ReturnType<typeof useSound>;
  matches: MatchInfo[];
  football: ReturnType<typeof useFootballFilter>;
  roomSection?: React.ReactNode;
  onSuggest: () => void;
  onEndNight: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ open, onOpenChange, game, roomSection, onSuggest, onEndNight }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogTitle>Innstillinger</DialogTitle>
      <DialogDescription>Stubb</DialogDescription>
      {[1, 2, 3].map((n) => (
        <button key={n} onClick={() => game.updateSettings({ maxWheels: n })}>{n} hjul</button>
      ))}
      {game.state.players.map((p) => (
        <button key={p.id} onClick={() => game.removePlayer(p.id)}>Slett {p.name}</button>
      ))}
      {roomSection}
      <button onClick={onSuggest}>Foreslå forbedring</button>
      <button onClick={onEndNight}>Avslutt kvelden</button>
    </DialogContent>
  </Dialog>
);

export default SettingsPanel;
