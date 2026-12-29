---
description: Van twee knopen tot clusters en records, stap voor stap
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Zelfstudie: uw eerste tekeningen

Deze zelfstudie begint met twee knopen en eindigt met clusters, tabellen en een grote
tekening. U hoeft niets van DOT te weten. Verander de voorbeelden gaandeweg: de tekening
volgt, en **Reset** brengt het voorbeeld terug.

## Een eerste graaf

Een tekening van stappen, aanroepen of afhankelijkheden heeft een richting, en begint dus
met `digraph`, voor "directed graph" (gerichte graaf). Een pijl maakt een kant van de ene
knoop naar de andere.

```dot sample
digraph {
  write -> test
  test -> release
}
```

U hebt niet gezegd waar iets moet komen. Dat deed de lay-out-engine, dot: die zet het begin
van een kant boven het einde. Een knoop bestaat zodra u hem noemt.

Een keten scheelt typwerk, en accolades leiden naar meerdere knopen tegelijk:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

De laatste regel leidt terug naar het begin. dot draait zo'n kant om terwijl het de niveaus
zoekt, en tekent de pijl in de juiste richting. Meer over wat een bestand kan bevatten:
[Grafen, knopen en kanten](./graphs).

## Namen en labels

Een naam is één woord, of een tekst tussen aanhalingstekens. De tekening toont de naam,
tenzij u een `label` instelt. Dan kan de naam kort zijn, en kunnen twee knopen dezelfde
tekst tonen.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Attributen zoals `label` komen tussen vierkante haken, na een knoop of een kant. `\n` in een
label begint een nieuwe regel. Zie [Labels](./labels) voor de rest.

## Vormen en kleuren

`shape` verandert de omtrek, `style` hoe die wordt getekend, en `color` de kleur. Zet er
meerdere tussen dezelfde haken.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Om iets voor alle knopen in te stellen, schrijft u `node [...]`, en voor alle kanten
`edge [...]`. Dat geldt voor wat er **na** komt: hier kwam `concept` te vroeg om een
rechthoek te zijn.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Gebruik weinig kleuren, en verander één ding tegelijk. Op een donkere vulling is
`fontcolor=white` beter leesbaar. Alles waaruit u kunt kiezen:
[Knoopvormen](./shapes), [Lijnen en hoeken](./line-styles), [Pijlpunten](./arrows) en
[Kleuren](./colors).

## Van links naar rechts

Een attribuut op een eigen regel geldt voor de hele graaf. `rankdir=LR` laat de tekening
naar rechts lopen, wat vaak past bij lange labels.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Knopen op één niveau

dot zet knopen op niveaus, rangen genoemd. Om knopen naast elkaar te krijgen, zet u ze
tussen accolades met `rank=same`. Zo werkt een tijdlijn: de jaren vormen een keten, en elke
gebeurtenis deelt de rang van haar jaar.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Meer hierover in [Rangen](./ranks).

## Clusters

Om een kader rond enkele knopen te tekenen, zet u ze in een `subgraph` waarvan de naam met
`cluster` begint. Met elke andere naam is er geen kader. `labeljust=l` zet de titels links,
uit de weg van de kant.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Een kant kan ook bij het kader eindigen. Stel `compound=true` in, leid de kant naar een
knoop erbinnen, en noem het cluster in `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Meer: [Clusters](./clusters) en [Kanten naar clusters](./cluster-edges).

## Knopen met velden

Een knoop met `shape=record` wordt bij elke `|` van zijn label gesplitst. Geef een veld een
naam in `<…>`, en een kant kan erbij eindigen: schrijf de knoop, een dubbele punt en het
veld.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` maakt de knopen zo laag als hun tekst toelaat. Voor kleuren in afzonderlijke
cellen, of cellen die meerdere rijen beslaan, schrijft u het label in plaats daarvan als
[een tabel](./html-tables). Zie ook [Records](./records) en
[Waar kanten een knoop raken](./ports).

## Wanneer de tekening groeit

Dit is een grotere graaf, met clusters, een gemeenschappelijk uiterlijk en kanten tussen de
delen:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Deze helpen wanneer een tekening vol raakt:

- **Ruimte.** `nodesep` is de ruimte tussen knopen, `ranksep` de ruimte tussen rangen.
  Zie [Tussenruimte](./spacing).
- **Rechte hoofdlijnen.** Een kant met een hoge `weight` wordt kort en recht gehouden. Zie
  [Lengte en gewicht van kanten](./edge-length#weight).
- **Minder lijnen.** `concentrate=true` voegt kanten samen die naast elkaar lopen. Zie
  [Parallelle en gedeelde kanten](./parallel-edges#concentrate).
- **Een maximale grootte.** Met `size="6,4"` wordt een grotere tekening verkleind tot ze in
  6 bij 4 inch past, tekst inbegrepen. Zie [Grootte van de tekening](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Verander weinig, en bekijk de tekening elke keer. dot werkt het best met weinig regels, en
één kant erbij kan alles verplaatsen. Het werkt in vier stappen, en dat helpt om te zien
wat een attribuut kan doen:

1. Het geeft elke knoop een rang. `rank`, `minlen` en `constraint` tellen hier.
2. Het ordent de knopen van elke rang zo dat weinig kanten kruisen.
3. Het zoekt de plaatsen, en houdt kanten kort. `weight` en `nodesep` tellen hier.
4. Het tekent de kanten om de knopen heen. `splines` zegt hoe.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
legt ze volledig uit.

## Hoe verder

- Ga voor netwerken, of alles zonder richting, verder met
  [de neato-zelfstudie](./tutorial-neato).
- Om een trefwoord te vinden, zie [Trefwoorden van A tot Z](./a-z).
- Om tekeningen op uw eigen site te zetten, zie [Een plugin kiezen](./plugins). Om ze in uw
  eigen code te maken, zie [Aan de slag](/nl/guide/getting-started).

*Deze zelfstudie is bewerkt uit
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) van Emden R. Gansner,
Eleftherios Koutsofios en Stephen North, onderdeel van de Graphviz-documentatie,
gepubliceerd onder de licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
