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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("FOOTBALL_DATA_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "API key not configured", goals: [] }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const response = await fetch(
      "https://api.football-data.org/v4/matches?status=LIVE",
      { headers: { "X-Auth-Token": apiKey } }
    );

    if (!response.ok) {
      const text = await response.text();
      console.error("Football API error:", response.status, text);
      return new Response(
        JSON.stringify({ error: "Football API error", goals: [] }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const goals: GoalEvent[] = [];

    for (const match of data.matches || []) {
      const matchId = match.id;

      // Extract goals from match score and recent events
      for (const scorer of match.goals || []) {
        goals.push({
          matchId,
          team: scorer.team?.name || "Ukjent lag",
          player: scorer.scorer?.name || "Ukjent spiller",
          minute: scorer.minute || 0,
        });
      }

      // Fallback: if no goals array, infer from score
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

    return new Response(
      JSON.stringify({ goals, matchCount: data.matches?.length || 0 }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal error", goals: [] }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
