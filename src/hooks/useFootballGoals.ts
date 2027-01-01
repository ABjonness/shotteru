import { useEffect, useRef, useState } from "react";
import { diffScores, type ApiGoal, type MatchInfo, type ScoreBaseline } from "@/lib/football";
import type { Goal } from "@/lib/game";

const INTERVAL_MS = 60_000;
const ERROR = "Får ikke hentet kampene nå";

interface Options {
  enabled: boolean;
  running: boolean;
  onGoals: (goals: Goal[]) => void;
}

interface Answer {
  matches: MatchInfo[];
  goals: ApiGoal[];
}

async function fetchMatches(): Promise<Answer> {
  // Hentes først når det trengs. Uten miljøvariabler kaster modulen, og da skal spillet gå som før.
  const { supabase } = await import("@/integrations/supabase/client");
  const { data, error } = await supabase.functions.invoke("football-live");
  if (error) throw error;
  if (data?.error || !Array.isArray(data?.matches)) throw new Error(ERROR);
  return {
    matches: data.matches.filter((m: MatchInfo | null) => typeof m?.id === "number"),
    goals: Array.isArray(data.goals) ? data.goals : [],
  };
}

/** Henter kampene hvert minutt og melder fra om mål scoret etter Start. */
export function useFootballGoals({ enabled, running, onGoals }: Options) {
  const [matches, setMatches] = useState<MatchInfo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const latest = useRef({ running, onGoals });
  useEffect(() => {
    latest.current = { running, onGoals };
  });
  const restart = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let timer: number | undefined;
    let sent = 0;
    let handled = 0;
    /** Første forespørsel som teller i denne omgangen. */
    let firstInRound = 1;
    let baseline: ScoreBaseline | null = null;

    const poll = async () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(poll, INTERVAL_MS);
      const id = ++sent;
      setLoading(handled === 0); // Bare før det første svaret, ellers blinker meldingen hvert minutt.
      let answer: Answer | null = null;
      try {
        answer = await fetchMatches();
      } catch {
        // Utgangspunktet og kampene beholdes til neste svar.
      }
      if (stopped || id < handled) return;
      handled = id;
      setLoading(false);
      setError(answer ? null : ERROR);
      if (!answer) return;
      setMatches(answer.matches);
      if (!latest.current.running || id < firstInRound) return;
      const diff = diffScores(baseline, answer.matches, undefined, answer.goals);
      baseline = diff.baseline;
      if (diff.goals.length) latest.current.onGoals(diff.goals);
    };

    restart.current = () => {
      baseline = null;
      firstInRound = sent + 1;
      poll();
    };
    const onVisible = () => {
      if (!document.hidden) poll();
    };

    poll();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      restart.current = null;
      setMatches([]);
      setError(null);
      setLoading(false);
    };
  }, [enabled]);

  const wasRunning = useRef(running);
  useEffect(() => {
    if (running && !wasRunning.current) restart.current?.();
    wasRunning.current = running;
  }, [running]);

  return { matches, error, loading };
}
