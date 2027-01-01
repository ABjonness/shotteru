# Beslutninger

Valg som er tatt uten eieren til stede. Nyeste valg ligger nederst i hver del.

## Om oppdraget

- **To utgaver av spesifikasjonen.** `README.md` på `main` inneholdt en nyere utgave av `SHOTTERU SPEC.md`. Der de er forskjellige, er de strengeste kravene fulgt: README-kravene til E5 og kravene til PR-en i del 6. Unntaket er punktet om at senere kjøringer skal merge selv. Oppdraget og `SHOTTERU SPEC.md` sier «aldri merge til main», så `docs/VEIDERE.md` sier det samme. Vil eieren ha automatisk merge, må eieren endre `docs/VEIDERE.md`.
- **Repoet er offentlig.** Det var privat da arbeidet startet, og eieren gjorde det offentlig underveis. «Send på GitHub» virker dermed for alle med GitHub-konto.
- **Arbeidsbranch.** Alt ligger på `forbedringer`, laget fra `main`.

## Pakker og oppsett

- `package-lock.json` var ikke i takt med `package.json`, så `npm ci` feilet på `main`. Låsefilen er oppdatert med `npm install`.
- Nye pakker: `qrcode.react` (QR-koder, ingen egne avhengigheter) og `@playwright/test` (testing). Begge er lagt i `package-lock.json` og `bun.lock`. `bun.lockb` er en eldre binærfil som Bun ikke bruker når `bun.lock` finnes. Den er ikke rørt.
- Tre lintregler er slått av for `src/components/ui/**` og `tailwind.config.ts`. Det var tre feil og noen advarsler der fra før, i filer som ellers ikke er endret.
- Playwright kjører uten nye forsøk (`retries: 0`), slik at ustabile tester synes.

## Spillmotoren

- **Motoren er en ren funksjon** `(tilstand, hendelse, tid, tilfeldighet) → tilstand`. Én liten klasse utenfor eier den eneste timeren. Da kan det ikke finnes to timere samtidig.
- **Spinn nå** overses mens hjulet går og mens resultatet vises. Ellers ville resultatet bli borte før folk rakk å lese det.
- **Mål** gir et målvarsel på 3 sekunder og deretter spinn. Spinnet erstatter den planlagte timeren, og ny ventetid trekkes etterpå. Mål som kommer under varsel, spinn eller resultat, står i kø og tas ett for ett. Stopp tømmer køen.
- **Endret tidsintervall** mens spillet venter: den trukne ventetiden beholdes når den fortsatt er innenfor intervallet. Ellers trekkes en ny fra nå.
- **Sletting eller pause av den som er trukket** midt i et spinn endrer ikke runden. Resultatet teller.
- **Skjult fane:** en frist som er passert, gir én overgang. Neste frist regnes fra det tidspunktet fanen våknet.
- **Maks shots** gjelder også «alle drikker»: den som har nådd grensen sin, drikker ikke og får ikke flere på topplisten. Ellers ville ikke grensen vært en grense.
- **Minste tid mellom treff** regnes fra forrige gang personen ble trukket, uansett utfall. «Alle drikker» teller ikke som treff for de andre.
- **Samme navn etter sletting:** legges en slettet person til igjen med samme navn, får personen tilbake den gamle id-en og dermed historikken.
- **Ventetid på Spinn nå under målvarsel:** spinnet bruker opp målet, så det blir ett spinn per mål.
- **«Ny kveld»** nullstiller alt, også et spinn som går.
- **«Lengst pause»** er lengste tid mellom to treff for samme person.
- **Ugyldige lagrede verdier** gir standardverdien for den ene innstillingen. De andre beholdes. Like navn i en gammel liste slås sammen, og flere enn 60 navn kuttes.
- **Målscorer** vises bare når API-et oppgir et ekte navn.
- **Straffesparkkonkurranse:** teller API-et straffene med i stillingen, gir hvert straffemål et spinn. Klienten kan ikke skille dem ut.

## Lagring

| Nøkkel | Innhold |
|---|---|
| `shotterud-names` | Navnene, samme format som før |
| `shotterud-minTime`, `-maxTime`, `-maxWheels`, `-theme`, `-team` | Som før |
| `shotterud-players` | Id og pause per person, kobles til navnelisten på navn |
| `shotterud-settings` | Nye innstillinger |
| `shotterud-history` | Historikken for kvelden |
| `shotterud-sound` | Volum og lyd av/på |
| `shotterud-football` | Kamper som er valgt bort |
| `shotterud-room` | Romkode og nøkkel til fjernkontrollen |
| `shotterud-gjest` | Navnet og svaret til gjesten, på mobilen |
| `shotterud-forslag` | Utkast til forslag |
| `shotterud-transport` | Bare for testene. `lokal` bytter ut Supabase |

