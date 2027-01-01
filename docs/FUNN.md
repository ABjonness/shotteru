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
| TV8 | Lav | F1 | Forslagsdialogen måtte rulles i 1280×720 | Rettet. Se også R6-3 |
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

## Runde 3

Kontrollert commit: `1b9ccc6`. Høy: 0. Middels: 2. Lav: 8.

| Id | Alvorlighet | Krav | Funn | Status |
|---|---|---|---|---|
| R3-1 | Middels | E3 | På telefoner under 400 px ble toppraden for bred, så knappen til innstillingene havnet utenfor | Rettet, test med mobilemulering i `telefon.spec.ts` |
| R3-2 | Middels | C9 | Lagnavn ble kuttet på kampkortene når flere kamper hadde lange klubbnavn | Rettet, test i `storskjerm.spec.ts` og `cardWidths.test.ts` |
| R3-3 | Lav | C9 | «uten spinn» ble kuttet på trange kampkort | Rettet |
| R3-4 | Lav | F1 | Siste linje i forslagsdialogen må rulles fram i 1280×720 med en bred systemskrift | Ikke rettet. Begge knappene vises, og linjen er bare et tips. Se også R6-3 |
| R3-5 | Lav | E1 | Tittelen på fanen ble hengende igjen fra mobilsidene | Rettet |
| R3-6 | Lav | Utseende | Flagget kunne vises i andre temaer enn fotball | Rettet |
| R3-7 | Lav | C4 | Et renset navn kunne endre seg når det ble renset på nytt | Rettet, test i `players.test.ts` |
| R3-8 | Lav | C7 | Lyder som venter på første trykk, kunne hope seg opp | Rettet, bare den siste venter |
| R3-9 | Lav | E4 | Feltet `full` sendes til gjestene uten å bli brukt | Ikke rettet. Gjesten får uansett svaret «fullt» |
| R3-10 | Lav | E4 | En kommentar og en testlinje var overflødige | Rettet |

## Runde 4

Kontrollert commit: `d56fee4`. Høy: 0. Middels: 1. Lav: 5. Runden startet på `a5c8584`. Den ble avbrutt og fullført etter at merknaden om localhost var fjernet.

| Id | Alvorlighet | Krav | Funn | Status |
|---|---|---|---|---|
| R4-1 | Middels | Krasj, test | Ble vinduet 1 px bredt et øyeblikk, ble skjermen blank. Det gjorde også skjermbildetestene ustabile. Funnet av to av agentene | Rettet, test i `hjul.spec.ts` |
| R4-2 | Lav | Test | Testen med 1200 tilfeldige forløp kunne stoppe Vitest på en svært treg maskin | Rettet |
| R4-3 | Lav | C9 | Med bare én kamp ble kortet strukket over hele bredden | Rettet, test i `cardWidths.test.ts` |
| R4-4 | Lav | C6 | Nedtellingen gikk selv om ingen var med | Rettet |
| R4-5 | Lav | B6 | Navn på 30 tegn kan kuttes i topplisten mens spillet går | Ikke rettet. Minstemålet på 28 px går foran |
| R4-6 | Lav | C9 | Lagnavn vises slik kampdataene har dem, også på engelsk | Ikke rettet. Slik var det før, og edge function skal ikke endres her |

## Runde 5

Kontrollert commit: `5d710ea`. Høy: 0. Middels: 0. Lav: 6.

| Id | Alvorlighet | Krav | Funn | Status |
|---|---|---|---|---|
| R5-1 | Lav | Språk | Temanavnet «Nyttårsaften» ble delt midt i ordet på mobil | Rettet, test i `telefon.spec.ts` |
| R5-2 | Lav | Utseende | Banneret i fotballtemaet har en synlig skjøt midt på | Ikke rettet. Bildet er det samme som før |
| R5-3 | Lav | C9 | Uten kamper blinket meldingen «Henter kamper» hvert minutt | Rettet, test i `useFootballGoals.test.ts` |
| R5-4 | Lav | Dok. | BESLUTNINGER hadde feil antall lintregler | Rettet |
| R5-5 | Lav | C4 | Statusfeltet sa «Ingen er med ennå» når alle var på pause | Rettet, test i `StatusBand.test.tsx` |
| R5-6 | Lav | E3 | Siden ruller sidelengs i vinduer under 290 px | Ikke rettet. Ingen vanlig skjerm er så smal |

