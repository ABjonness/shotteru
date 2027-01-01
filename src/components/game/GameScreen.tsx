import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FootballEvents from "@/components/FootballEvents";
import GoalAnimation from "@/components/GoalAnimation";
import LiveScoreboard from "@/components/LiveScoreboard";
import RouletteWheel from "@/components/RouletteWheel";
import SettingsPanel from "@/components/SettingsPanel";
import TeamWatermark from "@/components/TeamWatermark";
import ThemeBackground from "@/components/ThemeBackground";
import ThemeBanner from "@/components/ThemeBanner";
import ThemeScene from "@/components/ThemeScene";
import SuggestDialog from "@/components/suggest/SuggestDialog";
import { useTheme } from "@/components/ThemeProvider";
import { useFootballFilter } from "@/hooks/useFootballFilter";
import { useFootballGoals } from "@/hooks/useFootballGoals";
import { useFullscreen } from "@/hooks/useFullscreen";
import type { useGame } from "@/hooks/useGame";
import { useHotkeys } from "@/hooks/useHotkeys";
import { useIdle } from "@/hooks/useIdle";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { useSound } from "@/hooks/useSound";
import { useWakeLock } from "@/hooks/useWakeLock";
import { filterGoals } from "@/lib/football";
import type { Goal } from "@/lib/game";
import { playGoal, playSpinStart, playSpinStop, unlockAudio } from "@/lib/sounds";
import ResultOverlay from "./ResultOverlay";
import { useStage } from "./stage";
import StatusBand from "./StatusBand";
import SummaryDialog from "./SummaryDialog";
import { press } from "./press";
import TopBar from "./TopBar";
import TopList from "./TopList";

interface GameScreenProps {
  game: ReturnType<typeof useGame>;
  sound: ReturnType<typeof useSound>;
  /** «Bli med» med QR-kode. Vises i høyre kolonne når spillet er stoppet. */
  joinCard?: React.ReactNode;
  /** Del av innstillingene som handler om mobiler. */
  roomSection?: React.ReactNode;
}

type Panel = "innstillinger" | "oppsummering" | "tøm";

/** Lyd når fasen skifter. Lyden følger temaet som gjelder da. */
function usePhaseSounds({ phase, round, activeGoal }: GameScreenProps["game"]["state"], themeId: string) {
  const previous = useRef(phase);
  const theme = useRef(themeId);
  useEffect(() => {
    theme.current = themeId;
  });
  const hasWheels = !!round?.wheels.length;
  const goalId = activeGoal?.id;

  useEffect(() => {
    if (previous.current === phase) return;
    previous.current = phase;
    if (phase === "spinner") playSpinStart(theme.current);
    if (phase === "viser" && hasWheels) playSpinStop(theme.current);
  }, [phase, hasWheels]);

  useEffect(() => {
    if (goalId) playGoal();
  }, [goalId]);
}

/** Lyden må låses opp av et trykk. Det første trykket hvor som helst er nok. */
function useUnlockAudio() {
  useEffect(() => {
    const events = ["click", "keydown"];
    const unlock = () => {
      unlockAudio();
      events.forEach((e) => window.removeEventListener(e, unlock, true));
    };
    events.forEach((e) => window.addEventListener(e, unlock, true));
    return () => events.forEach((e) => window.removeEventListener(e, unlock, true));
  }, []);
}

