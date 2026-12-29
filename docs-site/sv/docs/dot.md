---
description: Finjustera en ritning i nivåer
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: nivåer

dot placerar noderna på nivåer, så att kanterna pekar åt samma håll. Den arbetar i fyra steg:
hitta varje nods [rang](./ranks), hitta [ordningen](./node-order) inom varje rang, bestäm
positionerna och rita kanterna.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Det du vill ändra först finns på de här sidorna: [Riktning](./direction), [Ranger](./ranks),
[Avstånd](./spacing) och [Hur kanter löper](./routing). Inställningarna nedan säger hur
mycket dot anstränger sig. Du behöver dem sällan.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Hur länge dot letar efter en ordning med få korsningar. Med `2` försöker den dubbelt så
länge, och med ett litet tal slutar den tidigt:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot ordnar först noderna i varje kluster, och går sedan igenom hela grafen en gång till. Med
`false` utelämnar den den andra delen.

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

dot förbättrar rangerna och positionerna i små steg. Det här är hur många möjligheter den
jämför före varje steg. Ett större tal kan ge kortare kanter, och tar längre tid.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit och nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Det största antalet steg, för varje nod i grafen: `nslimit` för positionerna, `nslimit1` för
rangerna. Som standard finns ingen gräns. Ange en om en mycket stor graf tar för lång tid.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Slutar efter ett steg: `1` efter rangerna, `2` efter ordningen, `3` efter positionerna. Det
här är för dem som vill se hur dot arbetar. Med `1` och `2` ligger alla noder på en och samma
punkt; med `3` saknas bara kanterna.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Läs mer

Metoden beskrivs i
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
