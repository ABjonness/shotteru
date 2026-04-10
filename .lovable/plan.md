

# Plan: Bildbaserte temaeffekter i stedet for emoji

## Oversikt
Erstatte emoji-baserte bakgrunnsanimasjoner med SVG-bilder for hvert tema. SVG-er er vektorgrafik som ser skarpe ut i alle størrelser, laster raskt, og kan styles med CSS. Vi genererer SVG-filer for hvert tema og oppdaterer ThemeBackground til å bruke `<img>`-elementer.

## Endringer

### 1. Lag SVG-bilder for hvert tema (`public/themes/`)
Lage ~4-6 unike SVG-bilder per tema, f.eks.:

| Tema | SVG-bilder |
|------|------------|
| 17. Mai | Norsk flagg, is (krone-is), pølse, ballong, sløyfe, vimpel |
| Sommer | Sol, solbriller, vannmelon, surfebrett, parasoll |
| Strand | Palme, sjøstjerne, bølge, sandslott, musling |
| Vinter | Snøfnugg (flere varianter), iskrystall, votter |
| Høst | Lønnelblad, eikenøtt, sopp, paraply |
| Jul | Juletre, nisselue, stjerne, gave, julekule |
| Halloween | Gresskar, spøkelse, flaggermus, spindelvev |
| Vår | Kirsebærblomst, tulipan, sommerfugl, marihøne |
| Disco | Diskokule, noter, stjerner, glitter |
| Oktoberfest | Ølkrus, pretzel, pølse, accordion |
| Afterski | Fjell, ski, kakao-kopp, skisko |
| Russetid | Russelue, buss, knute, diplom |
| Nyttårsaften | Rakett, fyrverkeri, champagneglass, klokke |
| Pirat | Piratflagg, anker, skattekiste, papegøye |
| Pride | Regnbue, hjerter i ulike farger, flagg |
| Festival | Gitar, mikrofon, høyttaler, festivalarmband |
| Fantasy | Trollmannshatt, sverd, drage, slott |

Totalt ~80 SVG-filer, håndlaget inline i koden (ikke separate filer) for å unngå mange nettverksforespørsler.

### 2. Oppdater `ThemeBackground.tsx`
- Erstatt emoji-strenger med inline SVG-komponenter
- Hver `ThemeAnimConfig` får et `images: React.FC[]`-array i stedet for `emojis: string[]`
- Beholder alle eksisterende CSS-animasjoner (de er allerede unike per tema)
- SVG-ene rendres som React-komponenter med `width`/`height` basert på `size`

### 3. Beholde hybrid-tilnærming
Noen temaer kan mikse SVG + emoji der det gir mening (f.eks. ✨ glitter-partikler fungerer godt som emoji, mens norsk flagg er mye bedre som SVG).

## Teknisk detalj
- SVG-ene defineres som enkle React-komponenter i en ny fil `src/lib/themeImages.tsx`
- Holder SVG-ene enkle og stiliserte (flat design, 2-3 farger per bilde)
- ThemeBackground importerer bildene og bruker dem i stedet for emoji-spans

## Filer som endres/opprettes
- `src/lib/themeImages.tsx` — ny fil med ~80 SVG-komponenter
- `src/components/ThemeBackground.tsx` — oppdatert til å bruke SVG-bilder

