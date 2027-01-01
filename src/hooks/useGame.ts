import { useEffect, useMemo, useRef, useState } from "react";
import {
  addPlayers, createState, GameRunner, loadHistory, loadPlayers, loadSettings, MAX_PLAYERS, nameKey, newId, renamePlayer,
  saveHistory, savePlayers, saveSettings,
  type AddResult, type Clock, type GameSettings, type GameState, type Goal, type Player, type RenameError,
} from "@/lib/game";

const realClock: Clock = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => window.setTimeout(fn, ms),
  clearTimeout: (handle) => window.clearTimeout(handle as number),
};

function loadState(): GameState {
  const history = loadHistory();
  return createState({ history, players: loadPlayers(history, newId), settings: loadSettings() });
}

/** Kobler spillmotoren til React og localStorage. */
export function useGame() {
  const [state, setState] = useState(loadState);
  const stateRef = useRef(state);
  const runnerRef = useRef<GameRunner | null>(null);

  // Lages i en effekt, slik at StrictMode rydder den første før den neste starter.
  useEffect(() => {
    const runner = new GameRunner({
      clock: realClock,
      rng: () => Math.random(),
      newId,
      initial: stateRef.current,
    });
    runnerRef.current = runner;
    // Gamle navnelister får id-er ved lesing. De må lagres før historikken viser til dem.
    savePlayers(stateRef.current.players);

    runner.subscribe((next) => {
      const previous = stateRef.current;
      stateRef.current = next;
      if (next.players !== previous.players) savePlayers(next.players);
      if (next.settings !== previous.settings) saveSettings(next.settings);
      if (next.history !== previous.history) saveHistory(next.history);
      setState(next);
    });

    const wake = () => {
      if (!document.hidden) runner.dispatch({ type: "TICK" });
    };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pageshow", wake);
    return () => {
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pageshow", wake);
      runner.destroy();
      runnerRef.current = null;
    };
  }, []);

  const actions = useMemo(() => {
    const dispatch: GameRunner["dispatch"] = (event) => runnerRef.current?.dispatch(event);
    const players = () => stateRef.current.players;
    const setPlayers = (next: Player[]) => {
      if (next !== players()) dispatch({ type: "SET_PLAYERS", players: next });
    };
    return {
      start: () => dispatch({ type: "START" }),
      stop: () => dispatch({ type: "STOP" }),
      toggle: () => dispatch({ type: stateRef.current.running ? "STOP" : "START" }),
      spinNow: () => dispatch({ type: "SPIN_NOW" }),
      addNames: (text: string): AddResult => {
        const result = addPlayers(players(), text, stateRef.current.history, newId);
        setPlayers(result.players);
        return result;
      },
      renamePlayer: (id: string, name: string): RenameError | null => {
        const result = renamePlayer(players(), id, name);
        setPlayers(result.players);
        return result.error;
      },
      removePlayer: (id: string) => {
        if (players().some((p) => p.id === id)) setPlayers(players().filter((p) => p.id !== id));
      },
      /** Angrer en sletting. Usant når navnet er tatt i bruk igjen eller listen er full. */
      restorePlayer: (player: Player, index: number): boolean => {
        const list = players();
        const taken = list.some((p) => p.id === player.id || nameKey(p.name) === nameKey(player.name));
        if (taken || list.length >= MAX_PLAYERS) return false;
        setPlayers([...list.slice(0, index), player, ...list.slice(index)]);
        return true;
      },
      setPaused: (id: string, paused: boolean) =>
        setPlayers(players().map((p) => (p.id === id ? { ...p, paused } : p))),
      updateSettings: (settings: Partial<GameSettings>) => dispatch({ type: "SET_SETTINGS", settings }),
      clearHistory: () => dispatch({ type: "CLEAR_HISTORY" }),
      newNight: () => dispatch({ type: "NEW_NIGHT" }),
      reportGoals: (goals: Goal[]) => dispatch({ type: "GOALS", goals }),
    };
  }, []);

  return useMemo(() => ({ state, ...actions }), [state, actions]);
}
