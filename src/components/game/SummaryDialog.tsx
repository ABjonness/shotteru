import { useState, type CSSProperties, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import ConfirmDialog from "@/components/settings/ConfirmDialog";
import { duration, joinNames } from "@/components/settings/format";
import { BUTTON, PRIMARY } from "@/components/settings/styles";
import { useReturnFocus } from "@/components/settings/useReturnFocus";
import type { useGame } from "@/hooks/useGame";
import { summary, type TopRow } from "@/lib/game";

interface SummaryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  game: ReturnType<typeof useGame>;
  /** Kalles etter at historikken er tømt. */
  onNewNight: () => void;
  onSuggest: () => void;
}

/** Enheten følger skjermen: 19,2 px i 1920x1080. */
const UNIT = { "--s": "max(11px, min(1vw, 1.7778vh))" } as CSSProperties;
const TEXT = "text-[length:calc(var(--s)*1.55)]";
const BIG = "text-[length:calc(var(--s)*2.2)]";

const Card = ({ label, value, extra }: { label: string; value: ReactNode; extra?: string }) => (
  <div className="flex flex-col gap-[calc(var(--s)*0.3)] rounded-[calc(var(--s)*0.8)] bg-[var(--btn-bg)] p-[calc(var(--s)*1.2)] text-[color:var(--btn-text)]">
    <dt>{label}</dt>
    <dd className={`font-bold leading-tight [overflow-wrap:anywhere] ${BIG}`}>{value}</dd>
    {extra && <dd>{extra}</dd>}
  </div>
);

const names = (rows: TopRow[]) => (rows.length ? joinNames(rows.map((r) => r.name)) : "Ingen");
const shots = (rows: TopRow[]) => rows[0] && `${rows[0].shots} ${rows[0].shots === 1 ? "shot" : "shots"}`;

const Stats = ({ game }: Pick<SummaryDialogProps, "game">) => {
  // Kvelden måles fram til dialogen ble åpnet.
  const [now] = useState(() => Date.now());
  const { history, players } = game.state;
  const { most, least, longestGap, spins, durationMs } = summary(history, players, now);

  const tied = most.length > 1 && most[0].shots === least[0]?.shots;

  if (!spins) return <p className={BIG}>Ingen spinn ennå. Kom tilbake hit når noen har blitt trukket.</p>;
  return (
    <dl className="grid gap-[var(--s)] sm:grid-cols-6">
      <div className="contents sm:[&>*]:col-span-3">
        <Card label="Flest shots" value={names(most)} extra={shots(most)} />
        <Card label="Færrest shots" value={tied ? "Alle har like mange" : names(least)} extra={tied ? undefined : shots(least)} />
      </div>
      <div className="contents sm:[&>*]:col-span-2">
        <Card
          label="Lengste pause mellom treff"
          value={longestGap ? duration(longestGap.ms) : "Ingen trukket to ganger"}
          extra={longestGap?.name}
        />
        <Card label="Antall spinn" value={spins} />
        <Card label="Varighet" value={duration(durationMs)} />
      </div>
    </dl>
  );
};

const SummaryDialog = ({ open, onOpenChange, game, onNewNight, onSuggest }: SummaryDialogProps) => {
  const returnFocus = useReturnFocus();
  const button = `${TEXT} !min-h-[max(44px,calc(var(--s)*3))] !px-[calc(var(--s)*1.3)]`;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content
          {...returnFocus}
          data-testid="oppsummering"
          aria-describedby={undefined}
          style={UNIT}
          className={`fixed left-1/2 top-1/2 z-50 flex max-h-[96dvh] w-[min(96vw,calc(var(--s)*80))] -translate-x-1/2 -translate-y-1/2 flex-col gap-[calc(var(--s)*1.5)] overflow-y-auto rounded-[calc(var(--s)*1.2)] border-2 border-[color:var(--panel-muted)] bg-[var(--panel)] p-[calc(var(--s)*2)] leading-snug text-[color:var(--panel-text)] outline-none ${TEXT}`}
        >
          <Dialog.Title className="text-[length:calc(var(--s)*3)] font-bold leading-none">Kvelden så langt</Dialog.Title>
          <Stats game={game} />
          <div className="flex flex-wrap gap-[var(--s)]">
            <Dialog.Close className={`${PRIMARY} ${button}`}>Tilbake til spillet</Dialog.Close>
            <ConfirmDialog
              title="Starte en ny kveld?"
              text="Topplisten og alle trekningene slettes. Deltakerne blir stående."
              confirm="Start ny kveld"
              onConfirm={() => {
                game.newNight();
                onOpenChange(false);
                onNewNight();
              }}
            >
              <button type="button" className={`${BUTTON} ${button}`}>
                Ny kveld
              </button>
            </ConfirmDialog>
            <button type="button" onClick={onSuggest} className={`${BUTTON} ${button}`}>
              Foreslå forbedring
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default SummaryDialog;
