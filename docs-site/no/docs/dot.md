---
description: Juster en lagdelt tegning
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: nivåer

dot plasserer nodene på nivåer, slik at kantene peker samme vei. Den arbeider i fire steg:
finn [rangen](./ranks) til hver node, finn [rekkefølgen](./node-order) i hver rang, sett
posisjonene, og tegn kantene.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Det du først vil ønske å endre, står på disse sidene: [Retning](./direction),
[Ranger](./ranks), [Avstander](./spacing) og [Kantruting](./routing). Innstillingene nedenfor
sier hvor hardt dot prøver. Du trenger dem sjelden.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Hvor lenge dot leter etter en rekkefølge med få kryssinger. Med `2` prøver den dobbelt så
lenge, og med et lite tall stopper den tidlig:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot ordner først nodene i hver klynge, og går deretter over hele grafen en gang til. Med
`false` utelater den den andre delen.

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

dot forbedrer rangene og posisjonene i små steg. Dette er hvor mange muligheter den
sammenligner før hvert steg. Et større tall kan gi kortere kanter, og tar lengre tid.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit og nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Det høyeste antallet steg, for hver node i grafen: `nslimit` for posisjonene, `nslimit1` for
rangene. Som standard er det ingen grense. Sett en hvis en svært stor graf tar for lang tid.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Stopper etter et steg: `1` etter rangene, `2` etter rekkefølgen, `3` etter posisjonene. Dette
er for dem som vil se hvordan dot virker. Med `1` og `2` ligger alle nodene på ett sted; med
`3` mangler bare kantene.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Les mer

Metoden er beskrevet i
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
