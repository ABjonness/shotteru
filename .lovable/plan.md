

# Plan: Scoreboard alltid synlig + VM alltid med live mål-trigger

## Problemer nå
1. **Scoreboard vises bare** når `liveGoalTrigger` er på OG `matches.length > 0` — men `useFootballGoals` er bare enabled når `liveGoalTrigger` er true. Scoreboard skal alltid vises under VM-tema.
2. **Live mål-trigger** er en manuell toggle — under VM skal den alltid være aktiv.
3. **`scheduleNext` returnerer tidlig** når `liveGoalTrigger` er på (linje 61), slik at vanlige timer-spins stoppes. Mål-spins skal komme *i tillegg til* vanlige spins.

## Endringer

### 1. `src/hooks/useFootballGoals.ts`
- Fjern avhengigheten av `liveGoalTrigger` — hook skal alltid være enabled når `isFootball` er true (for scoreboard-data).
- Separer "vis matches" (alltid) fra "trigger spins på mål" (VM-auto).

### 2. `src/components/RouletteDisplay.tsx`
- `useFootballGoals` skal ha `enabled: isFootball` (ikke `isFootball && liveGoalTrigger`).
- Scoreboard vises når `isFootball && matches.length > 0` (uten `liveGoalTrigger`-betingelse).
- Fjern `if (isFootball && liveGoalTrigger) return;` fra `scheduleNext` — vanlige timer-spins skal fortsette uansett.
- Mål-triggede spins skjer i tillegg (allerede håndtert i `useEffect` for `latestGoal`).

### 3. `src/pages/Index.tsx`
- Fjern `liveGoalTrigger`-state og localStorage-logikk — VM bruker alltid live mål.
- Fjern `liveGoalTrigger`-prop fra `RouletteDisplay` og `SettingsPanel`.

### 4. `src/components/SettingsPanel.tsx`
- Fjern "Live mål-trigger"-toggle (ikke lenger valgfritt under VM).

### 5. `src/components/RouletteDisplay.tsx` props
- Fjern `liveGoalTrigger` prop — VM-tema betyr automatisk live mål-trigger.

## Resultat
- VM-tema → scoreboard alltid synlig, polling alltid aktiv
- Mål trigger ekstra spins *i tillegg til* vanlige timer-spins
- Enklere settings (ingen toggle nødvendig)

