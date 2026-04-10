
# Oppdatert plan: Shotterud

Eneste endring fra forrige plan: **Fjern nedtelling/countdown før neste spin.** Timeren kjører i bakgrunnen uten noen synlig indikator, og hjulene starter plutselig når tiden har gått — mer overraskende for deltakerne.

Alt annet fra den godkjente planen forblir likt (ruletthjul, innstillinger, 17 temaer, historikk, konfetti, fullskjerm osv.)

## Teknisk endring

- Ingen synlig countdown-komponent eller progressbar
- `setTimeout` med tilfeldig varighet (mellom min–maks) trigger spin direkte
- Eventuelt en kort lydeffekt/vibrasjon i det spinnet starter, for ekstra overraskelse

## Filstruktur (samme som før)

- `src/pages/Index.tsx` — Hovedside med hjul, historikk, innstillinger-knapp
- `src/components/RouletteWheel.tsx` — Enkelt hjul med spin-animasjon
- `src/components/RouletteDisplay.tsx` — Viser 1–3 hjul, håndterer spin-logikk
- `src/components/SettingsPanel.tsx` — Navn, tidsintervall, maks hjul, tema
- `src/components/HistoryList.tsx` — Hvem som er valgt
- `src/components/ThemeProvider.tsx` — Tema-kontekst med 17 temaer
- `src/lib/themes.ts` — Tema-definisjoner