## Runde 6

Kontrollert commit: `340aaee`. Høy: 0. Middels: 0. Lav: 10. Runden startet på `8c941ac`, der testene på GitHub feilet fordi «Nyttårsaften» fortsatt ble delt med en bredere skrift. Det ble rettet i `340aaee`, og alle tre agentene kontrollerte den også.

| Id | Alvorlighet | Krav | Funn | Status |
|---|---|---|---|---|
| R6-1 | Lav | C2, test | En test trykket Esc før innstillingene lyttet på tastene, og feilet i 1 av 2 kjøringer av `npm run verify`. Et menneske må trykke innen 50 ms for å merke det | Testen trykker nå Esc igjen til dialogen er lukket. Første retting, som ventet på fokus, feilet fortsatt i 2 av 60 forsøk |
| R6-2 | Lav | B6 | Når topplisten har to kolonner, kuttes navn på pause allerede ved 10 tegn, for eksempel «Bjørn-In…» | Ikke rettet. Pauseikonet trenger plassen. Med opptil 20 i listen er det én kolonne når spillet går |
| R6-3 | Lav | F1 | Forslagsdialogen ruller 11 px i 1280×720 | Ikke rettet. All tekst og begge knappene synes |
| R6-4 | Lav | B1 | De bredeste navnene på 30 tegn blir 55 px på hjulet, og målet er 56 | Ikke rettet. B6 tillater at lange navn krympes |
| R6-5 | Lav | Utseende | «Alle er på pause» står både i statusfeltet og i hjulfeltet | Ikke rettet. Begge stedene er riktige, og det gjelder bare når ingen kan trekkes |
| R6-6 | Lav | E3 | På 320 px deles noen tema- og lagnavn, og haken kan dekke siste bokstav. Med bred skrift skjer det også på 360 px | Ikke rettet. Kravet gjelder 390 px, og valget vises også med rammen |
| R6-7 | Lav | D1, F1 | Kan en mobilside ikke hentes, for eksempel ved nettbrudd eller etter en ny publisering, blir siden hvit til den lastes på nytt | Ikke rettet. Gjelder ikke TV-siden. Passer som neste forbedring |
| R6-8 | Lav | C9 | En kamp uten lagnavn gir hvit side | Ikke rettet. Edge function setter alltid inn et navn. Passer som neste forbedring |
| R6-9 | Lav | C1 | Etter «Spinn nå» og så Stopp under spinnet står det «Hjulet går» i stedet for «Stopper etter dette spinnet» | Ikke rettet. Spillet stopper som det skal |
| R6-10 | Lav | Dok. | STATUS viste til feil testfil for A4 | Rettet |

Etter runden er bare tester og dokumenter endret. Appkoden er den samme som i `340aaee`.

## Runde 7

Kontrollert commit: `3d2c50e`. Høy: 0. Middels: 0. Lav: 5. Tre nye agenter gikk gjennom hele appen. Kodeagenten hadde ingen funn.

| Id | Alvorlighet | Krav | Funn | Status |
|---|---|---|---|---|
| R7-1 | Lav | B7 | På mobil virker knappene også når de er skjult. Et trykk der Stopp lå, stopper spillet | Ikke rettet. Gjelder bare spillsiden på telefon. Passer som neste forbedring |
| R7-2 | Lav | B6 | Med tre vinnere på en liggende telefon på 750×342 går teksten 10 px utenfor rammen | Ikke rettet. Navnene kan leses, og 667×375 og 844×390 er i orden |
| R7-3 | Lav | B6 | I 1280×720 kuttes et navn på 21 tegn under «Siste trekninger» når utfallet er «alle drakk» | Ikke rettet. Det mangler 2 px, og større skjermer viser hele navnet |
| R7-4 | Lav | Utseende | Med laget Brasil er merket for flest shots mørkt på mørk bakgrunn | Ikke rettet. Tallet er hvitt og lett å lese |
| R7-5 | Lav | C9 | Med en målscorer på 33 tegn kuttes minuttet i målvarselet på mobil | Ikke rettet. Det skjer ikke på TV |

Denne runden ble ført inn i en egen commit som bare endrer denne filen.
