import type { ReactNode } from "react";
import * as Alert from "@radix-ui/react-alert-dialog";
import { BUTTON, PRIMARY } from "./styles";

interface Props {
  /** Knappen som åpner spørsmålet. */
  children: ReactNode;
  title: string;
  text: string;
  confirm: string;
  onConfirm: () => void;
}

const ConfirmDialog = ({ children, title, text, confirm, onConfirm }: Props) => (
  <Alert.Root>
    <Alert.Trigger asChild>{children}</Alert.Trigger>
    <Alert.Portal>
      <Alert.Overlay className="fixed inset-0 z-50 bg-black/70" />
      <Alert.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[95dvh] w-[calc(100vw-2rem)] max-w-[30rem] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-2xl border-2 border-[color:var(--panel-muted)] bg-[var(--panel)] p-6 text-lg text-[color:var(--panel-text)]">
        <Alert.Title className="text-2xl font-bold">{title}</Alert.Title>
        <Alert.Description>{text}</Alert.Description>
        <div className="flex flex-wrap justify-end gap-3">
          <Alert.Cancel className={BUTTON}>Avbryt</Alert.Cancel>
          <Alert.Action className={PRIMARY} onClick={onConfirm}>
            {confirm}
          </Alert.Action>
        </div>
      </Alert.Content>
    </Alert.Portal>
  </Alert.Root>
);

export default ConfirmDialog;
