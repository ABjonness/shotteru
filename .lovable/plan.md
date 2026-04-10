

# Plan: Random fotball-hendelser i Fotball-VM-temaet

## Hva
Når Fotball-VM-temaet er aktivt og hjulet spinner, dukker det opp tilfeldige fotball-hendelser som popup-varsler — f.eks. "🟨 Gult kort til [navn]!" eller "🚩 [navn] tatt for offside!". Disse er rent kosmetiske og morsomme tillegg.

## Hvordan

### 1. Ny komponent `src/components/FootballEvents.tsx`
- En komponent som viser animerte toast/popup-kort med fotball-hendelser
- Hendelsestyper: Gult kort, Offside, Frispark, Corner, Hands, Filming/Stuping
- Velger tilfeldig en person fra `names`-listen og en tilfeldig hendelse
- Vises som en animert banner/kort som glir inn, vises i ~4 sekunder, og forsvinner
- Styling: Gult kort-hendelse har gul bakgrunn, offside har rød/oransje, osv.

### 2. Oppdater `RouletteDisplay.tsx`
- Når tema er `fotballvm` og `running` er true, trigger en tilfeldig fotball-hendelse med jevne mellomrom (f.eks. hvert 30–90 sekund)
- Importér og rendrer `FootballEvents`-komponenten
- Send inn `names`-listen slik at hendelsene bruker faktiske navn

### 3. Hendelsesformat
```
🟨 Gult kort til Magnus!
🚩 Erik tatt for offside!
⚽ Frispark til Jonas!
🤿 Sara tatt for filming!
📐 Corner til lag Henrik!
🤚 Hands på Ola!
```

Hendelsene vises som en flytende popup øverst på skjermen med en smooth animasjon, kun når Fotball-VM-temaet er aktivt.

