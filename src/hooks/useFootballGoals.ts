import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface GoalEvent {
  matchId: number;
  team: string;
  player: string;
  minute: number;
}

export interface MatchInfo {
  id: number;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
  minute: number | null;
  utcDate: string;
}

interface UseFootballGoalsOptions {
  enabled: boolean;
  running: boolean;
}

export function useFootballGoals({ enabled, running }: UseFootballGoalsOptions) {
  const [latestGoal, setLatestGoal] = useState<GoalEvent | null>(null);
  const [matches, setMatches] = useState<MatchInfo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const seenGoals = useRef(new Set<string>());
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const makeGoalKey = (g: GoalEvent) => `${g.matchId}-${g.minute}-${g.team}`;

  const poll = useCallback(async () => {
    try {
      const { data, error: fnError } = await supabase.functions.invoke("football-live");

      if (fnError) {
        console.warn("Football poll error:", fnError);
        setError("Kunne ikke hente live-data");
        return;
      }

      setError(null);
      const goals: GoalEvent[] = data?.goals || [];
      setMatches(data?.matches || []);

      for (const goal of goals) {
        const key = makeGoalKey(goal);
        if (!seenGoals.current.has(key)) {
          seenGoals.current.add(key);
          setLatestGoal(goal);
          return;
        }
      }
    } catch (e) {
      console.warn("Football poll exception:", e);
      setError("Nettverksfeil");
    }
  }, []);

  useEffect(() => {
    if (!enabled || !running) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = undefined;
      }
      return;
    }

    poll();
    intervalRef.current = setInterval(poll, 60000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = undefined;
      }
    };
  }, [enabled, running, poll]);

  const clearLatestGoal = useCallback(() => setLatestGoal(null), []);

  return { latestGoal, clearLatestGoal, matches, error };
}
