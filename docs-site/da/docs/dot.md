---
description: Finjuster en lagdelt tegning
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: niveauer

dot sætter knuderne på niveauer, så kanterne peger samme vej. Det arbejder i fire trin: finde
hver knudes [rang](./ranks), finde [rækkefølgen](./node-order) inden for hver rang, sætte
positionerne og tegne kanterne.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Det, du først vil ændre, står på disse sider: [Retning](./direction), [Range](./ranks),
[Afstande](./spacing) og [hvordan kanter løber](./routing). Indstillingerne nedenfor siger,
hvor meget dot skal anstrenge sig. Du får sjældent brug for dem.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Hvor længe dot leder efter en rækkefølge med få krydsninger. Med `2` prøver det dobbelt så
længe, og med et lille tal stopper det tidligt:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot ordner først knuderne i hvert cluster og gennemgår derefter hele grafen en gang til. Med
`false` udelader det anden del.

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

dot forbedrer rangene og positionerne i små skridt. Dette er, hvor mange muligheder det
sammenligner før hvert skridt. Et større tal kan give kortere kanter og tager længere tid.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit og nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Det højeste antal skridt for hver knude i grafen: `nslimit` for positionerne, `nslimit1` for
rangene. Som standard er der ingen grænse. Sæt en, hvis en meget stor graf tager for lang tid.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Stopper efter et trin: `1` efter rangene, `2` efter rækkefølgen, `3` efter positionerne. Det
er for folk, der vil se, hvordan dot arbejder. Med `1` og `2` ligger alle knuder på samme
sted; med `3` mangler kun kanterne.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Læs mere

Metoden er beskrevet i
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
