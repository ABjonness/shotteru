

# Plan: Favorittlag-velger i Fotball-VM-temaet

## Oversikt
Når brukeren velger Fotball-VM-temaet, vises en ekstra lag-velger i innstillingspanelet. Valgt lag overstyrer temaets farger (bg, accent, wheelBg osv.) med lagets farger.

## Lag som inkluderes
~16 populære VM-lag med riktige farger: Norge, Brasil, Argentina, Tyskland, Frankrike, Spania, England, Italia, Portugal, Nederland, Mexico, Japan, Sør-Korea, USA, Kroatia, Marokko.

## Endringer

### 1. Ny fil `src/lib/teams.ts`
Definerer et `Team`-interface med `id`, `name`, `flag` (emoji), og farger (`primary`, `secondary`, `accent`). Eksporterer en liste med lag og en funksjon `applyTeamColors(theme, team)` som returnerer en ny Theme med lagets farger.

### 2. Oppdater `ThemeProvider.tsx`
- Legg til `selectedTeam` state (persisted i localStorage)
- Eksponere `setTeam(teamId)` og `selectedTeam` via context
- Når tema er `fotballvm` og et lag er valgt, kjør `applyTeamColors` på temaet før det sendes ut

### 3. Oppdater `SettingsPanel.tsx`
- Vis en "Velg lag" seksjon som kun vises når aktivt tema er `fotballvm`
- Grid med flagg-emoji + landsavn-knapper, markering på valgt lag
- En "Ingen lag"-knapp for å gå tilbake til standard VM-farger

### 4. Ingen andre filer endres
Resten av appen bruker allerede `theme`-objektet fra context, så lagfargene propagerer automatisk.

