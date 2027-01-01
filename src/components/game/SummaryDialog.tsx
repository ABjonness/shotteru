// MIDLERTIDIG STUBB. Erstattes av panelbyggerens versjon.
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { useGame } from "@/hooks/useGame";

export interface SummaryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  game: ReturnType<typeof useGame>;
  onNewNight: () => void;
  onSuggest: () => void;
}

const SummaryDialog: React.FC<SummaryDialogProps> = ({ open, onOpenChange, onNewNight, onSuggest }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent data-testid="oppsummering">
      <DialogTitle>Oppsummering</DialogTitle>
      <DialogDescription>Stubb</DialogDescription>
      <button onClick={onNewNight}>Ny kveld</button>
      <button onClick={onSuggest}>Foreslå forbedring</button>
    </DialogContent>
  </Dialog>
);

export default SummaryDialog;
