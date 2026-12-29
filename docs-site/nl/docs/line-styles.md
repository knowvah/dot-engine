---
description: Lijnen gestreept, dik of helemaal niet tekenen
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lijnen en hoeken

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Hoe de lijnen en de binnenkant eruitzien. Schrijf voor meer dan één stijl een lijst met
komma's en aanhalingstekens.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Een nieuwe lijst vervangt de oude. Na `node [style=filled]` is `a [style=bold]` vet, maar
  niet gevuld.
- Op de graaf geldt een stijl voor haar clusters, niet voor knopen en kanten.
- Voor een woord dat het niet kent, komt er een waarschuwing.

De woorden die een vorm vullen, staan op de pagina
[Vullingen en kleurverlopen](./fills#filled).

## solid, dashed en dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` is de standaardwaarde. U hebt het alleen nodig om een andere stijl ongedaan te
maken.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

Hetzelfde als `penwidth=2`. Het verandert de tekst niet; zie daarvoor
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

De dikte van de lijnen, in punten. Met `0` tekent een browser geen lijn. Het gaat vóór `bold`
en `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis en invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Niet getekend, maar de plaats blijft leeg. Een onzichtbare kant telt nog steeds mee voor de
[rangen](./ranks), dus u kunt er een gebruiken om een knoop onder een andere te zetten.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Schrijf op een kant `invis`: met `invisible` blijft de pijlpunt staan, ook in Graphviz. Op
een cluster verdwijnt alleen het kader; zijn knopen blijven.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Ronde hoeken, voor knopen met hoeken en voor clusters.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Gebruik voor kanten met hoeken [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Een kort lijntje over elke hoek. Alleen voor knopen.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Een kant die van zijn begin naar zijn eind dunner wordt. `penwidth` is de breedte aan het
begin.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Met `dir=back` zit het dikke uiteinde aan de kop. Met `dir=both` of `none` is hij in het
midden dik.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

De oude manier om [`penwidth`](#penwidth) te schrijven, als onderdeel van de stijl. Het heeft
aanhalingstekens nodig.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
