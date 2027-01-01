export const FOCUS =
  "outline-none focus-visible:outline focus-visible:outline-[0.2rem] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus)]";
/** Samme ring når et usynlig felt inni har fokus. */
export const FOCUS_WITHIN =
  "has-[:focus-visible]:outline has-[:focus-visible]:outline-[0.2rem] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[color:var(--focus)]";

/** Minst 44 px, også når rem er liten. */
const TAP = "min-h-[max(44px,2.75rem)] min-w-[max(44px,2.75rem)]";

const base = `inline-flex items-center justify-center gap-2 rounded-lg font-bold leading-tight touch-manipulation disabled:cursor-not-allowed disabled:opacity-60 ${TAP} ${FOCUS}`;
export const BUTTON = `${base} px-4 py-2 bg-[var(--btn-bg)] text-[color:var(--btn-text)] hover:brightness-110`;
export const PRIMARY = `${base} px-4 py-2 bg-[var(--accent-bg)] text-[color:var(--accent-text)] border-2 border-[color:var(--btn-text)] hover:brightness-110`;
export const ICON_BUTTON = `${base} shrink-0 text-[color:var(--btn-text)] hover:bg-[var(--panel)] aria-checked:bg-[var(--accent-bg)] aria-checked:text-[color:var(--accent-text)]`;
export const ROW = "rounded-lg bg-[var(--btn-bg)] text-[color:var(--btn-text)]";
/** Under 16 px zoomer iPhone inn på feltet. */
export const FIELD = `w-full min-w-0 rounded-lg border-2 border-[color:var(--panel-muted)] bg-[var(--panel)] px-3 py-2 text-[max(16px,1.125rem)] text-[color:var(--panel-text)] placeholder:text-[color:var(--panel-muted)] ${TAP} ${FOCUS}`;
export const MUTED = "text-[color:var(--panel-muted)]";
/** Nettleserens egen skyver har fast pikselstørrelse og blir for liten i 4K. */
export const RANGE = `block w-full cursor-pointer appearance-none rounded-lg bg-transparent ${TAP} ${FOCUS}
  [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[image:var(--fill)]
  [&::-webkit-slider-thumb]:-mt-2.5 [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--panel-text)]
  [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[image:var(--fill)]
  [&::-moz-range-thumb]:h-7 [&::-moz-range-thumb]:w-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[var(--panel-text)]`;
