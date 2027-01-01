# Shotteru

Et drikkespill for TV-en på fest: et hjul spinner til tilfeldige tider og trekker hvem som får en shot.

Prøv det på https://shotteru.lovable.app

![Shotteru på TV med tre hjul, toppliste og deltakere](docs/bilder/tv-spinn.jpg)

## Slik spiller du

1. Åpne Shotteru på TV-en og trykk Innstillinger.
2. Legg inn navnene, eller la gjestene skanne QR-koden og skrive seg inn selv.
3. Trykk Start. Hjulet spinner når det vil, som standard etter 3 til 10 minutter.
4. De siste 10 sekundene telles ned. Navnet under pekeren tar en shot.
5. Trykk «Avslutt kvelden» i innstillingene for å se hvem som fikk flest.

## Oppsett på TV

- Koble PC-en til TV-en med HDMI, og åpne Shotteru i Chrome eller Edge.
- Trykk F for fullskjerm. Trykk også én gang på siden etter at den er åpnet, ellers kan ikke nettleseren spille lyd.
- Velg TV-en som lydenhet på PC-en, og prøv lyden i innstillingene.
- Shotteru holder skjermen våken mens spillet går. Slå likevel av skjermsparer og hvilemodus hvis PC-en står på batteri.
- La Shotteru ligge synlig i et eget vindu. I en skjult fane bremser nettleseren spillet, og spinn kan komme for sent.

## Funksjoner

- Ett til tre hjul, uten at samme person kan stå på to av dem.
- Nedtelling, lyd og 18 temaer. Fotballtemaet har 16 lag.
- Utfall som kan slås av og på: ta en shot, del ut en shot, vann, slipper unna og alle drikker.
- Maks antall shots per person og minste tid mellom to treff.
- Pause en deltaker uten å slette.
- Toppliste og historikk som tåler at siden lastes på nytt.
- Mobilen som fjernkontroll for verten: start, stopp, spinn nå, pause og lyd.
- I fotballtemaet vises dagens kamper, og hvert mål gir et ekstra spinn.

| Tast | Gjør |
|---|---|
| Mellomrom | Start eller stopp |
| S | Spinn nå |
| F | Fullskjerm |
| M | Lyd av eller på |
| I | Innstillinger |
| Esc | Lukk panelet |

## Kjør lokalt

Du trenger Git og Node.js 22 med npm.

```sh
git clone https://github.com/ABjonness/shotteru.git
cd shotteru
npm ci
npm run dev
```

Åpne adressen som kommandoen skriver ut.

Kjør alle sjekkene (typesjekk, lint, enhetstester, bygg og nettlesertester):

```sh
npx playwright install chromium
npm run verify
```

På Linux kan nettleseren mangle systempakker. Da hjelper `npx playwright install --with-deps chromium`.

Spillet virker uten Supabase og uten nett. Disse delene trenger mer:

| Del | Trenger |
|---|---|
| Bli med og fjernkontroll på mobil | Et Supabase-prosjekt i `VITE_SUPABASE_URL` og `VITE_SUPABASE_PUBLISHABLE_KEY` |
| Kamper og mål | Funksjonen `football-live` i Supabase, med nøkkel fra football-data.org i `FOOTBALL_DATA_API_KEY` |

Repoet har en `.env` som peker på prosjektet til den publiserte appen. Bytt den ut når du bruker ditt eget. QR-kodene må prøves på den publiserte siden, for en mobil når ikke en side som bare kjører på PC-en.

## Oppbygging

| Mappe | Innhold |
|---|---|
| `src/lib/game/` | Spillmotoren, uten React. All trekning og planlegging skjer her |
| `src/components/game/` | Skjermen på TV-en |
| `src/components/settings/` | Innstillingene |
| `src/lib/realtime/` | Koblingen mellom TV og mobil |
| `src/pages/` | Spillet, `/bli-med`, `/fjernkontroll` og `/forslag` |
| `supabase/functions/` | Henting av kamper |
| `e2e/` | Nettlesertester |
| `docs/` | Beslutninger, status og videre arbeid |

## Forslag og feil

Bruk «Foreslå forbedring» i appen, eller skriv en [issue](https://github.com/ABjonness/shotteru/issues). Eieren setter etiketten `godkjent` på det som skal bygges. Mer i [docs/FORSLAG.md](docs/FORSLAG.md).

Spillet er for voksne over aldersgrensen for alkohol. Vann og pauser er innebygd, så bruk dem.
