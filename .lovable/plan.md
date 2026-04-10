

# Plan: Lengre spinn + Temaeffekter med bakgrunnsanimasjoner

## Endringer

### 1. Lengre spin-varighet
Øk `spinDuration` i `RouletteDisplay.tsx` fra `3500 + i * 800` til `5500 + i * 1000` — hjulene spinner ca. 5.5–7.5 sekunder i stedet for 3.5–5.1.

### 2. Ny komponent: `ThemeBackground.tsx`
En fullskjerm bakgrunnskomponent som viser temabaserte animerte elementer med CSS-animasjoner. Rendres bak alt innhold på `Index.tsx`.

Hver tema-id mapper til en unik samling av flytende/fallende emojis og dekorative elementer:

| Tema | Elementer |
|------|-----------|
| 17. Mai | 🇳🇴 🎉 🌭 🍦 flagg, ballonger |
| Sommer | ☀️ 🕶️ 🍉 🌻 |
| Strand | 🏖️ 🌴 🐚 🌊 🦀 |
| Vinter | ❄️ ⛄ 🌨️ fallende snøfnugg |
| Høst | 🍂 🍁 🌰 fallende løv |
| Jul | 🎄 🎅 ⭐ 🎁 ❄️ snøfall |
| Halloween | 🎃 👻 🦇 🕸️ 🕷️ |
| Vår | 🌸 🌷 🦋 🐝 |
| Disco | 🪩 ✨ 💜 glitter-partikler |
| Oktoberfest | 🍺 🥨 🌭 🎶 |
| Afterski | 🏔️ ⛷️ ☕ ❄️ |
| Russetid | 🎓 🚌 🎵 🎉 |
| Nyttårsaften | 🧨 🎆 🥂 ✨ |
| Pirat | 🏴‍☠️ ⚓ 💀 🗡️ |
| Pride | 🌈 ❤️ 💛 💚 💙 💜 |
| Festival | 🎵 🎸 🎤 🔥 |
| Fantasy | 🧙 ⚔️ 🐉 🏰 |

**Implementasjon**: 15–25 absolutt-posisjonerte emoji-elementer med CSS `@keyframes` for å flyte/falle over skjermen i ulike hastigheter, størrelser og forsinkelser. Bruker `animation: float Xs linear infinite` med randomiserte `left`, `animationDelay`, `animationDuration`, og `fontSize`. Ren CSS — ingen tung animasjonsbibliotek.

### 3. Oppdater `themes.ts`
Legg til et `decorations: string[]` felt på `Theme`-interfacet som inneholder emojiene for hvert tema.

### 4. Oppdater `Index.tsx`
Legg til `<ThemeBackground />` som første barn i containeren, bak øvrig innhold med `z-index`.

## Filer som endres
- `src/lib/themes.ts` — legg til `decorations`-felt
- `src/components/ThemeBackground.tsx` — ny komponent
- `src/pages/Index.tsx` — inkluder bakgrunn
- `src/components/RouletteDisplay.tsx` — øk spinDuration