const GameScreen: React.FC<GameScreenProps> = ({ game, sound, joinCard, roomSection }) => {
  const { state, start, stop, spinNow, reportGoals } = game;
  const { phase, running, round, settings, players, history } = state;
  const { theme } = useTheme();
  const stage = useStage();
  const reducedMotion = useReducedMotion();
  const fullscreen = useFullscreen();
  const [panel, setPanel] = useState<Panel | null>(null);
  // Eget felt, for forslag kan åpnes oppå oppsummeringen.
  const [suggesting, setSuggesting] = useState(false);
  const covered = !!panel || suggesting;
  const scene = useRef<HTMLDivElement>(null);

  const isFootball = theme.id === "fotballvm";
  const football = useFootballFilter();
  const { excluded } = football;
  const onGoals = useCallback((goals: Goal[]) => reportGoals(filterGoals(goals, excluded)), [reportGoals, excluded]);
  const { matches, error, loading } = useFootballGoals({ enabled: isFootball, running, onGoals });

  useWakeLock(running);
  useUnlockAudio();
  usePhaseSounds(state, theme.id);
  const idle = useIdle(running && !covered, 4000, scene);

  const toggle = () => {
    unlockAudio();
    if (running) stop();
    else start();
  };
  const spin = () => {
    unlockAudio();
    spinNow();
  };
  const openSettings = () => setPanel("innstillinger");

  useHotkeys({
    toggle: covered ? undefined : toggle,
    spinNow: covered ? undefined : spin,
    fullscreen: fullscreen.toggle,
    mute: sound.toggleMuted,
    settings: () => {
      if (!suggesting) setPanel((p) => (p === "innstillinger" ? null : (p ?? "innstillinger")));
    },
  });

  const active = useMemo(() => players.filter((p) => !p.paused), [players]);
  const names = useMemo(() => active.map((p) => p.name), [active]);
  const drawn = round?.wheels.length ?? 0;
  const count = Math.max(1, drawn);
  const spinning = phase === "spinner";
  const nobody = !active.length && !spinning && !(phase === "viser" && drawn);
  const stopped = phase === "stoppet";

  return (
    <div
      ref={scene}
      className="s-scene"
      style={{ background: theme.bg, "--plasser": Math.max(settings.maxWheels, count) } as React.CSSProperties}
      data-testid="spill"
      data-fase={phase}
      data-running={running}
      data-oppsett={stage.wide ? "bred" : "smal"}
      data-rolig={idle}
      data-fotball={isFootball}
      data-nedtelling={phase === "varsler" && !state.activeGoal}
    >
      <ThemeScene themeId={theme.id} className="s-landskap" />
      <ThemeBackground paused={spinning} />
      {/* På mobil ville topplinjen dekket den. */}
      {stage.wide && <ThemeBanner />}

      <TopBar
        running={running}
        busy={spinning || phase === "viser"}
        muted={sound.muted}
        fullscreen={fullscreen}
        onToggle={toggle}
        onSpinNow={spin}
        onMute={sound.toggleMuted}
        onFullscreen={fullscreen.toggle}
        onSettings={openSettings}
      />

      <main className="s-felt">
        <StatusBand state={state}>{isFootball && <TeamWatermark />}</StatusBand>
        <div
          className="s-hjulfelt"
          style={{ "--hjul": count } as React.CSSProperties}
        >
          {nobody ? (
            <div className="s-panel s-tomt">
              <p>{players.length ? "Alle er på pause" : "Legg til dem som skal være med"}</p>
              <button type="button" className="s-knapp s-viktig" onClick={press(openSettings)}>
                {players.length ? "Åpne innstillingene" : "Legg til deltakere"}
              </button>
            </div>
          ) : (
            Array.from({ length: count }, (_, i) => (
              <RouletteWheel
                key={i}
                index={i}
                count={count}
                round={drawn ? round : null}
                idleNames={active}
                stage={stage}
                reducedMotion={reducedMotion}
              />
            ))
          )}
        </div>
        {isFootball && (
          <LiveScoreboard matches={matches} excluded={excluded} error={error} loading={loading} stage={stage}>
            {/* Står mens resultatet dekker skjermen og 15 sekunder til. */}
            <FootballEvents names={names} spins={history.spins} ms={settings.showSeconds * 1000 + 15_000} />
          </LiveScoreboard>
        )}
      </main>

      <aside className="s-side">
        <TopList
          history={history}
          players={players}
          stage={stage}
          confirmOpen={panel === "tøm"}
          onConfirmOpen={(open) => setPanel(open ? "tøm" : null)}
          onClear={game.clearHistory}
        />
        {stopped && joinCard && <div className="s-blimed">{joinCard}</div>}
      </aside>

      <ResultOverlay phase={phase} round={round} stage={stage} reducedMotion={reducedMotion} />
      {state.activeGoal && <GoalAnimation goal={state.activeGoal} stage={stage} />}

      <SettingsPanel
        open={panel === "innstillinger"}
        onOpenChange={(open) => setPanel(open ? "innstillinger" : null)}
        game={game}
        sound={sound}
        matches={matches}
        football={football}
        footballError={error}
        roomSection={roomSection}
        onSuggest={() => setSuggesting(true)}
        onEndNight={() => {
          stop();
          setPanel("oppsummering");
        }}
      />
      <SummaryDialog
        open={panel === "oppsummering"}
        onOpenChange={(open) => setPanel(open ? "oppsummering" : null)}
        game={game}
        onNewNight={() => setPanel(null)}
        onSuggest={() => setSuggesting(true)}
      />
      <SuggestDialog open={suggesting} onOpenChange={setSuggesting} />
    </div>
  );
};

export default GameScreen;
