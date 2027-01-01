import { useId, useMemo } from "react";
import FlagSvg from "@/components/FlagSvg";
import { useTheme } from "@/components/ThemeProvider";
import { AUTO } from "@/lib/autoTheme";
import { applyTeamColors, teams } from "@/lib/teams";
import { themes } from "@/lib/themes";
import { themeTokens } from "@/lib/themeTokens";
import { RadioTile } from "./controls";

const Flag = ({ id }: { id: string }) => (
  <span aria-hidden className="w-9 shrink-0 overflow-hidden rounded border border-[color:var(--panel-muted)] [&_svg]:block [&_svg]:h-auto [&_svg]:w-full">
    <FlagSvg teamId={id} />
  </span>
);

const football = themes.find((t) => t.id === "fotballvm")!;

const ThemeOptions = () => {
  const group = useId();
  const { theme, auto, setThemeById, selectedTeam, setTeam } = useTheme();
  const colors = useMemo(
    () => ({
      themes: themes.map((t) => themeTokens(t)),
      teams: teams.map((t) => themeTokens(applyTeamColors(football, t))),
    }),
    [],
  );

  return (
    <>
      <fieldset>
        <legend className="sr-only">Velg tema</legend>
        <div className="mb-2">
          <RadioTile name={`${group}-tema`} checked={auto} onSelect={() => setThemeById(AUTO)}>
            <span aria-hidden className="text-xl">📅</span>
            <span className="min-w-0">Automatisk{auto && `, nå ${theme.name}`}</span>
          </RadioTile>
          <p className="mt-2 text-[color:var(--panel-muted)]">
            Automatisk følger årstidene og merkedagene. Fotball, pride og andre spesialtemaer velger du selv.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {themes.map((t, i) => (
            <RadioTile
              key={t.id}
              name={`${group}-tema`}
              checked={!auto && theme.id === t.id}
              onSelect={() => setThemeById(t.id)}
              background={colors.themes[i].wheelBg}
              color={colors.themes[i].wheelText}
            >
              {/* Windows viser flagg-emoji som bokstaver. */}
              {t.id === "17mai" ? <Flag id="norge" /> : <span aria-hidden className="text-xl">{t.emoji}</span>}
              <span className="min-w-0 text-[0.9em] [overflow-wrap:anywhere] sm:text-[1em]">{t.name}</span>
            </RadioTile>
          ))}
        </div>
      </fieldset>
      {theme.id === "fotballvm" && (
        <fieldset>
          <legend className="mb-2 font-bold">Lag</legend>
          <div className="grid grid-cols-2 gap-2">
            <RadioTile name={`${group}-lag`} checked={!selectedTeam} onSelect={() => setTeam(null)}>
              <span aria-hidden className="text-xl">🏆</span>
              <span>Uten lag</span>
            </RadioTile>
            {teams.map((t, i) => (
              <RadioTile
                key={t.id}
                name={`${group}-lag`}
                checked={selectedTeam?.id === t.id}
                onSelect={() => setTeam(t.id)}
                background={colors.teams[i].wheelBg}
                color={colors.teams[i].wheelText}
              >
                <Flag id={t.id} />
                <span className="min-w-0 [overflow-wrap:anywhere]">{t.name}</span>
              </RadioTile>
            ))}
          </div>
        </fieldset>
      )}
    </>
  );
};

export default ThemeOptions;
