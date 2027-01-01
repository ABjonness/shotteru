# Status

Et krav er ferdig når det er bygget, testen er kjørt og beviset finnes. Navn uten filendelse er filer i `e2e/`, for eksempel `hjul` for `e2e/hjul.spec.ts`. Alle testene kjøres av `npm run verify`.

Noen ting kan bare prøves på ekte utstyr eller ekte tjenester. Det står i beviset når det gjelder.

| Krav | Hva | Status | Test | Bevis |
|---|---|---|---|---|
| A1 | Hjulet viser riktig navn | ferdig | `feil-a`, `hjul`, `draw.test.ts` | 1 til 60 deltakere, ett til tre hjul. Navnet under pekeren er likt resultatet og historikken. Runde 1 prøvde i tillegg 154 egne runder uten avvik |
| A2 | Ingen spinn etter Stopp | ferdig | `feil-a`, `engine.test.ts` | Stopp 0, 1000 og 1700 ms etter resultatet, mens spillet venter og midt i et spinn |
| A3 | Maks én timer og ett spinn | ferdig | `feil-a`, `engine.test.ts`, `kveld` | Stopp, start og endrede innstillinger midt i et spinn gir aldri to planlagte spinn |
| A4 | Hjulet henger ikke | ferdig | `feil-a`, `engine.test.ts` | Sletting av én og alle under spinn. Runden fullføres |
| A5 | Samme person aldri på to hjul | ferdig | `feil-a`, `draw.test.ts` | 1 til 4 deltakere med maks tre hjul |
| A6 | Fullskjerm | ferdig | `feil-a`, `useFullscreen.test.ts` | Nektet, avsluttet utenfra og nettleser uten støtte |
| A7 | Live mål | ferdig | `feil-a`, `useFootballGoals.test.ts`, `kveld` | Flere mål samtidig, annullert mål, feil fra API-et, kø og mål før Start. Bare med falske data |
| A8 | Historikk lagres | ferdig | `feil-a`, `storage.test.ts` | Overlever ny lasting. Tømmes bare etter bekreftelse |
| A9 | Ødelagte lagrede data | ferdig | `feil-a`, `storage.test.ts` | 13 typer ugyldige verdier. Siden åpnes og kan brukes |
| A10 | Skjult fane | ferdig | `hjul`, `engine.test.ts`, `kveld` | Ett spinn når fanen våkner. Prøvd med styrt klokke |
| B1 | Størrelser | ferdig | `storskjerm` | Målt i 1920×1080 og 3840×2160 |
| B2 | Plass uten rulling | ferdig | `storskjerm` | Fem størrelser, to temaer, tre hjul og 20 deltakere. Også 60 deltakere og målvarsel |
| B3 | Resultatet står | ferdig | `hjul`, `engine.test.ts` | Pekeren står på vinneren hele visningen |
| B4 | Toppliste | ferdig | `storskjerm`, `players.test.ts` | Hjulet står på samme sted gjennom alle faser |
| B5 | Lesbarhet og kontrast | ferdig | `bilder`, `contrast.test.ts`, `themeTokens.test.ts` | Minst 4,5:1 i 18 temaer og 16 lag. Runde 1 målte 6307 tekster i skjermbilder |
| B6 | Lange navn | ferdig | `storskjerm`, `fitText.test.ts` | 30 tegn holder seg i feltene, og vanlige navn kuttes ikke i resultatet |
| B7 | Rolig skjerm | ferdig | `storskjerm`, `paneler`, `useIdle.test.tsx` | Skjult etter 4 sekunder, også etter at et panel er lukket |
| B8 | Skjermen slukker ikke | ferdig | `useWakeLock.test.ts` | Hentes ved start, igjen når fanen blir synlig, og slippes ved stopp. Ikke prøvd på ekte TV |
| B9 | Ytelse | ferdig | `storskjerm` | 200 spinn gir ikke flere noder eller timere. Ikke målt på ekte maskin med 4K-skjerm |
| C1 | Spinn nå | ferdig | `storskjerm`, `kveld`, `mobil`, `engine.test.ts` | Virker når spillet er stoppet og når det venter |
| C2 | Hurtigtaster | ferdig | `paneler`, `useHotkeys.test.tsx` | Alle er av i skrivefelt. Mellomrom og S er også av når et panel er åpent |
| C3 | Varsel før spinn | ferdig | `storskjerm`, `StatusBand.test.tsx`, `engine.test.ts` | Nedtelling fra 10. Statusen røper ikke tiden før det |
| C4 | Deltakere | ferdig | `paneler`, `players.test.ts` | Innliming, duplikat, navnebytte, pause, sletting og angre |
| C5 | Utfall | ferdig | `draw.test.ts`, `engine.test.ts`, `SettingsPanel.test.tsx` | Fordeling og av/på for alle fem |
| C6 | Grenser | ferdig | `draw.test.ts`, `engine.test.ts`, `storskjerm` | Maks shots og minste tid. Melding når ingen kan trekkes |
| C7 | Lyd | ferdig | `sounds.test.ts`, `useSound.test.ts` | Ikke hørt på høyttaler eller iPhone |
| C8 | Oppsummering | ferdig | `paneler`, `SummaryDialog.test.tsx` | Tre størrelser. Ny kveld krever bekreftelse |
| C9 | Fotball | ferdig | `storskjerm`, `paneler`, `cardWidths.test.ts`, `football.test.ts`, `useFootballFilter.test.ts` | Kamper kan velges bort og huskes. Bare med falske data |
| D1 | Bli med via QR | ferdig | `mobil`, `QrCards.test.tsx`, `bilder` | To gjester mot en ekte spillside. QR-koden er ikke skannet med kamera |
| D2 | Fjernkontroll | ferdig | `mobil`, `link.test.ts` | Start, stopp, spinn nå, pause og lyd. En gjest kan ikke styre |
| D3 | Teknikk | ferdig | `mobil`, `host.test.ts`, `codes.test.ts` | Skille mellom kanalene, grenser, brudd og ny tilkobling |
| D4 | Testing av fjernkontroll | ferdig | `mobil` | Lokal transport og falsk Supabase-server. Ekte Supabase er sperret herfra og ikke testet |
| E1 | Metadata | ferdig | Lest i `index.html` | Norsk tittel, beskrivelse, eget ikon og `lang="nb"` |
| E2 | Tilgjengelighet | ferdig | `paneler`, `forslag`, `hjul` | Fokus, tastatur og redusert bevegelse. Ikke prøvd med skjermleser |
| E3 | Mobil 390×844 | ferdig | `telefon`, `storskjerm`, `paneler`, `bilder` | Trykkflater på minst 44 px og ingen sideveis rulling. Også prøvd fra 320 til 430 px med mobilemulering |
| E4 | Opprydding | ferdig | `npm run verify` | Typesjekk og lint uten feil. Ubrukte filer er fjernet |
| E5 | README | ferdig | Lest | Lenkene er sjekket. Delen om å kjøre lokalt er tatt bort etter ønske fra eieren |
| F1 | Forslagsknapp | ferdig | `mobil`, `forslag`, `bilder` | På TV, i innstillingene, oppsummeringen og på mobil |
| F2 | Forslagsskjema | ferdig | `forslag`, `suggest.test.ts` | 5 til 1000 tegn. Viser hva som blir med |
| F3 | Innsending uten server | ferdig | `forslag`, `suggest.test.ts` | Riktig utfylt GitHub-lenke. Ingen issue er sendt inn |
| F4 | Når innsending ikke virker | ferdig | `forslag` | Blokkert fane, for lang lenke, deling, kopiering og synlig tekst |
| F5 | Issue-maler og admin | ferdig | Lest i `.github/` og `docs/FORSLAG.md` | Bruker etikettene GitHub lager selv |
| F6 | Testing av forslag | ferdig | `forslag` | GitHub er byttet ut i testene |
| G1 | VEIDERE.md | ferdig | Lest | Regler for planlagte kjøringer |
| G2 | GitHub Action | ferdig | `.github/workflows/verify.yml` | Kjører på PR mot `main` med bare lesetilgang. Resultatet står på PR-en |
