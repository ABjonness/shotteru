import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface GoalEvent {
  matchId: number;
  team: string;
  player: string;
  minute: number;
}

interface UseFootballGoalsOptions {
  enabled: boolean; // theme === fotballvm && liveGoalTrigger on
  running: boolean;
}

export function useFootballGoals({ enabled, running }: UseFootballGoalsOptions) {
  const [latestGoal, setLatestGoal] = useState<GoalEvent | null>(null);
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

      for (const goal of goals) {
        const key = makeGoalKey(goal);
        if (!seenGoals.current.has(key)) {
          seenGoals.current.add(key);
          setLatestGoal(goal);
          return; // Only trigger one at a time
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

    // Initial poll
    poll();

    // Poll every 60s
    intervalRef.current = setInterval(poll, 60000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = undefined;
      }
    };
  }, [enabled, running, poll]);

  const clearLatestGoal = useCallback(() => setLatestGoal(null), []);

  return { latestGoal, clearLatestGoal, error };
}
