import { useEffect, useMemo, type ReactNode } from "react";
import ThemeScene from "@/components/ThemeScene";
import { findTheme, themeStyle } from "./styles";

interface Props {
  title: string;
  themeId?: string | null;
  teamId?: string | null;
  children: ReactNode;
}

/** Rammen rundt mobilsidene, i samme farger som TV-en. */
const MobileShell = ({ title, themeId, teamId, children }: Props) => {
  const theme = useMemo(() => findTheme(themeId, teamId), [themeId, teamId]);
  const style = useMemo(() => themeStyle(theme), [theme]);

  useEffect(() => {
    document.title = `Shotteru: ${title}`;
    return () => {
      document.title = "Shotteru";
    };
  }, [title]);

  return (
    <div
      style={style}
      className="min-h-dvh bg-[var(--panel)] text-[var(--panel-text)] text-[max(16px,1rem)] leading-snug [overflow-wrap:anywhere]"
    >
      <div style={{ background: theme.bg }} className="relative h-[clamp(130px,20vh,220px)]">
        <ThemeScene themeId={theme.id} className="absolute inset-0 overflow-hidden [&>svg]:block [&>svg]:h-full [&>svg]:w-full" />
      </div>
      <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
        <header>
          <p className="text-lg font-black tracking-tight text-[var(--panel-muted)]">Shotteru</p>
          <h1 className="text-3xl font-black tracking-tight">{title}</h1>
        </header>
        {children}
      </main>
    </div>
  );
};

export default MobileShell;
