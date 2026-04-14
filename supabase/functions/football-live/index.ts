const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface GoalEvent {
  matchId: number;
  team: string;
  player: string;
  minute: number;
}

interface MatchInfo {
  id: number;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
  minute: number | null;
  utcDate: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("FOOTBALL_DATA_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "API key not configured", goals: [], matches: [] }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const today = new Date().toISOString().split("T")[0];
    const headers = { "X-Auth-Token": apiKey };

    // Fetch all matches for today (LIVE, SCHEDULED, FINISHED, etc.) in one call
    const response = await fetch(
      `https://api.football-data.org/v4/matches?dateFrom=${today}&dateTo=${today}`,
      { headers }
    );

    if (!response.ok) {
      const text = await response.text();
      console.error("Football API error:", response.status, text);
      return new Response(
        JSON.stringify({ error: "Football API error", goals: [], matches: [] }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const goals: GoalEvent[] = [];
    const matches: MatchInfo[] = [];

    for (const match of data.matches || []) {
      const matchId = match.id;
      const status = match.status; // SCHEDULED, TIMED, LIVE, IN_PLAY, PAUSED, FINISHED, etc.

      // Build match info
      matches.push({
        id: matchId,
        homeTeam: match.homeTeam?.name || "Hjemmelag",
        awayTeam: match.awayTeam?.name || "Bortelag",
        homeScore: match.score?.fullTime?.home ?? match.score?.halfTime?.home ?? null,
        awayScore: match.score?.fullTime?.away ?? match.score?.halfTime?.away ?? null,
        status,
        minute: match.minute ?? null,
        utcDate: match.utcDate || "",
      });

      // Extract goals from live matches
      if (status === "IN_PLAY" || status === "LIVE" || status === "PAUSED") {
        for (const scorer of match.goals || []) {
          goals.push({
            matchId,
            team: scorer.team?.name || "Ukjent lag",
            player: scorer.scorer?.name || "Ukjent spiller",
            minute: scorer.minute || 0,
          });
        }

        if ((!match.goals || match.goals.length === 0) && match.score?.fullTime) {
          const homeGoals = match.score.fullTime.home || 0;
          const awayGoals = match.score.fullTime.away || 0;
          if (homeGoals > 0) {
            goals.push({
              matchId,
              team: match.homeTeam?.name || "Hjemmelag",
              player: "Ukjent spiller",
              minute: 0,
            });
          }
          if (awayGoals > 0) {
            goals.push({
              matchId,
              team: match.awayTeam?.name || "Bortelag",
              player: "Ukjent spiller",
              minute: 0,
            });
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ goals, matches, matchCount: data.matches?.length || 0 }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal error", goals: [], matches: [] }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
