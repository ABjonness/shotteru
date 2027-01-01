# Shotteru

Et drikkespill for TV-en på fest: et hjul spinner til tilfeldige tider og trekker hvem som får en shot.

Prøv det på https://shotteru.lovable.app

![Shotteru på TV i strandtemaet, med hjul, toppliste og QR-kode](docs/bilder/tv-stoppet.jpg)

## Slik spiller du

1. Åpne Shotteru på TV-en og trykk Innstillinger.
2. Legg inn navnene, eller la gjestene skanne QR-koden og skrive seg inn selv.
3. Trykk Start. Hjulet spinner når det vil, som standard etter 3 til 10 minutter.
4. De siste 10 sekundene telles ned. Navnet under pekeren tar en shot.
5. Trykk «Avslutt kvelden» i innstillingene for å se hvem som fikk flest.

| Hjulene går | Resultatet |
|---|---|
| ![Tre hjul som spinner](docs/bilder/tv-spinn.jpg) | ![Tre navn med hvert sitt utfall](docs/bilder/tv-resultat.jpg) |
| **Innstillinger** | **Når kvelden er over** |
| ![Innstillingene med deltakerliste](docs/bilder/tv-innstillinger.jpg) | ![Oppsummering av kvelden](docs/bilder/tv-oppsummering.jpg) |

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

## Mobil

Gjestene skanner QR-koden på TV-en og skriver seg inn. Verten har en egen kode til fjernkontrollen i innstillingene. Spillet kan også kjøres på selve mobilen.

| Bli med | Fjernkontroll | Spillet på mobil |
|---|---|---|
| ![Siden der gjesten skriver navnet sitt](docs/bilder/mobil-bli-med.jpg) | ![Start, spinn, lyd og pause](docs/bilder/mobil-fjernkontroll.jpg) | ![Hjul og toppliste på mobil](docs/bilder/mobil-spill.jpg) |

## Temaer

Temaet følger kalenderen til du velger et selv i innstillingene. Velg «Automatisk» for å gå tilbake.

| Når | Tema |
|---|---|
| 31. desember og 1. januar | Nyttårsaften |
| 2. januar til ut februar | Vinter |
| Mars til mai | Vår |
| Påskeuken | Afterski |
| 17. mai | 17. mai |
| Juni til august | Sommer |
| September til november | Høst |
| Midten av september til starten av oktober | Oktoberfest |
| 24. oktober til 1. november | Halloween |
| 1. til 30. desember | Jul |

Skiftet skjer klokken 6 om morgenen, så festen beholder temaet over midnatt. Resten må velges for hånd. Her er alle:

17. mai, sommer, strand, vinter, høst, jul, halloween, vår, disco, oktoberfest, afterski, russetid, nyttårsaften, pirat, pride, festival, fantasy og fotball.

![Alle de 18 temaene på TV](docs/bilder/temaer.jpg)

![Sommer, halloween, vinter og fotball på mobil](docs/bilder/mobil-temaer.jpg)

Med fotballtemaet står dagens kamper under hjulene:

![Fotballtemaet med nedtelling og fem kamper](docs/bilder/tv-fotball.jpg)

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

Bruk «Foreslå forbedring» i appen, eller skriv en [issue](https://github.com/ABjonness/shotteru/issues). Eieren setter etiketten `help wanted` på det som skal bygges. Mer i [docs/FORSLAG.md](docs/FORSLAG.md).

Spillet er for voksne over aldersgrensen for alkohol. Vann og pauser er innebygd, så bruk dem.
