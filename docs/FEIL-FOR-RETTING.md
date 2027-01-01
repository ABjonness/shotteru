# Feil før retting

Testene i `e2e/feil-a.spec.ts` kjørt mot den gamle koden (slik den var på `main` da arbeidet startet, bygget med `npm run build`) 1. januar 2027.
49 av 60 tester feilet. Tre kjøringer på rad ga samme utfall for hver test.

Kjør på nytt: `npm run build && npx playwright test e2e/feil-a.spec.ts`

Alle testene stopper ved første feil. En test kan derfor ha flere feil enn den som står her.

| Krav | Test | Utfall | Feilmelding |
|---|---|---|---|
| A1 | 1 deltakere, ett hjul | går gjennom |  |
| A1 | 1 deltakere, opptil tre hjul | går gjennom |  |
| A1 | 2 deltakere, ett hjul | går gjennom |  |
| A1 | 2 deltakere, opptil tre hjul | går gjennom |  |
| A1 | 3 deltakere, ett hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Birk. Resultat: Ada |
| A1 | 3 deltakere, opptil tre hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Celine. Resultat: Birk |
| A1 | 4 deltakere, ett hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Celine. Resultat: Ada |
| A1 | 4 deltakere, opptil tre hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Didrik. Resultat: Birk |
| A1 | 6 deltakere, ett hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Celine. Resultat: Embla |
| A1 | 6 deltakere, opptil tre hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Falk, Celine. Resultat: Birk, Embla |
| A1 | 7 deltakere, ett hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Embla. Resultat: Gry |
| A1 | 7 deltakere, opptil tre hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Birk, Gry, Celine. Resultat: Didrik, Birk, Embla |
| A1 | 11 deltakere, ett hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Falk. Resultat: Idun |
| A1 | 11 deltakere, opptil tre hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Birk. Resultat: Embla |
| A1 | 20 deltakere, ett hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Falk. Resultat: Didrik 2 |
| A1 | 20 deltakere, opptil tre hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Celine 2, Birk. Resultat: Embla, Loke |
| A1 | 60 deltakere, ett hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: `null` (tomt felt). Resultat: Celine 5 |
| A1 | 60 deltakere, opptil tre hjul | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Embla 4, Kaja 5. Resultat: Gry 3, Ada 5 |
| A1 | like lange navn | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Dina. Resultat: Finn |
| A1 | veldig lange navn | feiler | navn under pekeren skal være likt resultatet. Under pekeren: Wilhelmina Marie Storhaugsmyra. Resultat: Alexandrine Bartholomea Lilleengen den yngste av Fjellbygda |
| A2 | stopp 0 ms etter resultatet | feiler | antall spinn. Expected: 1, Received: 2 |
| A2 | stopp 1000 ms etter resultatet | feiler | antall spinn. Expected: 1, Received: 2 |
| A2 | stopp 1700 ms etter resultatet | feiler | antall spinn. Expected: 1, Received: 2 |
| A2 | stopp midt i et spinn: spinnet fullføres og teller, og ingen nye starter | går gjennom |  |
| A2 | stopp mens spillet venter | går gjennom |  |
| A3 | stopp og start midt i et spinn | feiler | korteste ventetid mellom to spinn, i sekunder. Expected: >= 19, Received: 16.5 |
| A3 | endret innstilling midt i et spinn | feiler | korteste ventetid mellom to spinn, i sekunder. Expected: >= 19, Received: 16.5 |
| A4 | alle navn slettes under et spinn | feiler | hjulet skal ha stoppet, status er «🎰 Spinner...». Expected: false, Received: true |
| A4 | én person slettes under et spinn uten at hjulet starter på nytt | feiler | varighet på spinnet, i sekunder. Expected: <= 6.5, Received: 9.56 |
| A4 | stopp og start under et spinn med flere hjul gjør ikke at runden henger | feiler | runden skal bli ferdig. Fortsatt ikke ferdig 30 s etterpå (Received: null) |
| A5 | 1 deltakere, maks tre hjul | feiler | ingen dubletter i Ada, Ada |
| A5 | 2 deltakere, maks tre hjul | feiler | ingen dubletter i Birk, Birk |
| A5 | 3 deltakere, maks tre hjul | feiler | ingen dubletter i Celine, Celine |
| A5 | 4 deltakere, maks tre hjul | feiler | ingen dubletter i Birk, Birk, Birk |
| A6 | knappen er skjult og krasjer ikke når nettleseren mangler fullskjerm | feiler | feil i siden: document.documentElement.requestFullscreen is not a function |
| A6 | ikonet følger med når fullskjerm avsluttes uten knappen | feiler | ikonet viser at fullskjerm er på. Expected: false, Received: true |
| A6 | ikonet endres ikke når nettleseren nekter fullskjerm | feiler | ikonet viser at fullskjerm er på. Expected: false, Received: true |
| A7 | mål før Start gir ikke spinn | feiler | antall spinn. Expected: 0, Received: 3 |
| A7 | mål mens spillet er stoppet gir ikke spinn ved neste Start | feiler | antall spinn. Expected: 0, Received: 1 |
| A7 | hvert nytt mål gir ett spinn når målscorere mangler | feiler | antall spinn etter 2-0. Expected: 2, Received: 1 |
| A7 | hvert nytt mål gir ett spinn når API-et oppgir målscorere | går gjennom |  |
| A7 | to mål mellom to hentinger gir to spinn | feiler | antall spinn. Expected: 2, Received: 1 |
| A7 | mål under et spinn legges i kø | feiler | ett planlagt spinn og to mål. Expected: 3, Received: 2 |
| A7 | annullert mål gir ikke spinn, og neste mål teller | feiler | antall spinn etter 1-0 (andre gang). Expected: 2, Received: 1 |
| A7 | feil fra API-et flytter ikke utgangspunktet | går gjennom |  |
| A8 | overlever at siden oppdateres | feiler | antall per person etter oppdatering. Expected: Didrik 1, Embla 1, Received: tomt |
| A8 | tømmes bare etter bekreftelse | feiler | ett trykk skal ikke tømme. Expected: Didrik 1, Embla 1, Received: tomt |
| A9 | navn er ikke JSON | feiler | feil i siden: Unterminated string in JSON at position 11. Hvit skjerm |
| A9 | navn er null | feiler | feil i siden: Cannot read properties of null (reading 'length'). Hvit skjerm |
| A9 | tema og lag finnes ikke | går gjennom |  |
| A9 | navnelisten har andre typer | feiler | feil i siden: Minified React error #31 (objekt som tekst). Hvit skjerm |
| A9 | nye nøkler er ikke JSON | går gjennom |  |
| A9 | navn er et objekt | feiler | getByRole('heading', { name: /innstillinger/i }) not found. Siden blir hvit når innstillingene åpnes: r.map is not a function |
| A9 | tidene er «-50» | feiler | antall spinn før tre minutter. Expected: 0, Received: 22 |
| A9 | tidene er «abc» | feiler | antall spinn før tre minutter. Expected: 0, Received: 22 |
| A9 | tidene er «1e999» | feiler | antall spinn før tre minutter. Expected: 0, Received: 22 |
| A9 | antall hjul er «abc» | feiler | RangeError: Invalid array length når spinnet starter |
| A9 | antall hjul er «-2» | feiler | RangeError: Invalid array length når spinnet starter |
| A9 | antall hjul er «0» | går gjennom |  |
| A9 | antall hjul er «99» | feiler | antall hjul. Expected: <= 3, Received: 70 |

## Tester som går gjennom på gammel kode

- **A1 med 1 og 2 deltakere.** Målplassen er `250 + vinner`, og 250 er delelig med 1 og 2. Da stemmer navnet.
- **A2, stopp mens spillet venter og stopp midt i et spinn.** Den gamle koden håndterer begge. Feilen gjelder bare de to sekundene etter resultatet.
- **A7 med målscorere og A7 med feil fra API-et.** Minuttet gjør nøkkelen unik når målscorer er oppgitt, og gamle nøkler huskes gjennom en feil.
- **A9, ukjent tema og ødelagte nye nøkler.** Ukjent tema gir standardtemaet. De nye nøklene leses ikke av den gamle appen.
- **A9, antall hjul «0».** Gir alltid ett hjul når spinnet starter.

Disse er beholdt for å fange opp nye feil.

## Merknader

- Med 60 deltakere kan målet havne utenfor båndet på 300 plasser. Da er feltet under pekeren tomt.
- Esc i fullskjerm håndteres av nettleservinduet og kan ikke trykkes fra testen. Testen kaller `document.exitFullscreen()`, som gir samme hendelse til siden.
- A10 er ikke testet her.
