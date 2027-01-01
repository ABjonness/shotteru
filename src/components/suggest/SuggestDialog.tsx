import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { SuggestQr } from "@/components/room/QrCards";
import { ICON_BUTTON } from "@/components/settings/styles";
import { useReturnFocus } from "@/components/settings/useReturnFocus";
import { useTheme } from "@/components/ThemeProvider";
import SuggestForm from "./SuggestForm";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** «Foreslå forbedring» på TV-en: skjemaet, og en QR-kode for å skrive på mobilen. */
const SuggestDialog = ({ open, onOpenChange }: Props) => {
  const { theme } = useTheme();
  const returnFocus = useReturnFocus();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/70" />
        <Dialog.Content
          {...returnFocus}
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-[60] max-h-[96dvh] w-[min(96vw,60rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-[var(--panel)] px-5 py-3 text-base text-[color:var(--panel-text)] outline-none"
        >
          <header className="mb-1 flex items-center justify-between">
            <Dialog.Title className="text-2xl font-bold">Foreslå forbedring</Dialog.Title>
            <Dialog.Close aria-label="Lukk" className={ICON_BUTTON}>
              <X aria-hidden className="h-7 w-7" />
            </Dialog.Close>
          </header>
          <div className="flex flex-col gap-6 md:flex-row-reverse">
            <SuggestQr themeId={theme.id} size="14rem" className="hidden self-start md:inline-flex" />
            <div className="min-w-0 flex-1">
              <SuggestForm themeName={theme.name} />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default SuggestDialog;
