

# Plan: Live fotballmål-trigger for spinning

## Oversikt
Når Fotball-VM-temaet er aktivt, poller appen football-data.org API for live kamper. Når et mål scores, trigges en spin automatisk med en stor "MÅL!"-animasjon som viser hvem som scoret og hvilket lag.

## Arkitektur

Siden appen er client-side og football-data.org krever en API-nøkkel (gratis tier), trenger vi en edge function som proxy for å skjule nøkkelen.

```text
Browser (polling hvert 60s)
   → Supabase Edge Function (proxy)
      → football-data.org /v4/matches (live)
         ← returnerer nye mål
   ← { goals: [{team, player, minute}] }
→ Trigger spin + MÅL-animasjon
```

## Steg

### 1. Lagre API-nøkkel som secret
- Brukeren registrerer seg gratis på football-data.org og får en API-token
- Lagres som `FOOTBALL_DATA_API_KEY` via secrets-verktøyet

### 2. Edge function `supabase/functions/football-live/index.ts`
- Proxy mot `https://api.football-data.org/v4/matches?status=LIVE`
- Filtrerer ut mål-events fra response
- Returnerer en enkel liste med nye mål (lag, spiller, minutt)
- CORS-headers inkludert

### 3. Ny hook `src/hooks/useFootballGoals.ts`
- Poller edge function hvert 60 sekund (gratis tier-begrensning)
- Holder styr på allerede sett mål (via Set med unik ID)
- Kun aktiv når `theme.id === "fotballvm"` og `running === true`
- Returnerer `latestGoal: { team, player, minute } | null`

### 4. Ny komponent `src/components/GoalAnimation.tsx`
- Fullskjerms overlay-animasjon som vises i ~5 sekunder når et mål scores
- Viser: stort "⚽ MÅL!" + lagnavn + spillernavn + minutt
- Pulserende animasjon med confetti
- Lagets flagg hvis det matcher et lag i `teams.ts`

### 5. Koble sammen i `RouletteDisplay.tsx`
- Importér `useFootballGoals` hook
- Når `latestGoal` endres → vis GoalAnimation + trigger en spin
- Statuslinjen viser "⚽ MÅL! [lag] scorer!" i stedet for "Venter..."

### 6. Settings-toggle i `SettingsPanel.tsx`
- Ny toggle: "Live mål-trigger" (av/på) — kun synlig i fotball-tema
- Når på, aktiveres polling. Når av, brukes vanlig timer-basert spin

## Tekniske detaljer

- **football-data.org gratis tier**: 10 requests/minutt, dekker polling hvert 60s
- **Mål-deduplisering**: Lagrer sett mål-IDer i en `Set` basert på `matchId + minute + team`
- **Fallback**: Hvis API-nøkkel mangler eller API feiler, faller tilbake til vanlig timer-spin med en diskret advarsel

