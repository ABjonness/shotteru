import { useId, type CSSProperties, type ReactNode } from "react";
import { Check } from "lucide-react";
import { FOCUS, FOCUS_WITHIN, MUTED, RANGE } from "./styles";

export const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="flex flex-col gap-3">
    <h3 id={id} tabIndex={-1} className="text-xl font-bold outline-none">
      {title}
    </h3>
    {children}
  </section>
);

interface ToggleProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Kan få fokus, slik at forklaringen i hint blir lest opp. */
  locked?: boolean;
}

export const Toggle = ({ label, hint, checked, onChange, locked }: ToggleProps) => {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={id}
      aria-describedby={hint && `${id}-hint`}
      aria-disabled={locked}
      onClick={() => !locked && onChange(!checked)}
      className={`group flex min-h-[max(44px,2.75rem)] w-full items-center justify-between gap-4 rounded-lg text-left touch-manipulation aria-disabled:cursor-not-allowed ${FOCUS}`}
    >
      <span>
        <span id={id}>{label}</span>
        {hint && (
          <span id={`${id}-hint`} className={`block text-sm ${MUTED}`}>
            {hint}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className="flex h-8 w-14 shrink-0 items-center rounded-full border-2 border-[color:var(--panel-muted)] p-1 group-aria-checked:justify-end group-aria-checked:border-[color:var(--panel-text)] group-aria-checked:bg-[var(--panel-text)] group-aria-disabled:opacity-60"
      >
        <span className="h-5 w-5 rounded-full bg-[var(--panel-muted)] group-aria-checked:bg-[var(--panel)]" />
      </span>
    </button>
  );
};

interface SliderProps {
  label: string;
  /** Teksten ved siden av navnet. */
  text: string;
  /** Det skjermleseren sier. */
  valueText?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

export const Slider = ({ label, text, valueText = text, value, min, max, step = 1, onChange }: SliderProps) => {
  const id = useId();
  const filled = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  return (
    <div>
      <div className="flex justify-between gap-4">
        <label htmlFor={id}>{label}</label>
        <span aria-hidden className="text-right font-bold tabular-nums">{text}</span>
      </div>
      <input
        id={id}
        type="range"
        {...{ min, max, step, value }}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
        className={RANGE}
        style={{
          "--fill": `linear-gradient(to right, var(--panel-text) ${filled}%, color-mix(in srgb, var(--panel-muted) 45%, transparent) ${filled}%)`,
        } as CSSProperties}
      />
    </div>
  );
};

interface TileProps {
  /** Felles for alle valgene i gruppen. */
  name: string;
  checked: boolean;
  onSelect: () => void;
  background?: string;
  color?: string;
  children: ReactNode;
}

/** Radioknapp som flis. Feltet dekker hele flisen, så trykk og piltaster virker som vanlig. */
export const RadioTile = ({ name, checked, onSelect, background, color, children }: TileProps) => (
  <label
    className={`relative flex min-h-[max(52px,3.25rem)] min-w-0 items-center gap-1.5 rounded-lg border-[0.2rem] px-2 py-2 sm:px-3 font-bold leading-tight ${checked ? "border-[color:var(--panel-text)]" : "border-[color:var(--btn-bg)]"} ${FOCUS_WITHIN}`}
    style={{ background: background ?? "var(--btn-bg)", color: color ?? "var(--btn-text)" }}
  >
    <input
      type="radio"
      name={name}
      checked={checked}
      onChange={onSelect}
      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
    />
    {children}
    {/* På smal skjerm ligger haken i hjørnet, så navnet får hele bredden. */}
    {checked && (
      <Check
        aria-hidden
        className="absolute right-0.5 top-0.5 h-4 w-4 sm:static sm:ml-auto sm:h-6 sm:w-6 sm:shrink-0"
        strokeWidth={3}
      />
    )}
  </label>
);
