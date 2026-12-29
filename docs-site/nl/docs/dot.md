---
description: Een tekening in niveaus afstellen
sourceHash: bbf55296d11e6635a03859c95f75117a13ecb28940cc16ce8d648dbc8d71461f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: niveaus

dot zet de knopen op niveaus, zodat de kanten dezelfde kant op wijzen. Het werkt in vier
stappen: de [rang](./ranks) van elke knoop bepalen, de
[volgorde](./node-order) binnen elke rang bepalen, de posities vastleggen, en de kanten
tekenen.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Wat u als eerste zult willen veranderen, staat op deze pagina's: [Richting](./direction),
[Rangen](./ranks), [Tussenruimte](./spacing) en
[Kantroutering](./routing). De instellingen hieronder zeggen hoe hard dot zijn best doet.
U hebt ze zelden nodig.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Hoe lang dot zoekt naar een volgorde met weinig kruisingen. Met `2` probeert het twee keer
zo lang, en met een klein getal stopt het vroeg:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot ordent eerst de knopen van elk cluster, en gaat daarna nog een keer over de hele graaf.
Met `false` laat het het tweede deel weg.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot verbetert de rangen en de posities in kleine stappen. Dit is hoeveel mogelijkheden het
vergelijkt vóór elke stap. Een groter getal kan kortere kanten geven, en duurt langer.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit en nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Het grootste aantal stappen, per knoop van de graaf: `nslimit` voor de posities, `nslimit1`
voor de rangen. Standaard is er geen limiet. Stel er een in als een zeer grote graaf te
lang duurt.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Stopt na een stap: `1` na de rangen, `2` na de volgorde, `3` na de posities. Dit is voor
mensen die willen zien hoe dot werkt. Met `1` en `2` liggen alle knopen op één plek; met
`3` ontbreken alleen de kanten.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Meer lezen

De methode is beschreven in
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