Navnelisten beholder det gamle formatet, slik at en eldre versjon av appen fortsatt kan lese den.

## Mobil og fjernkontroll

- **To kanaler.** Gjester bruker en kanal laget av romkoden. Fjernkontrollen har en egen kanal laget av en tilfeldig nøkkel på 144 bit. Den ligger bak `#` i adressen, i localStorage på TV-en og i navnet på kanalen hos Supabase. Nøkkelen sendes aldri på gjestekanalen, så en gjest kan ikke lytte seg til den. Gjestekanalen godtar bare «bli med» og «hei».
- **Deltakerlisten** sendes ikke på gjestekanalen.
- **Det romkoden ikke beskytter mot:** kanalen er åpen for alle som har koden. En gjest med tekniske kunnskaper kan se navn som meldes inn, sende falske svar til andre gjester og fylle deltakerlisten til 60. Det gir aldri styring av spillet. Verten rydder opp med «Ny kode» og sletting. Å hindre det krever innlogging eller en server, og det er utenfor oppdraget.
- **«Ny kode»** i innstillingene gjør gamle lenker ugyldige.
- **Hyppighet:** 6 nye navn per avsender per 30 sekunder og 80 totalt per minutt. Kommandoer fra fjernkontrollen som er eldre enn 8 sekunder, kastes, så gamle trykk ikke slår inn etter et nettbrudd.
- **Lyd:** nettleseren krever et trykk på selve TV-siden før den spiller lyd. Start fra mobilen er ikke nok første gang.
- **To TV-faner** i samme nettleser deler romkode. Det er ikke håndtert, for spillet skal stå i én fane.

## Forslag

- **Lang adresse:** over 7500 tegn kopieres teksten i stedet. 1000 tegn vanlig norsk tekst går rett i lenken. Grensen er ikke prøvd mot GitHub.
- Opplysningene fra appen står først i issuen, og brukerens tekst i sitat etterpå. Da kan ikke teksten utgi seg for å være appens opplysninger.
- **Etiketter.** Eieren ba om å bruke dem GitHub lager selv. `help wanted` betyr godkjent og `wontfix` betyr avvist. Typene Task, Bug og Feature er ikke brukt, for GitHub tilbyr dem bare i repoer som eies av en organisasjon.

## Innstillinger

- Alt ligger i ett panel med hoppknapper øverst.
- Slettede deltakere kan angres i noen sekunder.
- Det siste utfallet som er på, kan ikke slås av.
- Åpnes et panel med tastaturet fra en knapp, går fokus tilbake til knappen. Åpnes det med mus eller hurtigtast, får ingen knapp fokus etterpå. Ellers ville knappene aldri skjules, og mellomrom ville åpne panelet igjen.

## Storskjerm

- **Romkoden** står med fast tegnbredde, så alle koder får plass i kortet.
- **Flest shots** merkes bare når høyst tre deler førsteplassen.
- **Spinnvinduet** har en ramme i tekstfargen, fordi noen temaer har nesten lik farge på vinduet og hjulet.
- **Lange navn i topplisten** kuttes når listen går i to kolonner mens QR-koden vises. Minstemålet på 28 px går foran.
- **Kampkortene** viser fem kamper når navnene får plass med lesbar skrift, ellers færre. De som spilles nå, kommer først. «FC», «AFC» og «CF» tas bort fra klubbnavnene på kortene.
- **Smale telefoner:** under 380 px vises logoen uten glasset, så alle knappene får plass.
- **Ingenting om å kjøre lokalt.** Eieren bruker appen via Lovable og ba om at både merknaden om localhost og delen i README ble fjernet.

## Temaer

- **Fotball** het Fotball-VM. Id-en i koden og i lagringen er fortsatt `fotballvm`, slik at de som har valgt temaet, beholder det.
- **Automatisk tema** er standard, i `src/lib/autoTheme.ts`. Et tema noen har valgt, blir stående. Strand, disco, russetid, pirat, pride, festival, fantasy og fotball velges bare for hånd.
- **Landskap.** Hvert tema har en tegning i `src/lib/themeScenes.tsx` bak alle feltene. Himmelen er gjennomsiktig, så temafargene og lagfargene synes. På TV fyller den skjermen. På mobil ligger den bak status og hjul, og som en stripe øverst på gjestesidene.
- **Luft på mobil.** Feltet rundt hjulet har en minstehøyde også med maks ett hjul, ellers ville landskapet vært skjult.
- **Bannerbildene** lastes ikke på mobil. Topplinjen dekket dem, og de er på 1 til 3 MB.
