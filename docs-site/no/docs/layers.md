---
description: Vis deler av en tegning, eller tegn noder over kanter
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lag og tegnerekkefølge

Med lag gir én graf flere tegninger som passer oppå hverandre. Hver viser bare en del, og alt
beholder plassen sin.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Endre `layerselect` til `machines` i dette eksemplet for å se det andre laget.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Navnene på lagene, fra bunnen til toppen. Uten denne listen på grafen gjør `layer` ingenting.

SVG-en har én gruppe for hvert lag, med klassen `layer`, så et skript kan vise og skjule dem. En
nettleser viser alle, det ene oppå det andre. Hvert har sin egen bakgrunn, så sett
`bgcolor=transparent` for å se mer enn det siste.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

Laget en node, en kant eller en klynge er på. Verdien kan være:

- et navn, eller nummeret i listen, fra og med 1
- et intervall, som i `one:three`
- en liste, som i `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Sett det på hver node: en standardverdi, som i `node [layer=one]`, virker ikke i dot-engine ennå.
I Graphviz gjør den det.

Det som ikke har `layer`, er på alle. Det finnes ett unntak: en node utelates hvis alle kantene
dens er på andre lag. Nodene i en klynge overtar ikke laget dens.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Hvilke lag som skal tegnes, skrevet på samme måte som `layer`. De andre er ikke i SVG-en i det
hele tatt.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep og layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Andre tegn mellom navnene, i tilfelle navnene selv inneholder et mellomrom, et kolon eller et
komma. `layersep` er for `layers` og intervaller, `layerlistsep` for lister.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

Hva som tegnes først. Det som kommer senere, dekker det.

- **`breadthfirst`** tegner en node, så kantene dens, etter hvert som den går gjennom grafen.
- **`nodesfirst`** tegner kantene oppå alle noder.
- **`edgesfirst`** tegner nodene oppå alle kanter. Bra for fylte noder i en tettpakket tegning.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attr-types/layerRange/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
