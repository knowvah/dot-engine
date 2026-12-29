---
description: Näidake joonise osi või joonistage sõlmed servade peale
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kihid ja joonistamise järjekord

Kihtidega annab üks graaf mitu joonist, mis sobivad üksteise peale. Igaüks näitab ainult osa
ja kõik säilitab oma koha.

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

Muutke selles näites `layerselect` väärtuseks `machines`, et näha teist kihti.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Kihtide nimed, alt üles. Ilma selle loendita graafil ei tee `layer` midagi.

SVG-s on igal kihil üks rühm klassiga `layer`, nii et skript saab neid näidata ja peita.
Brauser näitab neid kõiki, üksteise peal. Igal on oma taust, seega määrake
`bgcolor=transparent`, et näha rohkem kui viimast.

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

Kiht, millel on sõlm, serv või klaster. Väärtus võib olla:

- nimi või selle number loendis, alates 1-st
- vahemik, nagu `one:three`
- loend, nagu `"one,three"`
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

Määrake see igal sõlmel: vaikeväärtus, nagu `node [layer=one]`, veel dot-engine'is ei toimi.
Graphvizis toimib.

See, millel pole `layer` väärtust, on neil kõigil. On üks erand: sõlm jäetakse välja, kui
kõik selle servad on teistel kihtidel. Klastri sõlmed ei võta üle selle kihti.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Millised kihid joonistada, kirjutatud samamoodi nagu `layer`. Teisi SVG-s üldse ei ole.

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

## layersep ja layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Teised märgid nimede vahel, juhuks kui nimed ise sisaldavad tühikut, koolonit või koma.
`layersep` on `layers` atribuudi ja vahemike jaoks, `layerlistsep` loendite jaoks.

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

Mida joonistatakse esimesena. Hilisem katab selle.

- **`breadthfirst`** joonistab sõlme, siis selle servad, graafi läbides.
- **`nodesfirst`** joonistab servad kõigi sõlmede peale.
- **`edgesfirst`** joonistab sõlmed kõigi servade peale. Hea täidetud sõlmede jaoks tihedal
  joonisel.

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

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attr-types/layerRange/), mis on
avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
