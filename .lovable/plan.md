

# Plan: Vis live stillinger og dagens kamper

## Oversikt
Utvid edge function og frontend til å vise:
1. **Pågående kamper** med live stilling (f.eks. "Norge 2 – 1 Brasil, 67'")
2. **Kommende kamper i dag** med avspark-tidspunkt (f.eks. "England vs Frankrike, 18:00")

## Endringer

### 1. Edge function `supabase/functions/football-live/index.ts`
- Hent både `LIVE` og `SCHEDULED` kamper for dagens dato fra football-data.org
- Bruk to API-kall: `?status=LIVE` og `?dateFrom=YYYY-MM-DD&dateTo=YYYY-MM-DD&status=SCHEDULED`
- Returner ny `matches`-array i tillegg til `goals`:
```json
{
  "goals": [...],
  "matches": [
    {
      "id": 123,
      "homeTeam": "Norge",
      "awayTeam": "Brasil",
      "homeScore": 2,
      "awayScore": 1,
      "status": "LIVE",
      "minute": 67,
      "utcDate": "2026-04-14T15:00:00Z"
    },
    {
      "id": 124,
      "homeTeam": "England",
      "awayTeam": "Frankrike",
      "homeScore": null,
      "awayScore": null,
      "status": "SCHEDULED",
      "minute": null,
      "utcDate": "2026-04-14T18:00:00Z"
    }
  ]
}
```

### 2. Oppdater hook `src/hooks/useFootballGoals.ts`
- Parse og eksponer `matches` fra API-responsen i tillegg til `latestGoal`
- Returnere `matches: MatchInfo[]` med type for stilling/status/tid

### 3. Ny komponent `src/components/LiveScoreboard.tsx`
- Viser en kompakt liste/kort med:
  - 🟢 Pågående kamper: `Hjemme [score] – [score] Borte (minutt')`
  - 🕐 Kommende kamper: `Hjemme vs Borte, kl. HH:MM`
- Themed med fotball-temaets farger
- Vises i `RouletteDisplay.tsx` når fotball-tema + live mål-trigger er aktiv
- Kompakt design som ikke tar for mye plass, plassert over hjulene

### 4. Oppdater `RouletteDisplay.tsx`
- Importer og vis `LiveScoreboard` med matches-data fra hooken

## Teknisk
- football-data.org gratis tier tillater 10 req/min — vi gjør 2 kall per poll (live + scheduled), altså 2 per minutt, godt innenfor
- Alternativt kan vi bruke én request med `?dateFrom&dateTo` uten statusfilter for å få alle dagens kamper i ett kall

