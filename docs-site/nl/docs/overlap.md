---
description: Voorkomen dat knopen elkaar bedekken
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Overlapping verwijderen

neato, circo en twopi vinden het niet erg als knopen elkaar bedekken. Grote labels zijn de
gebruikelijke oorzaak. `overlap=false` schuift de knopen uit elkaar.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** laat de knopen waar ze zijn.
- **`false`** of **`prism`** schuift ze uit elkaar en behoudt de vorm van de tekening. De
  beste keuze voor de meeste grafen.
- **`scale`** maakt alle afstanden groter totdat niets meer overlapt. **`scalexy`** doet dat
  voor breedte en hoogte afzonderlijk.
- **`compress`** maakt de tekening zo klein als kan zonder overlappingen.
- **`vpsc`** en **`ortho`** verplaatsen knopen zo weinig als nodig, zijwaarts of omhoog en
  omlaag.
- **`voronoi`** geeft elke knoop een eigen gebied. Snel, maar de vorm gaat verloren.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot heeft het niet nodig en negeert het. Een onbekend woord geeft een waarschuwing en telt
als `false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Hoeveel ruimte er om elke knoop blijft wanneer de overlappingen worden verwijderd. Schrijf
een `+` en een aantal punten. Twee getallen, zoals in `"+20,5"`, zijn voor de zijkanten en
voor boven en onder.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Zonder de `+` zegt het getal met hoeveel de knopen groter worden gemaakt: `0.5` voegt de
helft van hun grootte toe. Met `overlap=false` doet een getal zonder de `+` niets.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

De ruimte tussen een knoop en de kanten die eromheen gaan, geschreven zoals `sep`. Houd het
kleiner dan `sep`, anders vinden de kanten geen doorgang. Het heeft
[`splines`](./routing#splines) nodig.

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Vermenigvuldigt de afstanden, voordat overlappingen worden verwijderd. De knopen behouden
hun grootte. Twee getallen, zoals in `"2,1"`, zijn voor breedte en hoogte.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Voor `prism`, dat eerst de tekening schaalt en daarna de overlappingen verwijdert. Een getal
boven nul is zelf de schaalfactor. Een getal onder nul wordt vermenigvuldigd met de gemiddelde
grootte van een knoop. Met `0` wordt niets geschaald, wat een compacter resultaat geeft.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Na `prism` wordt de tekening zo klein gemaakt als kan. `false` laat dat weg.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Voor `voronoi`: hoeveel het gebied om de tekening bij elke stap groeit. `0.05` is vijf
procent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/overlap/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
