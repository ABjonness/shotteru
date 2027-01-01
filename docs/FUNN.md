# Funn fra kontrollrundene

I hver runde kontrollerte en testagent, en TV-agent og en kodeagent appen hver for seg med ren kontekst. De fikk ikke vite hva byggerne regnet som ferdig.

## Før runde 1

Testagenten skrev tester for en hel kveld og tok skjermbilder i alle temaer.

| Funn | Alvorlighet | Status |
|---|---|---|
| Brede romkoder gikk ut av QR-kortet på TV | Middels | Rettet, test i `bilder.spec.ts` |
| Knappene ble ikke skjult igjen etter at innstillingene var lukket | Middels | Rettet, test i `paneler.spec.ts` |
| Liten forskjell på hjul og spinnvindu i to temaer | Lav | Rettet med ramme |
| Fargemerkene i topplisten ble en stripe når mange delte førsteplassen | Lav | Rettet |

## Runde 1

Kontrollert commit: `de477dc`. Høy: 0. Middels: 2. Lav: 20.

| Id | Alvorlighet | Krav | Funn | Status |
|---|---|---|---|---|
| T1, TV1 | Middels | B6, E3 | Vanlige vinnernavn ble kuttet i resultatet på mobil | Rettet, test i `storskjerm.spec.ts` |
| K1 | Middels | E5 | Bildet i README manglet | Rettet |
| T2 | Lav | C2 | M, I og F virket ikke etter klikk på glidebryter eller tema | Rettet |
| T3 | Lav | B1 | Navn på 30 tegn ble 47 px med ett hjul | Rettet, vinduet er bredere |
| T4 | Lav | C8 | Varighet regnes til oppsummeringen åpnes, også dager senere | Ikke rettet. «Ny kveld» nullstiller, og midt på kvelden er tallet riktig |
| T5, K8 | Lav | C4 | TV-en godtok navn med bare usynlige tegn, og hadde egne navneregler | Rettet, TV og mobil bruker samme regler |
| T6 | Lav | B4 | Topplisten ligger under QR-kortet i ett bilde når spillet stopper | Rettet etter runde 2, der den også kunne felle en test på en treg maskin |
| T7, K5 | Lav | D3 | En gjest kan fylle listen til 60 | Ikke rettet. Krever innlogging. Beskrevet i BESLUTNINGER |
| K2 | Lav | Dok. | Viste til en commit som ikke finnes | Rettet |
| K3 | Lav | Dok. | Feil nøkkellengde | Rettet |
| K4 | Lav | D3 | En gjest kan sende falske svar til andre gjester | Ikke rettet. Gir ikke styring. Beskrevet i BESLUTNINGER |
| K6 | Lav | A9 | Flere enn 60 gamle navn kuttes uten beskjed | Ikke rettet. Beskrevet i BESLUTNINGER |
| K7, TV5 | Lav | C9 | Ulik kampstatus i innstillingene og på kampkortet | Rettet |
| K9 | Lav | D2 | Mobilen viser «Du er med» etter at verten har slettet gjesten | Ikke rettet. Gjesten kan melde seg på igjen |
| TV2 | Lav | Utseende | Hjulet så uferdig ut før første spinn med ett langt navn | Rettet |
| TV3 | Lav | C9 | Lange lagnavn blir små i kampkortene | Rettet. Testene på GitHub viste at navnet også ble kuttet med en bredere systemskrift. Kort med lange navn får nå mer av bredden |
| TV4 | Lav | Språk | «17. Mai» | Rettet til «17. mai» |
| TV6 | Lav | B4 | Topplisten bytter mellom én og to kolonner ved start | Ikke rettet. QR-kortet trenger plassen når spillet er stoppet |
| TV7 | Lav | C8 | Flest og færrest viste det samme når alle hadde likt | Rettet |
| TV8 | Lav | F1 | Forslagsdialogen måtte rulles i 1280×720 | Rettet |
| TV9 | Lav | Smak | Konfetti over navnene | Ikke rettet. Navnene kan leses, og det varer i to sekunder |

## Runde 2

Kontrollert commit: `3c5e02a`. Høy: 0. Middels: 1. Lav: 14.

| Id | Alvorlighet | Krav | Funn | Status |
|---|---|---|---|---|
| R2-1 | Middels | B6 | Navn under «Siste trekninger» ble kuttet selv om halve raden var tom | Rettet, test i `storskjerm.spec.ts` |
| R2-2 | Lav | B6 | Vinduet på hjulet blir bredere ved første spinn når noen har et langt navn | Ikke rettet. Et smalt vindu i ro ser ryddigere ut, og et bredt trengs for å lese navnet |
| R2-3 | Lav | B1 | Lange nabonavn kuttes før første spinn | Ikke rettet. Det er bare pynt til hjulet går |
| R2-4 | Lav | E3 | Navn på 30 tegn er lite i resultatet på mobil | Ikke rettet. Det vises i sin helhet |
| R2-5 | Lav | C9 | «Velg alle» ble vist når alle kamper var valgt | Rettet |
| R2-6 | Lav | Test | Klokken i testene kunne gi feil på en travel maskin | Rettet |
| R2-7 | Lav | Test | Fem tester kunne gå over tidsgrensen på en travel maskin | Rettet med lengre frister. Kravene i testene er de samme |
| R2-8 | Lav | B7, E2 | «Tøm historikk» ble skjult mens den hadde tastaturfokus | Rettet, test i `paneler.spec.ts` |
| R2-9 | Lav | Dok. | To feil i STATUS om C1 og C2 | Rettet |
| R2-10 | Lav | Dok. | Tre lagringsnøkler manglet i BESLUTNINGER | Rettet |
| R2-11 | Lav | E4 | `NavLink.tsx` var ikke i bruk | Slettet |
| R2-12 | Lav | Pakker | Låsefilene har ulike versjoner av noen pakker | Ikke rettet. Slik var det før, og mobiltestene er grønne med begge |
| R2-13 | Lav | C4 | Navn med usynlige variantvelgere ga to like deltakere | Rettet, test i `players.test.ts` |
| R2-14 | Lav | C4 | Flaggene til England, Skottland og Wales ble svarte | Rettet, test i `players.test.ts` |
| R2-15 | Lav | A9 | En gammel liste kunne gi en deltaker uten synlig navn | Rettet |
