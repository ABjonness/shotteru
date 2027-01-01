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
| T6 | Lav | B4 | Topplisten ligger under QR-kortet i ett bilde når spillet stopper | Ikke rettet. 1/60 sekund, ikke synlig |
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
